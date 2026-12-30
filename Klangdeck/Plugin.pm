package Plugins::Klangdeck::Plugin;

# Klangdeck – eine moderne Web-Oberfläche für das Deezer-Plugin von LMS/Lyrion.
#
# Dieses Plugin selbst spricht nicht mit Deezer, sondern nutzt die bereits angemeldete
# Sitzung des Deezer-Plugins (philippe44/lms-deezer) und stellt dessen Daten als
# JSON-RPC-Befehl "klangdeck" bereit. Die Oberfläche liegt unter /klangdeck.

use strict;
use base qw(Slim::Plugin::Base);

use Slim::Utils::Log;
use Slim::Utils::Prefs;
use Slim::Utils::Strings qw(cstring);
use Slim::Control::Request;
use Slim::Utils::Cache;
use Slim::Schema::RemoteTrack;

my $log = Slim::Utils::Log->addLogCategory( {
	category     => 'plugin.klangdeck',
	defaultLevel => 'WARN',
	description  => 'PLUGIN_KLANGDECK',
} );

my $deezerPrefs = preferences('plugin.deezer');

use constant MOODS  => [ qw(motivation party chill melancholy you_and_me focus) ];
use constant GENRES => [ qw(pop rap rock alternative kpop jazz classical chanson reggae latin soul variete lofi rnb danceedm empowerment) ];
use constant PICTURE_KEYS => [ qw(picture_xl picture_big picture_medium picture) ];
use constant SEARCH_LIMIT_ONE_TYPE => 100;
use constant SEARCH_ALL_TYPES => [ qw(track album artist playlist podcast) ];
use constant ARTIST_LIST_MAX => 20;

my %handlers = (
	status    => \&_cmdStatus,
	home      => \&_cmdHome,
	flows     => \&_cmdFlows,
	radios    => \&_cmdRadios,
	chart     => \&_cmdChart,
	releases  => \&_cmdReleases,
	search    => \&_cmdSearch,
	album     => \&_cmdAlbum,
	artist    => \&_cmdArtist,
	playlist  => \&_cmdPlaylist,
	mix       => \&_cmdMix,
	favorites => \&_cmdFavorites,
	history   => \&_cmdHistory,
	like      => \&_cmdLike,
	play      => \&_cmdPlay,
	playing   => \&_cmdPlaying,
	podcast   => \&_cmdPodcast,
);

sub initPlugin {
	my $class = shift;
	$class->SUPER::initPlugin(@_);

	# [needsClient, isQuery, hasTags, function]
	Slim::Control::Request::addDispatch( ['klangdeck', '_cmd'], [1, 1, 1, \&_cli] );

	if (main::WEBUI) {
		my $page = sub {
			my ($client, $params) = @_;
			return Slim::Web::HTTP::filltemplatefile('plugins/Klangdeck/index.html', $params);
		};
		Slim::Web::Pages->addPageFunction( qr{^klangdeck/?$}i, $page );
	}
}

sub getDisplayName { 'PLUGIN_KLANGDECK' }

# ------------------------------------------------------------------ dispatch

sub _cli {
	my $request = shift;

	if ($request->isNotQuery([['klangdeck']])) {
		$request->setStatusBadDispatch();
		return;
	}

	my $cmd     = $request->getParam('_cmd') || '';
	my $client  = $request->client;
	my $handler = $handlers{$cmd};

	if (!$handler) {
		$request->setStatusBadParams();
		return;
	}

	if (!$INC{'Plugins/Deezer/Plugin.pm'} || !Plugins::Deezer::Plugin->can('getAPIHandler')) {
		$request->addResult( error => 'deezer_missing' );
		$request->setStatusDone();
		return;
	}

	my $api = Plugins::Deezer::API->getSomeUserId() && Plugins::Deezer::Plugin::getAPIHandler($client);
	if (!$api) {
		$request->addResult( error => 'no_account' );
		$request->setStatusDone();
		return;
	}

	$request->setStatusProcessing();

	my $finished = 0;
	my $done = sub {
		my ($data, $error) = @_;
		return if $finished++;
		$request->addResult( data => $data ) if defined $data;
		$request->addResult( error => $error ) if $error;
		$request->setStatusDone();
	};

	eval { $handler->($request, $api, $client, $done) };

	if ($@) {
		$log->error("klangdeck $cmd: $@");
		$done->(undef, "$@");
	}
}

# Führt mehrere asynchrone Abfragen parallel aus und ruft $cb mit allen Ergebnissen auf.
sub _parallel {
	my ($jobs, $cb) = @_;

	my %results;
	my $pending = scalar keys %$jobs;
	return $cb->({}) unless $pending;

	foreach my $key (keys %$jobs) {
		$jobs->{$key}->( sub {
			$results{$key} = shift;
			$cb->(\%results) if --$pending == 0;
		} );
	}
}

# ------------------------------------------------------------------ normalizers

sub _img {
	my ($h, @keys) = @_;
	return undef unless ref $h eq 'HASH';

	foreach (@keys) {
		return $h->{$_} if $h->{$_} && !ref $h->{$_} && $h->{$_} =~ /^https?:/;
	}

	my $url = Plugins::Deezer::API->getImageUrl( { %$h } );
	return $url if $url && $url =~ /^https?:/;
	return undef;
}

sub _str { defined $_[0] && !ref $_[0] ? "$_[0]" : undef }
sub _num { ($_[0] || 0) + 0 }

sub _track {
	my $t = shift;
	return undef unless ref $t eq 'HASH' && $t->{id};

	my $artist = ref $t->{artist} eq 'HASH' ? $t->{artist} : { name => _str($t->{artist}) };
	my $album  = ref $t->{album} eq 'HASH' ? $t->{album} : { title => _str($t->{album}) };

	return {
		type     => 'track',
		id       => "$t->{id}",
		title    => _str($t->{title}),
		artist   => { id => _str($artist->{id}), name => _str($artist->{name}) },
		album    => { id => _str($album->{id}), title => _str($album->{title}) },
		duration => _num($t->{duration}),
		cover    => _img($album, qw(cover_big cover_xl cover_medium)) || _str($t->{cover}) || _str($t->{icon}),
		explicit => $t->{explicit_lyrics} ? 1 : 0,
	};
}

sub _album {
	my $x = shift;
	return undef unless ref $x eq 'HASH' && $x->{id};
	my $artist = ref $x->{artist} eq 'HASH' ? $x->{artist} : {};

	return {
		type      => 'album',
		id        => "$x->{id}",
		title     => _str($x->{title}),
		artist    => { id => _str($artist->{id}), name => _str($artist->{name}) },
		cover     => _img($x, qw(cover_xl cover_big cover_medium cover)),
		year      => $x->{release_date} ? substr($x->{release_date}, 0, 4) : undef,
		date      => _str($x->{release_date}),
		nb_tracks => _num($x->{nb_tracks}),
		record    => _str($x->{record_type}),
		duration  => _num($x->{duration}),
		explicit  => $x->{explicit_lyrics} ? 1 : 0,
	};
}

sub _artist {
	my $x = shift;
	return undef unless ref $x eq 'HASH' && $x->{id};

	return {
		type   => 'artist',
		id     => "$x->{id}",
		name   => _str($x->{name}),
		cover  => _img($x, @{ PICTURE_KEYS() }),
		fans   => _num($x->{nb_fan}),
		albums => _num($x->{nb_album}),
	};
}

sub _playlistItem {
	my $p = shift;
	return undef unless ref $p eq 'HASH' && $p->{id};
	my $creator = ref $p->{creator} eq 'HASH' ? $p->{creator} : (ref $p->{user} eq 'HASH' ? $p->{user} : {});

	return {
		type      => 'playlist',
		id        => "$p->{id}",
		title     => _str($p->{title}),
		cover     => _img($p, @{ PICTURE_KEYS() }),
		nb_tracks => _num($p->{nb_tracks}),
		creator   => _str($creator->{name}),
		creatorId => _str($creator->{id}),
		duration  => _num($p->{duration}),
	};
}

sub _radio {
	my $r = shift;
	return undef unless ref $r eq 'HASH' && $r->{id};

	return {
		type  => 'radio',
		id    => "$r->{id}",
		title => _str($r->{title}),
		cover => _img($r, @{ PICTURE_KEYS() }),
		uri   => "deezer://radio/$r->{id}/tracks.dzr",
	};
}

# Podcast aus der Gateway-Suche (SHOW_*, mit Sprache) oder aus der öffentlichen API
sub _podcast {
	my $p = shift;
	return undef unless ref $p eq 'HASH';
	my $id = $p->{SHOW_ID} || $p->{id} or return undef;

	my $cover = $p->{SHOW_ART_MD5}
		? Plugins::Deezer::API->getImageUrl( { md5_image => $p->{SHOW_ART_MD5}, picture_type => 'talk' }, undef, 'podcast' )
		: _img($p, @{ PICTURE_KEYS() });

	return {
		type        => 'podcast',
		id          => "$id",
		title       => _str($p->{SHOW_NAME} // $p->{title}),
		description => _str($p->{SHOW_DESCRIPTION} // $p->{description}),
		cover       => $cover && $cover =~ /^https?:/ ? $cover : undef,
		fans        => _num($p->{NB_FAN} // $p->{fans}),
		language    => _str($p->{LANGUAGE_CD}),
		explicit    => $p->{SHOW_IS_EXPLICIT} ? 1 : 0,
	};
}

# Folge aus der Gateway-Suche (EPISODE_*) oder aus podcastEpisodes (vom Deezer-Plugin aufbereitet)
sub _episode {
	my $e = shift;
	return undef unless ref $e eq 'HASH';
	my $id = $e->{EPISODE_ID} || $e->{id} or return undef;

	my $podcast = ref $e->{podcast} eq 'HASH' ? $e->{podcast} : { id => $e->{SHOW_ID}, title => $e->{SHOW_NAME} };
	my $cover = $e->{EPISODE_IMAGE_MD5}
		? Plugins::Deezer::API->getImageUrl( { md5_image => $e->{EPISODE_IMAGE_MD5}, picture_type => 'talk' }, undef, 'episode' )
		: _str($e->{cover});
	my $date = $e->{EPISODE_PUBLISHED_TIMESTAMP} || $e->{date};

	return {
		type        => 'episode',
		id          => "$id",
		title       => _str($e->{EPISODE_TITLE} // $e->{title}),
		description => _str($e->{EPISODE_DESCRIPTION} // $e->{description} // $e->{comment}),
		duration    => _num($e->{DURATION} // $e->{duration}),
		date        => $date ? substr($date, 0, 10) : undef,
		cover       => $cover && $cover =~ /^https?:/ ? $cover : undef,
		podcast     => { id => _str($podcast->{id}), title => _str($podcast->{title}) },
		uri         => "deezerpodcast://$id",
	};
}

my %NORMALIZE = (
	track    => \&_track,
	album    => \&_album,
	artist   => \&_artist,
	playlist => \&_playlistItem,
	podcast  => \&_podcast,
);

sub _list {
	my ($fn, $items) = @_;
	return [ grep { $_ } map { $fn->($_) } @{ $items || [] } ];
}

sub _head {
	my ($n, $list) = @_;
	return [ grep { $_ } @$list[0 .. $n - 1] ];
}

# ------------------------------------------------------------------ handlers

sub _cmdStatus {
	my ($request, $api, $client, $done) = @_;

	my $user = Plugins::Deezer::API->getUserdata($api->userId) || {};

	$done->( {
		userId  => _str($api->userId),
		user    => _str($user->{name}),
		format  => Plugins::Deezer::API::getFormat(),
		quality => Plugins::Deezer::API::getQuality(),
		flowDiscovery => $deezerPrefs->get($api->userId . ':flow') ? 1 : 0,
	} );
}

sub _cmdFlows {
	my ($request, $api, $client, $done) = @_;

	my $name = sub {
		my $token = 'PLUGIN_DEEZER_' . uc(shift);
		my $s = eval { cstring($client, $token) };
		return $s && $s ne $token ? $s : undef;
	};

	my $flowItem = sub {
		my ($kind, $id) = @_;
		return {
			id    => $id,
			title => $name->($id) || ucfirst($id),
			image => "/plugins/Deezer/html/$id.png",
			uri   => "deezer://$kind:$id.flow",
		};
	};

	$done->( {
		flow   => { id => 'flow', title => $name->('flow') || 'Flow', uri => 'deezer://user.flow' },
		moods  => [ map { $flowItem->(mood => $_) } @{ MOODS() } ],
		genres => [ map { $flowItem->(genre => $_) } @{ GENRES() } ],
	} );
}

sub _cmdHome {
	my ($request, $api, $client, $done) = @_;

	if (!Plugins::Deezer::Custom->can('_home')) {
		return $done->( { sections => [] } );
	}

	Plugins::Deezer::Custom::_home( $api, sub {
		my @sections;

		foreach my $section (@{ shift || [] }) {
			my @items = grep { $_ } map { _homeItem($_) } @{ $section->{items} || [] };
			push @sections, { title => _str($section->{title}), items => \@items } if @items;
		}

		$done->( { sections => \@sections } );
	} );
}

# Ein Eintrag der Deezer-Startseite; undef für unbekannte Typen
sub _homeItem {
	my $e = shift;
	return undef unless ref $e eq 'HASH';

	my $type = $e->{type} || '';
	my $pic  = ref $e->{pictures} eq 'ARRAY' ? $e->{pictures}->[0] : undef;
	my $data = ref $e->{data} eq 'HASH' ? $e->{data} : {};

	my $cover = $pic ? Plugins::Deezer::API->getImageUrl(
		{ md5_image => $pic->{md5}, picture_type => $pic->{type} }, undef, 'album'
	) : undef;

	my $item;
	if (($e->{target} || '') =~ /mix=true/) {
		$item = { type => 'mix', kind => 'mix', id => _str($e->{id}),
			title => _str($e->{title}), subtitle => _str($data->{ART_NAME}) };
	}
	elsif ($type =~ /smarttracklist/) {
		my $c = ref $e->{cover} eq 'HASH' ? $e->{cover} : undef;
		$cover = Plugins::Deezer::API->getImageUrl(
			{ md5_image => $c->{md5}, picture_type => $c->{type} }, undef, 'artist'
		) if $c;
		$item = { type => 'mix', kind => 'smart', id => _str($e->{id}),
			title => _str($e->{title}), subtitle => _str($e->{subtitle}) };
	}
	elsif ($type eq 'flow') {
		$item = { type => 'flow', id => _str($e->{id}), title => _str($e->{title}),
			subtitle => _str($e->{subtitle}), uri => 'deezer://user.flow' };
	}
	elsif ($type =~ /^(album|playlist|artist|track|radio)$/) {
		$item = { type => $type, id => _str($e->{id}), title => _str($e->{title}),
			subtitle => _str($e->{subtitle}) || _str($data->{ART_NAME}) };
		$item->{name} = $item->{title} if $type eq 'artist';
		$item->{uri} = "deezer://radio/$e->{id}/tracks.dzr" if $type eq 'radio';
	}
	return undef unless $item && $item->{id};

	$item->{cover} = $cover if $cover && $cover =~ /^https?:/;
	return $item;
}

sub _cmdRadios {
	my ($request, $api, $client, $done) = @_;
	$api->radios( sub { $done->( _list(\&_radio, shift) ) } );
}

sub _cmdChart {
	my ($request, $api, $client, $done) = @_;

	$api->compound( sub {
		my $c = shift || {};
		$done->( {
			tracks    => _list(\&_track, $c->{tracks}),
			albums    => _list(\&_album, $c->{albums}),
			artists   => _list(\&_artist, $c->{artists}),
			playlists => _list(\&_playlistItem, $c->{playlists}),
		} );
	}, 'chart' );
}

sub _cmdReleases {
	my ($request, $api, $client, $done) = @_;

	$api->_get( '/editorial/0/releases', sub {
		my $r = shift || {};
		$done->( _list(\&_album, $r->{data}) );
	}, { limit => 40, _ttl => 3600 } );
}

sub _searchTerm {
	my $s = shift // '';
	$s =~ s/"//g;
	$s =~ s/^\s+|\s+$//g;
	return $s;
}

# Suchtext je Typ. Deezers Feldsuche (artist:"…" track:"…") wirkt nur bei Titeln;
# Alben und Künstler werden mit dem Künstlernamen als normalem Text gesucht.
sub _searchQueries {
	my ($q, $artist, $track) = @_;
	my $fields = join ' ', ($artist ? qq{artist:"$artist"} : ()), ($track ? qq{track:"$track"} : ());

	return (
		track    => join(' ', grep { length } $q, $fields),
		album    => join(' ', grep { length } $q, $artist),
		artist   => $artist || $q,
		playlist => $q,
		podcast  => $q,
		episode  => $q,
	);
}

# Podcasts und Folgen findet nur die Gateway-Suche. Sie liefert die Sprache der Podcasts (LANGUAGE_CD),
# die Folgen übernehmen sie von ihrem Podcast, falls der unter den Treffern ist.
sub _searchPodcasts {
	my ($api, $type, $query, $limit, $cb) = @_;
	return $cb->([]) unless $api->can('gwSearch');

	# Immer gleich viele Treffer anfragen: das Deezer-Plugin cacht die Antwort nur nach Suchtext
	$api->gwSearch( sub {
		my $r = shift || {};
		my $shows = $r->{SHOW}->{data} || [];
		return $cb->( _head($limit, _list(\&_podcast, $shows)) ) if $type eq 'podcast';

		my $episodes = $r->{EPISODE}->{data} || [];
		# Metadaten für die Wiedergabe im Cache des Deezer-Plugins ablegen
		Plugins::Deezer::Custom::_cacheEpisodeMetadata($episodes) if Plugins::Deezer::Custom->can('_cacheEpisodeMetadata');

		my %language = map { (_str($_->{SHOW_ID}) // '') => _str($_->{LANGUAGE_CD}) } @$shows;
		my $items = _head($limit, _list(\&_episode, $episodes));
		$_->{language} = $language{ $_->{podcast}->{id} // '' } for @$items;
		$cb->($items);
	}, { search => $query, limit => SEARCH_LIMIT_ONE_TYPE } );
}

sub _cmdSearch {
	my ($request, $api, $client, $done) = @_;

	my $type  = $request->getParam('type') || 'all';
	my %query = _searchQueries( map { _searchTerm($request->getParam($_)) } qw(q artist track) );
	my @types = grep { exists $query{$_} && length $query{$_} } ($type eq 'all' ? @{ SEARCH_ALL_TYPES() } : $type);
	return $done->( {} ) unless @types;

	# Filtert die Oberfläche die Treffer selbst (Dauer, Sprache …), braucht sie mehr davon
	my $wide  = $type ne 'all' || $request->getParam('wide');
	my %limit = ( track => 25, album => 20, artist => 12, playlist => 20, podcast => 12 );

	_parallel( { map {
		my $t = $_;
		my $limit = $wide ? SEARCH_LIMIT_ONE_TYPE : $limit{$t};
		$t => sub {
			my $cb = shift;
			return _searchPodcasts($api, $t, $query{$t}, $limit, $cb) if $t eq 'podcast' || $t eq 'episode';
			$api->search( sub { $cb->( _list($NORMALIZE{$t}, shift) ) }, { type => $t, search => $query{$t}, limit => $limit } );
		}
	} @types }, sub { $done->( shift ) } );
}

sub _cmdAlbum {
	my ($request, $api, $client, $done) = @_;
	my $id = $request->getParam('id') or return $done->(undef, 'missing id');

	$api->album( sub {
		my $album = shift;
		return $done->(undef, 'not found') unless $album;

		$api->albumTracks( sub {
			my $tracks = _list(\&_track, shift);
			my $alb = _album($album);
			# Tracks der Albumabfrage bringen das Cover nicht immer mit
			foreach my $t (@$tracks) {
				$t->{cover}          ||= $alb->{cover};
				$t->{album}->{id}    ||= $alb->{id};
				$t->{album}->{title} ||= $alb->{title};
			}
			$done->( { album => $alb, tracks => $tracks } );
		}, $id );
	}, $id );
}

sub _cmdArtist {
	my ($request, $api, $client, $done) = @_;
	my $id = $request->getParam('id') or return $done->(undef, 'missing id');

	_parallel( {
		artist  => sub { my $cb = shift; $api->artist( sub { $cb->( _artist(shift) ) }, $id ) },
		top     => sub { my $cb = shift; $api->artistTopTracks( sub { $cb->( _list(\&_track, shift) ) }, $id ) },
		albums  => sub { my $cb = shift; $api->artistAlbums( sub { $cb->( _list(\&_album, shift) ) }, $id ) },
		related => sub { my $cb = shift; $api->artistRelated( sub { $cb->( _list(\&_artist, shift) ) }, $id ) },
	}, sub {
		my $r = shift;
		my @albums = sort { ($b->{date} || '') cmp ($a->{date} || '') } @{ $r->{albums} };
		$done->( {
			artist  => $r->{artist},
			top     => _head(ARTIST_LIST_MAX, $r->{top}),
			albums  => \@albums,
			related => _head(ARTIST_LIST_MAX, $r->{related}),
		} );
	} );
}

sub _cmdPlaylist {
	my ($request, $api, $client, $done) = @_;
	my $id = $request->getParam('id') or return $done->(undef, 'missing id');

	$api->playlist( sub {
		my $p = shift;
		$api->playlistTracks( sub {
			$done->( { playlist => _playlistItem($p), tracks => _list(\&_track, shift) } );
		}, $id );
	}, $id );
}

sub _cmdPodcast {
	my ($request, $api, $client, $done) = @_;
	my $id = $request->getParam('id') or return $done->(undef, 'missing id');

	$api->podcast( sub {
		my $podcast = shift;
		return $done->(undef, 'not found') unless ref $podcast eq 'HASH' && $podcast->{id};

		$api->podcastEpisodes( sub {
			$done->( { podcast => _podcast($podcast), episodes => _list(\&_episode, shift) } );
		}, $id, $podcast );
	}, $id );
}

sub _mixTracks {
	my ($api, $kind, $id, $cb) = @_;
	my $fn = $kind eq 'smart' ? \&Plugins::Deezer::Custom::_smart : \&Plugins::Deezer::Custom::_mixes;
	$fn->( $api, sub { $cb->( _list(\&_track, shift) ) }, $id );
}

sub _cmdMix {
	my ($request, $api, $client, $done) = @_;
	my $id   = $request->getParam('id') or return $done->(undef, 'missing id');
	my $kind = $request->getParam('kind') || 'mix';
	_mixTracks( $api, $kind, $id, sub { $done->( { tracks => shift } ) } );
}

sub _cmdFavorites {
	my ($request, $api, $client, $done) = @_;
	my $type = $request->getParam('type') || 'tracks';
	my $fn   = $type =~ /^(\w+)s$/ && $NORMALIZE{$1};
	return $done->(undef, 'bad type') unless $fn;

	$api->getFavorites( sub {
		$done->( _list($fn, shift) );
	}, $type, $request->getParam('refresh') ? 1 : 0 );
}

sub _cmdHistory {
	my ($request, $api, $client, $done) = @_;
	$api->history( sub { $done->( _list(\&_track, shift) ) } );
}

sub _cmdLike {
	my ($request, $api, $client, $done) = @_;
	my $type   = $request->getParam('type') || '';
	my $id     = $request->getParam('id') or return $done->(undef, 'missing id');
	my $action = ($request->getParam('action') || 'add') eq 'remove' ? 'remove' : 'add';
	return $done->(undef, 'bad type') unless $type =~ /^(track|album|artist)$/;

	$api->updateFavorite( sub {
		# Cache der Favoriten beim nächsten Laden auffrischen
		$api->updatedFavorites($type . 's', 1) if $api->can('updatedFavorites');
		$done->( { ok => 1 } );
	}, $action, $type, $id );
}

# Laufender Deezer-Titel. Nötig für Flow und Radios: dort steht in der Warteschlange nur die
# Stream-URL, die ID des Titels legt das Deezer-Plugin am laufenden Song ab.
sub _cmdPlaying {
	my ($request, $api, $client, $done) = @_;

	my $song = $client->playingSong;
	my $id   = $song && $song->track->url =~ m{^deezer://} ? $song->pluginData('trackId') : undef;
	return $done->( {} ) unless $id;

	my $meta = Slim::Utils::Cache->new->get("deezer_meta_$id") || {};
	$done->( { track => _track( { %$meta, id => $id } ) } );
}

# Spielt eine Trackliste ab Position "index" (oder hängt sie an).
#   src:  album|playlist|artist|mix|smart|history|favtracks|podcast|ids
#   mode: play|add|next
sub _cmdPlay {
	my ($request, $api, $client, $done) = @_;

	my $src   = $request->getParam('src') || 'ids';
	my $id    = $request->getParam('id');
	my $index = $request->getParam('index') || 0;
	my $mode  = $request->getParam('mode') || 'play';

	my $go = sub {
		my $tracks = shift || [];
		return $done->(undef, 'no tracks') unless @$tracks;

		my $fmt = Plugins::Deezer::API::getFormat();
		my @objs = map {
			Slim::Schema::RemoteTrack->updateOrCreate( $_->{uri} || "deezer://$_->{id}.$fmt", {
				title      => $_->{title},
				artistname => $_->{artist}->{name} // $_->{podcast}->{title},
				albumname  => $_->{album}->{title},
				secs       => $_->{duration},
				coverurl   => $_->{cover},
			} );
		} @$tracks;

		if ($mode eq 'add') {
			$client->execute( ['playlist', 'addtracks', 'listRef', \@objs] );
		}
		elsif ($mode eq 'next') {
			$client->execute( ['playlist', 'inserttracks', 'listRef', \@objs] );
		}
		else {
			$index = 0 if $index < 0 || $index > $#objs;
			$client->execute( ['playlist', 'playtracks', 'listRef', \@objs, undef, $index] );
		}

		$done->( { count => scalar @objs } );
	};

	if ($src eq 'ids') {
		my @ids = grep { /^-?\d+$/ } split /,/, ($request->getParam('ids') || '');
		return $done->(undef, 'no ids') unless @ids;
		# Metadaten aus dem Cache des Deezer-Plugins, falls vorhanden
		my $cache = Slim::Utils::Cache->new;
		return $go->( [ map {
			my $m = $cache->get("deezer_meta_$_") || {};
			_track( { %$m, id => $_ } ) || { id => $_, artist => {}, album => {} };
		} @ids ] );
	}

	my $playTracks = sub { $go->( _list(\&_track, shift) ) };

	return $api->albumTracks( $playTracks, $id ) if $src eq 'album';
	return $api->playlistTracks( $playTracks, $id ) if $src eq 'playlist';
	return $api->artistTopTracks( $playTracks, $id ) if $src eq 'artist';
	return _mixTracks( $api, $src, $id, $go ) if $src eq 'mix' || $src eq 'smart';
	return $api->history( $playTracks ) if $src eq 'history';
	return $api->getFavorites( $playTracks, 'tracks' ) if $src eq 'favtracks';
	return $api->podcastEpisodes( sub { $go->( _list(\&_episode, shift) ) }, $id ) if $src eq 'podcast';

	$done->(undef, 'bad src');
}

1;

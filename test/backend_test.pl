use strict; use warnings; use FindBin; use lib "$FindBin::Bin/stubs"; use JSON::PP;
BEGIN { *main::WEBUI = sub {1}; *main::INFOLOG = sub {0}; *main::DEBUGLOG = sub {0}; }
use Plugins::Deezer::Plugin;
$INC{'Plugins/Deezer/Plugin.pm'} ||= 1;
BEGIN { require "$FindBin::Bin/../Klangdeck/Plugin.pm"; $INC{'Plugins/Klangdeck/Plugin.pm'} = 1; }
package FakeAPI;
my $T = sub { my $i=shift; {id=>$i, title=>"Song $i", duration=>180+$i, artist=>{id=>5,name=>'Artist'}, album=>{id=>300,title=>'Alb', cover_big=>'https://img/alb.jpg'}} };
sub userId {42}
sub radios { $_[1]->([{id=>1,title=>'Radio',picture_big=>'https://r.jpg',type=>'radio'}]) }
sub compound { $_[1]->({tracks=>[$T->(1),$T->(2)], albums=>[{id=>3,title=>'A',artist=>{id=>1,name=>'B'},cover_xl=>'https://a.jpg',release_date=>'2024-03-01'}], artists=>[{id=>9,name=>'Z',picture_xl=>'https://z.jpg',nb_fan=>12}], playlists=>[{id=>11,title=>'PL',picture_xl=>'https://p.jpg',user=>{name=>'Deezer'}}]}) }
sub _get { $_[2]->({data=>[{id=>4,title=>'New',artist=>{name=>'N'},cover_xl=>'https://n.jpg',release_date=>'2026-12-01'}]}) }
sub search { my ($s,$cb,$a)=@_; push @FakeAPI::QUERIES, "$a->{type}|$a->{search}"; $cb->( $a->{type} eq 'track' ? [$T->(1)] : $a->{type} eq 'artist' ? [{id=>9,name=>'Z',picture_big=>'https://z.jpg'}] : $a->{type} eq 'album' ? [{id=>3,title=>'A',cover_big=>'https://a.jpg'}] : [{id=>11,title=>'PL',picture_big=>'https://p.jpg',creator=>{id=>42,name=>'Me'}}] ) }
sub album { $_[1]->({id=>$_[2],title=>'Alb',artist=>{id=>5,name=>'Artist'},cover_xl=>'https://img/alb.jpg',release_date=>'2020-01-01',nb_tracks=>2}) }
sub albumTracks { $_[1]->([ {id=>1,title=>'T1',duration=>100,artist=>{id=>5,name=>'Artist'}}, {id=>2,title=>'T2',duration=>120,artist=>{id=>5,name=>'Artist'}} ]) }
sub artist { $_[1]->({id=>5,name=>'Artist',picture_xl=>'https://ar.jpg',nb_fan=>1000}) }
sub artistTopTracks { $_[1]->([$T->(1),$T->(2),$T->(3)]) }
sub artistAlbums { $_[1]->([{id=>1,title=>'Old',release_date=>'2001-01-01'},{id=>2,title=>'New',release_date=>'2022-01-01'}]) }
sub artistRelated { $_[1]->([{id=>8,name=>'Rel'}]) }
sub playlist { $_[1]->({id=>11,title=>'PL',picture_xl=>'https://p.jpg',creator=>{id=>42,name=>'Me'},nb_tracks=>2}) }
sub playlistTracks { $_[1]->([$T->(1),$T->(2)]) }
sub getFavorites { $_[1]->($_[2] eq 'tracks' ? [$T->(1)] : $_[2] eq 'albums' ? [{id=>3,title=>'A'}] : $_[2] eq 'artists' ? [{id=>9,name=>'Z'}] : [{id=>11,title=>'PL'}]) }
sub history { $_[1]->([{id=>77,title=>'Hist',artist=>{name=>'H'},album=>'HA',duration=>99,cover=>'https://h.jpg'}]) }
sub updateFavorite { $_[1]->() } sub updatedFavorites {}
sub gwSearch { $_[1]->({ SHOW=>{data=>[{SHOW_ID=>21,SHOW_NAME=>'Wissen',SHOW_DESCRIPTION=>'Das sollte man wissen',SHOW_ART_MD5=>'abc',LANGUAGE_CD=>'de',NB_FAN=>8}]},
  EPISODE=>{data=>[{EPISODE_ID=>31,EPISODE_TITLE=>'Folge 1',EPISODE_DESCRIPTION=>'Über D-Day',DURATION=>2029,SHOW_ID=>21,SHOW_NAME=>'Wissen',EPISODE_IMAGE_MD5=>'def',EPISODE_PUBLISHED_TIMESTAMP=>'2026-12-06 22:58:00'},
                   {EPISODE_ID=>32,EPISODE_TITLE=>'Other',DURATION=>60,SHOW_ID=>99,SHOW_NAME=>'Elsewhere'}]} }) }
sub podcast { $_[1]->({id=>21,title=>'Wissen',description=>'Das sollte man wissen',picture_xl=>'https://p/x.jpg',fans=>8}) }
sub podcastEpisodes { $_[1]->([{id=>31,title=>'Folge 1',podcast=>$_[3],duration=>2029,cover=>'https://e.jpg',comment=>'Über D-Day',date=>'2026-12-06'}]) }
package FakeSong; sub track { $_[0] } sub url { $_[0]{url} } sub pluginData { $_[0]{$_[1]} }
package FakeClient; our (@EXEC, $SONG); sub execute { shift; push @EXEC, $_[0] } sub playingSong { $SONG }
package FakeReq;
sub new { my ($c,%p)=@_; bless {p=>\%p, r=>{}}, $c }
sub isNotQuery {0} sub getParam { $_[0]{p}{$_[1]} } sub client { bless {}, 'FakeClient' }
sub setStatusBadDispatch { $_[0]{st}='baddispatch' } sub setStatusBadParams { $_[0]{st}='badparams' }
sub setStatusProcessing { $_[0]{st}='processing' } sub setStatusDone { $_[0]{st}='done' }
sub addResult { $_[0]{r}{$_[1]}=$_[2] }
package main;
my $json = JSON::PP->new->canonical->pretty;
my @cases = (
 [status=>{}], [flows=>{}], [home=>{}], [radios=>{}], [chart=>{}], [releases=>{}],
 [search=>{q=>'muse'}], [search=>{q=>'muse',type=>'track'}], [album=>{id=>300}], [artist=>{id=>5}],
 [playlist=>{id=>11}], [mix=>{id=>1,kind=>'smart'}], [favorites=>{type=>'albums'}], [history=>{}],
 [like=>{type=>'track',id=>1,action=>'add'}], [play=>{src=>'album',id=>300,index=>1}],
 [play=>{src=>'ids',ids=>'1,2,x',mode=>'next'}], [nope=>{}],
 [search=>{q=>'wissen',type=>'podcast'}], [search=>{q=>'wissen',type=>'episode'}], [search=>{artist=>'Daft "Punk"',track=>'lucky'}],
 [podcast=>{id=>21}], [play=>{src=>'podcast',id=>21,mode=>'add'}],
);
my %out;
for my $c (@cases) {
  my $r = FakeReq->new(_cmd=>$c->[0], %{$c->[1]});
  Plugins::Klangdeck::Plugin::_cli($r);
  $out{$c->[0].' '.join(',',map{"$_=$c->[1]{$_}"} sort keys %{$c->[1]})} = { status=>$r->{st}, result=>$r->{r} };
}
# Laufender Titel: Flow liefert die ID, fremde Streams und Stille nicht
my $playing = sub {
  local $FakeClient::SONG = $_[0] && bless { @_ }, 'FakeSong';
  my $r = FakeReq->new(_cmd=>'playing'); Plugins::Klangdeck::Plugin::_cli($r); $r->{r}{data}{track};
};
my $live = $playing->(url=>'deezer://user.flow', trackId=>1);
die "Flow ohne ID des laufenden Titels\n" unless $live && $live->{type} eq 'track' && $live->{id} eq '1';
die "Fremder Stream als Deezer-Titel gemeldet\n" if $playing->(url=>'http://radio.example/stream', trackId=>1);
die "Titel ohne laufenden Song gemeldet\n" if $playing->();
$out{_exec} = [ map { [ map { ref $_ eq 'ARRAY' ? [map { $_->{url} } @$_] : $_ } @$_ ] } @FakeClient::EXEC ];
$out{_dispatch} = scalar @Slim::Control::Request::D;
print $json->encode(\%out) if $ENV{VERBOSE};

# --- Prüfungen
my @bad = grep { !/^_/ && !/^nope/ && $out{$_}{status} ne 'done' } keys %out;
die "Fehlgeschlagen: @bad\n" if @bad;
die "Unbekannter Befehl wurde nicht abgelehnt\n" unless $out{'nope '}{status} eq 'badparams';
die "Play-Befehle fehlen\n" unless @FakeClient::EXEC == 3 && $FakeClient::EXEC[0][1] eq 'playtracks';
die "Podcast-Folge nicht als deezerpodcast:// eingereiht\n" unless $out{_exec}[2][3][0] eq 'deezerpodcast://31';
my $pod = $out{'search q=wissen,type=podcast'}{result}{data}{podcast}[0];
die "Podcast ohne Sprache/Cover\n" unless $pod->{language} eq 'de' && $pod->{cover} =~ m{/talk/abc/};
my @eps = @{ $out{'search q=wissen,type=episode'}{result}{data}{episode} };
die "Folge übernimmt Sprache ihres Podcasts nicht\n" unless $eps[0]{language} eq 'de' && !defined $eps[1]{language};
die "Folge ohne deezerpodcast-URI\n" unless $eps[0]{uri} eq 'deezerpodcast://31' && $eps[0]{date} eq '2026-12-06';
die "Feldsuche falsch: @FakeAPI::QUERIES\n" unless grep { $_ eq 'track|artist:"Daft Punk" track:"lucky"' } @FakeAPI::QUERIES;
die "Albumsuche ohne Künstlernamen\n" unless grep { $_ eq 'album|Daft Punk' } @FakeAPI::QUERIES;
die "Playlistsuche trotz leerem Suchtext\n" if grep { /^playlist\|$/ } @FakeAPI::QUERIES;
die "Podcastseite ohne Folgen\n" unless $out{'podcast id=21'}{result}{data}{episodes}[0]{podcast}{title} eq 'Wissen';
for my $a (@{ $out{'artist id=5'}{result}{data}{albums} }) { die "Feldverschiebung im Album-Hash\n" if exists $a->{''} }
print STDERR "Backend-Tests: alles ok\n";

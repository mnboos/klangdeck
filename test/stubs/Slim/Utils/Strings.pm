package Slim::Utils::Strings; use base 'Exporter'; our @EXPORT_OK=qw(cstring);
my %s=(PLUGIN_DEEZER_FLOW=>'Flow',PLUGIN_DEEZER_CHILL=>'Chill'); sub cstring { $s{$_[1]} || $_[1] } 1;

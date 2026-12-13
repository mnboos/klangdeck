package Slim::Utils::Prefs; use base 'Exporter'; our @EXPORT=qw(preferences);
sub preferences { bless {}, 'Slim::Utils::Prefs::P' } package Slim::Utils::Prefs::P; sub get { 0 } 1;

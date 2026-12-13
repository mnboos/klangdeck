package Slim::Utils::Log; use base 'Exporter'; our @EXPORT=qw(logger);
sub addLogCategory { bless {}, 'Slim::Utils::Log::L' } sub logger { bless {}, 'Slim::Utils::Log::L' }
package Slim::Utils::Log::L; sub error { shift; print STDERR "LOG ERROR: @_\n" } sub info {} sub is_info {0} sub warn {}
1;

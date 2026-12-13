package Plugins::Deezer::Plugin; use Plugins::Deezer::API; use Plugins::Deezer::Custom;
sub getAPIHandler { bless {}, 'FakeAPI' } 1;

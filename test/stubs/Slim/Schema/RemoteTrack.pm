package Slim::Schema::RemoteTrack; sub updateOrCreate { my ($c,$u,$a)=@_; bless {url=>$u,%$a}, $c } 1;

package Plugins::Deezer::API;
sub getSomeUserId { 42 } sub getUserdata { {name=>'Martin'} } sub getFormat { 'flc' } sub getQuality { 'LOSSLESS' }
sub getImageUrl { my ($c,$d)=@_; return $d->{md5_image} ? "https://e-cdns-images.dzcdn.net/images/".($d->{picture_type}||'cover')."/$d->{md5_image}/500x500-000000-80-0-0.jpg" : undef }
sub typeOfItem { $_[1]->{type} }
1;

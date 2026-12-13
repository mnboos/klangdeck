package Plugins::Deezer::Custom;
sub _home { $_[1]->([{title=>'Für dich', items=>[
 {type=>'playlist', id=>'99', title=>'Mix A', target=>'/track/1?mix=true', data=>{ART_NAME=>'Muse'}, pictures=>[{md5=>'abc',type=>'cover'}]},
 {type=>'smarttracklist', id=>'s1', title=>'Daily', subtitle=>'Für dich', cover=>{md5=>'def',type=>'artist'}},
 {type=>'album', id=>'302', title=>'Album X', data=>{ART_NAME=>'Y'}, pictures=>[{md5=>'ggg',type=>'cover'}]},
 {type=>'channel', id=>'c', title=>'skip'} ]}]) }
sub _mixes { $_[1]->([{id=>7,title=>'Mixtrack',artist=>{name=>'A'},album=>'Alb',duration=>200,cover=>'https://x/c.jpg'}]) }
sub _smart { _mixes(@_) }
1;

package Slim::Utils::Cache; our %C; sub new { bless {}, shift } sub get { $C{$_[1]} } sub set { $C{$_[1]}=$_[2] } 1;

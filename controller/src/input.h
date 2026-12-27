#pragma once
struct Hand {
  int bright=0, dim=0, zero=0, sign=1, tilt=0, light=0;
  bool calibrated=false, covered=false;
  void rest(int a,int x){bright=light=a; zero=x; tilt=0; calibrated=false; covered=false;}
  bool shade(int a,int right){
    dim=a; sign=right<zero ? -1:1;
    int gap=bright-dim;
    calibrated=(gap>=30||gap<=-30);
    return calibrated;
  }
  void sample(int a,int x){
    light=(light+a*3)/4;
    int gap=bright-dim;
    if(calibrated){
      int strength=100*(bright-light)/gap;
      if(strength>=65)covered=true;
      if(strength<=35)covered=false;
    }
    int v=sign*(x-zero);
    tilt=(tilt*2+v)/3;
  }
  int dir()const{return tilt>95?1:(tilt< -95?-1:0);}
};

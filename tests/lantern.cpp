// 50 Hz synthetic sensor traces using the same input filter as the board.
// This desktop test never opens a serial port or flashes a device.
#include <iostream>
#include "../controller/src/input.h"
int main() {
  for (int polarity : {-1,1}) for (int tilt : {-1,1})
    for (int gap : {48,120,450}) for (int pass=0; pass<12; ++pass) {
      Hand h;
      h.rest(500,60);
      h.shade(500+polarity*gap,60+tilt*300);
      unsigned seed=pass+2;
      auto emit=[&](int n,int shadow,int direction) {
        for(int i=0;i<n;++i){
          seed=1664525u*seed+1013904223u;
          int x=60+tilt*230*direction+int(seed%71)-35;
          int a=500+polarity*shadow*gap/100+int((seed>>8)%13)-6;
          h.sample(a,x);
          if((seed>>16)%19==0) continue; // dropped sample
          std::cout<<"MC1,1,"<<int(h.covered)<<","<<h.dir()<<","<<a<<"\n";
        }
      };
      emit(40,0,0);emit(45,100,0);
      for(int side : {-1,1,0}){
        emit(12,100,side);
        for(int j=0;j<15;j++)emit(1,100-j*3,side);
        emit(42,50,side);
        emit(28,0,0);
      }
      std::cout<<"END\n";
    }
}

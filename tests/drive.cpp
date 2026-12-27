#include <iostream>
#include "../controller/src/input.h"
int main(){
  int lightSign,axisSign;
  while(std::cin>>lightSign>>axisSign){
    Hand h;h.rest(500,60);h.shade(500+lightSign*300,60+axisSign*300);
    int c,d;
    while(std::cin>>c>>d&&c>=0){
      h.sample(500+c*lightSign*300,60+axisSign*d*300);
      std::cout<<(int)h.covered<<" "<<h.dir()<<"\n";
    }
  }
}

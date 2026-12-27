#include <initializer_list>
#include "src/input.h"
#include <cassert>
#include <cstdio>
int main(){
 for(int sign:{-1,1})for(int rev:{-1,1}){
    Hand h;h.rest(500,60);assert(h.shade(500+sign*300,60+rev*300));
    for(int n=0;n<20;n++){
      h.sample(500+sign*280,60+rev*300);assert(h.covered);
      h.sample(500+sign*171,60+rev*300);assert(h.covered&&h.dir()==1);
      for(int k=0;k<8;k++)h.sample(520,60-rev*300);
      assert(!h.covered&&h.dir()==-1);
      for(int k=0;k<8;k++)h.sample(502,60);
      assert(h.dir()==0);
    }
    h.rest(10,0);assert(!h.shade(8,200));h.sample(8,200);assert(!h.covered);
 }
 puts("Synthetic input: 80 cover/release cycles + dim fallback OK");
}

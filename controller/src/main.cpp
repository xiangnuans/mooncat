#include <Arduino.h>
#include <Wire.h>
#include <LIS3DHTR.h>
#include "input.h"

LIS3DHTR<TwoWire> imu;
Hand hand;
bool ok, wasB, wasC, ready;
uint32_t previous;
int axis(){return ok ? int(1000.0f*imu.getAccelerationX()) : 0;}
void setup(){
  Serial.begin(115200);
  pinMode(WIO_LIGHT,INPUT);
  pinMode(WIO_KEY_A,INPUT_PULLUP);
  pinMode(WIO_KEY_B,INPUT_PULLUP);
  pinMode(WIO_KEY_C,INPUT_PULLUP);
  imu.begin(Wire1);delay(100);
  ok=bool(imu);
  if(ok){imu.setOutputDataRate(LIS3DHTR_DATARATE_50HZ);imu.setFullScaleRange(LIS3DHTR_RANGE_2G);}
  hand.rest(analogRead(WIO_LIGHT),axis());
}
void loop(){
  auto now=millis();
  if(uint32_t(now-previous)<20)return;
  previous=now;
  int a=analogRead(WIO_LIGHT),x=axis();
  bool b=!digitalRead(WIO_KEY_B),c=!digitalRead(WIO_KEY_C);
  if(b&&!wasB){hand.rest(a,x);ready=false;}
  if(c&&!wasC){hand.shade(a,x);ready=abs(x-hand.zero)>95&&ok;}
  wasC=c;wasB=b;
  hand.sample(a,x);
  if(!Serial)return;
  // 0 = rest, 1 = calibrated, 2 = use A in dim light, 3 = missing IMU
  int state=!ok?3:(!ready?0:(hand.calibrated?1:2));
  Serial.print("MC1,");Serial.print(state);Serial.print(',');
  Serial.print(int(ready&&(hand.covered||!digitalRead(WIO_KEY_A))));Serial.print(',');
  Serial.print(ready?hand.dir():0);Serial.print(',');Serial.println(a);
}

#include <DHT.h>
#include "temp.h"


const int DHT_PIN = 4;
#define DHT_TYPE DHT22;

static DHT dht(DHT_PIN, DHT_TYPE);

void tempInit() {
  dht.begin();
}

float tempLire() {
  return dht.readTemperature();
}
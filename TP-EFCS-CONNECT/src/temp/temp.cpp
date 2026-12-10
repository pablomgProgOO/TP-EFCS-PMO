#include <DHT.h>
#include "temp/temp.h"


const int DHT_PIN = 4;
const uint8_t DHT_TYPE = DHT22;

static DHT dht(DHT_PIN, DHT_TYPE);

void tempInit() {
  dht.begin();
}

float tempLire() {
  float temperature = dht.readTemperature();
  if (isnan(temperature)) {
    Serial.println("Erreur de lecture du capteur DHT22");
    return NAN;
  }
  return temperature;
}
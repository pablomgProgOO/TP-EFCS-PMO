#pragma once
#include <Arduino.h>

const int WHITE_LED = 18;
const int GREEN_LED = 19;
const int RED_LED = 23;
const unsigned long LED_BLINK_INTERVAL_MS = 250;

void setupLed();
void whiteLedOn();
void greenLedOn();
void redLedOn();
void blinkRedLed(int numBlinks);
void redLedOff();
void greenLedOff();
void whiteLedOff();
void updateLedBlink();

// DEL rouge = DEL 2 (coffre fermé / alerte).
// État de base : celui qu'elle reprend quand elle ne clignote pas (allumée si le coffre est fermé).
void setRedLedBase(bool on);
// Clignotement continu pendant une alerte de température
void startRedLedAlert();
void stopRedLedAlert();
// Vrai pendant une séquence blinkRedLed(n)
bool redLedBlinking();
 
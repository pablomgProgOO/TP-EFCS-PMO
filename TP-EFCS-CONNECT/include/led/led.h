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
 
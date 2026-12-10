#pragma once
#include <Arduino.h>

// DEL 1 = verte (coffre ouvert), DEL 2 = rouge (coffre fermé / alerte), DEL 3 = blanche (coffre jumelé)
const int GREEN_LED_PIN = 19;
const int RED_LED_PIN = 23;
const int WHITE_LED_PIN = 18;

const unsigned long LED_BLINK_INTERVAL_MS = 250;

void setupLed();

// DEL 1 et DEL 3 : simplement allumées ou éteintes
void setGreenLed(bool on);
void setWhiteLed(bool on);

// DEL 2 : état normal, celui qu'elle reprend quand elle ne clignote pas
// (true si le coffre est fermé)
void setRedLedBase(bool on);

// DEL 2 : clignote numBlinks fois, puis revient à son état normal
void blinkRedLed(int numBlinks);

// DEL 2 : clignote sans arrêt pendant une alerte de température
void startRedLedAlert();
void stopRedLedAlert();

// Vrai pendant une séquence blinkRedLed(n)
bool redLedBlinking();

// À appeler à chaque passage dans loop() : fait clignoter la DEL 2
void updateLedBlink();

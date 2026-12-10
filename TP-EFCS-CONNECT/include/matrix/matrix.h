#pragma once
#include <Arduino.h>
#include <Adafruit_NeoMatrix.h>

const int MATRIX_PIN = 27;
const int MATRIX_BRIGHTNESS = 20;   // luminosité limitée : 64 DELs consomment beaucoup de courant
const unsigned long MATRIX_BLINK_INTERVAL_MS = 250;

void setupMatrix();

// À appeler à chaque passage dans loop() : fait avancer le clignotement
void updateMatrix();

// Couleur fixe
void matrixGreen();
void matrixRed();
void matrixClear();

// Clignote n fois avec la couleur donnée, puis s'éteint
void matrixBlinkN(uint16_t color, int n);

// Vrai quand le clignotement de matrixBlinkN est terminé
bool matrixAnimationFinished();

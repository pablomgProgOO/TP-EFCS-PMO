#pragma once
#include <Arduino.h>
#include <Adafruit_NeoMatrix.h>

const int MATRIX_PIN = 27;
const int BRIGHTNESS = 20;   // luminosité limitée : 64 DELs consomment beaucoup de courant
const unsigned long BLINK_INTERVAL_MS = 250;

enum class MatrixMode {
    FIXED,
    BLINKING_N
};

void setupMatrix();
void updateMatrix();   // à appeler à chaque passage dans loop()

void matrixFixed(uint16_t color);
void matrixBlinkN(uint16_t color, int n);   // n clignotements, puis matrice éteinte
bool matrixAnimationFinished();

void matrixGreen();
void matrixRed();
void matrixClear();

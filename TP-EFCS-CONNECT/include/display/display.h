#pragma once

#include <Arduino.h>
#include <TM1637Display.h>

// Broches de l'afficheur 4 chiffres TM1637
const int CLK_PIN = 16;
const int DIO_PIN = 17;

const int DISPLAY_BRIGHTNESS = 7;   // de 0 (faible) à 7 (maximum)

void setupDisplay();

// Affiche un chiffre (0 à 9) à une position (0 = à gauche, 3 = à droite)
void displayDigit(int digit, int position);

// Affiche "----" : coffre non enregistré
void displayDashes();

void clearDisplay();

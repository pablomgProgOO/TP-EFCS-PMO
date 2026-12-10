#pragma once
#include <Arduino.h>

// Broches des boutons (l'autre patte du bouton va au GND)
const int BUTTON_A_PIN = 25;
const int BUTTON_B_PIN = 26;

// Temps pendant lequel la lecture doit rester stable pour être acceptée (anti-rebond)
const unsigned long DEBOUNCE_MS = 50;

void setupButtons();

// À appeler à chaque passage dans loop() : surveille le bouton B
void updateButtonB();

// Retourne true une seule fois par appui
bool handleButtonAPress();
bool handleButtonBPress();

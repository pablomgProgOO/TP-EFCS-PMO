#pragma once
#include <Arduino.h>

const int BUTTON_A_PIN = 25;
const int BUTTON_B_PIN = 26;

const int DEBOUNCE_MS = 50;
const int LONG_PRESS_MS = 3000;

void setupButtons();

void updateButtonB();

bool handleButtonBLongPress();

bool handleButtonBPress();

bool handleButtonAPress();
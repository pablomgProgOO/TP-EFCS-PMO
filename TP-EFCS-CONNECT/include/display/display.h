#pragma once

#include <Arduino.h>
#include <TM1637Display.h>

const int CLK_PIN = 16;
const int DIO_PIN = 17;

void setupDisplay();
void displayDigit(int digit, int position);
void displayDashes();   // "----" : coffre non enregistré
void clearDisplay();

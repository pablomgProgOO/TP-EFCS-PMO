#include "led/led.h"

static unsigned long lastToggleTime = 0;
static bool redLedIsOn = false;
static int remainingBlinks = 0;

void setupLed() {
    pinMode(WHITE_LED, OUTPUT);
    pinMode(GREEN_LED, OUTPUT);
    pinMode(RED_LED, OUTPUT);
    digitalWrite(WHITE_LED, LOW);
    digitalWrite(GREEN_LED, LOW);
    digitalWrite(RED_LED, LOW);
    lastToggleTime = millis();
    redLedIsOn = false;
    remainingBlinks = 0;
}

void whiteLedOn() {
    digitalWrite(WHITE_LED, HIGH);
}

void greenLedOn() {
    digitalWrite(GREEN_LED, HIGH);
}

void redLedOn() {
    digitalWrite(RED_LED, HIGH);
    redLedIsOn = true;
}

void redLedOff() {
    digitalWrite(RED_LED, LOW);
    redLedIsOn = false;
}

void greenLedOff() {
    digitalWrite(GREEN_LED, LOW);
}

void whiteLedOff() {
    digitalWrite(WHITE_LED, LOW);
}

void blinkRedLed(int numBlinks) {
    if (numBlinks <= 0) {
        remainingBlinks = 0;
        redLedOff();
        return;
    }

    lastToggleTime = millis();
    remainingBlinks = numBlinks * 2;
    redLedOff();
}

void updateLedBlink() {
    if (remainingBlinks == 0 ||
        millis() - lastToggleTime < LED_BLINK_INTERVAL_MS) {
        return;
    }

    lastToggleTime = millis();
    if (redLedIsOn) {
        redLedOff();
        remainingBlinks--;
    } else {
        redLedOn();
        remainingBlinks--;
    }
}

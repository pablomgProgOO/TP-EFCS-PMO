#include "led/led.h"

static unsigned long lastToggleTime = 0;
static bool redLedIsOn = false;
static int remainingBlinks = 0;
static bool redLedBase = false;    // état suivi quand la DEL ne clignote pas
static bool redLedAlert = false;   // clignotement continu (alerte de température)

// Fin d'un clignotement : reprend l'alerte si elle est active, sinon l'état de base
static void restoreRedLed() {
    if (!redLedAlert) {
        digitalWrite(RED_LED, redLedBase ? HIGH : LOW);
        redLedIsOn = redLedBase;
    }
}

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
    // Ni séquence ni alerte : la DEL suit son état de base
    if (remainingBlinks == 0 && !redLedAlert) {
        return;
    }
    if (millis() - lastToggleTime < LED_BLINK_INTERVAL_MS) {
        return;
    }

    lastToggleTime = millis();
    if (redLedIsOn) {
        redLedOff();
    } else {
        redLedOn();
    }

    if (remainingBlinks > 0) {
        remainingBlinks--;
        if (remainingBlinks == 0) {
            restoreRedLed();   // ex. après 10 clignotements : redevient fixe
        }
    }
}

void setRedLedBase(bool on) {
    redLedBase = on;
    if (remainingBlinks == 0 && !redLedAlert) {
        restoreRedLed();
    }
}

void startRedLedAlert() {
    redLedAlert = true;
    lastToggleTime = millis();
}

void stopRedLedAlert() {
    redLedAlert = false;
    if (remainingBlinks == 0) {
        restoreRedLed();
    }
}

bool redLedBlinking() {
    return remainingBlinks > 0;
}

#include "led/led.h"

static bool redLedIsOn = false;          
static bool redLedBase = false;        
static bool alertActive = false;        
static int remainingToggles = 0;        
static unsigned long lastToggleTime = 0;

static void setRedLed(bool on) {
    digitalWrite(RED_LED_PIN, on ? HIGH : LOW);
    redLedIsOn = on;
}

// Vrai si la DEL rouge doit clignoter (séquence ou alerte)
static bool redLedShouldBlink() {
    return remainingToggles > 0 || alertActive;
}

void setupLed() {
    pinMode(GREEN_LED_PIN, OUTPUT);
    pinMode(RED_LED_PIN, OUTPUT);
    pinMode(WHITE_LED_PIN, OUTPUT);

    setGreenLed(false);
    setRedLed(false);
    setWhiteLed(false);
}

void setGreenLed(bool on) {
    digitalWrite(GREEN_LED_PIN, on ? HIGH : LOW);
}

void setWhiteLed(bool on) {
    digitalWrite(WHITE_LED_PIN, on ? HIGH : LOW);
}

void setRedLedBase(bool on) {
    redLedBase = on;

    // Si elle clignote, elle prendra ce nouvel état à la fin du clignotement
    if (!redLedShouldBlink()) {
        setRedLed(redLedBase);
    }
}

void blinkRedLed(int numBlinks) {
    if (numBlinks <= 0) {
        return;
    }

    // Un clignotement = 2 changements (allumer puis éteindre)
    remainingToggles = numBlinks * 2;
    lastToggleTime = millis();
    setRedLed(false);
}

void startRedLedAlert() {
    alertActive = true;
    lastToggleTime = millis();
}

void stopRedLedAlert() {
    alertActive = false;

    if (!redLedShouldBlink()) {
        setRedLed(redLedBase);
    }
}

bool redLedBlinking() {
    return remainingToggles > 0;
}

void updateLedBlink() {
    if (!redLedShouldBlink()) {
        return;
    }

    if (millis() - lastToggleTime < LED_BLINK_INTERVAL_MS) {
        return;
    }

    lastToggleTime = millis();
    setRedLed(!redLedIsOn);   // allumée -> éteinte, éteinte -> allumée

    if (remainingToggles > 0) {
        remainingToggles--;

        // Fin de la séquence : la DEL reprend son état normal (sauf si une alerte continue)
        if (!redLedShouldBlink()) {
            setRedLed(redLedBase);
        }
    }
}

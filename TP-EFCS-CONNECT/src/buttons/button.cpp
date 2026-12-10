#include "buttons/button.h"

// Avec INPUT_PULLUP : HIGH = relâché, LOW = enfoncé.
struct Button {
    int pin;
    int stableState;               // dernier état accepté après l'anti-rebond
    int lastReading;               // dernière lecture brute (peut rebondir)
    unsigned long lastChangeTime;  // moment où la lecture brute a changé
};

static Button buttonA = { BUTTON_A_PIN, HIGH, HIGH, 0 };
static Button buttonB = { BUTTON_B_PIN, HIGH, HIGH, 0 };

// Vrai si B a été enfoncé et que personne ne l'a encore traité
static bool buttonBWaiting = false;

// Retourne true au moment exact où le bouton passe de relâché à enfoncé.
// La lecture doit rester identique pendant DEBOUNCE_MS pour être acceptée.
static bool wasJustPressed(Button& button) {
    int reading = digitalRead(button.pin);

    // La lecture vient de changer : on redémarre le chronomètre
    if (reading != button.lastReading) {
        button.lastReading = reading;
        button.lastChangeTime = millis();
    }

    // La lecture n'est pas encore stable assez longtemps
    if (millis() - button.lastChangeTime < DEBOUNCE_MS) {
        return false;
    }

    // Rien n'a changé depuis le dernier état accepté
    if (reading == button.stableState) {
        return false;
    }

    button.stableState = reading;
    return button.stableState == LOW;   // LOW = vient d'être enfoncé
}

void setupButtons() {
    pinMode(BUTTON_A_PIN, INPUT_PULLUP);
    pinMode(BUTTON_B_PIN, INPUT_PULLUP);
}

void updateButtonB() {
    if (wasJustPressed(buttonB)) {
        buttonBWaiting = true;
    }
}

bool handleButtonBPress() {
    if (!buttonBWaiting) {
        return false;
    }

    buttonBWaiting = false;
    Serial.println("Button B pressed");
    return true;
}

bool handleButtonAPress() {
    if (!wasJustPressed(buttonA)) {
        return false;
    }

    Serial.println("Button A pressed");
    return true;
}

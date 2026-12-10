// Machine à états reprise du TP2 (coffre-fort d'hôtel) et adaptée à l'EFCS :
#include "stateMachine/stateMachine.h"
#include "constant/constants.h"
#include "display/display.h"
#include "matrix/matrix.h"
#include "servo/servo.h"
#include "led/led.h"

static State currentState = State::NON_ENREGISTRE;

static int entryCode[CODE_LENGTH];   // chiffres déjà confirmés
static int entryDigit = 0;           // chiffre affiché en ce moment
static int entryPosition = 0;        // position du chiffre (0 = à gauche)
static unsigned long lastActivityTime = 0;

static void setStatusLeds(bool led1Ouvert, bool led2Ferme, bool led3Jumele) {
    setGreenLed(led1Ouvert);
    setRedLedBase(led2Ferme);
    setWhiteLed(led3Jumele);
}

// L'afficheur est vidé, puis le premier chiffre apparaît à gauche avec la valeur 0
static void startEntry() {
    entryDigit = 0;
    entryPosition = 0;
    lastActivityTime = millis();
    clearDisplay();
    displayDigit(entryDigit, entryPosition);
}

void enterState(State newState) {
    currentState = newState;

    switch (currentState) {
        case State::NON_ENREGISTRE:
            openServo();
            matrixClear();
            displayDashes();
            setStatusLeds(true, false, false);
            break;

        case State::OUVERT:
            openServo();
            matrixClear();
            clearDisplay();
            setStatusLeds(true, false, true);
            break;

        case State::FERME:
            closeServo();
            matrixRed();
            clearDisplay();
            setStatusLeds(false, true, true);
            break;

        case State::ANIM_ACCEPTE:
            matrixBlinkN(COLOR_GREEN, 3);
            break;

        case State::SAISIE_CODE:
            matrixGreen();
            startEntry();
            break;

        case State::ANIM_REFUS:
            clearDisplay();
            matrixBlinkN(COLOR_RED, 3);
            break;
    }
}

void startStateMachine() {
    enterState(State::NON_ENREGISTRE);
}

State getCurrentState() {
    return currentState;
}

bool isSafeClosed() {
    return currentState != State::NON_ENREGISTRE && currentState != State::OUVERT;
}

bool updateEntry(bool buttonAPressed, bool buttonBPressed) {
    // Tout appui repousse le délai d'inactivité
    if (buttonAPressed || buttonBPressed) {
        lastActivityTime = millis();
    }

    // A : chiffre suivant (après 9, on revient à 0)
    if (buttonAPressed) {
        entryDigit = (entryDigit + 1) % 10;
        displayDigit(entryDigit, entryPosition);
    }

    // B : on garde le chiffre et on passe à la position suivante
    if (buttonBPressed) {
        entryCode[entryPosition] = entryDigit;
        entryPosition++;

        if (entryPosition == CODE_LENGTH) {
            return true;   // les 4 chiffres sont saisis
        }

        entryDigit = 0;
        displayDigit(entryDigit, entryPosition);
    }

    return false;
}

bool entryMatchesCode(const String& code) {
    if (code.length() != CODE_LENGTH) {
        return false;
    }

    for (int i = 0; i < CODE_LENGTH; i++) {
        int expectedDigit = code[i] - '0';
        if (entryCode[i] != expectedDigit) {
            return false;
        }
    }
    return true;
}

bool entryTimedOut() {
    return millis() - lastActivityTime >= ENTRY_TIMEOUT_MS;
}

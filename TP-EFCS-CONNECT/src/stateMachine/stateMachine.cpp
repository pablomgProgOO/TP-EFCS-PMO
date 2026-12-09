// Machine à états reprise du TP2 (coffre-fort d'hôtel) et adaptée à l'EFCS :
// les états de programmation du code sont retirés (le code vient de Firestore),
// les états NON_ENREGISTRE, SAISIE_CODE et le délai d'inactivité sont ajoutés.
#include "stateMachine/stateMachine.h"
#include "constant/constants.h"
#include "display/display.h"
#include "matrix/matrix.h"
#include "servo/servo.h"
#include "led/led.h"

// DEL 1 = coffre ouvert, DEL 2 = coffre fermé, DEL 3 = coffre jumelé
static const int LED_OUVERT = GREEN_LED;
// DEL 2 = RED_LED : pilotée par setRedLedBase() du module led, car elle clignote aussi lors des alertes
static const int LED_JUMELE = WHITE_LED;

static State currentState = State::NON_ENREGISTRE;

static int entryDigit = 0;
static int entryPosition = 0;
static int entryCode[4] = {0, 0, 0, 0};
static unsigned long lastActivityTime = 0;

static void startEntry();

void enterState(State newState) {
    currentState = newState;

    switch (currentState) {
        case State::NON_ENREGISTRE:
            openServo();
            matrixClear();
            displayDashes();
            digitalWrite(LED_OUVERT, HIGH);
            setRedLedBase(false);   // DEL 2 : passe par le module led (elle peut clignoter)
            digitalWrite(LED_JUMELE, LOW);
            break;

        case State::OUVERT:
            openServo();
            matrixClear();
            clearDisplay();
            digitalWrite(LED_OUVERT, HIGH);
            setRedLedBase(false);
            digitalWrite(LED_JUMELE, HIGH);
            break;

        case State::FERME:
            closeServo();
            matrixRed();
            clearDisplay();
            digitalWrite(LED_OUVERT, LOW);
            setRedLedBase(true);
            digitalWrite(LED_JUMELE, HIGH);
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
    entryDigit = 0;
    entryPosition = 0;
    for (int i = 0; i < 4; i++) {
        entryCode[i] = 0;
    }
    enterState(State::NON_ENREGISTRE);
}

State getCurrentState() {
    return currentState;
}

bool isSafeClosed() {
    return currentState != State::NON_ENREGISTRE && currentState != State::OUVERT;
}

// L'afficheur est vide, puis le premier chiffre apparaît à gauche avec la valeur 0
static void startEntry() {
    entryDigit = 0;
    entryPosition = 0;
    lastActivityTime = millis();
    clearDisplay();
    displayDigit(entryDigit, entryPosition);
}

bool updateEntry(bool buttonAPressed, bool buttonBPressed) {
    if (buttonAPressed || buttonBPressed) {
        lastActivityTime = millis();   // tout appui repousse le délai d'inactivité
    }

    if (buttonAPressed) {
        entryDigit = (entryDigit + 1) % 10;   // après 9, on revient à 0
        displayDigit(entryDigit, entryPosition);
    }

    if (buttonBPressed) {
        entryCode[entryPosition] = entryDigit;
        entryPosition++;

        if (entryPosition == 4) {
            return true;
        }

        entryDigit = 0;
        displayDigit(entryDigit, entryPosition);
    }

    return false;
}

bool entryMatchesCode(const String& code) {
    if (code.length() != 4) {
        return false;
    }
    for (int i = 0; i < 4; i++) {
        if (entryCode[i] != code[i] - '0') {
            return false;
        }
    }
    return true;
}

bool entryTimedOut() {
    return millis() - lastActivityTime >= ENTRY_TIMEOUT_MS;
}

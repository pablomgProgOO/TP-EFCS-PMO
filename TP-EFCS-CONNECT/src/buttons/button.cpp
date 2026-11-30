#include "buttons/button.h"

static int buttonAState = HIGH;
static int lastButtonAState = HIGH;
static unsigned long lastButtonATime = 0;

static int buttonBState = HIGH;
static int lastButtonBState = HIGH;
static unsigned long lastButtonBTime = 0;
static unsigned long buttonBPressStartTime = 0;
static bool buttonBLongPressTriggered = false;
static bool buttonBLongPressPending = false;
static bool buttonBShortPressPending = false;

void setupButtons() {
    pinMode(BUTTON_A_PIN, INPUT_PULLUP);
    pinMode(BUTTON_B_PIN, INPUT_PULLUP);

    buttonBState = digitalRead(BUTTON_B_PIN);
    lastButtonBState = buttonBState;
    lastButtonBTime = millis();
}

void updateButtonB() {
    int currentButtonBState = digitalRead(BUTTON_B_PIN);

    if (currentButtonBState != lastButtonBState) {
        lastButtonBState = currentButtonBState;
        lastButtonBTime = millis();
    }

    if ((millis() - lastButtonBTime) > DEBOUNCE_MS &&
        currentButtonBState != buttonBState) {
        buttonBState = currentButtonBState;

        if (buttonBState == LOW) {
            buttonBPressStartTime = millis();
            buttonBLongPressTriggered = false;
        } else if (!buttonBLongPressTriggered) {
            buttonBShortPressPending = true;
        }
    }

    if (buttonBState == LOW &&
        !buttonBLongPressTriggered &&
        millis() - buttonBPressStartTime >= LONG_PRESS_MS) {
        buttonBLongPressTriggered = true;
        buttonBLongPressPending = true;
    }
}

bool handleButtonBLongPress() {
    if (buttonBLongPressPending) {
        buttonBLongPressPending = false;
        Serial.println("Button B long pressed");
        return true;
    }

    return false;
}

bool handleButtonBPress() {
    if (buttonBShortPressPending) {
        buttonBShortPressPending = false;
        Serial.println("Button B pressed");
        return true;
    }

    return false;
}

bool handleButtonAPress() {
    int currentButtonAState = digitalRead(BUTTON_A_PIN);
    if (currentButtonAState != lastButtonAState) {
        lastButtonAState = currentButtonAState;
        lastButtonATime = millis();
    }
    if ((millis() - lastButtonATime) > DEBOUNCE_MS && currentButtonAState != buttonAState) {
        buttonAState = currentButtonAState;
        if(buttonAState == LOW) {
            Serial.println("Button A pressed");
            return true;
        }
    }
    return false;
}
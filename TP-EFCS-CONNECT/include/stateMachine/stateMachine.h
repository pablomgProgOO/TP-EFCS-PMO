#pragma once

#include <Arduino.h>
#include "stateMachine/state.h"

const int CODE_LENGTH = 4;                   // nombre de chiffres du code
const unsigned long ENTRY_TIMEOUT_MS = 5000; // délai d'inactivité pendant la saisie

// Démarre dans l'état NON_ENREGISTRE
void startStateMachine();

State getCurrentState();

// Change d'état et met à jour le matériel (servo, DEL, matrice, afficheur)
void enterState(State newState);

// Saisie du code (comme au TP2) : A fait défiler le chiffre, B le confirme.
// Retourne true quand les 4 chiffres ont été confirmés.
bool updateEntry(bool buttonAPressed, bool buttonBPressed);

// Compare le code saisi au code lu dans Firestore (ex. "2705")
bool entryMatchesCode(const String& code);

// Vrai si aucun bouton n'a été enfoncé depuis ENTRY_TIMEOUT_MS pendant la saisie
bool entryTimedOut();

// Vrai si le servo est à 180° (fermé, en animation ou en saisie)
bool isSafeClosed();

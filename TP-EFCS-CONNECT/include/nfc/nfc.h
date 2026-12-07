#pragma once
#include <Arduino.h>

// Si le PN532 n'est pas détecté, affiche une erreur sans bloquer le démarrage du coffre
void nfcInit();
// Retourne true si un badge a été lu ; uidHex reçoit l'UID en hexadécimal majuscule (ex. DA9E2607)
bool nfcLireUid(String &uidHex);

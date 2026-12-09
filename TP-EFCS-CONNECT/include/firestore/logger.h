#pragma once

#include <Arduino.h>

// Types d'événements de la collection "evenements" (section 3.2 de l'énoncé)
constexpr const char* EVENT_OUVERTURE = "OUVERTURE";          // avec badge
constexpr const char* EVENT_FERMETURE = "FERMETURE";
constexpr const char* EVENT_BADGE_INCONNU = "BADGE_INCONNU";  // avec badge
constexpr const char* EVENT_BADGE_REFUSE = "BADGE_REFUSE";    // avec badge
constexpr const char* EVENT_CODE_ERRONE = "CODE_ERRONE";      // avec badge
constexpr const char* EVENT_TEMP_ALERTE = "TEMP_ALERTE";
constexpr const char* EVENT_MOUVEMENT = "MOUVEMENT";

// Ajoute un nouveau document horodaté dans la collection "evenements".
// badge : UID du badge en hexadécimal majuscule, ou nullptr si l'événement n'en implique pas.
// Retourne true si l'écriture a réussi.
// Le code d'ouverture n'est JAMAIS envoyé ni affiché.
bool logEvent(const char* type, const char* badge = nullptr);

// Ajoute un nouveau document horodaté dans la collection "mesures".
bool logMesure(float temperature);

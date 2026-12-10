#pragma once

#include <Arduino.h>

// Configuration du coffre lue dans coffres/{ID_COFFRE}
struct CoffreConfig {
    String code;     // code d'ouverture à 4 chiffres (ne jamais l'afficher)
    float tempMin;
    float tempMax;
};

// Résultat de la lecture d'un document
enum class ReadResult {
    FOUND,       // document trouvé et lu
    NOT_FOUND,   // le document n'existe pas (HTTP 404)
    ERROR        // erreur réseau ou document mal formé : on garde l'ancienne configuration
};

// Ce qu'on décide pour un badge présenté au lecteur
enum class BadgeStatus {
    AUTORISE,    // badge actif et ce coffre est dans sa liste "coffres"
    INCONNU,     // badges/{uid} n'existe pas
    REFUSE,      // badge inactif ou non autorisé pour ce coffre
    ERREUR       // lecture impossible (réseau) : refusé, sans événement
};

// Lit coffres/{ID_COFFRE}. Si le résultat est FOUND, config est mise à jour.
ReadResult readCoffre(CoffreConfig& config);

// Lit badges/{uid} et vérifie s'il peut ouvrir ce coffre.
BadgeStatus readBadge(const String& uid);

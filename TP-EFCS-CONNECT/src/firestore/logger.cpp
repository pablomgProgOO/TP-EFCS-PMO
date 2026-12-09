// Repris du TP2 (coffre-fort d'hôtel), adapté à l'EFCS :
// identifiant du coffre lu dans secrets.h et ajout du champ "badge".
#include "firestore/logger.h"
#include "firestore/auth.h"
#include "secrets.h"
#include <time.h>

// Nom de la collection Firestore qui sert de journal
static const char* COLLECTION_ID = "evenements";

// Construit l'heure actuelle au format RFC3339 en UTC, ex. "2026-11-22T19:32:07Z".
// Firestore exige l'UTC (le "Z" final) : l'application reconvertit ensuite dans le fuseau local.
// Utiliser l'heure locale avec un "Z" décalerait l'horodatage de 5 heures.
static bool buildUtcTimestamp(char* buffer, size_t size) {
    time_t now = time(nullptr);   // secondes depuis 1970 (UTC), fournies par le NTP

    // Si l'heure n'a pas encore été synchronisée, time() retourne une valeur proche de 0 (année 1970)
    if (now < 1700000000) {
        return false;
    }

    struct tm utc;
    gmtime_r(&now, &utc);   // conversion en UTC (et non en heure locale)
    strftime(buffer, size, "%Y-%m-%dT%H:%M:%SZ", &utc);
    return true;
}

bool logEvent(const char* type, const char* badge) {
    if (!Firebase.ready()) {
        Serial.println("Firestore : token non pret, evenement non journalise");
        return false;
    }

    char timestamp[25];
    if (!buildUtcTimestamp(timestamp, sizeof(timestamp))) {
        Serial.println("Firestore : heure NTP non synchronisee, evenement non journalise");
        return false;
    }

    // Chaque champ Firestore est décrit avec son type : fields/<nom>/<type>Value
    FirebaseJson content;
    content.set("fields/type/stringValue", type);
    content.set("fields/coffre/stringValue", ID_COFFRE);
    content.set("fields/horodatage/timestampValue", timestamp);
    if (badge != nullptr && badge[0] != '\0') {
        content.set("fields/badge/stringValue", badge);
    }

    // documentId vide : Firestore génère un identifiant unique,
    // donc on crée toujours un NOUVEAU document (on ne remplace jamais : c'est un journal).
    // Le dernier argument (mask = "") est obligatoire ici : sans lui, l'appel à 6 arguments
    // est ambigu avec la version (documentPath, content, mask) de createDocument.
    if (Firebase.Firestore.createDocument(&fbdo, PROJECT_ID, "", COLLECTION_ID, "", content.raw(), "")) {
        Serial.printf("Firestore : evenement %s journalise\n", type);
        return true;
    }

    Serial.printf("Firestore : erreur - %s\n", fbdo.errorReason().c_str());
    return false;
}

bool logMesure(float temperature) {
    if (!Firebase.ready()) {
        Serial.println("Firestore : token non pret, mesure non envoyee");
        return false;
    }

    char timestamp[25];
    if (!buildUtcTimestamp(timestamp, sizeof(timestamp))) {
        Serial.println("Firestore : heure NTP non synchronisee, mesure non envoyee");
        return false;
    }

    FirebaseJson content;
    content.set("fields/coffre/stringValue", ID_COFFRE);
    content.set("fields/temperature/doubleValue", temperature);
    content.set("fields/horodatage/timestampValue", timestamp);

    if (Firebase.Firestore.createDocument(&fbdo, PROJECT_ID, "", "mesures", "", content.raw(), "")) {
        Serial.printf("Firestore : mesure %.1f C envoyee\n", temperature);
        return true;
    }

    Serial.printf("Firestore : erreur - %s\n", fbdo.errorReason().c_str());
    return false;
}

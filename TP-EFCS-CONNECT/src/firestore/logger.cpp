// Repris du TP2 (coffre-fort d'hôtel), adapté à l'EFCS :
// identifiant du coffre lu dans secrets.h et ajout du champ "badge".
#include "firestore/logger.h"
#include "firestore/auth.h"
#include "secrets.h"
#include <time.h>

static const char* EVENTS_COLLECTION = "evenements";
static const char* MEASURES_COLLECTION = "mesures";

// Taille d'un horodatage "2026-11-22T19:32:07Z" + le caractère de fin
static const int TIMESTAMP_SIZE = 25;

// Construit l'heure actuelle en UTC, ex. "2026-11-22T19:32:07Z".
// Firestore exige l'UTC (le "Z" final) : l'application reconvertit ensuite en heure locale.
// Retourne false si l'heure n'a pas encore été reçue par NTP.
static bool buildUtcTimestamp(char* buffer) {
    time_t now = time(nullptr);   // secondes depuis 1970 (UTC)

    // Avant la synchronisation NTP, l'heure est proche de 0 (année 1970)
    if (now < 1700000000) {
        return false;
    }

    struct tm utc;
    gmtime_r(&now, &utc);   // conversion en UTC (et non en heure locale)
    strftime(buffer, TIMESTAMP_SIZE, "%Y-%m-%dT%H:%M:%SZ", &utc);
    return true;
}

// Vérifie qu'on peut écrire (jeton prêt, heure connue) et remplit l'horodatage
static bool prepareWrite(char* timestamp) {
    if (!Firebase.ready()) {
        Serial.println("Firestore : token non pret, ecriture annulee");
        return false;
    }

    if (!buildUtcTimestamp(timestamp)) {
        Serial.println("Firestore : heure NTP non synchronisee, ecriture annulee");
        return false;
    }

    return true;
}

// Crée un NOUVEAU document dans la collection (on ne remplace jamais : c'est un journal).
static bool addDocument(const char* collection, FirebaseJson& content) {
    if (Firebase.Firestore.createDocument(&fbdo, PROJECT_ID, "", collection, "", content.raw(), "")) {
        return true;
    }

    Serial.printf("Firestore : erreur - %s\n", fbdo.errorReason().c_str());
    return false;
}

bool logEvent(const char* type, const char* badge) {
    char timestamp[TIMESTAMP_SIZE];
    if (!prepareWrite(timestamp)) {
        return false;
    }

    // Chaque champ Firestore indique son type : fields/<nom>/<type>Value
    FirebaseJson content;
    content.set("fields/type/stringValue", type);
    content.set("fields/coffre/stringValue", ID_COFFRE);
    content.set("fields/horodatage/timestampValue", timestamp);

    bool hasBadge = badge != nullptr && badge[0] != '\0';
    if (hasBadge) {
        content.set("fields/badge/stringValue", badge);
    }

    if (!addDocument(EVENTS_COLLECTION, content)) {
        return false;
    }

    Serial.printf("Firestore : evenement %s journalise\n", type);
    return true;
}

bool logMesure(float temperature) {
    char timestamp[TIMESTAMP_SIZE];
    if (!prepareWrite(timestamp)) {
        return false;
    }

    FirebaseJson content;
    content.set("fields/coffre/stringValue", ID_COFFRE);
    content.set("fields/temperature/doubleValue", temperature);
    content.set("fields/horodatage/timestampValue", timestamp);

    if (!addDocument(MEASURES_COLLECTION, content)) {
        return false;
    }

    Serial.printf("Firestore : mesure %.1f C envoyee\n", temperature);
    return true;
}

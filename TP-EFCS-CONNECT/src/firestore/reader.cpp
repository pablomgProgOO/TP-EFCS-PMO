#include "firestore/reader.h"
#include "firestore/auth.h"
#include "secrets.h"

// Le document Firestore est renvoyé en JSON (API REST) :
// { "fields": { "code": { "stringValue": "2705" }, "tempMin": { "integerValue": "15" }, ... } }

// Lit un champ numérique : l'application peut l'avoir enregistré en entier
// (integerValue, renvoyé sous forme de texte "15") ou en décimal (doubleValue).
static bool readNumber(FirebaseJson& json, const String& field, float& value) {
    FirebaseJsonData data;
    json.get(data, "fields/" + field + "/doubleValue");
    if (!data.success) {
        json.get(data, "fields/" + field + "/integerValue");
    }
    if (!data.success) {
        return false;
    }
    value = data.to<String>().toFloat();
    return true;
}

// Lit un document. Retourne NOT_FOUND si Firestore répond 404.
static ReadResult getDocument(const String& path, FirebaseJson& json) {
    if (!Firebase.ready()) {
        Serial.println("Firestore : token non pret, lecture impossible");
        return ReadResult::ERROR;
    }

    if (!Firebase.Firestore.getDocument(&fbdo, PROJECT_ID, "", path.c_str(), "")) {
        if (fbdo.httpCode() == 404) {
            return ReadResult::NOT_FOUND;
        }
        Serial.printf("Firestore : erreur de lecture de %s - %s\n", path.c_str(), fbdo.errorReason().c_str());
        return ReadResult::ERROR;
    }

    json.setJsonData(fbdo.payload());
    return ReadResult::FOUND;
}

ReadResult readCoffre(CoffreConfig& config) {
    FirebaseJson json;
    const ReadResult result = getDocument(String("coffres/") + ID_COFFRE, json);
    if (result != ReadResult::FOUND) {
        return result;
    }

    FirebaseJsonData data;
    json.get(data, "fields/code/stringValue");
    if (!data.success) {
        Serial.println("Firestore : champ 'code' absent du coffre");
        return ReadResult::ERROR;
    }
    const String code = data.to<String>();

    float tempMin = 0;
    float tempMax = 0;
    if (!readNumber(json, "tempMin", tempMin) || !readNumber(json, "tempMax", tempMax)) {
        Serial.println("Firestore : limites de temperature absentes du coffre");
        return ReadResult::ERROR;
    }

    config.code = code;
    config.tempMin = tempMin;
    config.tempMax = tempMax;
    // Le code n'est jamais affiché dans le moniteur série
    Serial.printf("Coffre lu : limites %.1f a %.1f C\n", tempMin, tempMax);
    return ReadResult::FOUND;
}

BadgeStatus readBadge(const String& uid) {
    FirebaseJson json;
    const ReadResult result = getDocument("badges/" + uid, json);
    if (result == ReadResult::NOT_FOUND) {
        return BadgeStatus::INCONNU;
    }
    if (result == ReadResult::ERROR) {
        return BadgeStatus::ERREUR;
    }

    // Un badge inactif est refusé partout
    FirebaseJsonData data;
    json.get(data, "fields/actif/booleanValue");
    if (!data.success || !data.to<bool>()) {
        return BadgeStatus::REFUSE;
    }

    // Parcourt la liste "coffres" jusqu'à trouver ce coffre
    for (int i = 0;; i++) {
        json.get(data, "fields/coffres/arrayValue/values/[" + String(i) + "]/stringValue");
        if (!data.success) {
            break;   // fin de la liste
        }
        if (data.to<String>() == ID_COFFRE) {
            return BadgeStatus::AUTORISE;
        }
    }
    return BadgeStatus::REFUSE;
}

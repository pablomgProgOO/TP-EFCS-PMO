#include "firestore/reader.h"
#include "firestore/auth.h"
#include "secrets.h"

// Lit un champ texte. Retourne false s'il est absent.
static bool readText(FirebaseJson& json, const String& field, String& value) {
    FirebaseJsonData data;
    json.get(data, "fields/" + field + "/stringValue");
    if (!data.success) {
        return false;
    }

    value = data.to<String>();
    return true;
}

// Lit un champ numérique. L'application peut l'avoir enregistré
// en décimal (doubleValue) ou en entier (integerValue, envoyé comme du texte "15").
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

// Télécharge un document (ex. "badges/04A1B2C3") dans json
static ReadResult getDocument(const String& path, FirebaseJson& json) {
    if (!Firebase.ready()) {
        Serial.println("Firestore : token non pret, lecture impossible");
        return ReadResult::ERROR;
    }

    bool success = Firebase.Firestore.getDocument(&fbdo, PROJECT_ID, "", path.c_str(), "");
    if (!success) {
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
    ReadResult result = getDocument(String("coffres/") + ID_COFFRE, json);
    if (result != ReadResult::FOUND) {
        return result;
    }

    String code;
    if (!readText(json, "code", code)) {
        Serial.println("Firestore : champ 'code' absent du coffre");
        return ReadResult::ERROR;
    }

    float tempMin = 0;
    float tempMax = 0;
    if (!readNumber(json, "tempMin", tempMin) || !readNumber(json, "tempMax", tempMax)) {
        Serial.println("Firestore : limites de temperature absentes du coffre");
        return ReadResult::ERROR;
    }

    // Tout est valide : on remplace l'ancienne configuration
    config.code = code;
    config.tempMin = tempMin;
    config.tempMax = tempMax;

    // Le code n'est jamais affiché dans le moniteur série
    Serial.printf("Coffre lu : limites %.1f a %.1f C\n", tempMin, tempMax);
    return ReadResult::FOUND;
}

// Vrai si ID_COFFRE se trouve dans la liste "coffres" du badge
static bool badgeOpensThisCoffre(FirebaseJson& json) {
    FirebaseJsonData data;
    int index = 0;

    while (true) {
        String path = "fields/coffres/arrayValue/values/[" + String(index) + "]/stringValue";
        json.get(data, path);

        if (!data.success) {
            return false;   // fin de la liste : coffre non trouvé
        }
        if (data.to<String>() == ID_COFFRE) {
            return true;
        }
        index++;
    }
}

BadgeStatus readBadge(const String& uid) {
    FirebaseJson json;
    ReadResult result = getDocument("badges/" + uid, json);

    if (result == ReadResult::NOT_FOUND) {
        return BadgeStatus::INCONNU;
    }
    if (result == ReadResult::ERROR) {
        return BadgeStatus::ERREUR;
    }

    // Un badge inactif est refusé partout
    FirebaseJsonData data;
    json.get(data, "fields/actif/booleanValue");
    bool isActive = data.success && data.to<bool>();
    if (!isActive) {
        return BadgeStatus::REFUSE;
    }

    if (badgeOpensThisCoffre(json)) {
        return BadgeStatus::AUTORISE;
    }
    return BadgeStatus::REFUSE;
}

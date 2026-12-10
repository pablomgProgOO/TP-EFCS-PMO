#include "firestore/auth.h"
#include "secrets.h"
// Contient des définitions de fonctions : à inclure dans UN SEUL .cpp
#include "addons/TokenHelper.h"

static FirebaseAuth auth;
static FirebaseConfig config;
FirebaseData fbdo;   // partagé avec les autres fichiers (voir auth.h)

void connectToFirebase() {
    config.api_key = API_KEY;
    config.token_status_callback = tokenStatusCallback;   // affiche l'état du jeton

    // Inscription anonyme : courriel et mot de passe vides
    if (Firebase.signUp(&config, &auth, "", "")) {
        Serial.println("Inscription anonyme OK");
    } else {
        Serial.printf("Erreur signUp : %s\n", config.signer.signupError.message.c_str());
    }

    Firebase.begin(&config, &auth);
    Firebase.reconnectWiFi(true);

    // On attend que le jeton soit prêt avant d'utiliser Firestore
    while (!Firebase.ready()) {
        delay(300);
    }
    Serial.println("Connected to Firebase");
}

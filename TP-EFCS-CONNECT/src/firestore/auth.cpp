#include "firestore/auth.h"
#include "secrets.h"
// Contient des définitions de fonctions : à inclure dans UN SEUL .cpp
#include "addons/TokenHelper.h"

FirebaseAuth auth;
FirebaseConfig config;
FirebaseData fbdo;

void connectToFirebase()
{
    config.api_key = API_KEY;
    config.token_status_callback = tokenStatusCallback;

    // Authentification anonyme : email et mot de passe vides
    if (Firebase.signUp(&config, &auth, "", ""))
    {
        Serial.println("Inscription anonyme OK");
    }
    else
    {
        Serial.printf("Erreur signUp: %s\n", config.signer.signupError.message.c_str());
    }

    Firebase.begin(&config, &auth);
    Firebase.reconnectWiFi(true);

    // Attendre que le token soit prêt avant d'utiliser Firestore
    while (!Firebase.ready())
    {
        delay(300);
    }
    Serial.println("Connected to Firebase");
}

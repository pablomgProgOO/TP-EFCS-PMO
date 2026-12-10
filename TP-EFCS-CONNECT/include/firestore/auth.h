#pragma once

#include <Arduino.h>
#include <Firebase_ESP_Client.h>

// Objet qui transporte les requêtes Firestore.
// Créé dans auth.cpp, puis utilisé par logger.cpp et reader.cpp.
extern FirebaseData fbdo;

// Connexion anonyme à Firebase (bloquant : attend que le jeton soit prêt)
void connectToFirebase();

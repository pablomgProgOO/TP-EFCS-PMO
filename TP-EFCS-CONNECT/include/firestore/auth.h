#pragma once

#include <Arduino.h>
#include <Firebase_ESP_Client.h>

// Objet de requête Firebase, défini dans auth.cpp et partagé avec les autres modules Firestore
extern FirebaseData fbdo;

void connectToFirebase();

#pragma once

// Mode d'emploi :
//   1. Copier ce fichier et le renommer secrets.h (dans le même dossier)
//   2. Remplacer les valeurs ci-dessous par les vraies
// secrets.h n'est jamais envoyé dans le dépôt (voir .gitignore).

// Connexion WiFi
constexpr const char* SSID = "SSID";
constexpr const char* PASSWORD = "Password";

// Projet Firebase (console Firebase > Paramètres du projet)
constexpr const char* API_KEY = "ApiKey";
constexpr const char* PROJECT_ID = "ProjectId";

// Identifiant du coffre : à saisir tel quel dans l'application (ex. coffre-alice)
constexpr const char* ID_COFFRE = "coffre-exemple";

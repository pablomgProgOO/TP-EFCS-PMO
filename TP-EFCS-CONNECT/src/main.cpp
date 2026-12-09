#include <Arduino.h>
#include <WiFi.h>
#include <time.h>
#include "secrets.h"
#include "firestore/auth.h"
#include "firestore/logger.h"
#include "firestore/reader.h"
#include "display/display.h"
#include "matrix/matrix.h"
#include "servo/servo.h"
#include "buttons/button.h"
#include "temp/temp.h"
#include "nfc/nfc.h"
#include "mouvement/mouvement.h"
#include "led/led.h"
#include "constant/constants.h"
#include "stateMachine/state.h"
#include "stateMachine/stateMachine.h"

// La poignée de main SSL de la bibliothèque Firebase (BearSSL) dépasse la pile
// par défaut de loop() (8 Ko) : "Stack canary watchpoint triggered (loopTask)".
// On l'augmente à 16 Ko.
SET_LOOP_TASK_STACK_SIZE(16 * 1024);

/*  Configuration des broches
 *  PN532 (I2C)        : SDA = IO21, SCL = IO22
 *  TM1637             : CLK = IO16, DIO = IO17
 *  Bouton A           : IO25 (INPUT_PULLUP, l'autre patte au GND)
 *  Bouton B           : IO26 (INPUT_PULLUP, l'autre patte au GND)
 *  Servomoteur        : IO13 (alimenté en 5 V)
 *  Matrice WS2812B    : IO27 (DIN)
 *  DEL 1 (ouvert)     : IO19 (verte)  - avec résistance
 *  DEL 2 (fermé)      : IO23 (rouge)  - avec résistance, clignote lors d'une alerte
 *  DEL 3 (jumelé)     : IO18 (blanche) - avec résistance
 *  DHT22 (data)       : IO4
 *  PIR HC-SR501 (OUT) : IO35 (entrée seulement, pas de pull-up interne)
 */

// Surveillance : mesure, envoi et relecture de la configuration toutes les 60 s
const unsigned long SURVEILLANCE_INTERVAL_MS = 60000;
static unsigned long lastSurveillanceTime = 0;

static String uidHex = "";        // UID du dernier badge lu (sert aussi pour les événements)
static CoffreConfig coffre;       // code et limites lus dans Firestore (le code n'est jamais affiché)
static bool coffreJumele = false; // vrai dès que coffres/{ID_COFFRE} a été trouvé
static bool alerteTemperature = false;   // vrai tant que la température est hors limites

// Événement à journaliser à la FIN de l'animation de refus (3 clignotements rouges).
// L'écriture Firestore est bloquante : faite pendant l'animation, elle la figerait.
static const char* pendingRefusEvent = nullptr;

// Connexion au WiFi (bloquant : se fait une seule fois au démarrage)
static void connectToWiFi() {
    WiFi.begin(SSID, PASSWORD);
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.println("\nWiFi connected");
    Serial.println(WiFi.localIP());
}

// Synchronisation de l'heure par NTP, fuseau de l'Est avec heure d'été.
// Nécessaire pour que l'horodatage des événements et des mesures soit exact.
static void syncTime() {
    configTzTime("EST5EDT,M3.2.0,M11.1.0", "pool.ntp.org");

    struct tm timeinfo;
    while (!getLocalTime(&timeinfo)) {
        Serial.println("Attente de l'heure NTP...");
    }
    Serial.println(&timeinfo, "Heure locale : %Y-%m-%d %H:%M:%S");
}

// Relit coffres/{ID_COFFRE} : détecte le jumelage et met à jour le code et les limites
static void relireCoffre() {
    if (readCoffre(coffre) == ReadResult::FOUND && !coffreJumele) {
        coffreJumele = true;
        Serial.println("Coffre jumele");
        if (getCurrentState() == State::NON_ENREGISTRE) {
            enterState(State::OUVERT);   // DEL 3 allumée, A peut maintenant fermer le coffre
        }
    }
}

// Mesure la température, l'envoie dans "mesures", relit la configuration
// et gère l'alerte de température (un seul TEMP_ALERTE à la sortie des limites).
static void surveillance() {
    const float temperature = tempLire();
    if (!isnan(temperature)) {
        logMesure(temperature);
    }

    relireCoffre();

    if (!coffreJumele || isnan(temperature)) {
        return;   // pas de limites connues, ou lecture du capteur ratée
    }

    const bool horsLimites = temperature < coffre.tempMin || temperature > coffre.tempMax;
    if (horsLimites && !alerteTemperature) {
        alerteTemperature = true;
        startRedLedAlert();
        logEvent(EVENT_TEMP_ALERTE);
    } else if (!horsLimites && alerteTemperature) {
        alerteTemperature = false;
        stopRedLedAlert();   // la DEL 2 reprend l'état du coffre
    }
}

// La surveillance bloque quelques secondes (écritures et lecture Firestore) :
// on la reporte pendant la saisie du code et les animations pour ne pas les figer.
static bool surveillancePossible() {
    const State state = getCurrentState();
    return state == State::NON_ENREGISTRE || state == State::OUVERT || state == State::FERME;
}

void setup() {
    Serial.begin(115200);

    // Matériel d'abord : le coffre est ouvert dès le démarrage
    setupButtons();
    setupDisplay();
    setupMatrix();
    //setupServo();
    setupLed();
    tempInit();
    mouvementInit();
    nfcInit();
    startStateMachine();   // NON_ENREGISTRE : servo ouvert, DEL 1, "----"

    // Réseau ensuite : WiFi, puis heure NTP, puis Firebase
    connectToWiFi();
    syncTime();
    connectToFirebase();

    // Première lecture de coffres/{ID_COFFRE} : OUVERT s'il existe, sinon reste NON_ENREGISTRE
    surveillance();
    lastSurveillanceTime = millis();
}

void loop() {
    updateMatrix();
    updateLedBlink();
    updateButtonB();
    const bool buttonAPressed = handleButtonAPress();
    const bool buttonBPressed = handleButtonBPress();

    switch (getCurrentState()) {
        case State::NON_ENREGISTRE:
            // A : aucun effet. Le passage à OUVERT se fera à la relecture de coffres/{id}.
            break;

        case State::OUVERT:
            if (buttonAPressed) {
                enterState(State::FERME);       // actions visibles d'abord (servo, DEL, matrice)
                logEvent(EVENT_FERMETURE);      // puis l'écriture Firestore (lente)
            }
            break;

        case State::FERME:
            // Le lecteur NFC (jusqu'à 100 ms) n'est interrogé que dans cet état
            if (nfcLireUid(uidHex)) {
                Serial.println("Badge : " + uidHex);
                // Le document est relu à chaque présentation : une modification dans l'application
                // s'applique immédiatement
                switch (readBadge(uidHex)) {
                    case BadgeStatus::AUTORISE:
                        relireCoffre();   // code à jour avant la saisie
                        enterState(State::ANIM_ACCEPTE);
                        break;
                    case BadgeStatus::INCONNU:
                        pendingRefusEvent = EVENT_BADGE_INCONNU;   // journalisé à la fin de l'animation
                        enterState(State::ANIM_REFUS);
                        break;
                    case BadgeStatus::REFUSE:
                        pendingRefusEvent = EVENT_BADGE_REFUSE;
                        enterState(State::ANIM_REFUS);
                        break;
                    case BadgeStatus::ERREUR:
                        enterState(State::ANIM_REFUS);   // lecture impossible : refusé, sans événement
                        break;
                }
            }
            break;

        case State::ANIM_ACCEPTE:
            if (matrixAnimationFinished()) {
                enterState(State::SAISIE_CODE);
            }
            break;

        case State::SAISIE_CODE:
            if (updateEntry(buttonAPressed, buttonBPressed)) {
                if (entryMatchesCode(coffre.code)) {
                    enterState(State::OUVERT);
                    logEvent(EVENT_OUVERTURE, uidHex.c_str());
                } else {
                    pendingRefusEvent = EVENT_CODE_ERRONE;   // journalisé à la fin de l'animation
                    enterState(State::ANIM_REFUS);
                }
            } else if (entryTimedOut()) {
                Serial.println("Saisie abandonnee (5 s sans appui)");
                enterState(State::FERME);   // sans événement
            }
            break;

        case State::ANIM_REFUS:
            if (matrixAnimationFinished()) {
                enterState(State::FERME);   // retour en attente d'un badge (rouge fixe)
                if (pendingRefusEvent != nullptr) {
                    logEvent(pendingRefusEvent, uidHex.c_str());
                    pendingRefusEvent = nullptr;
                }
            }
            break;
    }

    // Surveillance du mouvement, en parallèle de la machine à états.
    // Ignoré si le coffre est ouvert ou si une séquence de 10 clignotements est déjà en cours.
    if (mouvementNouveau() && isSafeClosed() && !redLedBlinking()) {
        Serial.println("Mouvement detecte !");
        blinkRedLed(10);                // clignotements d'abord
        logEvent(EVENT_MOUVEMENT);      // événement au début de la séquence
    }

    // Surveillance de la température et relecture de la configuration, toutes les 60 s
    if (millis() - lastSurveillanceTime >= SURVEILLANCE_INTERVAL_MS && surveillancePossible()) {
        lastSurveillanceTime = millis();
        surveillance();
    }
}
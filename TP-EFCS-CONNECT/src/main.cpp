#include <Arduino.h>
#include <WiFi.h>
#include <time.h>
#include "secrets.h"
#include "firestore/auth.h"
#include "display/display.h"
#include "matrix/matrix.h"
#include "servo/servo.h"
#include "buttons/button.h"
#include "temp/temp.h"
#include "nfc/nfc.h"
#include "mouvement/mouvement.h"
#include "led/led.h"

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
 *  DEL 1 / 2 / 3      : IO18 / IO19 / IO23 (avec résistances)
 *  DHT22 (data)       : IO4
 *  PIR HC-SR501 (OUT) : IO35 (entrée seulement, pas de pull-up interne)
 */
int cont = 0;
int position = 0;
String uidHex = "";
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

void setup() {
    Serial.begin(115200);

    // Matériel d'abord : le coffre est ouvert dès le démarrage
    setupButtons();
    setupDisplay();
    setupMatrix();
    //setupServo();
    displayDashes();
    setupLed();
    tempInit();
    mouvementInit();
    nfcInit();


    // Réseau ensuite : WiFi, puis heure NTP, puis Firebase
    connectToWiFi();
    syncTime();
    //connectToFirebase();
}

void loop() {
    updateMatrix();
    updateLedBlink();
    updateButtonB();
    const bool buttonAPressed = handleButtonAPress();
    const bool buttonBPressed = handleButtonBPress();
    if (buttonBPressed) {
        Serial.println("Button B short pressed");
        cont++;
    }
    if (buttonAPressed) {
        Serial.println("Button A pressed");
        position++;
    }
    displayDigit(cont % 10, position % 4);
    // N'affiche que si un badge a vraiment été lu (sinon le moniteur est inondé)
    if (nfcLireUid(uidHex)) {
        Serial.println("UID: " + uidHex);
    }
    if (mouvementNouveau()) {
        Serial.println("Mouvement detecte !");
        blinkRedLed(3);
    }
    whiteLedOn();
    greenLedOn();
}
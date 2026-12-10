#include "matrix/matrix.h"
#include "constant/constants.h"

static Adafruit_NeoMatrix matrix = Adafruit_NeoMatrix(8, 8, MATRIX_PIN,
    NEO_MATRIX_TOP + NEO_MATRIX_LEFT + NEO_MATRIX_ROWS + NEO_MATRIX_ZIGZAG,
    NEO_GRB + NEO_KHZ800);

static uint16_t currentColor = COLOR_OFF;       
static bool isBlinking = false;                 
static bool isLit = false;                  
static int remainingBlinks = 0;
static unsigned long lastToggleTime = 0;

static void fillMatrix(uint16_t color) {
    matrix.fillScreen(color);
    matrix.show();
    isLit = color != COLOR_OFF;
}

// Affiche une couleur fixe et arrête un clignotement en cours
static void showFixedColor(uint16_t color) {
    // Déjà affichée : inutile de renvoyer les données à la matrice
    if (!isBlinking && currentColor == color) {
        return;
    }

    isBlinking = false;
    currentColor = color;
    fillMatrix(color);
}

void setupMatrix() {
    matrix.begin();
    matrix.setBrightness(MATRIX_BRIGHTNESS);
    fillMatrix(COLOR_OFF);
    matrixRed();
}

void updateMatrix() {
    if (!isBlinking) {
        return;
    }

    if (millis() - lastToggleTime < MATRIX_BLINK_INTERVAL_MS) {
        return;
    }
    lastToggleTime = millis();

    if (!isLit) {
        fillMatrix(currentColor);   // début d'un clignotement : on allume
        return;
    }

    // Fin d'un clignotement : on éteint et on compte
    fillMatrix(COLOR_OFF);
    remainingBlinks--;

    if (remainingBlinks == 0) {
        isBlinking = false;
        currentColor = COLOR_OFF;
    }
}

void matrixBlinkN(uint16_t color, int n) {
    if (n <= 0) {
        matrixClear();
        return;
    }

    isBlinking = true;
    currentColor = color;
    remainingBlinks = n;
    lastToggleTime = millis();
    fillMatrix(color);   // le premier clignotement commence tout de suite
}

bool matrixAnimationFinished() {
    return !isBlinking;
}

void matrixGreen() {
    showFixedColor(COLOR_GREEN);
}

void matrixRed() {
    showFixedColor(COLOR_RED);
}

void matrixClear() {
    showFixedColor(COLOR_OFF);
}

#include "matrix/matrix.h"
#include "constant/constants.h"

static Adafruit_NeoMatrix matrix = Adafruit_NeoMatrix(8, 8, MATRIX_PIN,
    NEO_MATRIX_TOP + NEO_MATRIX_LEFT + NEO_MATRIX_ROWS +
    NEO_MATRIX_ZIGZAG, NEO_GRB + NEO_KHZ800);

static MatrixMode matrixMode = MatrixMode::FIXED;
static uint16_t matrixColor = 0;
static bool matrixOn = false;
static unsigned long lastToggleTime = 0;
static int remainingBlinks = 0;
static bool matrixAnimationComplete = true;

void setupMatrix() {
    matrix.begin();
    matrix.setBrightness(BRIGHTNESS);
    matrixMode = MatrixMode::FIXED;
    matrixColor = 0;
    matrixOn = false;
    lastToggleTime = millis();
    remainingBlinks = 0;
    matrixAnimationComplete = true;
    matrix.fillScreen(0);
    matrix.show();
    matrixRed();
}

void updateMatrix() {
    if (matrixMode == MatrixMode::FIXED) {
        return;
    }

    if (millis() - lastToggleTime < BLINK_INTERVAL_MS) {
        return;
    }

    lastToggleTime = millis();

    if (matrixOn) {
        // Fin d'un clignotement : on éteint et on décompte
        matrixOn = false;
        remainingBlinks--;
        matrix.fillScreen(0);
        matrix.show();

        if (remainingBlinks == 0) {
            matrixMode = MatrixMode::FIXED;
            matrixColor = 0;
            matrixAnimationComplete = true;
        }
    } else {
        matrixOn = true;
        matrix.fillScreen(matrixColor);
        matrix.show();
    }
}

void matrixFixed(uint16_t color) {
    if (matrixMode == MatrixMode::FIXED && matrixColor == color) {
        return;
    }

    matrixMode = MatrixMode::FIXED;
    matrixColor = color;
    matrixOn = color != 0;
    remainingBlinks = 0;
    matrixAnimationComplete = true;
    matrix.fillScreen(color);
    matrix.show();
}

void matrixBlinkN(uint16_t color, int n) {
    if (n <= 0) {
        matrixFixed(0);
        return;
    }

    matrixMode = MatrixMode::BLINKING_N;
    matrixColor = color;
    matrixOn = true;
    lastToggleTime = millis();
    remainingBlinks = n;
    matrixAnimationComplete = false;
    matrix.fillScreen(color);
    matrix.show();
}

bool matrixAnimationFinished() {
    return matrixAnimationComplete;
}

void matrixGreen() {
    matrixFixed(COLOR_GREEN);
}

void matrixRed() {
    matrixFixed(COLOR_RED);
}

void matrixClear() {
    matrixFixed(0);
}

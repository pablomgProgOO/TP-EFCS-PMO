#include "display/display.h"

static TM1637Display display(CLK_PIN, DIO_PIN);

void setupDisplay() {
    display.setBrightness(0x0f);
    clearDisplay();
}

void displayDigit(int digit, int position) {
    if (position < 0 || position > 3) {
        return;
    }
    if (digit < 0 || digit > 9) {
        return;
    }

    uint8_t data[] = { display.encodeDigit(digit) };
    display.setSegments(data, 1, position);
}

void displayDashes() {
    // SEG_G = segment du milieu : affiche un tiret sur chacun des 4 chiffres
    const uint8_t dashes[] = { SEG_G, SEG_G, SEG_G, SEG_G };
    display.setSegments(dashes, 4, 0);
}

void clearDisplay() {
    display.clear();
}

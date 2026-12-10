#include "display/display.h"

static TM1637Display display(CLK_PIN, DIO_PIN);

void setupDisplay() {
    display.setBrightness(DISPLAY_BRIGHTNESS);
    clearDisplay();
}

void displayDigit(int digit, int position) {
    bool validPosition = position >= 0 && position <= 3;
    bool validDigit = digit >= 0 && digit <= 9;
    if (!validPosition || !validDigit) {
        return;
    }

    uint8_t segments[] = { display.encodeDigit(digit) };
    display.setSegments(segments, 1, position);
}

void displayDashes() {
    // SEG_G = segment du milieu : un tiret sur chacun des 4 chiffres
    const uint8_t dashes[] = { SEG_G, SEG_G, SEG_G, SEG_G };
    display.setSegments(dashes, 4, 0);
}

void clearDisplay() {
    display.clear();
}

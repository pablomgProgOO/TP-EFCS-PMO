#include <Arduino.h>

void nfcInit();
bool nfcLireUid(String &uidHex, uint16_t timeoutMs = 100);

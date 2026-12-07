#include "nfc.h"
#include <Wire.h>
#include <Adafruit_PN532.h>
static Adafruit_PN532 nfc(-1, -1);

void nfcInit()
{
  nfc.begin();

  uint32_t version = nfc.getFirmwareVersion();
  if (!version)
  {
    Serial.println("PN532 introuvable !");
    while (true)
    {
      delay(1000);
    }
  }

  Serial.print("PN532 detecte, firmware v");
  Serial.print((version >> 16) & 0xFF);
  Serial.print('.');
  Serial.println((version >> 8) & 0xFF);

  nfc.SAMConfig();
}

bool nfcLireUid(String &uidHex, uint16_t timeoutMs)
{
  uint8_t uid[7];
  uint8_t uidLength;

  bool present = nfc.readPassiveTargetID(
      PN532_MIFARE_ISO14443A, uid, &uidLength, timeoutMs);

  if (!present)
  {
    return false;
  }
  uidHex = "";
  char octet[3];
  for (uint8_t i = 0; i < uidLength; i++)
  {
    // Suggestion de claude pour convertir le octet en hexadecimal
    //  et l'ajouter a la chaine uidHex
    // https://en.cppreference.com/cpp/io/c/fprintf
    snprintf(octet, sizeof(octet), "%02X", uid[i]);
    uidHex += octet;
  }
  return true;
}

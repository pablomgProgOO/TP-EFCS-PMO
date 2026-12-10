#include "mouvement/mouvement.h"
#define MOUVEMENT_PIN 35

static const unsigned long TEMPS_CHAUFFE_MS = 5000;
static int dernierEtat = LOW;
static unsigned long tempsDemarrage = 0;

void mouvementInit()
{
  pinMode(MOUVEMENT_PIN, INPUT);
  dernierEtat = digitalRead(MOUVEMENT_PIN);
  tempsDemarrage = millis();
}

bool mouvementNouveau()
{
  int etat = digitalRead(MOUVEMENT_PIN);
  if (millis() - tempsDemarrage < TEMPS_CHAUFFE_MS)
  {
    dernierEtat = etat;
    return false;
  }
  bool nouveau = (dernierEtat == LOW && etat == HIGH);
  dernierEtat = etat;
  return nouveau;
}

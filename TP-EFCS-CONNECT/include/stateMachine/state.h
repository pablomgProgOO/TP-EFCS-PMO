#pragma once

// Les états possibles du coffre
enum class State {
    NON_ENREGISTRE,   // document coffres/{id} absent : servo 0°, DEL 1, "----", A sans effet
    OUVERT,           // servo 0°, DEL 1 + DEL 3, matrice éteinte
    FERME,            // servo 180°, DEL 2 + DEL 3, matrice rouge fixe, lecture NFC
    ANIM_ACCEPTE,     // badge autorisé : 3 clignotements verts, puis SAISIE_CODE
    SAISIE_CODE,      // matrice verte fixe, saisie du code avec A et B
    ANIM_REFUS        // badge refusé ou code erroné : 3 clignotements rouges, puis FERME
};

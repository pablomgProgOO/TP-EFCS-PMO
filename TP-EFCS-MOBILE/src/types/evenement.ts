import { Timestamp } from "firebase/firestore";

export type TypeEvenement =
  | "OUVERTURE"
  | "FERMETURE"
  | "BADGE_INCONNU"
  | "BADGE_REFUSE"
  | "CODE_ERRONE"
  | "TEMP_ALERTE"
  | "MOUVEMENT";

export interface Evenement {
  id: string;
  type: TypeEvenement;
  coffre: string;
  badge?: string;
  horodatage: Timestamp | null;
}

export const LABELS_EVENEMENT: Record<TypeEvenement, string> = {
  OUVERTURE: "Ouverture",
  FERMETURE: "Fermeture",
  BADGE_INCONNU: "Badge inconnu",
  BADGE_REFUSE: "Badge refuse",
  CODE_ERRONE: "Code errone",
  TEMP_ALERTE: "Alerte de temperature",
  MOUVEMENT: "Mouvement",
};

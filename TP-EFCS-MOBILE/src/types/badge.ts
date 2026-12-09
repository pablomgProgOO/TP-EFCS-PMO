import { Timestamp } from "firebase/firestore";

export interface Badge {
  uid: string;
  nom: string;
  coffres: string[]; //uid des coffres
  actif: boolean;
}

// Un badge inconnu un UID apparu dans les evenements BADGE_INCONNU
export interface BadgeInconnu {
  uid: string;
  derniereTentative: Timestamp | null;
}

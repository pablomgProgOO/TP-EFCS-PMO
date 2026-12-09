import { Timestamp } from "firebase/firestore";

export interface Coffre {
  id: string;
  nom: string;
  code: string;
  tempMin: number;
  tempMax: number;
  dateCreation: Timestamp | null;
}

export type EtatCoffre = "ouvert" | "ferme";

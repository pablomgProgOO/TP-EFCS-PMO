import { Timestamp } from "firebase/firestore";

export interface Mesure {
  id: string;
  coffre: string;
  temperature: number;
  horodatage: Timestamp | null;
}

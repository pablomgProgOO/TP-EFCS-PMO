// Acces Firestore pour la collection coffres (et les mesures d'un coffre).
// where - orderBy - limit : https://firebase.google.com/docs/firestore/query-data/queries
import {
  collection, doc, getDoc, getDocs, limit, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { Coffre } from "../types/coffre";
import { Mesure } from "../types/mesure";

export class CoffresError extends Error {}

const coffresCollection = () => collection(db, "coffres");
const coffreDoc = (id: string) => doc(db, "coffres", id);

type CoffreData = Omit<Coffre, "id">;

const toCoffre = (id: string, data: CoffreData): Coffre => ({
  id,
  nom: data.nom,
  code: data.code,
  tempMin: data.tempMin,
  tempMax: data.tempMax,
  dateCreation: data.dateCreation ?? null,
});

// Champs modifiables d'un coffre
export interface CoffreInput {
  nom: string;
  code: string;
  tempMin: number;
  tempMax: number;
}
// retourne la liste des coffres en type coffre.ts
export async function getCoffres(): Promise<Coffre[]> {
  const snap = await getDocs(coffresCollection());
  return snap.docs
    .map((d) => toCoffre(d.id, d.data() as CoffreData))
    .sort((a, b) => a.nom.localeCompare(b.nom));
}
// retourne le coffre par index du id
export async function getCoffre(id: string): Promise<Coffre | null> {
  const snap = await getDoc(coffreDoc(id));
  return snap.exists() ? toCoffre(snap.id, snap.data() as CoffreData) : null;
}

// Cree le document coffres/{id}
export async function ajouterCoffre(id: string, input: CoffreInput): Promise<void> {
  const ref = coffreDoc(id);
  if ((await getDoc(ref)).exists()) {
    throw new CoffresError("Un coffre avec cet identifiant existe deja.");
  }
  await setDoc(ref, {
    nom: input.nom,
    code: input.code,
    tempMin: input.tempMin,
    tempMax: input.tempMax,
    dateCreation: serverTimestamp(),
  });
}

// Modifie le nom, le code et les limites. L'identifiant ne peut pas changer.
export async function modifierCoffre(id: string, input: CoffreInput): Promise<void> {
  await updateDoc(coffreDoc(id), {
    nom: input.nom,
    code: input.code,
    tempMin: input.tempMin,
    tempMax: input.tempMax,
  });
}

// retourne liste de mesures du type mesure.ts pour un coffre donné, triée par horodatage décroissant
export async function getDernieresMesures(coffreId: string, max = 20): Promise<Mesure[]> {
  const q = query(
    collection(db, "mesures"),
    where("coffre", "==", coffreId),
    orderBy("horodatage", "desc"),
    limit(max)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data() as Omit<Mesure, "id">;
    return {
      id: d.id,
      coffre: data.coffre,
      temperature: data.temperature,
      horodatage: data.horodatage ?? null,
    };
  });
}

export async function getDerniereMesure(coffreId: string): Promise<Mesure | null> {
  const mesures = await getDernieresMesures(coffreId, 1);
  return mesures[0] ?? null;
}

//Acces Firestore pour la collection badges (badges enregistres).
//setDoc - updateDoc - deleteDoc : https://firebase.google.com/docs/firestore/manage-data/add-data
//getDocs : https://firebase.google.com/docs/firestore/query-data/get-data
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { Badge } from "../types/badge";

export class BadgesError extends Error {}

const badgesCollection = () => collection(db, "badges");
// logique similaire pour les autres services : on recupere le document par son uid pour utiliser getDoc, setDoc, updateDoc ou deleteDoc
const badgeDoc = (uid: string) => doc(db, "badges", uid);

type BadgeData = Omit<Badge, "uid">;

const toBadge = (uid: string, data: BadgeData): Badge => ({
  uid,
  nom: data.nom,
  coffres: data.coffres ?? [],
  actif: data.actif ?? true,
});
// Champs modifiables d'un badge
export interface BadgeInput {
  nom: string;
  coffres: string[];
  actif: boolean;
}
// retourne la liste des badges en type badge.ts
export async function getBadges(): Promise<Badge[]> {
  const snap = await getDocs(badgesCollection());
  return snap.docs
    .map((d) => toBadge(d.id, d.data() as BadgeData))
    .sort((a, b) => a.nom.localeCompare(b.nom));
}

export async function getBadge(uid: string): Promise<Badge | null> {
  const snap = await getDoc(badgeDoc(uid));
  return snap.exists() ? toBadge(snap.id, snap.data() as BadgeData) : null;
}

// Sers a enregistrer un nouveau badge inconnu dans la collection badges. Le uid est l'identifiant du badge
export async function assignerBadge(uid: string, input: BadgeInput): Promise<void> {
  if (input.coffres.length === 0) {
    throw new BadgesError("Cochez au moins un coffre autorise.");
  }
  await setDoc(badgeDoc(uid), {
    nom: input.nom,
    coffres: input.coffres,
    actif: input.actif,
  });
}
// modifie un badge selon son uid avec le BadgeInput.
export async function modifierBadge(uid: string, input: BadgeInput): Promise<void> {
  if (input.coffres.length === 0) {
    throw new BadgesError("Cochez au moins un coffre autorise.");
  }
  await updateDoc(badgeDoc(uid), {
    nom: input.nom,
    coffres: input.coffres,
    actif: input.actif,
  });
}

export async function supprimerBadge(uid: string): Promise<void> {
  await deleteDoc(badgeDoc(uid));
}

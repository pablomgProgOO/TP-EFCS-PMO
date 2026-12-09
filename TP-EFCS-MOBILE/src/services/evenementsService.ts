//Acces Firestore pour la collection evenements.
//where - orderBy - limit : https://firebase.google.com/docs/firestore/query-data/queries
//getDocs : https://firebase.google.com/docs/firestore/query-data/get-data
import {
  collection, getDocs, limit, orderBy, query, QueryConstraint, where,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { EtatCoffre } from "../types/coffre";
import { BadgeInconnu } from "../types/badge";
import { Evenement, TypeEvenement } from "../types/evenement";

const evenementsCollection = () => collection(db, "evenements");

const toEvenement = (id: string, data: Omit<Evenement, "id">): Evenement => ({
  id,
  type: data.type,
  coffre: data.coffre,
  badge: data.badge,
  horodatage: data.horodatage ?? null,
});
// retourne liste du types evenement.ts
export async function getEvenements(
  filtres: { coffre?: string; type?: TypeEvenement } = {}
): Promise<Evenement[]> {
  const contraintes: QueryConstraint[] = [];
  if (filtres.coffre) contraintes.push(where("coffre", "==", filtres.coffre));
  if (filtres.type) contraintes.push(where("type", "==", filtres.type));
  contraintes.push(orderBy("horodatage", "desc"), limit(50));

  const snap = await getDocs(query(evenementsCollection(), ...contraintes));
  return snap.docs.map((d) => toEvenement(d.id, d.data() as Omit<Evenement, "id">));
}
// retourne type EtatCoffre de coffre.ts 
// retourne le index 0 de la liste de evenements filtrée par coffreId et type OUVERTURE ou FERMETURE
export async function getEtatCoffre(coffreId: string): Promise<EtatCoffre> {
  const q = query(
    evenementsCollection(),
    where("coffre", "==", coffreId),
    where("type", "in", ["OUVERTURE", "FERMETURE"]),
    orderBy("horodatage", "desc"),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return "ouvert";
  const dernier = snap.docs[0].data() as { type: TypeEvenement };
  return dernier.type === "FERMETURE" ? "ferme" : "ouvert";
}
// retourne une liste du type BadgeInconnu de badge.ts
export async function getBadgesInconnus(uidsEnregistres: string[]): Promise<BadgeInconnu[]> {
  const q = query(
    evenementsCollection(),
    where("type", "==", "BADGE_INCONNU"),
    orderBy("horodatage", "desc")
  );
  const snap = await getDocs(q);

  const connus = new Set(uidsEnregistres);
  const vus = new Map<string, BadgeInconnu>();

  snap.docs.forEach((d) => {
    const data = d.data() as Omit<Evenement, "id">;
    const uid = data.badge;
    if (!uid || connus.has(uid) || vus.has(uid)) return;
    vus.set(uid, { uid, derniereTentative: data.horodatage ?? null });
  });

  return [...vus.values()];
}

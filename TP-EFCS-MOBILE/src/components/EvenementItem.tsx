import { StyleSheet, Text, View } from "react-native";
import { Evenement, LABELS_EVENEMENT, TypeEvenement } from "../types/evenement";

type EvenementItemProps = {
  evenement: Evenement;
  nomCoffre: string;
  nomPersonne?: string;
};

const VERT = "#2e7d32";
const GRIS = "#444";
const ROUGE = "#b00020";
const ORANGE = "#ed6c02";

// Couleur de chaque type d'événement
const COULEURS_EVENEMENT: Record<TypeEvenement, string> = {
  OUVERTURE: VERT,
  FERMETURE: GRIS,
  BADGE_INCONNU: ROUGE,
  BADGE_REFUSE: ROUGE,
  CODE_ERRONE: ROUGE,
  TEMP_ALERTE: ORANGE,
  MOUVEMENT: ORANGE,
};

export default function EvenementItem({
  evenement,
  nomCoffre,
  nomPersonne,
}: EvenementItemProps) {
  const couleur = COULEURS_EVENEMENT[evenement.type];
  const titre = LABELS_EVENEMENT[evenement.type];
  const date =
    evenement.horodatage?.toDate().toLocaleString("fr-CA") ?? "Date inconnue";

  return (
    <View style={[styles.container, { borderLeftColor: couleur }]}>
      <Text style={[styles.type, { color: couleur }]}>{titre}</Text>
      <Text>Coffre : {nomCoffre}</Text>
      {nomPersonne && <Text>Personne : {nomPersonne}</Text>}
      <Text>{date}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomColor: "#ddd",
    borderBottomWidth: 1,
    borderLeftWidth: 4,
    gap: 4,
    marginBottom: 10,
    padding: 12,
  },
  type: {
    fontSize: 16,
    fontWeight: "700",
  },
});

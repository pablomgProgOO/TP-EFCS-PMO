import { StyleSheet, Text, View } from "react-native";
import { Evenement, LABELS_EVENEMENT, TypeEvenement } from "../types/evenement";

type EvenementItemProps = {
  evenement: Evenement;
  nomCoffre: string;
  nomPersonne?: string;
};

const COULEURS_EVENEMENT: Record<TypeEvenement, string> = {
  OUVERTURE: "#2e7d32",
  FERMETURE: "#444",
  BADGE_INCONNU: "#b00020",
  BADGE_REFUSE: "#b00020",
  CODE_ERRONE: "#b00020",
  TEMP_ALERTE: "#ed6c02",
  MOUVEMENT: "#ed6c02",
};

export default function EvenementItem({
  evenement,
  nomCoffre,
  nomPersonne,
}: EvenementItemProps) {
  return (
    <View
      style={[
        styles.container,
        { borderLeftColor: COULEURS_EVENEMENT[evenement.type] },
      ]}
    >
      <Text style={[styles.type, { color: COULEURS_EVENEMENT[evenement.type] }]}>
        {LABELS_EVENEMENT[evenement.type]}
      </Text>
      <Text>Coffre : {nomCoffre}</Text>
      {nomPersonne && <Text>Personne : {nomPersonne}</Text>}
      <Text>
        {evenement.horodatage?.toDate().toLocaleString("fr-CA") ?? "Date inconnue"}
      </Text>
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
  type: { fontSize: 16, fontWeight: "700" },
});

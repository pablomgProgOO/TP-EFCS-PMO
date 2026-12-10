import { Pressable, StyleSheet, Text } from "react-native";
import { Coffre, EtatCoffre } from "../types/coffre";
import { Mesure } from "../types/mesure";

type CoffreCardProps = {
  coffre: Coffre;
  etat: EtatCoffre;
  derniereMesure: Mesure | null;
  onPress: () => void;
};

export default function CoffreCard({
  coffre,
  etat,
  derniereMesure,
  onPress,
}: CoffreCardProps) {
  // Texte et couleur de la température
  let texteTemperature = "Aucune mesure";
  let horsLimites = false;

  if (derniereMesure) {
    const temperature = derniereMesure.temperature;
    texteTemperature = `${temperature} °C`;
    horsLimites = temperature < coffre.tempMin || temperature > coffre.tempMax;
  }

  const dateMesure =
    derniereMesure?.horodatage?.toDate().toLocaleString("fr-CA") ?? "Date inconnue";

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.card}>
      <Text style={styles.name}>{coffre.nom}</Text>
      <Text>Identifiant : {coffre.id}</Text>
      <Text>État : {etat === "ouvert" ? "Ouvert" : "Fermé"}</Text>

      <Text style={horsLimites ? styles.alert : undefined}>
        Température : {texteTemperature}
      </Text>

      {derniereMesure && <Text>Mesurée le : {dateMesure}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    gap: 4,
    marginBottom: 12,
    padding: 14,
  },
  name: {
    fontSize: 17,
    fontWeight: "600",
  },
  alert: {
    color: "#b00020",
    fontWeight: "600",
  },
});

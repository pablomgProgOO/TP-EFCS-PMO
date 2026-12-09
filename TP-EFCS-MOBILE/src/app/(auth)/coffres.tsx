import { useCallback, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { getEtatCoffre } from "../../services/evenementsService";
import { getCoffres, getDerniereMesure } from "../../services/coffresService";
import { Coffre, EtatCoffre } from "../../types/coffre";
import { Mesure } from "../../types/mesure";

type CoffreListe = Coffre & {
  etat: EtatCoffre;
  derniereMesure: Mesure | null;
};

const formaterDate = (mesure: Mesure | null) =>
  mesure?.horodatage?.toDate().toLocaleString("fr-CA") ?? "Date inconnue";

export default function CoffresScreen() {
  const [coffres, setCoffres] = useState<CoffreListe[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setRefreshing(true);
    setErreur(null);
    try {
      const coffresEnregistres = await getCoffres();
      const coffresAvecEtat = await Promise.all(
        coffresEnregistres.map(async (coffre) => {
          const [etat, derniereMesure] = await Promise.all([
            getEtatCoffre(coffre.id),
            getDerniereMesure(coffre.id),
          ]);
          return { ...coffre, etat, derniereMesure };
        })
      );
      setCoffres(coffresAvecEtat);
    } catch {
      setErreur("Impossible de charger les coffres. Vérifiez votre connexion.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void charger();
    }, [charger])
  );

  return (
    <FlatList
      data={coffres}
      keyExtractor={(coffre) => coffre.id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/coffre/formulaire")}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>Ajouter un coffre</Text>
          </Pressable>
          {erreur && <Text style={styles.error}>{erreur}</Text>}
        </View>
      }
      ListEmptyComponent={
        !erreur ? <Text style={styles.empty}>Aucun coffre enregistré.</Text> : undefined
      }
      renderItem={({ item }) => {
        const horsLimites =
          item.derniereMesure !== null &&
          (item.derniereMesure.temperature < item.tempMin ||
            item.derniereMesure.temperature > item.tempMax);

        return (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: "/coffre/[id]", params: { id: item.id } })
            }
            style={styles.card}
          >
            <Text style={styles.name}>{item.nom}</Text>
            <Text>Identifiant : {item.id}</Text>
            <Text>État : {item.etat === "ouvert" ? "Ouvert" : "Fermé"}</Text>
            <Text style={horsLimites ? styles.alert : undefined}>
              Température :{" "}
              {item.derniereMesure
                ? `${item.derniereMesure.temperature} °C`
                : "Aucune mesure"}
            </Text>
            {item.derniereMesure && (
              <Text>Mesurée le : {formaterDate(item.derniereMesure)}</Text>
            )}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: 16 },
  header: { gap: 12, marginBottom: 12 },
  addButton: {
    alignSelf: "flex-start",
    backgroundColor: "#208AEF",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addButtonText: { color: "#fff", fontWeight: "600" },
  card: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, gap: 4, marginBottom: 12, padding: 14 },
  name: { fontSize: 17, fontWeight: "600" },
  alert: { color: "#b00020", fontWeight: "600" },
  error: { color: "#b00020" },
  empty: { color: "#666", paddingVertical: 12 },
});

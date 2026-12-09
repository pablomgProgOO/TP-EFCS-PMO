import { useCallback, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { getCoffre, getDernieresMesures } from "../../services/coffresService";
import { Coffre } from "../../types/coffre";
import { Mesure } from "../../types/mesure";

export default function CoffreDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [coffre, setCoffre] = useState<Coffre | null>(null);
  const [mesures, setMesures] = useState<Mesure[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setRefreshing(true);
    setErreur(null);
    try {
      const [coffreCharge, mesuresChargees] = await Promise.all([
        getCoffre(id),
        getDernieresMesures(id),
      ]);
      setCoffre(coffreCharge);
      setMesures(mesuresChargees);
    } catch {
      setErreur("Impossible de charger les détails du coffre. Vérifiez votre connexion.");
    } finally {
      setRefreshing(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void charger();
    }, [charger])
  );

  return (
    <FlatList
      data={mesures}
      keyExtractor={(mesure) => mesure.id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
      ListHeaderComponent={
        <View style={styles.header}>
          {erreur && <Text style={styles.error}>{erreur}</Text>}
          {!erreur && !coffre && <Text>Coffre introuvable.</Text>}
          {coffre && (
            <>
              <Text style={styles.name}>{coffre.nom}</Text>
              <Text>Identifiant : {coffre.id}</Text>
              <Text>
                Limites : {coffre.tempMin} °C à {coffre.tempMax} °C
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: "/coffre/formulaire",
                    params: { id: coffre.id },
                  })
                }
                style={styles.editButton}
              >
                <Text style={styles.editButtonText}>Modifier</Text>
              </Pressable>
              <Text style={styles.sectionTitle}>20 dernières mesures</Text>
            </>
          )}
        </View>
      }
      ListEmptyComponent={
        coffre && !erreur
          ? <Text style={styles.empty}>Aucune mesure enregistrée.</Text>
          : undefined
      }
      renderItem={({ item }) => {
        const horsLimites =
          coffre !== null &&
          (item.temperature < coffre.tempMin || item.temperature > coffre.tempMax);
        return (
          <View style={styles.measure}>
            <Text style={horsLimites ? styles.alert : undefined}>
              {item.temperature} °C
            </Text>
            <Text>{item.horodatage?.toDate().toLocaleString("fr-CA") ?? "Date inconnue"}</Text>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: 16 },
  header: { gap: 8, marginBottom: 12 },
  name: { fontSize: 20, fontWeight: "600" },
  sectionTitle: { fontSize: 17, fontWeight: "600", marginTop: 8 },
  editButton: {
    alignSelf: "flex-start",
    backgroundColor: "#2563eb",
    borderRadius: 8,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  editButtonText: { color: "#fff", fontWeight: "600" },
  measure: { borderBottomWidth: 1, borderBottomColor: "#ddd", paddingVertical: 10 },
  alert: { color: "#b00020", fontWeight: "600" },
  error: { color: "#b00020" },
  empty: { color: "#666" },
});

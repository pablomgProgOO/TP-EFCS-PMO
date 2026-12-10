import { useCallback, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import CoffreCard from "../../components/CoffreCard";
import { getEtatCoffre } from "../../services/evenementsService";
import { getCoffres, getDerniereMesure } from "../../services/coffresService";
import { Coffre, EtatCoffre } from "../../types/coffre";
import { Mesure } from "../../types/mesure";

type CoffreListe = Coffre & {
  etat: EtatCoffre;
  derniereMesure: Mesure | null;
};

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
    } catch (e) {
      console.error("Échec du chargement Firestore des coffres, états ou mesures.", e);
      const detail = e instanceof Error && e.message ? e.message : "Erreur inconnue.";
      setErreur(`Impossible de charger les coffres. ${detail}`);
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
      renderItem={({ item }) => (
        <CoffreCard
          coffre={item}
          etat={item.etat}
          derniereMesure={item.derniereMesure}
          onPress={() =>
            router.push({ pathname: "/coffre/[id]", params: { id: item.id } })
          }
        />
      )}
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
  error: { color: "#b00020" },
  empty: { color: "#666", paddingVertical: 12 },
});

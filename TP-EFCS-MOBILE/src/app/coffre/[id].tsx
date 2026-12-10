import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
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
      setCoffre(await getCoffre(id));
      setMesures(await getDernieresMesures(id));
    } catch {
      setErreur("Impossible de charger les détails du coffre. Vérifiez votre connexion.");
    } finally {
      setRefreshing(false);
    }
  }, [id]);

  // Recharge à chaque fois que l'écran redevient visible (ex. retour du formulaire)
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [charger]),
  );

  function ouvrirFormulaire() {
    router.push({ pathname: "/coffre/formulaire", params: { id } });
  }

  function estHorsLimites(mesure: Mesure) {
    if (!coffre) return false;
    return mesure.temperature < coffre.tempMin || mesure.temperature > coffre.tempMax;
  }

  // Haut de la liste : informations du coffre
  function afficherEntete() {
    if (erreur) {
      return <Text style={styles.error}>{erreur}</Text>;
    }
    if (!coffre) {
      return <Text>Coffre introuvable.</Text>;
    }

    return (
      <View style={styles.header}>
        <Text style={styles.name}>{coffre.nom}</Text>
        <Text>Identifiant : {coffre.id}</Text>
        <Text>
          Limites : {coffre.tempMin} °C à {coffre.tempMax} °C
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={ouvrirFormulaire}
          style={styles.editButton}
        >
          <Text style={styles.editButtonText}>Modifier</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>20 dernières mesures</Text>
      </View>
    );
  }

  // Une ligne de la liste : une mesure
  function afficherMesure({ item }: { item: Mesure }) {
    const date = item.horodatage?.toDate().toLocaleString("fr-CA") ?? "Date inconnue";

    return (
      <View style={styles.measure}>
        <Text style={estHorsLimites(item) ? styles.alert : undefined}>
          {item.temperature} °C
        </Text>
        <Text>{date}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={mesures}
      keyExtractor={(mesure) => mesure.id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
      ListHeaderComponent={afficherEntete()}
      ListEmptyComponent={
        coffre && !erreur ? (
          <Text style={styles.empty}>Aucune mesure enregistrée.</Text>
        ) : undefined
      }
      renderItem={afficherMesure}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flexGrow: 1,
    padding: 16,
  },
  header: {
    gap: 8,
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginTop: 8,
  },
  editButton: {
    alignSelf: "flex-start",
    backgroundColor: "#2563eb",
    borderRadius: 8,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  editButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  measure: {
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    paddingVertical: 10,
  },
  alert: {
    color: "#b00020",
    fontWeight: "600",
  },
  error: {
    color: "#b00020",
    marginBottom: 12,
  },
  empty: {
    color: "#666",
  },
});

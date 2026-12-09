import { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { getBadges } from "../../services/badgesService";
import { getEvenements } from "../../services/evenementsService";
import { getCoffres } from "../../services/coffresService";
import { Coffre } from "../../types/coffre";
import { Evenement, LABELS_EVENEMENT } from "../../types/evenement";
import { Badge } from "../../types/badge";

export default function JournalScreen() {
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [coffres, setCoffres] = useState<Coffre[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setRefreshing(true);
    setErreur(null);
    try {
      const [evenementsCharges, coffresCharges, badgesCharges] = await Promise.all([
        getEvenements(),
        getCoffres(),
        getBadges(),
      ]);
      setEvenements(evenementsCharges);
      setCoffres(coffresCharges);
      setBadges(badgesCharges);
    } catch {
      setErreur("Impossible de charger le journal. Vérifiez votre connexion.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void charger();
    }, [charger])
  );

  const nomsCoffres = new Map(coffres.map((coffre) => [coffre.id, coffre.nom]));
  const nomsBadges = new Map(badges.map((badge) => [badge.uid, badge.nom]));

  return (
    <FlatList
      data={evenements}
      keyExtractor={(evenement) => evenement.id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
      ListHeaderComponent={erreur ? <Text style={styles.error}>{erreur}</Text> : undefined}
      ListEmptyComponent={
        !erreur ? <Text style={styles.empty}>Aucun événement enregistré.</Text> : undefined
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.name}>{LABELS_EVENEMENT[item.type]}</Text>
          <Text>Coffre : {nomsCoffres.get(item.coffre) ?? item.coffre}</Text>
          {item.badge && (
            <Text>Personne : {nomsBadges.get(item.badge) ?? item.badge}</Text>
          )}
          <Text>{item.horodatage?.toDate().toLocaleString("fr-CA") ?? "Date inconnue"}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: 16 },
  card: { borderBottomWidth: 1, borderBottomColor: "#ddd", gap: 4, paddingVertical: 12 },
  name: { fontSize: 16, fontWeight: "600" },
  error: { color: "#b00020" },
  empty: { color: "#666" },
});

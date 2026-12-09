import { useCallback, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { getBadges } from "../../services/badgesService";
import { getBadgesInconnus } from "../../services/evenementsService";
import { getCoffres } from "../../services/coffresService";
import { Badge, BadgeInconnu } from "../../types/badge";
import { Coffre } from "../../types/coffre";

export default function BadgesScreen() {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [badgesInconnus, setBadgesInconnus] = useState<BadgeInconnu[]>([]);
  const [coffres, setCoffres] = useState<Coffre[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setRefreshing(true);
    setErreur(null);
    try {
      const [badgesCharges, coffresCharges] = await Promise.all([
        getBadges(),
        getCoffres(),
      ]);
      const inconnusCharges = await getBadgesInconnus(badgesCharges.map((badge) => badge.uid));
      setBadges(badgesCharges);
      setCoffres(coffresCharges);
      setBadgesInconnus(inconnusCharges);
    } catch {
      setErreur("Impossible de charger les badges. Vérifiez votre connexion.");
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

  return (
    <FlatList
      data={badges}
      keyExtractor={(badge) => badge.uid}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
      ListHeaderComponent={
        <View style={styles.header}>
          {erreur && <Text style={styles.error}>{erreur}</Text>}
          <Text style={styles.sectionTitle}>Badges inconnus</Text>
          {badgesInconnus.length === 0 ? (
            <Text style={styles.empty}>Aucun badge inconnu.</Text>
          ) : (
            badgesInconnus.map((badge) => (
              <Pressable
                key={badge.uid}
                accessibilityRole="button"
                onPress={() =>
                  router.push({ pathname: "/badge/formulaire", params: { uid: badge.uid } })
                }
                style={styles.unknownCard}
              >
                <Text>{badge.uid}</Text>
                <Text>Dernière tentative : {badge.derniereTentative?.toDate().toLocaleString("fr-CA") ?? "Date inconnue"}</Text>
                <Text style={styles.action}>Assigner ce badge</Text>
              </Pressable>
            ))
          )}
          <Text style={styles.sectionTitle}>Badges enregistrés</Text>
        </View>
      }
      ListEmptyComponent={
        badges.length === 0
          ? <Text style={styles.empty}>Aucun badge enregistré.</Text>
          : undefined
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({ pathname: "/badge/formulaire", params: { uid: item.uid } })
          }
          style={styles.card}
        >
          <Text style={styles.name}>{item.nom}</Text>
          <Text>UID : {item.uid}</Text>
          <Text>État : {item.actif ? "Actif" : "Inactif"}</Text>
          <Text>
            Coffres autorisés :{" "}
            {item.coffres.map((id) => nomsCoffres.get(id) ?? id).join(", ") || "Aucun"}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: 16 },
  header: { gap: 10, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "600", marginTop: 8 },
  card: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, gap: 4, marginBottom: 12, padding: 14 },
  unknownCard: { backgroundColor: "#f5f5f5", borderRadius: 8, gap: 4, padding: 12 },
  name: { fontSize: 17, fontWeight: "600" },
  action: { color: "#208AEF", fontWeight: "600" },
  error: { color: "#b00020" },
  empty: { color: "#666" },
});

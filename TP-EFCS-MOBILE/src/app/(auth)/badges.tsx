import { useCallback, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import Section from "../../components/Section";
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
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
    >
      {erreur && <Text style={styles.error}>{erreur}</Text>}

      <Section title="Badges enregistrés">
        {badges.length === 0 ? (
          <Text style={styles.empty}>Aucun badge enregistré.</Text>
        ) : (
          badges.map((badge) => (
            <Pressable
              key={badge.uid}
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: "/badge/formulaire", params: { uid: badge.uid } })
              }
              style={styles.badge}
            >
              <Text style={styles.name}>{badge.nom}</Text>
              <Text>UID : {badge.uid}</Text>
              <Text>
                Coffres autorisés :{" "}
                {badge.coffres.map((id) => nomsCoffres.get(id) ?? id).join(", ") || "Aucun"}
              </Text>
              <Text>État : {badge.actif ? "Actif" : "Inactif"}</Text>
            </Pressable>
          ))
        )}
      </Section>

      <Section title="Badges inconnus">
        {badgesInconnus.length === 0 ? (
          <Text style={styles.empty}>Aucun badge inconnu.</Text>
        ) : (
          badgesInconnus.map((badge) => (
            <View key={badge.uid} style={styles.badge}>
              <Text style={styles.name}>{badge.uid}</Text>
              <Text>
                Dernière tentative :{" "}
                {badge.derniereTentative?.toDate().toLocaleString("fr-CA") ?? "Date inconnue"}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: "/badge/formulaire",
                    params: { uid: badge.uid, nouveau: "1" },
                  })
                }
                style={styles.assignButton}
              >
                <Text style={styles.assignButtonText}>Assigner</Text>
              </Pressable>
            </View>
          ))
        )}
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16 },
  badge: { borderBottomWidth: 1, borderBottomColor: "#ddd", gap: 5, paddingVertical: 12 },
  name: { fontSize: 16, fontWeight: "600" },
  assignButton: {
    alignSelf: "flex-start",
    backgroundColor: "#208AEF",
    borderRadius: 8,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  assignButtonText: { color: "#fff", fontWeight: "600" },
  error: { color: "#b00020", marginBottom: 12 },
  empty: { color: "#666" },
});

import { useCallback, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import EvenementItem from "../../components/EvenementItem";
import { getBadges } from "../../services/badgesService";
import { getEvenements } from "../../services/evenementsService";
import { getCoffres } from "../../services/coffresService";
import { Badge } from "../../types/badge";
import { Coffre } from "../../types/coffre";
import { Evenement, LABELS_EVENEMENT, TypeEvenement } from "../../types/evenement";

const TYPES_EVENEMENT: TypeEvenement[] = [
  "OUVERTURE",
  "FERMETURE",
  "BADGE_INCONNU",
  "BADGE_REFUSE",
  "CODE_ERRONE",
  "TEMP_ALERTE",
  "MOUVEMENT",
];

export default function JournalScreen() {
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [coffres, setCoffres] = useState<Coffre[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [coffreFiltre, setCoffreFiltre] = useState<string | null>(null);
  const [typeFiltre, setTypeFiltre] = useState<TypeEvenement | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setRefreshing(true);
    setErreur(null);
    try {
      const [evenementsCharges, coffresCharges, badgesCharges] = await Promise.all([
        getEvenements({
          coffre: coffreFiltre ?? undefined,
          type: typeFiltre ?? undefined,
        }),
        getCoffres(),
        getBadges(),
      ]);
      setEvenements(evenementsCharges);
      setCoffres(coffresCharges);
      setBadges(badgesCharges);
    } catch (e) {
      console.error("Échec du chargement du journal.", e);
      setErreur("Impossible de charger le journal. Vérifiez votre connexion.");
    } finally {
      setRefreshing(false);
    }
  }, [coffreFiltre, typeFiltre]);

  useFocusEffect(
    useCallback(() => {
      void charger();
    }, [charger])
  );

  const nomsCoffres = new Map(coffres.map((coffre) => [coffre.id, coffre.nom]));
  const nomsBadges = new Map(badges.map((badge) => [badge.uid, badge.nom]));

  const boutonFiltre = (
    label: string,
    selectionne: boolean,
    onPress: () => void,
    key: string
  ) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityState={{ selected: selectionne }}
      onPress={onPress}
      style={[styles.filterButton, selectionne && styles.filterButtonSelected]}
    >
      <Text style={selectionne ? styles.filterTextSelected : styles.filterText}>{label}</Text>
    </Pressable>
  );

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
    >
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Coffre</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            {boutonFiltre("Tous", coffreFiltre === null, () => setCoffreFiltre(null), "tous")}
            {coffres.map((coffre) =>
              boutonFiltre(
                coffre.nom,
                coffreFiltre === coffre.id,
                () => setCoffreFiltre(coffre.id),
                coffre.id
              )
            )}
          </View>
        </ScrollView>

        <Text style={styles.filterTitle}>Type d'événement</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            {boutonFiltre("Tous", typeFiltre === null, () => setTypeFiltre(null), "tous")}
            {TYPES_EVENEMENT.map((type) =>
              boutonFiltre(
                LABELS_EVENEMENT[type],
                typeFiltre === type,
                () => setTypeFiltre(type),
                type
              )
            )}
          </View>
        </ScrollView>
      </View>

      {erreur && <Text style={styles.error}>{erreur}</Text>}
      {evenements.length === 0 && !erreur ? (
        <Text style={styles.empty}>Aucun événement enregistré.</Text>
      ) : (
        evenements.map((evenement) => (
          <EvenementItem
            key={evenement.id}
            evenement={evenement}
            nomCoffre={nomsCoffres.get(evenement.coffre) ?? evenement.coffre}
            nomPersonne={
              evenement.badge
                ? nomsBadges.get(evenement.badge) ?? evenement.badge
                : undefined
            }
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16 },
  filterSection: { gap: 8, marginBottom: 16 },
  filterTitle: { fontSize: 16, fontWeight: "600", marginTop: 6 },
  filterRow: { flexDirection: "row", gap: 8, paddingVertical: 4 },
  filterButton: {
    borderColor: "#208AEF",
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  filterButtonSelected: { backgroundColor: "#208AEF" },
  filterText: { color: "#208AEF" },
  filterTextSelected: { color: "#fff" },
  error: { color: "#b00020", marginBottom: 12 },
  empty: { color: "#666" },
});

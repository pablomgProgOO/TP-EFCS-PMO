import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import FormInput from "../../components/FormInput";
import MessageBanner from "../../components/MessageBanner";
import Section from "../../components/Section";
import {
  assignerBadge,
  BadgesError,
  BadgeInput,
  getBadge,
  modifierBadge,
  supprimerBadge,
} from "../../services/badgesService";
import { getCoffres } from "../../services/coffresService";
import { Coffre } from "../../types/coffre";

const ERREUR_CONNEXION = "Vérifiez votre connexion.";

export default function BadgeFormScreen() {
  // nouveau = "1" : badge inconnu à assigner. Sinon : badge existant à modifier.
  const { uid, nouveau } = useLocalSearchParams<{ uid?: string; nouveau?: string }>();
  const estNouveau = nouveau === "1" || !uid;

  const [nom, setNom] = useState("");
  const [actif, setActif] = useState(true);
  const [tousLesCoffres, setTousLesCoffres] = useState<Coffre[]>([]);
  const [coffresAutorises, setCoffresAutorises] = useState<string[]>([]);
  const [chargement, setChargement] = useState(true);
  const [soumission, setSoumission] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // Charge la liste des coffres, puis le badge s'il existe déjà
  useEffect(() => {
    async function chargerFormulaire() {
      try {
        setTousLesCoffres(await getCoffres());

        if (!uid) {
          setErreur("L'identifiant du badge est manquant.");
          return;
        }
        if (estNouveau) {
          return;   // rien d'autre à charger : le formulaire reste vide
        }

        const badge = await getBadge(uid);
        if (!badge) {
          setErreur("Le badge demandé n'existe pas.");
          return;
        }

        setNom(badge.nom);
        setCoffresAutorises(badge.coffres);
        setActif(badge.actif);
      } catch {
        setErreur(`Impossible de charger le formulaire du badge. ${ERREUR_CONNEXION}`);
      } finally {
        setChargement(false);
      }
    }

    chargerFormulaire();
  }, [uid, estNouveau]);

  // Coche ou décoche un coffre
  function basculerCoffre(coffreId: string) {
    if (coffresAutorises.includes(coffreId)) {
      setCoffresAutorises(coffresAutorises.filter((id) => id !== coffreId));
    } else {
      setCoffresAutorises([...coffresAutorises, coffreId]);
    }
  }

  async function enregistrer() {
    setErreur(null);

    if (!uid) {
      setErreur("L'identifiant du badge est manquant.");
      return;
    }
    if (!nom.trim()) {
      setErreur("Le nom de la personne est obligatoire.");
      return;
    }

    const badge: BadgeInput = {
      nom: nom.trim(),
      coffres: coffresAutorises,
      actif: estNouveau ? true : actif,   // un nouveau badge est toujours actif
    };

    setSoumission(true);
    try {
      if (estNouveau) {
        await assignerBadge(uid, badge);
      } else {
        await modifierBadge(uid, badge);
      }
      router.back();
    } catch (error) {
      // BadgesError = aucun coffre coché (voir badgesService)
      if (error instanceof BadgesError) {
        setErreur("Cochez au moins un coffre.");
      } else {
        setErreur(`Impossible d'enregistrer le badge. ${ERREUR_CONNEXION}`);
      }
    } finally {
      setSoumission(false);
    }
  }

  async function supprimer() {
    if (!uid) return;

    setErreur(null);
    setSoumission(true);
    try {
      await supprimerBadge(uid);
      router.back();
    } catch {
      setErreur(`Impossible de supprimer le badge. ${ERREUR_CONNEXION}`);
    } finally {
      setSoumission(false);
    }
  }

  // Demande une confirmation avant de supprimer
  function confirmerSuppression() {
    Alert.alert(
      "Supprimer le badge",
      `Voulez-vous vraiment supprimer le badge ${uid} ?`,
      [
        { text: "Annuler", style: "cancel" },
        { text: "Supprimer", style: "destructive", onPress: supprimer },
      ],
    );
  }

  if (chargement) {
    return <ActivityIndicator style={styles.loader} size="large" />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <FormInput label="UID du badge" value={uid ?? ""} editable={false} />
        <FormInput label="Nom de la personne" value={nom} onChangeText={setNom} />

        <Section title="Coffres autorisés">
          {tousLesCoffres.length === 0 && (
            <Text style={styles.empty}>Aucun coffre enregistré.</Text>
          )}

          {tousLesCoffres.map((coffre) => {
            const estCoche = coffresAutorises.includes(coffre.id);
            return (
              <Pressable
                key={coffre.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: estCoche }}
                onPress={() => basculerCoffre(coffre.id)}
                style={styles.checkbox}
              >
                <Text style={styles.checkboxMark}>{estCoche ? "☑" : "☐"}</Text>
                <Text>{coffre.nom}</Text>
              </Pressable>
            );
          })}
        </Section>

        {!estNouveau && (
          <View style={styles.switchRow}>
            <Text>Actif</Text>
            <Switch value={actif} onValueChange={setActif} />
          </View>
        )}

        {erreur && <MessageBanner text={erreur} kind="error" />}

        <Pressable
          accessibilityRole="button"
          onPress={enregistrer}
          disabled={soumission}
          style={[styles.button, soumission && styles.disabledButton]}
        >
          {soumission ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {estNouveau ? "Assigner le badge" : "Enregistrer"}
            </Text>
          )}
        </Pressable>

        {!estNouveau && (
          <Pressable
            accessibilityRole="button"
            onPress={confirmerSuppression}
            disabled={soumission}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteButtonText}>Supprimer</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 48,
  },
  loader: {
    flex: 1,
  },
  empty: {
    color: "#666",
  },
  checkbox: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    paddingVertical: 8,
  },
  checkboxMark: {
    fontSize: 22,
  },
  switchRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  button: {
    alignItems: "center",
    backgroundColor: "#2563eb",
    borderRadius: 8,
    marginTop: 16,
    padding: 14,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
  deleteButton: {
    alignItems: "center",
    borderColor: "#b00020",
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 12,
    padding: 14,
  },
  deleteButtonText: {
    color: "#b00020",
    fontWeight: "700",
  },
});

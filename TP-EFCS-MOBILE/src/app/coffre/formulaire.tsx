import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import FormInput from "../../components/FormInput";
import MessageBanner from "../../components/MessageBanner";
import {
  ajouterCoffre,
  CoffreInput,
  CoffresError,
  getCoffre,
  modifierCoffre,
} from "../../services/coffresService";

// Transforme le texte saisi en nombre ("21,5" ou "21.5" -> 21.5).
// Retourne null si ce n'est pas un nombre.
function lireNombre(texte: string): number | null {
  if (!texte.trim()) return null;

  const nombre = Number(texte.replace(",", "."));
  return isNaN(nombre) ? null : nombre;
}

export default function CoffreFormScreen() {
  // id présent dans l'URL = modification d'un coffre existant, sinon = ajout
  const { id } = useLocalSearchParams<{ id?: string }>();
  const estModification = Boolean(id);

  const [identifiant, setIdentifiant] = useState(id ?? "");
  const [nom, setNom] = useState("");
  const [code, setCode] = useState("");
  const [tempMinTexte, setTempMinTexte] = useState("");
  const [tempMaxTexte, setTempMaxTexte] = useState("");
  const [chargement, setChargement] = useState(estModification);
  const [soumission, setSoumission] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // En modification : on remplit le formulaire avec le coffre existant
  useEffect(() => {
    if (!id) return;

    async function chargerCoffre(idCoffre: string) {
      try {
        const coffre = await getCoffre(idCoffre);
        if (!coffre) {
          setErreur("Le coffre demandé n'existe pas.");
          return;
        }

        setIdentifiant(coffre.id);
        setNom(coffre.nom);
        setCode(coffre.code);
        setTempMinTexte(String(coffre.tempMin));
        setTempMaxTexte(String(coffre.tempMax));
      } catch {
        setErreur("Impossible de charger le coffre. Vérifiez votre connexion.");
      } finally {
        setChargement(false);
      }
    }

    chargerCoffre(id);
  }, [id]);

  // Vérifie les champs. Retourne le message d'erreur, ou null si tout est valide.
  function validerChamps(): string | null {
    if (!identifiant.trim()) {
      return "L'identifiant du coffre est obligatoire.";
    }
    if (!nom.trim()) {
      return "Le nom du coffre est obligatoire.";
    }
    if (!/^\d{4}$/.test(code)) {
      return "Le code doit contenir exactement 4 chiffres.";
    }

    const tempMin = lireNombre(tempMinTexte);
    const tempMax = lireNombre(tempMaxTexte);
    if (tempMin === null) {
      return "La température minimale doit être un nombre.";
    }
    if (tempMax === null) {
      return "La température maximale doit être un nombre.";
    }
    if (tempMin >= tempMax) {
      return "La température minimale doit être inférieure à la température maximale.";
    }

    return null;
  }

  async function enregistrer() {
    const messageErreur = validerChamps();
    setErreur(messageErreur);
    if (messageErreur) return;

    const idCoffre = identifiant.trim();
    const coffre: CoffreInput = {
      nom: nom.trim(),
      code,
      tempMin: lireNombre(tempMinTexte)!,   // déjà vérifiés dans validerChamps
      tempMax: lireNombre(tempMaxTexte)!,
    };

    setSoumission(true);
    try {
      if (estModification) {
        await modifierCoffre(idCoffre, coffre);
      } else {
        await ajouterCoffre(idCoffre, coffre);
      }
      router.back();
    } catch (error) {
      // CoffresError = l'identifiant est déjà utilisé (voir ajouterCoffre)
      if (error instanceof CoffresError) {
        setErreur("Un coffre avec cet identifiant est déjà enregistré.");
      } else {
        setErreur("Impossible d'enregistrer le coffre. Vérifiez votre connexion.");
      }
    } finally {
      setSoumission(false);
    }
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
        <FormInput
          label="Identifiant"
          value={identifiant}
          onChangeText={setIdentifiant}
          editable={!estModification}   // l'identifiant ne peut pas changer
          autoCapitalize="none"
          autoCorrect={false}
        />
        <FormInput label="Nom" value={nom} onChangeText={setNom} />
        <FormInput
          label="Code (4 chiffres)"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={4}
        />
        <FormInput
          label="Température minimale (°C)"
          value={tempMinTexte}
          onChangeText={setTempMinTexte}
          keyboardType="decimal-pad"
        />
        <FormInput
          label="Température maximale (°C)"
          value={tempMaxTexte}
          onChangeText={setTempMaxTexte}
          keyboardType="decimal-pad"
        />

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
              {estModification ? "Enregistrer" : "Ajouter le coffre"}
            </Text>
          )}
        </Pressable>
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
});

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

export default function CoffreFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [identifiant, setIdentifiant] = useState(id ?? "");
  const [nom, setNom] = useState("");
  const [code, setCode] = useState("");
  const [tempMinTexte, setTempMinTexte] = useState("");
  const [tempMaxTexte, setTempMaxTexte] = useState("");
  const [chargement, setChargement] = useState(Boolean(id));
  const [soumission, setSoumission] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    let actif = true;
    const chargerCoffre = async () => {
      try {
        const coffre = await getCoffre(id);
        if (!actif) return;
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
        if (actif) {
          setErreur("Impossible de charger le coffre. Vérifiez votre connexion.");
        }
      } finally {
        if (actif) setChargement(false);
      }
    };

    void chargerCoffre();
    return () => {
      actif = false;
    };
  }, [id]);

  const valider = (): { idCoffre: string; input: CoffreInput } | null => {
    const idCoffre = (id ?? identifiant).trim();
    if (!idCoffre) {
      setErreur("L'identifiant du coffre est obligatoire.");
      return null;
    }
    if (!nom.trim()) {
      setErreur("Le nom du coffre est obligatoire.");
      return null;
    }
    if (!/^\d{4}$/.test(code)) {
      setErreur("Le code doit contenir exactement 4 chiffres.");
      return null;
    }

    const tempMin = Number(tempMinTexte.replace(",", "."));
    const tempMax = Number(tempMaxTexte.replace(",", "."));
    if (!tempMinTexte.trim() || isNaN(tempMin)) {
      setErreur("La température minimale doit être un nombre.");
      return null;
    }
    if (!tempMaxTexte.trim() || isNaN(tempMax)) {
      setErreur("La température maximale doit être un nombre.");
      return null;
    }
    if (tempMin >= tempMax) {
      setErreur("La température minimale doit être inférieure à la température maximale.");
      return null;
    }

    return {
      idCoffre,
      input: { nom: nom.trim(), code, tempMin, tempMax },
    };
  };

  const enregistrer = async () => {
    setErreur(null);
    const valeurs = valider();
    if (!valeurs) return;

    setSoumission(true);
    try {
      if (id) {
        await modifierCoffre(valeurs.idCoffre, valeurs.input);
      } else {
        await ajouterCoffre(valeurs.idCoffre, valeurs.input);
      }
      router.back();
    } catch (e) {
      if (e instanceof CoffresError) {
        setErreur("Un coffre avec cet identifiant est déjà enregistré.");
      } else {
        setErreur("Impossible d'enregistrer le coffre. Vérifiez votre connexion.");
      }
    } finally {
      setSoumission(false);
    }
  };

  if (chargement) {
    return <ActivityIndicator style={styles.loader} size="large" />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <FormInput
          label="Identifiant"
          value={id ?? identifiant}
          onChangeText={setIdentifiant}
          editable={!id}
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
            <Text style={styles.buttonText}>{id ? "Enregistrer" : "Ajouter le coffre"}</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 20, paddingBottom: 48 },
  loader: { flex: 1 },
  button: {
    alignItems: "center",
    backgroundColor: "#2563eb",
    borderRadius: 8,
    marginTop: 16,
    padding: 14,
  },
  disabledButton: { opacity: 0.7 },
  buttonText: { color: "#fff", fontWeight: "700" },
});

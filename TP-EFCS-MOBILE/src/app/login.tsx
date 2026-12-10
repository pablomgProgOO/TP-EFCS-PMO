import React, { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Text, TouchableOpacity } from "react-native";
import { Link } from "expo-router";
import FormInput from "../components/FormInput";
import { useAuth } from "../hooks/useAuth";
import { getAuthErrorMessage } from "../utils/authErrors";

export default function LoginScreen() {
  const { signin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Veuillez saisir votre courriel et votre mot de passe.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await signin(email.trim(), password);
    } catch (e) {
      setError(getAuthErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Connexion</Text>

        <FormInput
          label="Courriel"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <FormInput
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <TouchableOpacity style={styles.primary} onPress={handleLogin} disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryText}>Se connecter</Text>
          )}
        </TouchableOpacity>

        <Link href="/register" style={styles.link}>
          Pas de compte ? Créer un compte
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 40 },
  title: { fontSize: 26, fontWeight: "700", marginBottom: 24, textAlign: "center" },
  error: { color: "#b00020", marginBottom: 12, textAlign: "center" },
  primary: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontWeight: "700" },
  link: { color: "#2563eb", textAlign: "center", marginTop: 18 },
});

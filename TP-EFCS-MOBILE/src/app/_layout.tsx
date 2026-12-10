import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { router, Stack, useSegments } from "expo-router";
import { AuthContextProvider } from "../contexts/AuthContext";
import { useAuth } from "../hooks/useAuth";
import AppHeader from "../components/AppHeader";

function MainLayout() {
  const { isAuthenticated } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    if (isAuthenticated === undefined) return;

    const firstSegment = segments[0] as string | undefined;
    const onLoginOrRegister = firstSegment === "login" || firstSegment === "register";

    
    if (!isAuthenticated && !onLoginOrRegister) {
      router.replace("/login");
    }
    if (isAuthenticated && onLoginOrRegister) {
      router.replace("/coffres");
    }
  }, [isAuthenticated, segments]);

  if (isAuthenticated === undefined) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ header: (props) => (
      <AppHeader
        title={props.options.title}
        back={props.back}
        navigation={props.navigation}
      />
    ) }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: "Connexion" }} />
      <Stack.Screen name="register" options={{ title: "Inscription" }} />
      <Stack.Screen name="coffre/[id]" options={{ title: "Détails du coffre" }} />
      <Stack.Screen name="coffre/formulaire" options={{ title: "Coffre" }} />
      <Stack.Screen name="badge/formulaire" options={{ title: "Badge" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthContextProvider>
      <MainLayout />
    </AuthContextProvider>
  );
}
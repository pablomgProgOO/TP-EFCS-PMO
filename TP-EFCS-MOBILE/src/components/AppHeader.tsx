//Prompt claude : comment on modifie le style de ce composant pour paraitre a l'image
// (J'ai pris une capture de l'image dans l'enoncer)

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AvatarMenu from "./AvatarMenu";
import { useAuth } from "../hooks/useAuth";

type AppHeaderProps = {
  title?: string;
};

export default function AppHeader({ title }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <View style={styles.side} />

        <Text style={styles.title} numberOfLines={1}>
          {title ?? ""}
        </Text>

        <View style={[styles.side, styles.right]}>{isAuthenticated && <AvatarMenu />}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ccc",
  },
  bar: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  side: { width: 44, justifyContent: "center" },
  title: { flex: 1, textAlign: "center", fontSize: 17, fontWeight: "600" },
  right: { alignItems: "flex-end" },
});

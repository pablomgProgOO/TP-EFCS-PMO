import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
//Si il n'y a pas d'uri on affiche les initiales dans un cercle bleu
type AvatarProps = {
  uri: string | null;
  initials: string;
  size?: number;
};

export default function Avatar({ uri, initials, size = 36 }: AvatarProps) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };
  if (uri) {
    return <Image source={{ uri }} style={dimension} />;
  }

  return (
    <View style={[styles.fallback, dimension]}>
      <Text style={[styles.initials, { fontSize: size * 0.4 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { backgroundColor: "#2563eb", alignItems: "center", justifyContent: "center" },
  initials: { color: "#fff", fontWeight: "700" },
});

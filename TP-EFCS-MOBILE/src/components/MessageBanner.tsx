import React from "react";
import { StyleSheet, Text, View } from "react-native";

type MessageBannerProps = {
  text: string;
  kind: "success" | "error";
};

export default function MessageBanner({ text, kind }: MessageBannerProps) {
  const isSuccess = kind === "success";
  return (
    <View style={[styles.container, isSuccess ? styles.success : styles.error]}>
      <Text style={isSuccess ? styles.successText : styles.errorText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 8, padding: 10, marginTop: 10 },
  success: { backgroundColor: "#e8f5e9" },
  error: { backgroundColor: "#fdecea" },
  successText: { color: "#2e7d32", textAlign: "center" },
  errorText: { color: "#b00020", textAlign: "center" },
});

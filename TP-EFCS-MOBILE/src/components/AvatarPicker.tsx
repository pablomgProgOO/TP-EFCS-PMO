import React from "react";
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import * as ImagePicker from "expo-image-picker";

type AvatarPickerProps = {
  uri: string | null;
  onChange: (uri: string) => void;
};

const OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.7,
};

export default function AvatarPicker({ uri, onChange }: AvatarPickerProps) {
  // https://docs.expo.dev/versions/latest/sdk/imagepicker/#usage
  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission refusée", "Autorisez l'accès à la galerie dans les réglages.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync(OPTIONS);
    if (!result.canceled) onChange(result.assets[0].uri);
  };
  // https://docs.expo.dev/versions/latest/sdk/imagepicker/#imagepickergetcamerapermissionsasync
  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission refusée", "Autorisez l'accès à la caméra dans les réglages.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync(OPTIONS);
    if (!result.canceled) onChange(result.assets[0].uri);
  };

  return (
    <View style={styles.container}>
      {uri ? (
        <Image source={{ uri }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.placeholder]}>
          <Text style={styles.placeholderText}>Avatar</Text>
        </View>
      )}
      <View style={styles.buttons}>
        <TouchableOpacity style={styles.button} onPress={pickFromGallery}>
          <Text style={styles.buttonText}>Galerie</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={takePhoto}>
          <Text style={styles.buttonText}>Caméra</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", marginBottom: 20 },
  avatar: { width: 96, height: 96, borderRadius: 48 },
  placeholder: { backgroundColor: "#e5e5e5", alignItems: "center", justifyContent: "center" },
  placeholderText: { color: "#777" },
  buttons: { flexDirection: "row", gap: 12, marginTop: 10 },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#2563eb",
  },
  buttonText: { color: "#2563eb", fontWeight: "600" },
});

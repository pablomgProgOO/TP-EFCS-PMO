import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function BadgeFormScreen() {
  const { uid } = useLocalSearchParams<{ uid?: string }>();

  return (
    <View>
      <Text>{uid ? `Modifier le badge ${uid}` : "Assigner un badge"}</Text>
    </View>
  );
}

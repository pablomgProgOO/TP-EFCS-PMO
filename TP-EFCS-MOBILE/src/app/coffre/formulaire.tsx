import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function CoffreFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  return (
    <View>
      <Text>{id ? `Modifier le coffre ${id}` : "Ajouter un coffre"}</Text>
    </View>
  );
}

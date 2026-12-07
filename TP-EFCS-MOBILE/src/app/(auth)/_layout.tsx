import { Tabs } from "expo-router";
import AppHeader from "../../components/AppHeader";



export default function AuthTabsLayout() {
  return (
    <Tabs screenOptions={{ header: ({ options }) => <AppHeader title={options.title} /> }}>
      <Tabs.Screen name="coffres" options={{ title: "Coffres" }} />
      <Tabs.Screen name="journal" options={{ title: "Journal" }} />
      <Tabs.Screen name="badges" options={{ title: "Badges" }} />
    </Tabs>
  );
}
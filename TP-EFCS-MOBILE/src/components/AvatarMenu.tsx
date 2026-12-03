import React, { useState } from "react";
import { Alert, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Avatar from "./Avatar";
import { useAuth } from "../hooks/useAuth";

type MenuItem = {
  label: string;
  href: "/coffres" | "/badges" | "/journal";
};

const MENU_ITEMS: MenuItem[] = [
  { label: "Coffres", href: "/coffres" },
  { label: "Badges", href: "/badges" },
  { label: "Journal", href: "/journal" },
];

export default function AvatarMenu() {
  const { user, profile, avatarUri, signout } = useAuth();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  const fullName = profile ? `${profile.firstName} ${profile.lastName}` : (user?.email ?? "");
  const initials = profile
    ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase()
    : (user?.email?.charAt(0).toUpperCase() ?? "?");

  const goTo = (href: MenuItem["href"]) => {
    setOpen(false);
    router.push(href);
  };

  const handleSignout = async () => {
    setOpen(false);
    try {
      await signout();
    } catch {
      Alert.alert("Erreur", "Impossible de se déconnecter. Veuillez réessayer.");
    }
  };
  // https://reactnative.dev/docs/modal
  // https://docs.expo.dev/versions/latest/sdk/safe-area-context/ : insets.top pour placer le menu sous la barre d'etat

  return (
    <>
      <TouchableOpacity onPress={() => setOpen(true)} accessibilityLabel="Menu du compte">
        <Avatar uri={avatarUri} initials={initials} />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <View style={[styles.menu, { marginTop: insets.top + 52 }]}>
            <Text style={styles.name} numberOfLines={1}>
              {fullName}
            </Text>

            {MENU_ITEMS.map((item) => (
              <TouchableOpacity key={item.href} style={styles.item} onPress={() => goTo(item.href)}>
                <Text style={styles.itemText}>{item.label}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={[styles.item, styles.lastItem]} onPress={handleSignout}>
              <Text style={[styles.itemText, styles.signoutText]}>Se déconnecter</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.25)", alignItems: "flex-end" },
  menu: {
    marginRight: 12,
    minWidth: 220,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingVertical: 6,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  name: {
    fontWeight: "700",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ccc",
  },
  item: { paddingHorizontal: 16, paddingVertical: 12 },
  lastItem: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#ccc",
    marginTop: 4,
  },
  itemText: { fontSize: 16 },
  signoutText: { color: "#b00020", fontWeight: "600" },
});

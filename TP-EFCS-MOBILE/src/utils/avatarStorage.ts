
// Le tp exige que l'URI de l'avatar soit local, pas dans Firestore
// https://docs.expo.dev/versions/latest/sdk/async-storage/

import AsyncStorage from "@react-native-async-storage/async-storage";

// Une key par utilisateur, pour que deux comptes sur le même appareil ne soit pas le meme avatar.
const avatarKey = (uid: string) => `avatar:${uid}`;

export async function saveAvatar(uid: string, uri: string): Promise<void> {
  await AsyncStorage.setItem(avatarKey(uid), uri);
}

export async function loadAvatar(uid: string): Promise<string | null> {
  return AsyncStorage.getItem(avatarKey(uid));
}

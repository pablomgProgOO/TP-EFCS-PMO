// Prompt Claude : J'ai besoin des suggestions pour gestionner l'authentification
// Documentation procurer par claude:
//   createUserWithEmailAndPassword / signInWithEmailAndPassword / signOut
//     https://firebase.google.com/docs/auth/web/password-auth
//   updateProfile
//     https://firebase.google.com/docs/auth/web/manage-users#update_a_users_profile
//   reauthenticateWithCredential + updatePassword (changement de mot de passe)
//     https://firebase.google.com/docs/auth/web/manage-users#re-authenticate_a_user
//     https://firebase.google.com/docs/auth/web/manage-users#set_a_users_password

import React, { createContext, useEffect, useState } from "react";
import { createUserWithEmailAndPassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential,
  signInWithEmailAndPassword, signOut as firebaseSignOut, updatePassword, updateProfile, User,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";
import { AuthContextType, SignUpInput, UserProfile } from "../types/auth";
import { loadAvatar, saveAvatar } from "../utils/avatarStorage";

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthContextProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | undefined>(undefined);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthenticated(firebaseUser !== null);
    });
    return unsub;
  }, []);

  const uid = user?.uid;
  useEffect(() => {
    if (!uid) {
      setProfile(null);
      setAvatarUri(null);
      return;
    }
    let cancelled = false;
    //https://firebase.google.com/docs/firestore/query-data/get-data#get_a_document
    getDoc(doc(db, "users", uid))
      .then((snap) => {
        if (!cancelled && snap.exists()) setProfile(snap.data() as UserProfile);
      })
      .catch(() => {
      });

    loadAvatar(uid)
      .then((uri) => {
        if (!cancelled && uri) setAvatarUri(uri);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [uid]);

  const signup = async (input: SignUpInput) => {
    const cred = await createUserWithEmailAndPassword(auth, input.email, input.password);
    const newProfile: UserProfile = {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
    };
    await updateProfile(cred.user, {
      displayName: `${input.firstName} ${input.lastName}`,
    });
    // https://firebase.google.com/docs/firestore/manage-data/add-data#set_a_document
    await setDoc(doc(db, "users", cred.user.uid), newProfile);
    if (input.avatarUri) {
      await saveAvatar(cred.user.uid, input.avatarUri);
    }
    setProfile(newProfile);
    setAvatarUri(input.avatarUri);
  };

  const signin = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signout = async () => {
    await firebaseSignOut(auth);
  };

  const updateAvatar = async (uri: string) => {
    if (!user) return;
    await saveAvatar(user.uid, uri);
    setAvatarUri(uri);
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!user || !user.email) return;
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        profile,
        avatarUri,
        signup,
        signin,
        signout,
        updateAvatar,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

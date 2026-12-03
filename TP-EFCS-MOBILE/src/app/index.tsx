import { Redirect } from "expo-router";
import { useAuth } from "../hooks/useAuth";

export default function Index() {
  const { isAuthenticated } = useAuth();

  // Tant que Firebase n'a pas répondu, on n'affiche rien (le _layout montre le chargement)
  if (isAuthenticated === undefined) return null;

  return <Redirect href={isAuthenticated ? "/coffres" : "/login"} />;
}
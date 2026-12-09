// Liste des codes d'erreur : https://firebase.google.com/docs/reference/js/auth#autherrorcodes

// Convertit une erreur Firebase Auth en message clair pour l'utilisateur.
export function getAuthErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  // Affiche la vraie erreur dans la console (terminal Expo) pour faciliter le débogage
  console.warn("Erreur d'authentification :", code || error);
  switch (code) {
    case "auth/operation-not-allowed":
    case "auth/configuration-not-found":
      return "La connexion par courriel n'est pas activée dans le projet Firebase.";
    case "permission-denied":
      return "Accès refusé par la base de données. Vérifiez les règles Firestore.";
    case "auth/invalid-email":
      return "Le format du courriel est invalide.";
    case "auth/email-already-in-use":
      return "Un compte existe déjà avec ce courriel.";
    case "auth/weak-password":
      return "Le mot de passe doit contenir au moins 6 caractères.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Courriel ou mot de passe incorrect.";
    case "auth/too-many-requests":
      return "Trop de tentatives. Réessayez plus tard.";
    case "auth/network-request-failed":
      return "Problème de connexion. Vérifiez votre réseau.";
    default:
      return "Une erreur est survenue. Veuillez réessayer.";
  }
}

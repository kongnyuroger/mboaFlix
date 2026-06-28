export interface Dictionary {
  common: {
    appName: string;
    loading: string;
    error: string;
    login: string;
    logout: string;
    register: string;
  };
  home: {
    tagline: string;
    noCategories: string;
    topicsCount: (count: number) => string;
  };
  browse: {
    backToHome: string;
    backToCategory: string;
    noTopics: string;
    noContent: string;
    itemsCount: (count: number) => string;
    videoType: string;
    documentType: string;
    notFound: string;
  };
  auth: {
    loginTitle: string;
    registerTitle: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    loginSubmit: string;
    registerSubmit: string;
    noAccount: string;
    haveAccount: string;
    orContinueWith: string;
    googleButton: string;
    invalidCredentials: string;
    registerFailed: string;
    callbackFailed: string;
    signingIn: string;
  };
}

export const dictionaries: Record<"EN" | "FR", Dictionary> = {
  FR: {
    common: {
      appName: "mboaFlix",
      loading: "Chargement...",
      error: "Une erreur est survenue.",
      login: "Connexion",
      logout: "Déconnexion",
      register: "S'inscrire",
    },
    home: {
      tagline: "Découvrez le Cameroun en vidéo et en documents",
      noCategories: "Aucune catégorie pour le moment.",
      topicsCount: (count) => `${count} sujet${count === 1 ? "" : "s"}`,
    },
    browse: {
      backToHome: "Retour à l'accueil",
      backToCategory: "Retour à la catégorie",
      noTopics: "Aucun sujet dans cette catégorie pour le moment.",
      noContent: "Aucun contenu dans ce sujet pour le moment.",
      itemsCount: (count) => `${count} élément${count === 1 ? "" : "s"}`,
      videoType: "Vidéo",
      documentType: "Document",
      notFound: "Introuvable.",
    },
    auth: {
      loginTitle: "Se connecter",
      registerTitle: "Créer un compte",
      nameLabel: "Nom",
      emailLabel: "E-mail",
      passwordLabel: "Mot de passe",
      loginSubmit: "Se connecter",
      registerSubmit: "Créer mon compte",
      noAccount: "Pas encore de compte ?",
      haveAccount: "Vous avez déjà un compte ?",
      orContinueWith: "ou continuer avec",
      googleButton: "Continuer avec Google",
      invalidCredentials: "E-mail ou mot de passe incorrect.",
      registerFailed: "L'inscription a échoué. Réessayez.",
      callbackFailed: "La connexion a échoué. Réessayez.",
      signingIn: "Connexion en cours...",
    },
  },
  EN: {
    common: {
      appName: "mboaFlix",
      loading: "Loading...",
      error: "Something went wrong.",
      login: "Login",
      logout: "Logout",
      register: "Register",
    },
    home: {
      tagline: "Discover Cameroon through video and documentation",
      noCategories: "No categories yet.",
      topicsCount: (count) => `${count} topic${count === 1 ? "" : "s"}`,
    },
    browse: {
      backToHome: "Back to home",
      backToCategory: "Back to category",
      noTopics: "No topics in this category yet.",
      noContent: "No content in this topic yet.",
      itemsCount: (count) => `${count} item${count === 1 ? "" : "s"}`,
      videoType: "Video",
      documentType: "Document",
      notFound: "Not found.",
    },
    auth: {
      loginTitle: "Sign in",
      registerTitle: "Create an account",
      nameLabel: "Name",
      emailLabel: "Email",
      passwordLabel: "Password",
      loginSubmit: "Sign in",
      registerSubmit: "Create my account",
      noAccount: "Don't have an account?",
      haveAccount: "Already have an account?",
      orContinueWith: "or continue with",
      googleButton: "Continue with Google",
      invalidCredentials: "Incorrect email or password.",
      registerFailed: "Registration failed. Please try again.",
      callbackFailed: "Sign-in failed. Please try again.",
      signingIn: "Signing in...",
    },
  },
};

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
    },
  },
};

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
    heroCta: string;
    exploreCta: string;
  };
  browse: {
    backToHome: string;
    backToCategory: string;
    noTopics: string;
    noContent: string;
    itemsCount: (count: number) => string;
    videoType: string;
    documentType: string;
    moreInTopic: string;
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
  player: {
    processing: string;
    processingError: string;
    notReady: string;
    wrongType: string;
    playbackError: string;
    loginRequired: string;
  };
  document: {
    wrongType: string;
    notReady: string;
    openInNewTab: string;
    viewerFallback: string;
  };
  watchlist: {
    nav: string;
    title: string;
    empty: string;
    addButton: string;
    removeButton: string;
    addFailed: string;
    removeFailed: string;
  };
  admin: {
    dashboardNav: string;
    categoriesNav: string;
    categoriesTitle: string;
    createCategory: string;
    createTopic: string;
    manage: string;
    edit: string;
    delete: string;
    save: string;
    cancel: string;
    confirmDelete: string;
    published: string;
    unpublished: string;
    slugLabel: string;
    nameEnLabel: string;
    nameFrLabel: string;
    titleEnLabel: string;
    titleFrLabel: string;
    descEnLabel: string;
    descFrLabel: string;
    coverImageLabel: string;
    orderLabel: string;
    publishedLabel: string;
    noCategories: string;
    noTopics: string;
    saveFailed: string;
    deleteFailed: string;
    backToCategories: string;
    topicsTitle: string;
    contentTitle: string;
    createContent: string;
    typeLabel: string;
    videoTypeOption: string;
    documentTypeOption: string;
    uploadFile: string;
    uploading: string;
    uploadFailed: string;
    processingStatusLabel: string;
    noContent: string;
    backToCategory: string;
  };
  analytics: {
    nav: string;
    title: string;
    categoryViewsTitle: string;
    dailyActiveTitle: string;
    completionRatesTitle: string;
    viewsLabel: string;
    activeUsersLabel: string;
    completionRateLabel: string;
    last7Days: string;
    last30Days: string;
    last90Days: string;
    noData: string;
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
      heroCta: "Découvrir",
      exploreCta: "Explorer",
    },
    browse: {
      backToHome: "Retour à l'accueil",
      backToCategory: "Retour à la catégorie",
      noTopics: "Aucun sujet dans cette catégorie pour le moment.",
      noContent: "Aucun contenu dans ce sujet pour le moment.",
      itemsCount: (count) => `${count} élément${count === 1 ? "" : "s"}`,
      videoType: "Vidéo",
      documentType: "Document",
      moreInTopic: "Plus dans ce sujet",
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
    player: {
      processing: "Cette vidéo est en cours de traitement. Réessayez dans quelques instants.",
      processingError: "Le traitement de cette vidéo a échoué.",
      notReady: "Cette vidéo n'est pas encore disponible.",
      wrongType: "Ce contenu n'est pas une vidéo.",
      playbackError: "La lecture de la vidéo a échoué.",
      loginRequired: "Vous devez vous connecter pour regarder cette vidéo.",
    },
    document: {
      wrongType: "Ce contenu n'est pas un document.",
      notReady: "Ce document n'est pas encore disponible.",
      openInNewTab: "Ouvrir dans un nouvel onglet",
      viewerFallback: "Si le document ne s'affiche pas, utilisez le lien ci-dessus.",
    },
    watchlist: {
      nav: "Ma liste",
      title: "Ma liste",
      empty: "Votre liste est vide pour le moment.",
      addButton: "Ajouter à ma liste",
      removeButton: "Retirer de ma liste",
      addFailed: "Impossible d'ajouter à la liste.",
      removeFailed: "Impossible de retirer de la liste.",
    },
    admin: {
      dashboardNav: "Espace admin",
      categoriesNav: "Catégories",
      categoriesTitle: "Gérer les catégories",
      createCategory: "Créer une catégorie",
      createTopic: "Créer un sujet",
      manage: "Gérer",
      edit: "Modifier",
      delete: "Supprimer",
      save: "Enregistrer",
      cancel: "Annuler",
      confirmDelete: "Voulez-vous vraiment supprimer cet élément ?",
      published: "Publié",
      unpublished: "Non publié",
      slugLabel: "Slug",
      nameEnLabel: "Nom (EN)",
      nameFrLabel: "Nom (FR)",
      titleEnLabel: "Titre (EN)",
      titleFrLabel: "Titre (FR)",
      descEnLabel: "Description (EN)",
      descFrLabel: "Description (FR)",
      coverImageLabel: "Image de couverture (URL)",
      orderLabel: "Ordre",
      publishedLabel: "Publié",
      noCategories: "Aucune catégorie.",
      noTopics: "Aucun sujet.",
      saveFailed: "L'enregistrement a échoué.",
      deleteFailed: "La suppression a échoué.",
      backToCategories: "Retour aux catégories",
      topicsTitle: "Sujets",
      contentTitle: "Contenu",
      createContent: "Créer un contenu",
      typeLabel: "Type",
      videoTypeOption: "Vidéo",
      documentTypeOption: "Document",
      uploadFile: "Téléverser un fichier",
      uploading: "Téléversement en cours...",
      uploadFailed: "Le téléversement a échoué.",
      processingStatusLabel: "Statut de traitement",
      noContent: "Aucun contenu.",
      backToCategory: "Retour à la catégorie",
    },
    analytics: {
      nav: "Statistiques",
      title: "Tableau de bord analytique",
      categoryViewsTitle: "Vues par catégorie",
      dailyActiveTitle: "Utilisateurs actifs par jour",
      completionRatesTitle: "Taux de complétion par contenu",
      viewsLabel: "Vues",
      activeUsersLabel: "Utilisateurs actifs",
      completionRateLabel: "Taux de complétion (%)",
      last7Days: "7 derniers jours",
      last30Days: "30 derniers jours",
      last90Days: "90 derniers jours",
      noData: "Aucune donnée pour le moment.",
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
      heroCta: "Discover",
      exploreCta: "Explore",
    },
    browse: {
      backToHome: "Back to home",
      backToCategory: "Back to category",
      noTopics: "No topics in this category yet.",
      noContent: "No content in this topic yet.",
      itemsCount: (count) => `${count} item${count === 1 ? "" : "s"}`,
      videoType: "Video",
      documentType: "Document",
      moreInTopic: "More in this topic",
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
    player: {
      processing: "This video is still processing. Please check back in a moment.",
      processingError: "Processing this video failed.",
      notReady: "This video isn't available yet.",
      wrongType: "This content isn't a video.",
      playbackError: "Video playback failed.",
      loginRequired: "You need to sign in to watch this video.",
    },
    document: {
      wrongType: "This content isn't a document.",
      notReady: "This document isn't available yet.",
      openInNewTab: "Open in a new tab",
      viewerFallback: "If the document doesn't display, use the link above.",
    },
    watchlist: {
      nav: "My List",
      title: "My List",
      empty: "Your watchlist is empty for now.",
      addButton: "Add to my list",
      removeButton: "Remove from my list",
      addFailed: "Couldn't add to your list.",
      removeFailed: "Couldn't remove from your list.",
    },
    admin: {
      dashboardNav: "Admin dashboard",
      categoriesNav: "Categories",
      categoriesTitle: "Manage categories",
      createCategory: "Create category",
      createTopic: "Create topic",
      manage: "Manage",
      edit: "Edit",
      delete: "Delete",
      save: "Save",
      cancel: "Cancel",
      confirmDelete: "Are you sure you want to delete this?",
      published: "Published",
      unpublished: "Unpublished",
      slugLabel: "Slug",
      nameEnLabel: "Name (EN)",
      nameFrLabel: "Name (FR)",
      titleEnLabel: "Title (EN)",
      titleFrLabel: "Title (FR)",
      descEnLabel: "Description (EN)",
      descFrLabel: "Description (FR)",
      coverImageLabel: "Cover image (URL)",
      orderLabel: "Order",
      publishedLabel: "Published",
      noCategories: "No categories.",
      noTopics: "No topics.",
      saveFailed: "Save failed.",
      deleteFailed: "Delete failed.",
      backToCategories: "Back to categories",
      topicsTitle: "Topics",
      contentTitle: "Content",
      createContent: "Create content",
      typeLabel: "Type",
      videoTypeOption: "Video",
      documentTypeOption: "Document",
      uploadFile: "Upload file",
      uploading: "Uploading...",
      uploadFailed: "Upload failed.",
      processingStatusLabel: "Processing status",
      noContent: "No content.",
      backToCategory: "Back to category",
    },
    analytics: {
      nav: "Analytics",
      title: "Analytics dashboard",
      categoryViewsTitle: "Views by category",
      dailyActiveTitle: "Daily active users",
      completionRatesTitle: "Completion rate by content",
      viewsLabel: "Views",
      activeUsersLabel: "Active users",
      completionRateLabel: "Completion rate (%)",
      last7Days: "Last 7 days",
      last30Days: "Last 30 days",
      last90Days: "Last 90 days",
      noData: "No data yet.",
    },
  },
};

// Base d'authentification locale — La Fabrique Anime
// Format du hash : SHA-256 de "username:password" (jamais de mot de passe en clair dans le dépôt).
// Pour modifier ton identifiant ou mot de passe, utilise l'onglet "Sécurité" dans La Fabrique
// puis remplace ce fichier et pousse sur GitHub.
window.FACTORY_AUTH_DB = {
  version: 1,
  appName: "La Fabrique Anime",
  users: [
    {
      username: "amahgaet",
      displayName: "Gaëtan (Créateur)",
      role: "owner",
      // Hash SHA-256 pour l'identifiant initial ("amahgaet")
      sha256: "4168a81cfd027ded3660a5aa42e036d616af0fe2c662917fa3b844b2cc890427"
    }
  ]
};

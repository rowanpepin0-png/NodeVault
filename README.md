# NodeVault — prototype 0.1

NodeVault est un éditeur de graphes de données local-first. Cette première base fournit :
- un canevas de nœuds déplaçables et de connexions libres ;
- un panneau d'édition des propriétés ;
- une sauvegarde locale IndexedDB ;
- cinq thèmes et une couleur d'accentuation ;
- un champ CSS personnalisé ;
- l'import/export `.nvault` ;
- l'export chiffré AES-GCM avec mot de passe.

## Prérequis
- Node.js 20 ou plus récent
- npm

## Lancer sur ordinateur / navigateur
```bash
npm install
npm run dev
```
Ouvrir l'adresse locale affichée par Vite.

## Construire
```bash
npm run build
```

## Préparer Android
Installer Android Studio et le SDK Android, puis :
```bash
npm install
npm run android:add
npm run android:sync
npm run android:open
```
Dans Android Studio, attendre la synchronisation Gradle, puis choisir **Build > Build Bundle(s) / APK(s) > Build APK(s)**. Pour une APK de publication, utiliser **Build > Generate Signed Bundle / APK** et configurer une clé de signature. Le dossier `android/` est généré localement par Capacitor ; il n'est pas inclus dans cette archive source.

## Obtenir automatiquement une APK avec GitHub Actions (sans Android Studio)
1. Créer un dépôt GitHub vide et y envoyer le contenu de ce dossier.
2. Ouvrir l’onglet **Actions** du dépôt et autoriser les workflows si GitHub le demande.
3. Le workflow **Build NodeVault Android APK** démarre à chaque envoi sur `main` / `master`. Il peut aussi être lancé manuellement avec **Run workflow**.
4. Une fois le workflow terminé avec succès, ouvrir son exécution et télécharger l’artefact **NodeVault-Android-APK** dans la section **Artifacts**.
5. Décompresser l’artefact : `app-debug.apk` est l’APK de test installable sur Android. Autoriser l’installation depuis la source utilisée si Android le demande.

Cette APK est une version **debug**, non signée pour une publication sur Google Play. L’artefact reste disponible 14 jours sur GitHub Actions. Aucun compte GitHub ni dépôt ne peut être créé à la place de l’utilisateur depuis ce projet ; le dépôt doit être créé et alimenté par son propriétaire.

## Préparer iOS / iPadOS
Il faut un Mac avec Xcode installé pour générer, signer et compiler l'application iOS. Après `npm install` :
```bash
npm run build
npx cap add ios
npx cap sync ios
npx cap open ios
```
Dans Xcode, configurer la signature avec un compte Apple Developer adapté, puis lancer sur simulateur ou appareil. La publication sur l'App Store nécessite de respecter les règles Apple et son processus de validation.

## Préparer Tauri (Windows / Linux / macOS)
Installer les prérequis Tauri de la plateforme (Windows, Linux ou macOS) : https://tauri.app/start/prerequisites/
Puis :
```bash
npm install
npm run build
npx tauri init
```
Lors de l'initialisation, utiliser `dist` comme dossier des ressources frontend et `npm run dev` comme commande de développement. Ajouter ensuite les commandes Tauri souhaitées.

## Format de sauvegarde
Le fichier `.nvault` contient un document JSON versionné avec les nœuds et les connexions. L'export peut être chiffré avec AES-GCM (PBKDF2-SHA-256, 310 000 itérations). Garder le mot de passe en lieu sûr : il n'existe aucun mécanisme de récupération.

## État et limites de ce prototype
Ce dépôt est un prototype fonctionnel de l'éditeur et du transfert de données, pas encore un gestionnaire de mots de passe prêt pour des secrets réels.
- Les données du graphe sont stockées localement dans IndexedDB.
- Le coffre-fort n'est pas encore verrouillé à l'ouverture et les champs ne sont pas chiffrés individuellement dans la base.
- L'export chiffré protège le fichier exporté uniquement.
- Le CSS personnalisé est puissant : n'importer que du CSS de confiance.
- L'interface partage son code entre plateformes, mais les projets Android et Tauri doivent encore être générés avec leurs outils respectifs.
- Aucun serveur NodeVault, compte utilisateur ou synchronisation cloud n'est inclus.

## Prochaines étapes recommandées
1. Chiffrer les champs sensibles dans le stockage local et ajouter le déverrouillage du coffre.
2. Ajouter types de nœuds, champs personnalisés, groupes et relations typées.
3. Améliorer l'ergonomie tactile et les menus contextuels mobiles.
4. Ajouter validation, migration et aperçu avant import.
5. Générer les projets natifs Android et desktop, puis tester sur appareils réels.

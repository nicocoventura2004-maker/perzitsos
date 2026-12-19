# Tableau Google : sauvegarde et feedbacks

**Déjà fait le 19 décembre 2026** (tableau « Perzitsos Feedbacks »). À refaire seulement pour un nouveau tableau : environ 5 minutes, sur ordinateur.

1. Ouvrir [sheets.new](https://sheets.new) et nommer le tableau « Perzītsos ».
2. **Extensions** › **Apps Script**. Effacer ce qui est écrit, coller tout `apps-script/Code.gs`, enregistrer (disquette).
3. En haut, choisir la fonction **tester**, puis **Exécuter**. Accepter l'autorisation : choisir son compte, puis **Paramètres avancés** › **Accéder à … (non sécurisé)**. C'est normal pour un script personnel. Cocher toutes les cases s'il y en a. Les onglets « Feedbacks » et « Sauvegardes » apparaissent dans le tableau.
4. **Déployer** › **Nouveau déploiement** › roue dentée › **Application Web**. **Exécuter en tant que** : Moi. **Qui a accès** : Tout le monde. Puis **Déployer**.
5. Copier l'**URL de l'application Web**, qui finit par `/exec`, et la mettre dans `src/config.ts` (`FEEDBACK_URL`).

L'URL n'est pas secrète. Elle permet d'ajouter des feedbacks (100 par jour), de demander le rapport (5 par jour), et de lire une sauvegarde seulement avec son code de 8 caractères.

## Au quotidien
- Onglet **Feedbacks** : une ligne par retour. Écrire **corrigé** ou **ignoré** dans la colonne statut pour qu'il quitte les rapports.
- Onglet **Sauvegardes** : une ligne par code, remplacée à chaque envoi. Ne rien y modifier à la main.

## Si le script change
Recoller `Code.gs`, enregistrer, puis **Déployer** › **Gérer les déploiements** › crayon › **Nouvelle version** › **Déployer**. L'URL reste la même.

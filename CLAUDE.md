# Perzītsos

PWA en français pour apprendre le haut-valyrien sur iPhone, pour son propriétaire seul. Vite, React, TypeScript, sans serveur. Projet séparé de Xué (mandarin), dont il reprend la méthode. **État et suite : `PLAN.md`.**

## Commandes
- `npm run dev` : lancer l'app (port 5183)
- `npm test`, `npm run typecheck`, `npm run build`
- `npm run verif` : avant de publier, dans un vrai Chrome : installation, sons, mise à jour sans perte, hors ligne, petits écrans
- `npm run voix` : fait les sons qui manquent dans `public/audio` (clé Azure lue dans le projet Xué, jamais copiée ici). À relancer après tout changement de texte valyrien

## Fichiers clés
- `src/data/lecons1.ts` à `lecons3.ts` : les 36 leçons ; `lecons.ts` : volcans et mots ; `formes.json` : tableaux du dictionnaire, faits par `scripts/formes.py`, ne pas modifier à la main
- `src/lib/juger.ts` : correction des réponses (accent oublié, mauvaise fin, ordre, aide) ; `francais.ts` : correction d'une traduction en français, souple (articles, il ou elle, genre, autres sens, une lettre) ; `parcours.ts` : étapes d'une leçon, erreurs reposées à la fin ; `srs.ts` : révisions, choix des exercices et de l'endroit (`screens/ChoixRevision.tsx`) ; `store.ts` et `migrate.ts` : sauvegarde (`perzitsos:v1`)
- `src/lib/speech.ts` : sons et cache hors ligne ; `update.ts` : mises à jour, jamais pendant une leçon
- `src/lib/enLigne.ts` : sauvegarde en ligne (code par téléphone) ; `feedbackSend.ts` : feedbacks ; `apps-script/` : script Google et mode d'emploi ; adresse dans `src/config.ts`
- `src/lib/ecran.ts` : page trop courte au lancement sur iPhone (bug d’iOS)
- `src/components/Dragon.tsx` : mascotte ; `VolcanDessin.tsx` : éruption, lave, roches et fumée des volcans

## Règles
- N'inventer aucun mot ni aucune forme : tout se vérifie dans `C:\High Valyrian\hv2_pack` (lecture seule, fichiers 130 et 131). Garder les macrons. Ne jamais demander une forme pas encore montrée.
- House of the Dragon : saison 1 seulement, aucun spoiler au-delà.
- Le propriétaire tape ses réponses et n'enregistre jamais sa voix.
- Ne jamais perdre la progression : tout changement de format passe par `migrate.ts`, avec un test. Les identifiants de mots et de leçons ne changent plus une fois publiés.
- Voix : réglage B, Azure Tamás (hongrois). Ne pas la retoucher après coup, le résultat est robotique.
- Tout marche hors ligne et à 375 px. Textes simples, sans tiret cadratin.
- Chaque push sur `main` publie aussitôt l'app sur GitHub Pages : commit et push seulement sur demande. Le dépôt est public. Aucune clé ni adresse e-mail dans le projet.

## Grammaire à respecter dans les phrases
- Pas de vocatif avant le volcan 6 ; pas d'`issa` avec un lieu.
- korigon, jollōragon, iderēbagon : sans complément. kisikagon : l'animal à l'objet. baelagon, dohaeragon, ȳdragon : la personne à l'objet.
- bisy et bony pour le vivant, kesy et kony pour les choses. Après « X et Y », verbe au pluriel.

# Plan

## État au 19 décembre 2026
- Plan des 14 volcans validé (`C:\High Valyrian\app\plan-lecons.txt`). Volcans 1 à 3 construits : 36 leçons, 145 mots, 492 sons.
- Faits : leçons, « Je connais déjà », révisions, entraînement, lexique et grammaire, progrès, série, fêtes, réveil des volcans, copie de la progression par fichier, hors ligne.
- En ligne depuis le 19 décembre 2026 : https://nicocoventura2004-maker.github.io/perzitsos/ . Cette adresse ne change plus : la progression du téléphone y est liée.

## Vérifié
- Les 36 leçons jouées en entier avec les bonnes réponses, à 375 px, sans défaut. Les 145 fiches ouvertes.
- `npm run verif` : installation, 492 sons lisibles, mise à jour sans perte, hors ligne, 320 et 375 px.

## Pas vérifié
- Un vrai iPhone : clavier, son au premier toucher, installation sur l'écran d'accueil.
- Les sons à l'oreille. Les plus loin du rythme visé : « Ao iderēbā », « hūra », « Kesīr umbi », « Kirimvose, yn… geros! », « Pōnte izūgi ».

## Choix à connaître
- Volcans : on grimpe du pied au cratère (leçon 1 en bas), la lave monte avec les leçons. La douzième leçon déclenche l'éruption (`Eruption` dans `VolcanDessin.tsx`, son `eruption` calculé, explosion à 1,2 s dans les deux), puis le volcan reste en éruption calme sur sa page.
- Bas de l'écran sur iPhone : avec `apple-mobile-web-app-status-bar-style` à `black-translucent`, iOS amputait la page de la hauteur de la zone de l'heure et laissait une bande vide en bas (bugs.webkit.org 313800, 317153). Réglage remis à `default`, comme Xué : la page commence sous l'heure et va jusqu'en bas. iOS lit ce réglage quand on ajoute l'icône : il faut la remettre, après une copie de la progression (Réglages). `src/lib/ecran.ts` limite l'écart pour l'ancienne icône.
- Les formes seules des exercices « Mets à la bonne forme » n'ont pas de son.
- Une carte ratée revient deux fois au plus dans la séance, puis le lendemain.
- Comprendre un mot : le lire d'abord, l'écouter la fois d'après.
- Licence des sons du wiki inconnue : ne pas les publier. L'app n'utilise que la voix Azure.

Début de leçon (20 décembre 2026) : « Au programme » montre les mots et un résumé de la grammaire (ligne `a` de chaque leçon, testée), avec un exemple de la règle. Une leçon commencée propose « Reprendre » ou « Recommencer depuis le début ».

Révisions et erreurs (20 décembre 2026) :
- Avant de réviser ou de s'entraîner, un écran de choix : durée, types d'exercices (écrire en valyrien, mot lu, mot entendu, traduire en français, grammaire), endroit (tout, un volcan, une leçon). Gardé dans `settings.revision`, lu par `migrate.ts`, testé.
- Traduire en français : un mot (carte « c: ») ou une phrase (carte « g: »), et une phrase à la fin de chaque leçon. Correction souple dans `lib/francais.ts`. D'autres traductions s'écrivent après `//` côté français d'une ligne `p`. « J'avais juste » compte la réponse juste et l'envoie dans les retours : y regarder pour ajouter des variantes.
- Une erreur revient à la fin de la leçon ou de la révision, comme sur Duolingo, jusqu'à trois fois (« Erreur précédente »). Le retour le dit : « On la reposera à la fin. »

## Suite
1. Essai sur iPhone, corrections.
2. Sauvegarde en ligne et feedbacks : script installé dans le tableau « Perzitsos Feedbacks », adresse dans `src/config.ts`. Essayé en vrai le 19 décembre 2026 : sauvegarde, récupération et feedback. Pas encore essayé : le rapport par e-mail, et le tout sur iPhone. En ligne depuis ce jour.
3. Volcans 4 à 10, puis 11 à 14 et les glyphes.

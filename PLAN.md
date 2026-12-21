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
- Un mot en révision tourne sur cinq fois : écrire, lire, écouter, écrire, traduire en français.
- Licence des sons du wiki inconnue : ne pas les publier. L'app n'utilise que la voix Azure.

Début de leçon (20 décembre 2026) : « Au programme » montre les mots et un résumé de la grammaire (ligne `a` de chaque leçon, testée), avec un exemple de la règle. Une leçon commencée propose « Reprendre » ou « Recommencer depuis le début ».

Révisions et erreurs (20 décembre 2026) :
- Avant de réviser ou de s'entraîner, un écran de choix : durée, types d'exercices (écrire en valyrien, mot lu, mot entendu, traduire en français, grammaire), endroit (tout, un volcan, une leçon). Gardé dans `settings.revision`, lu par `migrate.ts`, testé.
- Traduire en français : un mot (carte « m: ») ou une phrase (carte « g: »), et une phrase à la fin de chaque leçon. Correction souple dans `lib/francais.ts`. D'autres traductions s'écrivent après `//` côté français d'une ligne `p`. « J'avais juste » compte la réponse juste et l'envoie dans les retours : y regarder pour ajouter des variantes.
- Une erreur revient à la fin de la leçon ou de la révision, comme sur Duolingo, jusqu'à trois fois (« Erreur précédente »). Le retour le dit : « On la reposera à la fin. »

Règles de grammaire réécrites (20 décembre 2026), à la demande de Nicolas (« trop simplifiées, pas assez expliquées ») :
- Une seule longue page par leçon, avec intertitres (`h`), encadrés pour les pièges et exceptions (`n`), vrais termes expliqués une fois (radical, terminaison, accusatif, genre, déclinaison…).
- Tableaux complets : les formes pas encore apprises sont en gris, avec « à venir : volcan X, leçon Y » (3e champ d'une ligne `t`). Un test vérifie que chaque mot valyrien d'un tableau existe dans les tableaux des sources.
- Titres : le nom de la règle (« Présent : il, elle (-s, -as) »), et un sous-titre qui dit ce que couvre la leçon. Les identifiants ne changent pas : la progression est gardée.
- Corrigé : mele suit kirine (pluriel meli), pas gevie. Partout « genre » au lieu de « famille ».
- Exemples inchangés : aucun son à refaire.
- Pour les volcans suivants, écrire les règles de la même façon : pourquoi chaque forme, et chaque exception (lj devant i, voyelle qui tombe, -za après l et r…).

Calendrier des séries (21 décembre 2026) : toucher la flamme (Aujourd'hui, Progrès) ouvre `screens/Calendrier.tsx`. Série en cours, record, jours travaillés, un mois à la fois (flèches, du premier mois travaillé au mois en cours), jours faits en orange, reliés dans la même semaine, prochain palier. Lu dans `days`, aucun changement de sauvegarde. Logique dans `lib/serie.ts`, testée. Volcan 3 renommé « Les quatre genres ».

« Je ne peux pas écouter maintenant » (21 décembre 2026, demandé par feedback) : sous la dictée d'une leçon, le lien enlève la dictée en cours et celles reposées plus loin (`sansDictee` dans `lib/parcours.ts`, testé), sans erreur ni point. En révision, sous « Qu'est-ce que tu entends ? », les cartes d'écoute deviennent des cartes de lecture jusqu'à la fin de la séance. Rien n'est gardé : la fois suivante, l'écoute revient.

Notes de F à A (21 décembre 2026), demandées par Nicolas, comme dans Anki :
- Une seule carte par mot (« m: », qui remplace « e: » écrire et « c: » comprendre ; la plus faible est gardée, `fusionner` dans `migrate.ts`, testé) et une par règle (« g: »). La note précise reste celle de FSRS ; la lettre la résume d'après la stabilité : F moins de 2 jours, E 2 à 5, D 5 à 12, C 12 à 30, B 30 à 90, A plus de 90 (`SEUILS` dans `lib/srs.ts`).
- AnkiApp (devenu AlgoApp) ne publie pas de règle pour ses lettres, seulement les boutons et FSRS : les seuils sont les nôtres.
- Réponse juste : Good (Hard avec l'indice). Petite erreur (accent oublié, ou une lettre de travers : verdict « presque » de `juger.ts`, seulement si ce n'est ni un autre mot ni une autre forme) : Hard, et un cran de moins au moins. Grosse erreur (autre mot, rien, mauvais choix, « Je ne sais pas ») : Again, deux crans de moins au moins. Tout testé.
- Réviser : choix des lettres (F à A, au moins une), avec le nombre de cartes. L'entraînement prend toutes les cartes de ces lettres, même pas dues (« Tout » : sans limite), et fait bouger les notes, sans compter dans la limite du jour.
- Affichage : « vala D → C » un instant en haut de la révision ; lettre de chaque mot et règle dans le Lexique, filtre par lettre, ligne « Note C : tient 12 à 30 jours » dans la fiche ; barres par lettre dans Progrès.
- Trois bonnes réponses de suite mènent souvent de E à A (environ 50 jours) : c'est la courbe de FSRS, pas un défaut.

## Suite
1. Essai sur iPhone, corrections.
2. Sauvegarde en ligne et feedbacks : script installé dans le tableau « Perzitsos Feedbacks », adresse dans `src/config.ts`. Essayé en vrai le 19 décembre 2026 : sauvegarde, récupération et feedback. Pas encore essayé : le rapport par e-mail, et le tout sur iPhone. En ligne depuis ce jour.
3. Volcans 4 à 10, puis 11 à 14 et les glyphes.

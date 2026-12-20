// Volcan 1, « Qui fait quoi ». Format (aussi pour lecons2.ts et lecons3.ts), une ligne par élément :
// = identifiant | titre | nom de la règle
// a texte                                   ce que la leçon apprend en grammaire, montré avant de commencer
// m mot | français | note (facultatif)      un mot de la leçon
// r texte                                   un paragraphe de la règle ; {…} = en couleur
// t valyrien | français                     une ligne de tableau dans la règle
// e valyrien | français                     un exemple ; {…} = la terminaison en couleur
// c texte                                   où se passe la scène
// d qui | valyrien | français               une réplique de la scène
// p français | valyrien                     une phrase à taper. « + » sépare les groupes qui peuvent changer de place
//                                           avant le verbe ; (x) = facultatif, caché ; [x] = facultatif, montré ; // = autre réponse
//                                           côté français, « // » donne d'autres traductions acceptées (la première est montrée)
// q valyrien | juste // faux // faux        une phrase à comprendre
// f exercices de forme (voir lib/formes.ts)
// Toutes les phrases sont écrites pour l'app ; les tests contrôlent que chaque forme est dans les tableaux.
export const LECONS_1 = `
= premiers-sons | Premiers sons | Les voyelles longues
a Le trait sur une voyelle la rend longue : a court, {ā} long. Tu l'écris en doublant la lettre ({aa}, {uu}). Et où tombe l'accent.
m vala | homme
m ābra | femme
m rytsas | bonjour
m geros | au revoir | Mot à mot : « Ô chemin ! »
r Un trait sur une voyelle la rend deux fois plus longue : {a} est court, {ā} est long. Ce trait peut changer le mot, alors il compte dans ta réponse.
r Pour l'écrire, double la lettre : {aa} donne ā, {uu} donne ū. Tu peux aussi toucher la lettre au-dessus du clavier.
r L'accent tombe presque toujours sur l'avant-dernière syllabe : {va}-la, {ā}-bra. Le g est toujours dur et y se dit presque i.
e V{a}la | Homme, a court
e {Ā}bra | Femme, ā long
c Un voyageur passe la porte de Volantis. Un garde compte les gens.
d Le garde | Rytsas! | Bonjour !
d Le voyageur | Rytsas! | Bonjour !
d Le garde | Vala, ābra… | Un homme, une femme…
d Le voyageur | Geros! | Au revoir !
p Bonjour ! | Rytsas!
p Un homme, une femme. | Vala, ābra.
p Au revoir ! | Geros!
q Geros! | Au revoir ! // Bonjour ! // Une femme !

= c-est-une-mere | C'est une mère | Issa, et pas d'article
a Dire « est » et « c'est » avec {issa}, placé à la fin de la phrase. Il n'y a pas d'article.
m muña | mère | Aussi la tante, si c'est la sœur de la mère.
m kepa | père | Aussi l'oncle, si c'est le frère du père.
m taoba | garçon
m riña | fille, enfant | Pour « la fille de quelqu'un », c'est un autre mot : tala.
r {issa} veut dire « est ». Il se place à la fin de la phrase.
r Il n'y a pas d'article : vala veut dire « homme », « un homme » ou « l'homme ». La phrase entière le dit.
r Sans sujet, issa veut dire « c'est » : muña issa, c'est une mère.
e Muña {issa}. | C'est une mère.
e Vala kepa {issa}. | L'homme est un père.
c Un garde présente les gens de la cour à un visiteur.
d Le garde | Vala kepa issa. | L'homme est un père.
d Le garde | Ābra muña issa. | La femme est une mère.
d La mère | Taoba issa. | C'est un garçon.
d La mère | Riña issa. | C'est une fille.
p C'est un garçon. | Taoba issa.
p La femme est une mère. | Ābra muña issa.
p L'homme est un père. | Vala kepa issa.
q Riña issa. | C'est une fille. // C'est un garçon. // C'est une mère.

= il-dort | Il dort, elle pleure | Le verbe à « il » ou « elle »
a Le verbe à « il » ou « elle » : enlever {-gon} et mettre {-s} ou {-as}.
m morghūljagon | mourir
m ēdrugon | dormir
m limagon | pleurer
m līrigon | sourire
r Le dictionnaire donne l'infinitif, qui finit en {-gon}. Enlève cette fin et mets celle de la personne.
r Pour « il » ou « elle » : {-s} après une voyelle (ēdru-, ēdrus), {-as} après une consonne (morghūlj-, morghūljas).
r Le pronom est inutile : ēdrus suffit pour « il dort » ou « elle dort ».
e Vala ēdru{s}. | L'homme dort.
e Riña lima{s}. | La fille pleure.
e Kepa morghūlj{as}. | Le père meurt.
c La nuit, dans une auberge. L'hôtesse fait le tour des chambres.
d L'hôtesse | Vala ēdrus. | L'homme dort.
d L'hôtesse | Riña līris. | La fille sourit.
d Sa sœur | Taoba limas. | Le garçon pleure.
d L'hôtesse | Muña ēdrus. | La mère dort.
p L'homme dort. | Vala ēdrus.
p La fille sourit. | Riña līris.
p Elle pleure. | Limas.
p Le père meurt. | Kepa morghūljas.
q Taoba limas. | Le garçon pleure. // Le garçon sourit. // Le garçon dort.
f il

= les-hommes | Les hommes | Le pluriel en -i, et le verbe à « ils »
a Le pluriel des noms ({-a} devient {-i}) et le verbe à « ils » ({-si} ou {-is}).
m tala | fille (de quelqu'un)
m lēkia | grand frère
m mandia | grande sœur
m zokla | loup
r Au pluriel, {-a} devient {-i} : vala, vali. Après un i, les deux i se fondent en {ī} : lēkia, lēkī.
r Pour « ils » ou « elles », le verbe finit par {-si} après une voyelle : ēdrusi. Après une consonne, par {-is} : morghūlis.
e Val{i} ēdru{si}. | Les hommes dorment.
e Zokl{i} morghūl{is}. | Les loups meurent.
e Lēk{ī} līri{si}. | Les grands frères sourient.
c Deux sœurs regardent la neige depuis la tour.
d L'aînée | Zokli ēdrusi. | Les loups dorment.
d La cadette | Zokla limas! | Un loup pleure !
d L'aînée | Vali morghūlis. | Les hommes meurent.
d La cadette | Riñi limasi. | Les filles pleurent.
p Les hommes dorment. | Vali ēdrusi.
p Les loups meurent. | Zokli morghūlis.
p Les grands frères sourient. | Lēkī līrisi.
p Les grandes sœurs pleurent. | Mandī limasi.
q Mandī ēdrusi. | Les grandes sœurs dorment. // La grande sœur dort. // Les grands frères dorment.
f ils pluriel-a

= l-objet | L'homme voit la femme | L'objet : -a devient -e
a L'objet (accusatif), celui qui reçoit l'action : {-a} devient {-e}. L'ordre : sujet, objet, verbe.
m urnegon | voir
m rȳbagon | entendre, écouter
m jorrāelagon | aimer | Le verbe de l'amour, plus fort que raqagon. Aussi « avoir besoin de ».
m ellagon | serrer dans ses bras
r Celui qui fait l'action garde {-a}. Celui qui la reçoit, l'objet (accusatif), prend {-e} : ābra, ābre.
r L'ordre habituel est : sujet, objet, verbe. Le verbe reste à la fin.
r Après r ou l, « il » se dit souvent {-za} : jorrāelza, il aime.
e Vala ābr{e} urnes. | L'homme voit la femme.
e Ābra val{e} urnes. | La femme voit l'homme.
e Muña riñ{e} jorrāelza. | La mère aime la fille.
c Une famille se retrouve après un long voyage.
d Un voisin | Muña taobe ellas. | La mère serre le garçon dans ses bras.
d Un voisin | Taoba muñe jorrāelza. | Le garçon aime la mère.
d Sa femme | Riña zokle rȳbas. | La fille entend un loup.
d Sa femme | Zokla riñe urnes! | Le loup voit la fille !
p L'homme voit la femme. | Vala + ābre + urnes.
p Le garçon entend un loup. // Le garçon écoute un loup. | Taoba + zokle + rȳbas.
p La fille aime le père. | Riña + kepe + jorrāelza.
p Le père serre le garçon dans ses bras. // Le père prend le garçon dans ses bras. | Kepa + taobe + ellas.
q Ābra vale urnes. | La femme voit l'homme. // L'homme voit la femme. // Les femmes voient l'homme.
f objet-a

= ordre | L'ordre des mots | L'objet peut passer en premier
a Mettre l'objet en premier pour insister. Le verbe reste à la fin.
m ipradagon | manger
m jurnegon | regarder
m kipagon | monter (un animal) | Pour un cheval ou un dragon.
m idakogon | attaquer
r Le verbe reste à la fin. Devant lui, l'objet peut passer en premier : {ābre} vala urnes.
r Le sens ne change pas, car {-e} montre toujours l'objet. On déplace l'objet pour insister sur lui.
r Après p, t, k ou q, « il » se dit souvent {-sa} : kipsa, il monte.
e Zokla taob{e} idakos. | Le loup attaque le garçon.
e Taob{e} zokla idakos. | Le garçon, un loup l'attaque.
c Des loups entrent dans un village du Nord.
d Un vieux | Zokla vale idakos! | Un loup attaque l'homme !
d Une femme | Zokle vala ipradas. | Le loup, l'homme le mange.
d Un vieux | Riña zokle kipsa! | La fille monte un loup !
d Une femme | Vali riñe jurnesi. | Les hommes regardent la fille.
p Le loup attaque le père. | Zokla + kepe + idakos.
p La fille monte le loup. | Riña + zokle + kipsa.
p Les hommes regardent la femme. | Vali + ābre + jurnesi.
p Le loup mange. | Zokla ipradas.
q Taobe zokla ipradas. | Le loup mange le garçon. // Le garçon mange le loup. // Les garçons mangent le loup.
f objet-a

= le-dragon | Le dragon | L'objet des mots en -es : -ī
a Quand le dragon reçoit l'action, zaldrīzes devient zaldrīz{ī}, avec un ī long.
m zaldrīzes | dragon
m gryves | ours
m hontes | oiseau
m hobres | bouc | Aussi une insulte.
r Les mots en {-es} ont l'objet en {-ī} long : zaldrīzes, zaldrīzī.
r Le sujet garde sa fin : c'est toujours la fin du mot qui dit qui mange qui.
e Zaldrīz{es} hobr{ī} ipradas. | Le dragon mange le bouc.
e Vala zaldrīz{ī} kipsa. | L'homme monte le dragon.
c À Peyredragon, deux gardes observent un dragon.
d Le jeune | Zaldrīzes ēdrus. | Le dragon dort.
d Le vieux | Hobres zaldrīzī jurnes. | Le bouc regarde le dragon.
d Le jeune | Zaldrīzes hobrī ipradas! | Le dragon mange le bouc !
d Le vieux | Zaldrīzes līris. | Le dragon sourit.
p L'homme voit un dragon. | Vala + zaldrīzī + urnes.
p Le dragon mange le bouc. | Zaldrīzes + hobrī + ipradas.
p L'ours attaque l'oiseau. | Gryves + hontī + idakos.
p La fille aime le dragon. | Riña + zaldrīzī + jorrāelza.
q Gryvī zaldrīzes idakos. | Le dragon attaque l'ours. // L'ours attaque le dragon. // L'ours et le dragon attaquent.
f objet-es

= le-roi | Le roi | L'objet des mots en -ys : -i
a Quand le roi reçoit l'action, dārys devient dār{i}, avec un i court.
m dārys | roi
m azantys | chevalier
m mentys | soldat
m voktys | prêtre, prêtresse
r Les mots en {-ys} ont l'objet en {-i} court : dārys, dāri.
r Compare : -es donne un {ī} long (zaldrīzī), -ys donne un {i} court (dāri).
e Dār{ys} azant{i} jurnes. | Le roi regarde le chevalier.
e Azantys dār{i} jorrāelza. | Le chevalier aime le roi.
c Dans la salle du trône, un dragon est entré.
d Le prêtre | Zaldrīzes dāri jurnes. | Le dragon regarde le roi.
d Un garde | Dārys zaldrīzī jorrāelza. | Le roi aime le dragon.
d Le prêtre | Mentys azanti idakos! | Le soldat attaque le chevalier !
d Un garde | Azantys morghūljas. | Le chevalier meurt.
p Le roi voit le chevalier. | Dārys + azanti + urnes.
p Le chevalier aime le roi. | Azantys + dāri + jorrāelza.
p Le soldat entend le prêtre. // Le soldat écoute le prêtre. | Mentys + vokti + rȳbas.
p Le dragon attaque le roi. | Zaldrīzes + dāri + idakos.
q Dāri mentys jurnes. | Le soldat regarde le roi. // Le roi regarde le soldat. // Les soldats regardent le roi.
f objet-ys

= rois-et-dragons | Les rois et les dragons | Les pluriels -esse et -yssy
a Plusieurs dragons ou plusieurs rois qui agissent : zaldrīz{esse}, dār{yssy}.
m urnerys | garde
m zentys | invité
m jentys | chef
m arghurys | chasseur
r Au pluriel, {-es} devient {-esse} : zaldrīzesse. {-ys} devient {-yssy} : dāryssy.
r C'est le pluriel du sujet, celui qui agit. Le pluriel de l'objet arrive à la prochaine leçon.
e Zaldrīz{esse} ēdrusi. | Les dragons dorment.
e Dār{yssy} līrisi. | Les rois sourient.
c Un banquet au château. Deux serviteurs regardent la salle.
d La cuisinière | Zentyssy ipradis. | Les invités mangent.
d Le page | Urneryssy jenti jurnesi. | Les gardes regardent le chef.
d La cuisinière | Arghuryssy gryvī urnesi! | Les chasseurs voient un ours !
d Le page | Gryves zenti ipradas! | L'ours mange un invité !
p Les dragons dorment. | Zaldrīzesse ēdrusi.
p Les rois sourient. | Dāryssy līrisi.
p Les gardes voient le chasseur. | Urneryssy + arghuri + urnesi.
p Les invités aiment le chef. | Zentyssy + jenti + jorrāelzi.
q Jentyssy arghuri jurnesi. | Les chefs regardent le chasseur. // Le chef regarde le chasseur. // Les chasseurs regardent le chef.
f pluriel-s

= voit-les-hommes | Il voit les hommes | L'objet pluriel : -ī
a Plusieurs hommes qui reçoivent l'action : val{ī}, avec un ī long. À ne pas confondre avec vali, les hommes qui agissent.
m qryldes | sanglier, cochon
m vōljes | corbeau | Devant ī, le lj devient l : vōlī.
m atroksia | hibou, chouette
m dāria | reine
r À l'objet, le pluriel de tous ces noms finit par {-ī} : valī, dārī, zaldrīzī.
r Compare : val{i} (court), les hommes qui agissent ; val{ī} (long), les hommes qui reçoivent l'action.
r Pour les mots en -es, zaldrīzī sert au singulier et au pluriel : « le dragon » ou « les dragons ». La situation le dit.
e Dāria val{ī} urnes. | La reine voit les hommes.
e Vōljes azant{ī} jurnes. | Le corbeau regarde les chevaliers.
c La reine observe la cour depuis son balcon.
d Une dame | Dāria azantī jurnes. | La reine regarde les chevaliers.
d Une autre | Azantyssy dārie jorrāelzi. | Les chevaliers aiment la reine.
d Une dame | Atroksia vōlī idakos! | Un hibou attaque les corbeaux !
d Une autre | Dāria līris. | La reine sourit.
p La reine voit les hommes. | Dāria + valī + urnes.
p Le chasseur voit les sangliers. | Arghurys + qryldī + urnes.
p Les femmes entendent les loups. // Les femmes écoutent les loups. | Ābri + zoklī + rȳbis.
p Les corbeaux regardent la reine. | Vōljesse + dārie + jurnesi.
q Vali zoklī urnesi. | Les hommes voient les loups. // Les loups voient les hommes. // L'homme voit les loups.
f objet-pluriel

= et-mais-ou | Et, mais, ou | « Et » en allongeant la fin
a Dire « et » entre deux noms en allongeant la dernière voyelle, et relier deux phrases.
m se | et
m yn | mais
m iā | ou
m sesīr | aussi | Se met devant le mot qu'il touche. Veut dire aussi « même ».
r Pour « et » entre deux noms, on allonge la dernière voyelle du second, et l'accent va dessus : vala ābr{ā}, l'homme et la femme.
r Le petit mot {se} veut aussi dire « et ». Il sert surtout à relier deux phrases.
r Deux sujets ensemble : le verbe est au pluriel.
e Vala ābr{ā} ēdrusi. | L'homme et la femme dorment.
e Vala ēdrus, {yn} riña limas. | L'homme dort, mais la fille pleure.
e {Sesīr} zaldrīzes ēdrus. | Le dragon aussi dort.
c Le soir, au camp. Deux gardes comptent ceux qui dorment.
d Le garde | Taoba riñā ēdrusi. | Le garçon et la fille dorment.
d Son ami | Sesīr zaldrīzes ēdrus. | Le dragon aussi dort.
d Le garde | Muña ēdrus, yn kepa ipradas. | La mère dort, mais le père mange.
d Son ami | Zokla iā gryves! | Un loup ou un ours !
p L'homme et la femme dorment. | Vala ābrā ēdrusi. // Vala se ābra ēdrusi.
p La fille sourit, mais le garçon pleure. | Riña līris, yn taoba limas.
p Le dragon aussi dort. // Le dragon dort aussi. | Sesīr zaldrīzes ēdrus.
p Un roi ou une reine. | Dārys iā dāria.
q Kepa muñā riñe jurnesi. | Le père et la mère regardent la fille. // Le père regarde la mère et la fille. // La mère regarde le père et la fille.

= oui | Oui ? | Les questions, et issa pour « oui »
a Poser une question sans changer l'ordre des mots, et dire « oui » avec {issa}.
m kirimvose | merci
m kostilus | s'il te plaît | Aussi « peut-être ».
m sīr | maintenant
m kesīr | ici
r Une question garde le même ordre. Seule la voix monte : zaldrīzes ēdrus{?}
r Pour dire oui : {issa}.
r sīr et kesīr se mettent devant le verbe.
e Zaldrīzes ēdrus? | Le dragon dort ?
e {Issa}, zaldrīzes ēdrus. | Oui, le dragon dort.
e Dārys {kesīr} ēdrus. | Le roi dort ici.
c Un visiteur arrive devant la fosse aux dragons.
d Le visiteur | Rytsas! Zaldrīzes kesīr ēdrus? | Bonjour ! Le dragon dort ici ?
d La gardienne | Issa, sīr ēdrus. | Oui, il dort maintenant.
d Le visiteur | Zaldrīzes valī ipradas? | Le dragon mange les hommes ?
d La gardienne | Issa! Kesīr, kostilus. | Oui ! Par ici, s'il te plaît.
d Le visiteur | Kirimvose, yn… geros! | Merci, mais… au revoir !
p Le dragon dort ici ? | Zaldrīzes + kesīr + ēdrus?
p Oui, merci. | Issa, kirimvose.
p Le roi mange maintenant. | Dārys + sīr + ipradas.
p Ici, s'il te plaît. // Ici, s'il vous plaît. | Kesīr, kostilus.
q Ābra taobe rȳbas? | La femme entend le garçon ? // Le garçon entend la femme ? // Les femmes entendent le garçon ?
`

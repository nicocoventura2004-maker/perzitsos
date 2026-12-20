// Volcan 1, « Qui fait quoi ». Format (aussi pour lecons2.ts et lecons3.ts), une ligne par élément :
// = identifiant | titre | sous-titre       titre : le nom de la règle (aussi sur la carte) ; sous-titre : ce que couvre la leçon
// a texte                                   ce que la leçon apprend en grammaire, montré avant de commencer
// m mot | français | note (facultatif)      un mot de la leçon
// r texte                                   un paragraphe de la règle ; {…} = en couleur
// h texte                                   un intertitre dans la règle
// n texte                                   un encadré : piège, exception, astuce
// t valyrien | français | leçon (facult.)   une ligne de tableau dans la règle ; la leçon (ou « v4 ») où cette forme
//                                           est apprise, si c'est ailleurs : grisée si c'est plus tard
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
= premiers-sons | Voyelles longues et accent | Le trait sur la voyelle, les sons à connaître et la syllabe accentuée
a Les voyelles longues : un trait sur la lettre, {ā}, la fait durer deux fois plus. Tu l'écris en doublant la lettre ({aa}). Les sons qui piègent un francophone, et où tombe l'accent.
m vala | homme
m ābra | femme
m rytsas | bonjour
m geros | au revoir | Mot à mot : « Ô chemin ! »
h Voyelles courtes et longues
r Le valyrien a six voyelles : a, e, i, o, u, y. Chacune existe en deux versions, courte et longue.
r La version longue porte un trait au-dessus, qu'on appelle un {macron} : ā, ē, ī, ō, ū, ȳ. Elle se prononce comme la courte, mais on la tient deux fois plus longtemps.
r Le trait peut changer le sens d'un mot. Tu en verras des exemples dès la leçon 8 : dāri et dārī ne disent pas la même chose. Le trait compte donc dans tes réponses.
n Pour écrire une voyelle longue, tape la lettre deux fois : {aa} donne ā, {uu} donne ū, {yy} donne ȳ. Tu peux aussi toucher la lettre au-dessus du clavier.
e V{a}la | Homme, a court
e {Ā}bra | Femme, ā long
h Les sons qui piègent un francophone
t u | toujours « ou », comme dans « loup »
t e | toujours prononcé, comme « è » : jamais muet
t y | un i dit les lèvres arrondies : le u de « lune »
t g | toujours dur, comme dans « gare », même devant e ou i
t s | toujours comme dans « sol », jamais comme dans « rose »
t r | roulé
t j | « dj », comme dans « jean » en anglais
t q | un k prononcé tout au fond de la gorge
t gh | un r du fond de la gorge, plus doux, proche du r français
t lj | comme « lli » dans « million »
t ñ | comme « gn » dans « montagne »
h L'accent
r Dans chaque mot, une syllabe se dit un peu plus fort : c'est l'{accent}. La règle de base : l'accent tombe sur l'avant-dernière syllabe. {VA}-la, {KE}-pa, {RY}-tsas.
r Une exception : si l'avant-dernière syllabe est {légère} (voyelle courte, sans consonne juste après dans la même syllabe) et que celle d'avant est {lourde} (voyelle longue, ou suivie d'une consonne), l'accent recule d'une syllabe. {UR}-ne-si, ils voient ; ki-{RIM}-vo-se, merci.
r Deux cas déplacent l'accent sur la dernière syllabe : le « et » par allongement (leçon 11) et les ordres (volcan 6).
c Un voyageur passe la porte de Volantis. Un garde compte les gens.
d Le garde | Rytsas! | Bonjour !
d Le voyageur | Rytsas! | Bonjour !
d Le garde | Vala, ābra… | Un homme, une femme…
d Le voyageur | Geros! | Au revoir !
p Bonjour ! | Rytsas!
p Un homme, une femme. | Vala, ābra.
p Au revoir ! | Geros!
q Geros! | Au revoir ! // Bonjour ! // Une femme !

= c-est-une-mere | Issa « est », sans article | Le verbe à la fin, et ni « le » ni « un »
a Dire « est » et « c'est » avec {issa}, toujours à la fin de la phrase. Le valyrien n'a pas d'article : pas de « le », pas de « un ».
m muña | mère | Aussi la tante, si c'est la sœur de la mère.
m kepa | père | Aussi l'oncle, si c'est le frère du père.
m taoba | garçon
m riña | fille, enfant | Pour « la fille de quelqu'un », c'est un autre mot : tala.
h Pas d'article
r Le valyrien n'a ni « le » ni « un ». {vala} veut dire « homme », « un homme » ou « l'homme ». C'est la situation qui dit lequel.
h Issa, « est »
r {issa} est une forme du verbe « être », sagon. Elle veut dire « il est » ou « elle est ».
r Comme presque tous les verbes valyriens, issa se place à la fin de la phrase : sujet, puis ce qu'il est, puis issa.
r Le mot qui dit ce qu'est le sujet garde sa forme de dictionnaire, comme le sujet lui-même : Vala kepa issa, l'homme est un père.
r Sans sujet, issa veut dire « il est », « elle est » ou « c'est » : Muña issa, c'est une mère.
e Muña {issa}. | C'est une mère.
e Vala kepa {issa}. | L'homme est un père.
h Tout le verbe être au présent
r sagon change de forme selon qui est le sujet. Tu n'as besoin que d'issa pour l'instant ; les autres formes, en gris, viendront au volcan 2.
t iksan | je suis | je-suis
t iksā | tu es | je-suis
t issa | il est, elle est, c'est
t iksi | nous sommes | je-suis
t iksāt | vous êtes | je-suis
t issi | ils sont, elles sont | je-suis
c Un garde présente les gens de la cour à un visiteur.
d Le garde | Vala kepa issa. | L'homme est un père.
d Le garde | Ābra muña issa. | La femme est une mère.
d La mère | Taoba issa. | C'est un garçon.
d La mère | Riña issa. | C'est une fille.
p C'est un garçon. | Taoba issa.
p La femme est une mère. | Ābra muña issa.
p L'homme est un père. | Vala kepa issa.
q Riña issa. | C'est une fille. // C'est un garçon. // C'est une mère.

= il-dort | Présent : il, elle (-s, -as) | Infinitif, radical et terminaison, puis le verbe à « il » et « elle »
a Comment se construit un verbe : l'infinitif en {-gon}, le radical, puis la terminaison. Pour « il » ou « elle » : {-s} après une voyelle, {-as} après une consonne.
m morghūljagon | mourir
m ēdrugon | dormir
m limagon | pleurer
m līrigon | sourire
h Trois mots pour parler des verbes
r L'{infinitif}, c'est la forme du dictionnaire : « dormir », « mourir ». En valyrien, il finit toujours par {-gon}.
r Le {radical}, c'est le morceau qui reste quand on enlève la fin de l'infinitif. C'est lui qui porte le sens.
r La {terminaison}, c'est la fin qu'on ajoute au radical. Elle dit qui fait l'action : je, tu, il… En valyrien, chaque personne a la sienne.
h Trouver le radical
r Le radical finit soit par une voyelle, soit par une consonne. Les terminaisons ne sont pas tout à fait les mêmes dans les deux cas, d'où l'importance de le savoir.
t ēdru{gon} | dormir : on enlève -gon, reste ēdru-, en voyelle
t līri{gon} | sourire : reste līri-, en voyelle
t lima{gon} | pleurer : reste lima-, en voyelle (a)
t morghūlj{agon} | mourir : on enlève -agon, reste morghūlj-, en consonne
n Piège : un infinitif en -agon peut cacher un radical en a (lima-gon) ou un radical en consonne (morghūlj-agon). L'infinitif seul ne le dit pas. Les formes « nous » et « ils » le montrent (leçon suivante), et la fiche du verbe dans le Lexique les donne.
h « Il » ou « elle » : la 3e personne du singulier
t ēdru{s} | radical en voyelle : on ajoute -s
t lima{s} | radical en voyelle : on ajoute -s
t līri{s} | radical en voyelle : on ajoute -s
t morghūlj{as} | radical en consonne : on ajoute -as
r Après certaines consonnes, la terminaison change. Tu les verras avec les verbes concernés :
t jorrāel{za} | il aime : après l ou r, toujours -za | l-objet
t kip{sa} | il monte : après p, t, k ou q, -sa (ou -as) | ordre
r Le pronom « il » ou « elle » ne s'écrit pas : la terminaison suffit. Ēdrus veut dire « il dort » ou « elle dort ».
e Vala ēdru{s}. | L'homme dort.
e Riña lima{s}. | La fille pleure.
e Kepa morghūlj{as}. | Le père meurt.
h Tout le présent de ces deux verbes
r Chaque personne a sa terminaison. Tu apprends ici « il ». Les autres sont en gris, avec la leçon où tu les verras.
t ēdrun, morghūljan | je | je
t ēdrū, morghūljā | tu | tu
t ēdrus, morghūljas | il, elle
t ēdrī, morghūli | nous | nous
t ēdrūt, morghūljāt | vous | vous
t ēdrusi, morghūlis | ils, elles | les-hommes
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

= les-hommes | Pluriel en -i, présent : ils (-si, -is) | Le pluriel des noms en -a, et le verbe à « ils » et « elles »
a Le pluriel des noms en -a : {-a} devient {-i}. Le verbe à « ils » : {-si} après une voyelle, {-is} après une consonne. Et pourquoi on dit morghūlis.
m tala | fille (de quelqu'un)
m lēkia | grand frère
m mandia | grande sœur
m zokla | loup
h Singulier et pluriel
r Le {singulier}, c'est un seul : un homme. Le {pluriel}, c'est plusieurs : des hommes.
r Pour les noms en {-a}, le pluriel remplace le a par un {-i}.
t vala, vali | un homme, des hommes
t zokla, zokli | un loup, des loups
t tala, tali | une fille, des filles
r Les noms en {-ia} (lēkia, mandia) : le i du nom et le i du pluriel se fondent en un seul {ī}, long.
t lēkia, lēkī | un grand frère, des grands frères
t mandia, mandī | une grande sœur, des grandes sœurs
r Comme il n'y a pas d'article, vali veut dire « des hommes » ou « les hommes ».
h Le verbe à « ils » ou « elles » : 3e personne du pluriel
r Quand le sujet est au pluriel, le verbe se met au pluriel lui aussi.
t ēdru{si} | radical en voyelle : on ajoute -si
t lima{si} | radical en voyelle (a) : on ajoute -si
t līri{si} | radical en voyelle : on ajoute -si
t morghūl{is} | radical en consonne : on ajoute -is
h Pourquoi morghūlis, et pas morghūljis ?
r Le groupe {lj} se prononce comme « lli » dans « million » : c'est un l mouillé. Devant un {i}, ce l mouillé se prononce souvent comme un simple l, et on l'écrit alors {l}.
r Donc morghūlj- plus -is donne {morghūlis}. C'est la forme de la phrase célèbre « Valar morghūlis », tous les hommes meurent.
n La forme morghūljis existe aussi et compte juste. La même chose arrive à « nous » : morghūli ou morghūlji (volcan 2).
h Radical en a ou en consonne ?
r Voilà comment trancher le piège de la leçon 3 : la forme « ils » garde le a d'un radical en a (lima{si}), alors qu'un radical en consonne prend -is (morghūl{is}).
e Val{i} ēdru{si}. | Les hommes dorment.
e Zokl{i} morghūl{is}. | Les loups meurent.
e Lēk{ī} līri{si}. | Les grands frères sourient.
h Tout le tableau de vala
r Un nom change aussi selon son rôle dans la phrase. Voici les quatre formes de vala ; celles de l'objet viennent juste après.
t vala | un homme, sujet
t vali | des hommes, sujet
t vale | un homme, objet | l-objet
t valī | des hommes, objet | voit-les-hommes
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

= l-objet | L'objet (accusatif) des noms en -a : -e | Sujet et objet, et l'ordre sujet, objet, verbe
a Celui qui fait l'action est le sujet, celui qui la reçoit est l'objet (accusatif). Pour les noms en -a, l'objet finit par {-e}. Le verbe reste à la fin.
m urnegon | voir
m rȳbagon | entendre, écouter
m jorrāelagon | aimer | Le verbe de l'amour, plus fort que raqagon. Aussi « avoir besoin de ».
m ellagon | serrer dans ses bras
h Sujet et objet
r Dans « l'homme voit la femme », l'homme fait l'action : c'est le {sujet}. La femme la reçoit : c'est l'{objet}.
r En français, c'est la place des mots qui le dit. En valyrien, c'est la fin du nom. Ces formes s'appellent des {cas}.
r Le cas du sujet s'appelle le {nominatif}. C'est la forme du dictionnaire. Le cas de l'objet s'appelle l'{accusatif}.
h L'objet des noms en -a
r À l'objet, ces noms prennent un i qui se fond avec le a final : a + i donne {e}. Ābra devient ābr{e}.
t ābra, ābre | la femme : sujet, objet
t vala, vale | l'homme : sujet, objet
t lēkia, lēkie | le grand frère : -ia devient -ie
r L'objet pluriel arrive à la leçon 10.
h L'ordre des mots
r L'ordre habituel est : sujet, objet, verbe. Le verbe est toujours à la fin.
e Vala ābr{e} urnes. | L'homme voit la femme.
e Ābra val{e} urnes. | La femme voit l'homme.
e Muña riñ{e} jorrāelza. | La mère aime la fille.
h Les verbes de la leçon, à « il »
t urnes | il voit : radical urne-, en voyelle, + -s
t ellas | il serre dans ses bras : radical ella-, en voyelle, + -s
t rȳbas | il entend : radical rȳb-, en consonne, + -as
t jorrāelza | il aime : radical jorrāel-, en l, + -za
r Après {l} ou {r}, la terminaison de « il » est toujours {-za}, et celle de « ils », {-zi} : jorrāelza, jorrāelzi.
n rȳbagon a aussi une forme en -za : rȳbza. Les deux sont justes. Après b, d ou g, certains verbes ont ces deux formes.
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

= ordre | Ordre des mots : verbe à la fin | L'objet peut passer devant le sujet, jamais après le verbe
a Le verbe reste à la fin. Devant lui, l'objet peut passer en premier pour insister : c'est la fin {-e} qui montre l'objet, pas la place.
m ipradagon | manger
m jurnegon | regarder
m kipagon | monter (un animal) | Pour un cheval ou un dragon.
m idakogon | attaquer
h Ce qui bouge, ce qui ne bouge pas
r Le verbe reste à la fin de la phrase. Devant lui, le sujet et l'objet peuvent échanger leur place.
t Zokla taobe idakos. | sujet, objet, verbe : l'ordre habituel
t Taobe zokla idakos. | objet, sujet, verbe : on insiste sur l'objet
r Le sens ne change pas : la fin {-e} de taobe montre toujours l'objet, où qu'il soit. En français, on traduit la seconde par « Le garçon, un loup l'attaque ».
e Zokla taob{e} idakos. | Le loup attaque le garçon.
e Taob{e} zokla idakos. | Le garçon, un loup l'attaque.
h Les verbes de la leçon, à « il »
t jurnes | il regarde : radical jurne-, + -s
t idakos | il attaque : radical idako-, + -s
t ipradas | il mange : radical iprad-, en consonne, + -as
t kipsa | il monte : radical kip-, en p, + -sa
r Après {p, t, k} ou {q}, « il » se dit le plus souvent {-sa}, et « ils », {-si} : kipsa, kipsi.
n Les formes en -as et -is existent aussi pour ces verbes : kipas, kipis. Elles comptent juste. De même, ipradagon a aussi ipradza.
h Résumé : « il » et « elle »
t -s | après une voyelle : ēdrus
t -as | après une consonne : morghūljas
t -za | après l ou r, toujours : jorrāelza
t -sa | après p, t, k ou q, le plus souvent : kipsa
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

= le-dragon | L'objet des noms en -es : -ī | Un nouveau modèle de nom, et son objet à ī long
a Les noms en {-es}, comme zaldrīzes, ont un autre modèle que vala. Quand ils reçoivent l'action, {-es} devient {-ī}, avec un ī long.
m zaldrīzes | dragon
m gryves | ours
m hontes | oiseau
m hobres | bouc | Aussi une insulte.
h Un autre modèle de nom
r Les noms ne finissent pas tous en -a. Ceux en {-es} (zaldrīzes, dragon) suivent un autre modèle, avec leurs propres fins.
r Ils sont d'un autre {genre} que vala. Tu verras les quatre genres au volcan 3. Pour l'instant, retiens juste la fin du mot.
h L'objet en -ī
r À l'objet, {-es} est remplacé par un {ī} long : zaldrīzes, zaldrīz{ī}.
t zaldrīzes | le dragon, sujet
t zaldrīzī | le dragon, objet
t zaldrīzesse | les dragons, sujet | rois-et-dragons
t zaldrīzī | les dragons, objet | voit-les-hommes
n Le ī est long : n'oublie pas le trait. Sans trait, -i est la fin d'un autre modèle (leçon suivante).
r C'est toujours la fin du mot qui dit qui mange qui, quelle que soit sa place.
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

= le-roi | L'objet des noms en -ys : -i | Encore un modèle de nom, avec un objet à i court
a Les noms en {-ys}, comme dārys, ont l'objet en {-i}, avec un i court. Ne le confonds pas avec le {-ī} long des noms en -es.
m dārys | roi
m azantys | chevalier
m mentys | soldat
m voktys | prêtre, prêtresse
h L'objet en -i court
r Les noms en {-ys} (dārys, roi) ont l'objet en {-i}, un i court, sans trait.
t dārys | le roi, sujet
t dāri | le roi, objet
t dāryssy | les rois, sujet | rois-et-dragons
t dārī | les rois, objet | voit-les-hommes
h Court ou long : ça change tout
t zaldrīzī | -es à l'objet : ī long
t dāri | -ys à l'objet : i court
n Dāri, avec un i court, c'est « le roi » à l'objet. Dārī, avec un ī long, c'est « les rois » à l'objet (leçon 10). Seul le trait les sépare.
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

= rois-et-dragons | Pluriels du sujet : -esse et -yssy | Plusieurs dragons ou plusieurs rois qui agissent
a Le pluriel du sujet pour les noms en -es et -ys : on double le s et on ajoute une voyelle. Zaldrīz{esse}, dār{yssy}.
m urnerys | garde
m zentys | invité
m jentys | chef
m arghurys | chasseur
h Le pluriel du sujet
r Pour mettre ces noms au pluriel, on double le s et on ajoute une voyelle : {e} pour -es, {y} pour -ys.
t zaldrīzes, zaldrīzesse | -es devient -esse
t dārys, dāryssy | -ys devient -yssy
t vala, vali | rappel : -a devient -i
r Ces formes servent quand plusieurs dragons ou plusieurs rois font l'action. Le verbe se met alors au pluriel.
e Zaldrīz{esse} ēdrusi. | Les dragons dorment.
e Dār{yssy} līrisi. | Les rois sourient.
h Les trois modèles vus, au sujet
t vala, vali | noms en -a
t zaldrīzes, zaldrīzesse | noms en -es
t dārys, dāryssy | noms en -ys
r L'objet pluriel, lui, est le même pour les trois : la prochaine leçon.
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

= voit-les-hommes | L'objet pluriel : -ī | Plusieurs hommes, dragons ou rois qui reçoivent l'action
a Quand plusieurs reçoivent l'action, tous les noms vus finissent par {-ī}, avec un ī long. Valī n'est pas vali.
m qryldes | sanglier, cochon
m vōljes | corbeau | Devant ī, le lj devient l : vōlī.
m atroksia | hibou, chouette
m dāria | reine
h Un seul objet pluriel pour tous
r À l'objet pluriel, les noms en -a, -es et -ys finissent tous par {-ī}, long.
t valī | les hommes, objet
t zaldrīzī | les dragons, objet
t dārī | les rois, objet
h Le tableau complet de chaque modèle
t vala, vale | un homme : sujet, objet
t vali, valī | des hommes : sujet, objet
t zaldrīzes, zaldrīzī | un dragon : sujet, objet
t zaldrīzesse, zaldrīzī | des dragons : sujet, objet
t dārys, dāri | un roi : sujet, objet
t dāryssy, dārī | des rois : sujet, objet
h Les pièges
r Val{i}, i court : les hommes qui agissent. Val{ī}, ī long : les hommes qui reçoivent l'action.
r Pour les noms en -es, zaldrīzī sert au singulier et au pluriel : « le dragon » ou « les dragons ». La situation le dit.
r Pour les noms en -ia, le pluriel est déjà en ī : lēkī veut dire « les grands frères », sujet ou objet. De même, dāria, la reine, fait dārī.
n dārī a donc deux sens : « les reines » (sujet ou objet) et « les rois » (objet). La phrase dit lequel.
n vōljes, corbeau : comme pour morghūlis, le lj devient l devant le ī. L'objet est vōlī, et non vōljī.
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

= et-mais-ou | « Et » par allongement, mais, ou | Relier deux noms sans mot, puis se, yn, iā et sesīr
a Pour dire « et » entre deux noms, on allonge la dernière voyelle du second, et l'accent va dessus : vala ābr{ā}. Puis se, yn (mais), iā (ou), sesīr (aussi).
m se | et
m yn | mais
m iā | ou
m sesīr | aussi | Se met devant le mot qu'il touche. Veut dire aussi « même ».
h « Et » sans mot : l'allongement
r Pour relier deux noms, le valyrien n'utilise en général pas de mot. On allonge la dernière voyelle du dernier nom, et l'accent se pose sur elle.
t vala ābra | l'homme, la femme : une simple liste
t vala ābrā | l'homme et la femme : ā long, accent sur brā
r Avec trois noms ou plus, seul le dernier change, comme le « et » français qui vient devant le dernier.
r Si le nom finit par une consonne, c'est la voyelle juste avant elle qui s'allonge. Si la dernière voyelle est déjà longue, la règle est différente : tu la verras plus tard.
r Deux sujets reliés font un pluriel : le verbe se met à « ils ».
e Vala ābr{ā} ēdrusi. | L'homme et la femme dorment.
h Se, l'autre « et »
r Le petit mot {se} veut aussi dire « et ». Il sert surtout à relier deux phrases ou deux verbes. Entre deux noms, il est rare : il sonne solennel, ou il insiste.
h Mais, ou, aussi
t yn | mais : entre deux phrases
t iā | ou
t sesīr | aussi, et même : devant le mot qu'il touche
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

= oui | Questions oui/non, et issa pour « oui » | Poser une question, répondre oui, dire ici et maintenant
a Une question se pose sans changer l'ordre des mots : seule la voix monte. Pour répondre oui, on dit {issa}, « c'est ».
m kirimvose | merci
m kostilus | s'il te plaît | Aussi « peut-être ».
m sīr | maintenant
m kesīr | ici
h La question par oui ou non
r Une question à laquelle on répond par oui ou par non garde exactement l'ordre de la phrase. Seule la voix monte à la fin. À l'écrit, on ajoute « ? ».
e Zaldrīzes ēdrus? | Le dragon dort ?
r Les questions avec qui, quoi, où commencent par un mot spécial : volcan 5.
h Répondre oui
r Pour dire oui, on dit {issa}. Mot à mot : « c'est », « il en est ainsi ».
r Le verbe suit le temps de la question : au futur, on répondrait par « ce sera ». Pour l'instant, tout est au présent, donc toujours issa. Dire non demande la négation : volcan 5.
e {Issa}, zaldrīzes ēdrus. | Oui, le dragon dort.
h Ici et maintenant
r sīr (maintenant) et kesīr (ici) se placent juste devant le verbe.
e Dārys {kesīr} ēdrus. | Le roi dort ici.
h Politesse
t kirimvose | merci : l'accent est sur rim, ki-rim-vo-se
t kostilus | s'il te plaît, et aussi « peut-être »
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

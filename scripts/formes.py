# Fabrique src/data/formes.json : prononciation, famille et tableaux complets de chaque mot des leçons,
# lus dans le dossier hv2_pack (jamais modifié). Usage : npm run formes
# Rien n'est deviné : une forme absente des tableaux reste vide.
import json, re, sys, pathlib
sys.stdout.reconfigure(encoding='utf-8')
PACK = pathlib.Path('C:/High Valyrian/hv2_pack')
ICI = pathlib.Path(__file__).resolve().parent.parent

def tableaux(f):
    d = {}
    for e in re.split(r'\n## ', (PACK / f).read_text(encoding='utf-8'))[1:]:
        h, _, b = e.partition('\n')
        d.setdefault(h.strip(), [[c.strip() for c in l.strip().strip('|').split('|')] for l in b.split('\n') if l.startswith('|')])
    return d

def fiches():
    d = {}
    for f in sorted(PACK.glob('12[1-6]_*.md')):
        for e in re.split(r'\n## ', f.read_text(encoding='utf-8'))[1:]:
            h, _, b = e.partition('\n')
            d.setdefault(h.split('⟨')[0].strip(), b)
    return d

N, V, L = tableaux('131_declinaisons_noms_adj.md'), tableaux('130_conjugaisons_verbes.md'), fiches()
CAS = ['Nominative', 'Accusative', 'Genitive', 'Dative', 'Locative', 'Instrumental', 'Comitative', 'Vocative']
GENRE = {'lunar': 'lune', 'solar': 'soleil', 'terrestrial': 'terre', 'aquatic': 'mer'}
PRON = {'nyke': 1, 'ao': 2, 'ziry': 3, 'īlon': 5, 'jeme': 6, 'pōnta': 7}
TEMPS = ['Present', 'Aorist', 'Future', 'Imperfect', 'Perfect', 'Pluperfect', 'Past Habitual']

def case(x):
    """« a / b » ou « a, b » : toutes les formes, la première d'abord."""
    return ' / '.join(y.strip() for y in re.split(r'[/,]', x) if y.strip())

mots = []
for f in ('lecons1', 'lecons2', 'lecons3'):
    mots += re.findall(r'^m ([^|\n]+?) \|', (ICI / f'src/data/{f}.ts').read_text(encoding='utf-8'), re.M)
sortie, manque = {}, []
for m in mots:
    b = L.get(m) or L.get(m.lower()) or ''
    o = {}
    ipa = re.search(r'IPA \(key\): (/[^/]+/)', b)
    if ipa: o['ipa'] = ipa.group(1)
    g = re.search(r'\b(lunar|solar|terrestrial|aquatic)\b', b)
    if m in V:
        t, mode, r = V[m], '', {}
        for q in t:
            if q[0] in ('Indicative', 'Imperative', 'Subjunctive', 'Non-finite'): mode = q[0]; continue
            if q[0] != 'Active': continue
            if mode == 'Indicative' and q[1] in TEMPS: r[q[1]] = [case(x) for x in q[2:8]]
            if mode == 'Imperative' and q[1] == 'Present': r['Imperative'] = [case(q[2]), case(q[5])]
        o['type'] = 'verbe'; o['temps'] = r
    elif m in PRON and m in N:
        t = [q for q in N[m] if q[0] in CAS]
        o['type'] = 'pronom'; o['cas'] = [[case(next(q for q in t if q[0] == c)[PRON[m]])] for c in CAS if any(q[0] == c for q in t)]
    elif m in N:
        t = N[m]
        if any(q[0] == 'Prepositive' for q in t):
            o['type'] = 'adjectif'; mode = ''; r = {'Prepositive': [], 'Postpositive': []}; vu = set()
            for q in t:
                if q[0] in r: mode = q[0]; continue
                if 'degree' in q[0].lower() or 'Comparative' in q[0] or 'Superlative' in q[0]: break
                if mode and q[0] in CAS and (mode, q[0]) not in vu:
                    vu.add((mode, q[0])); c = [case(x) for x in q[1:]]
                    c = [x for x in c]
                    n = 8 if len([x for x in c if x]) > 4 else 4
                    c = c[:n]
                    # 4 colonnes (lune et soleil, terre et mer) : remises sur 8
                    if n == 4: c = [c[0], c[1], c[0], c[1], c[2], c[3], c[2], c[3]]
                    r[mode].append(c)
            o['avant'], o['apres'] = r['Prepositive'], r['Postpositive']
        else:
            o['type'] = 'nom'; o['cas'] = []
            for c in CAS:
                q = next((q for q in t if q and q[0] == c), None)
                o['cas'].append([case(x) for x in q[1:5]] if q else [])
            if g: o['genre'] = GENRE[g.group(1)]
    else:
        o['type'] = 'mot'; manque.append(m)
    if 'ipa' not in o: print('sans prononciation :', m)
    if o['type'] == 'nom' and 'genre' not in o: print('sans famille :', m)
    sortie[m] = o
print(len(mots), 'mots ; sans tableau :', ', '.join(manque))
json.dump(sortie, open(ICI / 'src/data/formes.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, separators=(',', ':'))

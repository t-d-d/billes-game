"""What sort of shop stands behind each front, and names for some that had none. Run after tools/build.py, every time.

It changes only the list of signs in data/city.bin and leaves the rest as it is. Each sign gets a sixth thing: a number from KINDS.
The sort comes from OpenStreetMap's tags (raw/shops.json), or from Overture's places, or from words in the name.
A front that has no name in OpenStreetMap gets one from Overture's places if there is a recent one with its own number on this
street. Where only the sort is known the name is left empty. Nothing is made up, and people who work under their own name are left out.

    python tools/kinds.py        needs raw/shops.json (tools/shops.py) and raw/place.parquet (tools/fetch.py)
"""
import collections, gzip, json, math, pathlib, re, struct
import numpy as np, pyarrow.parquet as pq, shapely
from signs import FRONT, good, tidy

HERE = pathlib.Path(__file__).parent.parent
MX, MZ = 111320 * math.cos(math.radians(50.831)), 111200
KINDS = ['shop', 'cafe', 'clothes', 'hair', 'office', 'takeaway', 'pub', 'grocer', 'gifts', 'empty']
K = {k: i for i, k in enumerate(KINDS)}
BY_TAG = {
    'cafe': 'restaurant cafe ice_cream food_court coffee tea bakery pastry confectionery chocolate',
    'takeaway': 'fast_food', 'pub': 'pub bar nightclub casino',
    'clothes': 'clothes shoes boutique bag fashion fashion_accessories jewelry tailor leather second_hand_clothes wool fabric sports outdoor surf watches',
    'hair': 'hairdresser beauty massage tattoo cosmetics perfumery nails piercing tanning',
    'office': 'estate_agent bank bureau_de_change money_transfer post_office travel_agency betting gambling bookmaker lottery driving_school dentist veterinary funeral_directors insurance optician hearing_aids copyshop car_rental money_lender pawnbroker employment_agency storage_rental',
    'grocer': 'convenience supermarket greengrocer alcohol butcher fishmonger deli farm newsagent wine cheese seafood health_food frozen_food tobacco e-cigarette',
    'gifts': 'charity books gift florist art toys music second_hand antiques stationery craft games video musical_instrument party candles model collector interior_decoration photo frame garden_centre variety_store',
    'empty': 'vacant disused',
}
TAG = {t: k for k, v in BY_TAG.items() for t in v.split()}
PLACE = {
    'cafe': 'restaurant cafe coffee_shop casual_eatery non_alcoholic_beverage_venue', 'takeaway': 'fast_food_restaurant', 'pub': 'bar dance_club',
    'clothes': 'fashion_and_apparel_store sporting_goods_store', 'hair': 'personal_or_beauty_service personal_care_and_beauty_store',
    'office': 'real_estate_service bank_or_credit_union travel_service', 'grocer': 'food_and_beverage_store convenience_store',
    'gifts': 'flowers_and_gifts_store arts_crafts_and_hobby_store second_hand_store books_music_and_video_store toys_and_games_store specialty_store art_gallery musical_instrument_and_pro_audio_store',
    'shop': 'hardware_home_and_garden_store electronics_store shopping pharmacy_and_drug_store laundry_service animal_and_pet_store discount_store department_store',
}
PLACE = {t: k for k, v in PLACE.items() for t in v.split()}
WORDS = [('hair', r'hair|barber|salon|beauty|nails?\b|tattoo|lashes|brows|\bspa\b'), ('takeaway', r'pizza|kebab|chicken|burger|fish (and|&) chips|fish bar|fried|takeaway'),
         ('grocer', r'food (store|centre|hall)|super ?market|off licen[cs]e|convenience|express|grocer|butcher|\bwines?\b|news\b|\bvape'), ('cafe', r'caf[eé]|coffee|restaurant|kitchen|bakery|\btea\b|bistro|grill|sushi|noodle|tandoori|deli\b'),
         ('pub', r'\b(arms|inn|tavern|bar|pub)\b'), ('gifts', r'books?\b|gifts?|gallery|flowers|florist|records|charity|hospice|antiques|toys'), ('clothes', r'cloth|fashion|shoes|boutique|jewell|vintage'),
         ('office', r'\bbank\b|estate|lettings|property|dental|opticians?|travel|funeral|solicitors')]
SELF = re.compile(r'\bby\b|\bwith\b|\bat\b|,|therap|freelance|mobile|\bservices\b|consult|install|online|supplies|management|holdings|trading|enterprise|international', re.I)
# long gone, not a shop, or perhaps just somebody's own name
LEAVE = {'choccywoccydoodah', 'pasttimes', 'silentdisco', 'sophiedarling', 'stefwardejewellery'}
word = lambda n: re.sub('[^a-z0-9]', '', n.lower())
road = lambda s: re.sub(r'\b(rd)\b', 'road', re.sub(r'\bst$', 'street', re.sub(r"[.']", '', s.lower()))).replace('saint ', 'st ')


def say(n):
    return next((k for k, w in WORDS if re.search(w, n, re.I)), None)


def main():
    raw = gzip.decompress((HERE / 'data/city.bin').read_bytes())
    n = struct.unpack('<I', raw[:4])[0]
    head, body = json.loads(raw[4:4 + n]), raw[4 + n:]
    A = {k: np.frombuffer(body, {'i2': '<i2', 'u2': '<u2', 'u1': 'u1'}[t], size, off) for k, t, off, size in head['arrays']}
    at, P = np.r_[0, np.cumsum(A['buildLen'])], A['buildPts'].reshape(-1, 2) / head['unit']
    outline = lambda b: P[at[b]:at[b + 1]]
    to = lambda lon, lat: ((lon + .157) * MX, (50.831 - lat) * MZ)

    # what is known about places: where, name, sort
    osm = []
    for r in json.loads((HERE / 'raw/shops.json').read_text()):
        t = r['tags']
        level = re.match(r'-?\d+', t.get('level', '0'))
        k = next((TAG[t[q]] for q in ('shop', 'amenity', 'office', 'leisure', 'healthcare') if t.get(q) in TAG), 'shop' if 'shop' in t else None)
        if t.get('amenity') == 'cafe' and 'takeaway' == t.get('cuisine'): k = 'takeaway'
        if k and (not level or int(level[0]) == 0): osm.append((*to(r['lon'], r['lat']), tidy(t.get('name', '')), k))
    table = pq.read_table(HERE / 'raw/place.parquet')
    ov = []
    for g, r in zip(shapely.from_wkb(table['geometry'].to_numpy(zero_copy_only=False)), table.to_pylist()):
        k = PLACE.get(r['basic_category'])
        if k: ov.append((*to(g.x, g.y), tidy((r['names'] or {}).get('primary') or ''), k, r))
    trees = [(l, shapely.STRtree([shapely.Point(o[0], o[1]) for o in l])) for l in (osm, ov)]

    def sort_of(name, shape):
        for l, tree in trees:
            for i in tree.query(shape.buffer(12), 'intersects'):
                if word(l[i][2]) == word(name): return l[i][3]
        return say(name)

    signs, count = [], collections.Counter()
    for b, wall, t, s, name, *old in head['signs']:
        k = (sort_of(name, shapely.Polygon(outline(b))) if name else KINDS[old[0]]) if s == FRONT else None
        signs.append([b, wall, t, s, name, K[k or 'shop']])
        if s == FRONT: count[k or 'not known'] += 1

    # fronts with a blank board
    lines, at_road = [], np.r_[0, np.cumsum(A['roadLen'])]
    R = A['roadPts'].reshape(-1, 2) / head['unit']
    for i in range(len(A['roadLen'])): lines.append((shapely.LineString(R[at_road[i]:at_road[i + 1]]), road(head['names'][A['roadName'][i]])))
    ways = shapely.STRtree([l for l, _ in lines])
    have, new = {s[0] for s in signs}, collections.Counter()
    used = {word(s[4]) for s in signs}
    for b in np.flatnonzero(A['buildLook'] & 32):
        b = int(b)
        if b in have: continue
        q = outline(b)
        l = np.hypot(*(np.roll(q, -1, 0) - q).T) * (A['wallSide'][at[b]:at[b + 1]] == 1)
        wall = int(l.argmax())
        if l[wall] < 2.4: continue
        shape = shapely.Polygon(q).buffer(0)
        near = {lines[i][1] for i in ways.query(shape.buffer(18), 'intersects')} - {''}
        name, k = '', None
        for i in trees[0][1].query(shape.buffer(1.5), 'intersects'): k = osm[i][3]
        best = 0
        for i in trees[1][1].query(shape.buffer(1.5), 'intersects'):
            _, _, called, sort, r = ov[i]
            if 'closed' in (r['operating_status'] or ''): continue
            street = road(((r['addresses'] or [{}])[0].get('freeform') or ''))
            if re.search('flat|floor|basement|suite|office|level|studio', street) or not re.search(r'\d', street): continue
            # an address like 62a is mostly the flat over the shop
            if re.match(r'\d+ ?[a-z]\b', street) or not any(w in street for w in near): continue
            src = {s['dataset']: (s['update_time'] or '')[:10] for s in r['sources']}
            c, fine = r['confidence'], False
            if src.get('meta', '') >= '2026-06' and c >= .8: fine = True
            elif src.get('Foursquare', '') >= '2026-01' and c >= .77: fine = True
            elif 'BrightQuery' in src and r['operating_status'] == 'open' and c >= .95: fine = sort in ('cafe', 'takeaway', 'grocer', 'clothes', 'gifts', 'pub', 'shop') or say(called) == sort
            if not fine or c <= best: continue
            best, k = c, sort
            called = re.sub(r'(?<=\w)( -)? (brighton|hove)$', '', called, flags=re.I).replace('Convience', 'Convenience')
            twin = any(word(o[2])[:8] == word(called)[:8] for i in trees[0][1].query(shape.buffer(60), 'intersects') for o in [osm[i]])
            ok = not twin and word(called) not in LEAVE and good(called) and len(called) <= 26 and not SELF.search(called) and word(called) not in used and (sort != 'hair' or say(called) == 'hair') and called != called.lower()
            name = called if ok else ''
        if not k: new['nothing known'] += 1; continue
        if name: used.add(word(name))
        if name.isupper() and len(name) > 4: name = name.title().replace("'S", "'s")
        signs.append([b, wall, 50, FRONT, name, K[k]])
        new['named' if name else 'sort only'] += 1
    head['signs'] = signs
    h = json.dumps(head, separators=(',', ':'), ensure_ascii=False).encode()
    h += b' ' * (-len(h) % 4)
    (HERE / 'data/city.bin').write_bytes(gzip.compress(len(h).to_bytes(4, 'little') + h + body, 9, mtime=0))
    print(dict(count)); print('fronts that were blank:', dict(new))
    return signs


if __name__ == '__main__': main()

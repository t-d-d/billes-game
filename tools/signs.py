"""Which real name goes on which wall. Used by build.py.

Names come from OpenStreetMap: shops, pubs, cafes, hotels and so on as points (shops.py), and named buildings (Overture).
Where a shop has none there, Overture's own list of places fills in, if it is recent and sure. A shop that no list has a name
for gets a blank board: no name is made up. Homes, flats and people who work from home are left out.
"""
import collections, json, re, numpy as np, shapely

FRONT, PLATE = 0, 1  # a shop front with a board over it, or letters on the wall
# amenities that have a front on the street like a shop's
FRONTS = {'pub', 'bar', 'cafe', 'restaurant', 'fast_food', 'ice_cream', 'pharmacy', 'bank', 'bureau_de_change', 'nightclub', 'dentist', 'veterinary', 'betting', 'gambling',
          'casino', 'post_office', 'money_transfer', 'internet_cafe', 'driving_school', 'studio', 'vehicle_inspection', 'car_rental', 'food_court', 'marketplace'}
PLATES = {'hotel', 'guest_house', 'hostel', 'museum', 'gallery', 'attraction', 'place_of_worship', 'school', 'college', 'university', 'library', 'theatre', 'cinema', 'arts_centre',
          'community_centre', 'townhall', 'police', 'fire_station', 'courthouse', 'hospital', 'clinic', 'doctors', 'events_venue', 'music_venue', 'social_centre', 'conference_centre', 'kindergarten',
          'sports_centre', 'fitness_centre', 'swimming_pool', 'bowling_alley', 'amusement_arcade', 'dance', 'aquarium', 'prison', 'bus_station', 'fuel'}
NOT_SHOPS = {'vacant', 'no', 'disused'}
HOMES = {'house', 'detached', 'semidetached_house', 'terrace', 'bungalow', 'residential', 'dormitory', 'garage', 'garages', 'shed', 'hut', 'beach_hut', 'static_caravan'}
# from Overture's places: only what surely has a shop front
STORES = re.compile('store|shop|restaurant|^bar$|cafe|eatery|coffee|bakery|bank_or|pharmacy|laundry|fast_food')
# the name of somebody's home, or of a few homes. A tall block of flats keeps its name: that is a landmark, not one household
HOME = re.compile(r'\b(court|lodge|villas?|cottages?|mansions?|house|vicarage|rectory|flats|block|croft|manor|terrace|heights|mews|gardens|grange|halls?|place|barn|farm)( [a-z0-9])?$', re.I)
PERSON = re.compile(r"^(mr|mrs|ms|miss|dr|prof)\.? ", re.I)


def tidy(n):
    n = re.sub(r'\s+', ' ', n.replace('’', "'")).strip()
    n = re.sub(r"\s*[\(\[].*$", '', n) or n                         # what is added in brackets
    n = re.sub(r',? (ltd|limited|plc|llp)\.?$', '', n, flags=re.I)
    n = re.split(r' [-–|] | / ', n)[0] if len(n) > 22 else n
    return n.strip(' ,-')


def good(n):
    return 1 < len(n) <= 40 and re.search('[A-Za-z]', n) and not PERSON.match(n) and not re.match(r'^(flat|unit|block|no\.?) ?\w{1,3}$', n, re.I) \
        and not re.match(r'^\d+[a-z]?( |$)(?!.*(shop|bar|cafe|store))', n, re.I) and not re.search(r'https?:|www\.|\bdisused\b|\bclosed\b|\bformer\b|atm\b', n, re.I)


def places(raw, to_local, table):
    """every name with a place: x, y, name, sort, how much it counts"""
    out = []
    f = raw / 'shops.json'
    for r in json.loads(f.read_text()) if f.exists() else []:
        t = r['tags']
        if 'name' not in t: continue
        n = tidy(t['name'])
        level = re.match(r'-?\d+', t.get('level', '0'))
        if not good(n) or (level and int(level[0]) != 0): continue
        kinds = [t.get(k) for k in ('amenity', 'tourism', 'leisure')]
        if t.get('shop') and t['shop'] not in NOT_SHOPS or t.get('office') == 'estate_agent' or any(k in FRONTS for k in kinds): sort = FRONT
        elif any(k in PLATES for k in kinds) or t.get('healthcare') in ('clinic', 'hospital', 'doctor', 'centre'): sort = PLATE
        else: continue
        out.append((*to_local(r['lon'], r['lat']), n, sort, 3 + (r['seen'] > '2024'), 'osm'))
    have = shapely.STRtree([shapely.Point(o[0], o[1]) for o in out])
    g = shapely.from_wkb(table['geometry'].to_numpy(zero_copy_only=False))
    for p, r in zip(g, table.select(['names', 'basic_category', 'sources', 'addresses', 'confidence', 'operating_status']).to_pylist()):
        new = max(((q['update_time'] or '')[:10] for q in r['sources'] if q['dataset'] in ('meta', 'AllThePlaces', 'Foursquare', 'Uberall', 'PinMeTo')), default='')
        if new < '2026-06' or r['confidence'] < .9 or 'closed' in (r['operating_status'] or '') or not STORES.search(r['basic_category'] or ''): continue
        if not re.search(r'\d', ((r['addresses'] or [{}])[0].get('freeform') or '')): continue
        n = tidy((r['names'] or {}).get('primary') or '')
        if good(n) and len(n) <= 26: out.append((*to_local(p.x, p.y), n, FRONT, 1, 'overture'))
    # the same one drawn twice, a few doors apart
    word = lambda n: re.sub('[^a-z0-9]', '', n.lower())
    tree, gone = shapely.STRtree([shapely.Point(o[0], o[1]) for o in out]), set()
    for i in sorted(range(len(out)), key=lambda i: (-out[i][4], len(out[i][2]), i)):
        if i in gone: continue
        for k in tree.query(shapely.Point(*out[i][:2]).buffer(45), 'intersects'):
            if k != i and k not in gone and len(word(out[i][2])) > 3 and word(out[k][2]).startswith(word(out[i][2])): gone.add(k)
    return [o for i, o in enumerate(out) if i not in gone]


def group(found, buildings, rows):
    """which building each one is in or right in front of, and the building's own name"""
    tree, by = shapely.STRtree(buildings), collections.defaultdict(list)
    for o in found:
        p = shapely.Point(o[0], o[1])
        i = tree.query(p, 'within')
        if not len(i):
            i = tree.query(p.buffer(7), 'intersects')
            if not len(i): continue
            i = [min(i, key=lambda k: buildings[k].distance(p))]
        i = min(i, key=lambda k: buildings[k].area)
        if rows[i]['class'] in ('garage', 'garages', 'shed'): continue
        by[int(i)].append(o)
    for i, r in enumerate(rows):
        n = tidy((r['names'] or {}).get('primary') or '')
        c = r['class']
        if not n or not good(n) or c in HOMES and c != 'dormitory': continue
        if any(o[2].lower() == n.lower() and o[5] == 'osm' for o in by.get(i, [])): continue
        x, y = buildings[i].centroid.coords[0]
        shop = c in ('retail', 'kiosk', 'supermarket') or r['subtype'] == 'commercial' and c in (None, 'commercial') and buildings[i].area < 900
        if r['subtype'] in (None, 'residential') and HOME.search(n) and (r['num_floors'] or (r['height'] or 0) / 3) < 4: continue
        # one that says nothing about itself is only named if it looks like more than somebody's house
        if c is None and r['subtype'] is None and buildings[i].area < 90: continue
        by[i].append((x, y, n, FRONT if shop else PLATE, 5 if not by.get(i) else 2, 'building'))
    # our own list first; the other one only where there is nothing
    for i, l in by.items():
        if any(o[5] != 'overture' for o in l): by[i] = [o for o in l if o[5] != 'overture']
        seen, keep = set(), []
        for o in sorted(by[i], key=lambda o: -o[4]):
            if o[2].lower() not in seen: seen.add(o[2].lower()), keep.append(o)
        by[i] = keep
    return by


def hang(q, flags, l, ways):
    """for one building: its outline, what its walls face and the names in it. Gives wall, place along it in hundredths, sort, name"""
    a, b = q, np.roll(q, -1, 0)
    d = np.hypot(*(b - a).T)
    street = [i for i in range(len(q)) if flags[i] == 1 and d[i] > 2.4]
    if not street:
        # only a lane or a yard in front of it
        free = [i for i in range(len(q)) if flags[i] != 2 and d[i] > 2.6]
        if not free: return []
        walls = {i: shapely.LineString([a[i], b[i]]) for i in free}
        near = {i: min((ways.geometries[k].distance(w) for k in ways.query(w.buffer(12), 'intersects')), default=99) for i, w in walls.items()}
        i = min(free, key=lambda i: near[i] - min(d[i], 12) * .3)
        if near[i] > 12: return []
        street = [i]
    longest = max(street, key=lambda i: d[i])
    wall = collections.defaultdict(list)
    for o in l:
        p = shapely.Point(o[0], o[1])
        own = o[5] == 'building'
        i = longest if own else min(street, key=lambda i: shapely.LineString([a[i], b[i]]).distance(p) + (4 if d[i] < 3.5 else 0))
        t = .5 if own else np.clip(np.dot((o[0], o[1]) - a[i], b[i] - a[i]) / d[i] ** 2, .05, .95)
        if own and any(x[1] == FRONT for x in wall[i]): continue
        wall[i].append((t, o[3], o[2], o[4]))
    out = []
    for i, w in wall.items():
        fronts = sorted((x for x in w if x[1] == FRONT), key=lambda x: -x[3])[:max(1, int(d[i] / 3.6))]
        for t, s, n, _ in sorted(fronts): out.append([i, int(round(t * 100)), FRONT, n])
        plates = [x for x in w if x[1] == PLATE]
        if plates and not fronts: out.append([i, 50, PLATE, max(plates, key=lambda x: x[3])[2]])
    return out

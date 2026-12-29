"""The outlines of the beaches, for tools/seawall.mjs. Run after fetch.py: python tools/seawall.py"""
import json, math, pathlib
import numpy as np, pyarrow.parquet as pq, shapely

RAW = pathlib.Path(__file__).parent.parent / 'raw'
t = pq.read_table(RAW / 'land.parquet', columns=['class', 'geometry'])
t = t.filter(np.array(t['class'].to_pylist()) == 'beach')
mx = 111320 * math.cos(math.radians(50.831))
local = lambda g: shapely.transform(g, lambda p: np.c_[(p[:, 0] + .157) * mx, (50.831 - p[:, 1]) * 111200])
rings = [[[round(float(v), 1) for v in c] for c in p.exterior.coords] for g in local(shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False))) for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']
(RAW / 'beach.json').write_text(json.dumps(rings))
print(len(rings), 'beaches')

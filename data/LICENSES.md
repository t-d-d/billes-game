# Where the data comes from

| Files | From | Licence |
| --- | --- | --- |
| `city.bin`, `buses.json`, `railway.bin` | OpenStreetMap contributors and Overture Maps | see the README |
| the trees in `city.bin` (`treeKind`, and part of `trees`) | Brighton & Hove City Council, public map server, "Tree Risk Zones" | none stated, see the README |
| `walls/brick.webp` | "Brick 4" by Rob Tuytel, polyhaven.com/a/brick_4 | CC0 1.0 |
| `walls/detail.webp` | "Painted Plaster 017" by ambientCG (Lennart Demes), ambientcg.com/view?id=PaintedPlaster017; "Bark Brown 02" from Poly Haven, polyhaven.com/a/bark_brown_02 | CC0 1.0 |
| `rider.bin`, `people.bin`, `people/*.webp` | MakeHuman bodies, skins, clothes, shoes and hair (makehumancommunity.org), by way of the npm package `ara3d-data` 1.4.0. Released by Data Collection AB, Joel Palmius and Jonas Hauquier; some clothes and hair by Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront and wdg | CC0 1.0 |

`tools/people.py` makes the bodies from the package, and `tools/surfaces.py` the walls from the photographs. The clothes are recoloured, and prints are left out.

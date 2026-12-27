# Bille's Game

Drive a fast car through traffic in the real Brighton and Hove, by tilting a phone.

- **Steer:** tilt the phone left or right, like a steering wheel. A little tilt steers a little, and level is straight on. Tilt settings in the menu has a gentler and a sharper choice.
- **Go and stop:** Go is under the right thumb, Stop under the left. Hold Stop to reverse.
- **No tilt?** Choose Thumbs in the menu to steer by sliding a thumb, or use the arrow keys on a computer. C changes the view, R puts you back on the road, M opens the map.
- Tap the round map to go to any street.

It is a plain web page with no build step. GitHub Pages can serve the main branch as it is. On an iPhone, tilt works only over https and after the player allows it.

## Running it

    npm start        then open http://localhost:8080
    npm test         needs Node 22, nothing to install

A computer has no tilt sensor, so use the keys there.

## What is where

| File | What it does |
| --- | --- |
| `game/tilt.js` | Turns the phone's sensor readings into steering |
| `game/car.js` | How the car drives and crashes |
| `game/traffic.js` | The other cars, and how close each pass was |
| `game/city.js` | Opens the map and answers questions about it |
| `game/chunks.js` | Draws streets, houses and trees near the car |
| `game/walls.js`, `game/house.js` | What each kind of building looks like: windows, shop fronts, bays, balconies and roofs |
| `game/street.js` | Railings, garden walls, lamps, bus shelters, traffic lights and the viaduct |
| `game/landmarks.js` | The pier, the i360, the Royal Pavilion, the Clock Tower and the West Pier |
| `game/carmodel.js` | The shape of every car |
| `game/main.js` | The menu, the cameras and the picture loop |
| `tools/fetch.py`, `tools/build.py` | Download the map and pack it into `data/city.bin` |

## What is real and what is not

Streets, street names, building outlines, most trees, garden walls, bus stops and the hills are real. So is which buildings are brick or plaster, for about a fifth of them, and which have a shop in them. The map does not say what a building looks like, so each gets the style that is usual for its street: Regency along the seafront and round the squares, painted terraces in the old town, brick and render further out. About 60% of the buildings have no height in the map, so theirs is a guess from the kind of building. House colours, windows, shop signs and traffic are made up. Bridges and flyovers are drawn at ground level.

## Credits

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), by way of the [Overture Maps Foundation](https://overturemaps.org), with some building outlines from Microsoft. `data/city.bin` is made from it and is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/).
- Which buildings have shops: Overture Maps places, from Meta, Microsoft and others, under [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/). Only a yes or no is kept, no names.
- Heights: [AWS Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- [three.js](https://threejs.org), MIT licence, in `vendor/`.

The car is this game's own model. It is not connected with any car maker.

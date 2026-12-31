# Bille's Game

Drive a fast car, a big scooter or an electric trail bike through traffic in the real Brighton and Hove, by tilting a phone. The menu has all three. The scooter goes up to 200 mph and the electric bike to 120, far more than real ones. Both lean into bends, turn in less space and fit through narrower gaps, and the electric one is good on grass.

- **Steer:** tilt the phone left or right, like a steering wheel. A little tilt steers a little, and level is straight on. The arrows at the top make any other way of holding it straight. Tilt settings in the menu has a gentler and a sharper choice.
- **Go and stop:** Go is under the right thumb, Stop under the left. Hold Stop to reverse.
- **Wheelie:** on the bikes, tap the button beside Go or slide onto it, or press E. The front wheel stays up until you brake or let go of the gas for about a second.
- **Landscape:** from the first Drive on a phone, the picture stays in landscape. iPhones do not let a page ask for that, so `game/turn.js` and `game/screen.js` turn the picture on the page, and gravity says which way up. An iPhone still shows its own short turning movement unless Portrait Orientation Lock is on.
- **New versions:** run `node tools/stamp.mjs` before every commit. It gives every changed file a new name and raises the version shown at the foot of the menu. A game that is open picks the new version up when it is next opened or returned to.
- **Full screen:** the button on the menu or beside the pause button, or F on a computer. An iPhone allows it only for a game started from the Home Screen: in Safari, tap Share, then Add to Home Screen.
- **No tilt?** Choose Thumbs in the menu to steer by sliding a thumb, or use the arrow keys on a computer. C changes the view (behind, further behind, and a camera fixed to the roof or the rider's chest), R puts you back on the road, M opens the map.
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
| `game/traffic.js` | The other cars, the buses on their routes, and how close each pass was |
| `game/city.js` | Opens the map and answers questions about it |
| `game/chunks.js` | Draws streets, houses and trees near the car |
| `game/trees.js` | The shape of every kind of tree: six kinds of elm, and planes, limes, birches, pines and so on |
| `game/ground.js`, `game/shade.js` | Asphalt, paint, paving and grass, all worked out from one small picture of grit that the game makes itself, and the dark patches under cars and people |
| `game/walls.js`, `game/house.js` | What each kind of building looks like: windows, shop fronts, bays, balconies and roofs |
| `game/shops.js` | How each shop is dressed: its colours, front, awning and what stands outside |
| `game/bikes.js` | The scooter, the trail bike and their rider |
| `game/people.js`, `game/peopleview.js` | The people on foot: where they walk, how they jump clear, and what they look like |
| `game/cycle.js` | The bicycles that some of the people ride |
| `game/street.js` | Railings, garden walls, lamps, bus shelters, traffic lights and the viaduct |
| `game/skate.js` | The shape of The Level's skatepark, for driving on and for drawing |
| `game/level.js`, `game/leveldata.js` | Draws the skatepark and what stands in The Level; outlines from OpenStreetMap |
| `game/gardens.js` | The gardens of The Level: the fountain and its water, arch bridges, huts, stone columns, café, flower beds, signs and the way in to the playground |
| `game/plaza.js` | The floor of the fountain, the caps over its jets and the long benches |
| `game/edgedata.js` | Where those things stand, for the car and the tests |
| `game/facing.js` | The fronts of the houses and shops round The Level, one by one, and the flint wall |
| `game/madeiradata.js`, `game/madeira.js` | Madeira Drive below Marine Parade: the iron arches of the terrace with a deck and stairs that can be ridden, the colonnade with its shops, the aquarium's front, the old hall and the lift tower |
| `game/marineparade.js` | The 257 fronts along Marine Parade, from the Palace Pier to the Marina with its squares and crescents, one by one |
| `game/hovefronts.js` | The 104 fronts from the i360 to the end of Hove Lawns: King's Road, Brunswick Terrace, Adelaide Crescent and Kingsway, one by one |
| `game/hovedata.js`, `game/hovedraw.js` | The i360, the West Pier's ruin, the Bandstand, the Peace Statue, the Upside Down House, and the lawns with their railings, benches, shelters, huts and the two flights of steps down to the promenade: where they stand, and how they are drawn |
| `game/hovewall.js` | The face of the sea wall from the Bandstand to the i360: the brick arches with their doors and shops, the low white windows, and the glass front below the tower |
| `game/londonroad.js` | The fronts of London Road and round Preston Circus, one by one: 113 buildings, their shops, heights and colours |
| `game/kingsroad.js` | The fronts along King's Road and Grand Junction Road, from the i360 to the pier, one by one: 34 buildings |
| `game/hotels.js`, `game/hoteldata.js` | The five biggest buildings there, drawn by hand: the Metropole, the Grand, the Brighton Centre, the Odeon and the Leonardo hotel |
| `game/arches.js`, `game/archesdata.js` | The shops, bars and doors in the face of the sea wall between the i360 and the pier, the boats and parasols in front, and Shelter Hall |
| `game/northlaine.js` | The fronts of the North Laine's shopping streets, one by one, with the other sides of the corner shops; `game/northlaineart.js` paints the patterns on their walls |
| `game/northlainestreet.js`, `game/northlainedraw.js` | What stands in the North Laine's streets, and which of them are paved with brick: gas lamps, bunting, bollards, benches and cycle stands, and how they are drawn |
| `game/pavedtown.js` | Patches of ground in town that the map knows nothing of and that are paved in real life, so that they are not drawn as grass |
| `game/frontage.js` | What such a front may have besides windows and doors: ledges, wide windows, arches, gables, words and paintings |
| `game/parkroads.js` | The fronts round Preston Park: Preston Park Avenue, Stanford Avenue, Preston Drove and the west side of Preston Road, one by one |
| `game/sussexsquare.js` | The 163 fronts of Sussex Square, Eastern Road beside it and the mews and small streets behind the Kemp Town terraces, one by one |
| `game/squareedge.js`, `game/squareedgedraw.js` | What else stands there: the railings and hedges of the private gardens, the back walls with their doors, St Mark's Church, the arch over Sussex Mews and the petrol station: where it is, and how it is drawn |
| `game/parkedge.js`, `game/parkedgedraw.js` | The front walls of those houses, the park's own edge with its ways in, and what stands on those roads and is painted on them: where it is, and how it is drawn |
| `game/prestonmap.js` | Preston Park and the Rockery from OpenStreetMap: outlines, courts, beds, fences, gates |
| `game/prestondata.js` | The same park to ride on: the banked track, the grass steps and their stair, the rocks, what is solid, and what stands where |
| `game/prestonkit.js`, `game/prestonhouses.js`, `game/prestonpark.js` | Draw the park: the painted pictures, the buildings (Manor, church, clock tower, Rotunda, grandstand and more), and everything round them |
| `game/queensroads.js`, `game/queensedge.js` | The fronts on every road round Queen's Park, one by one, their front walls, and the park's own edge with its ways in |
| `game/queensmap.js`, `game/queensdata.js`, `game/queenspark.js` | Queen's Park: where things are, what of it one can ride on or run into (the pond, the gateways, fences), and how it is drawn |
| `game/freshfield.js` | The 261 fronts of Freshfield Road, Montague Street and Montague Place, one by one, and what stands before each |
| `game/freshfieldstreet.js`, `game/freshdraw.js` | Those three streets: front walls, the hospital's flint wall, yard walls, lamps, poles, paint, and the cars parked nose in under the trees |
| `game/londonstreet.js`, `game/londondraw.js` | What stands on London Road and is painted on it: where the lamps, shelters, cycle stands and crossings are, and how they are drawn |
| `game/prestonroad.js` | The fronts of Preston Road from Preston Circus to the park, one by one: 100 buildings, their shops, garden walls and steps, and the tall flats behind the circus |
| `game/prestonstreet.js`, `game/prestondraw.js` | What stands on Preston Road and is painted on it: red and yellow lines, parking bays with cars, lamps, bollards, planters and hire bicycles, and how they are drawn |
| `game/northroad.js`, `game/northart.js`, `game/northstreet.js` | The fronts of North Road from Queen's Road to the Steine, of Trafalgar Street from the station down, of Queen's Road and of the streets by the station, one by one, the few shapes no other street has, and where its lamps, cycle stands and 20 rings are |
| `game/newengland.js`, `game/newart.js`, `game/newenglandstreet.js` | The big buildings from the station down to London Road, one by one: the New England Quarter with Sainsbury's, New England House, the hotels, the MET college and St Bartholomew's Church; the few shapes no other street has; and the lamps, cycle stands, rings and paved footways there |
| `game/carpark.js`, `game/carparkdraw.js` | The London Road car park: its outline, the way up from New England Street, the roof you can drive on and what is drawn of it |
| `game/lewesroad.js`, `game/lewesart.js`, `game/lewesstreet.js` | The fronts of Lewes Road from Elm Grove to the Gyratory and round it, one by one, written in metres from the left as you face each house; St Martin's church, Sainsbury's arches and clock and the roof of the petrol station; and where its lamps, bus stops, cycle stands, red lines and church wall are. |
| `game/lewesnorth.js`, `game/lewesnorthart.js` | The same for Lewes Road from the Gyratory to the universities, both sides: the tram offices, the terrace, the student halls and the footbridge between them, Cockcroft tower, the library and Moulsecoomb. What stands on that road is in `lewesstreet.js` too, and the grass beside it and between its two halves. |
| `game/ditchling.js`, `game/ditchlingart.js`, `game/ditchlingstreet.js` | The fronts of Ditchling Road from The Level to the last houses at Hollingbury, one by one; the few shapes no other street has, such as the turret, the church's roof and spire and the coloured brick; and where its lamps, bus stops, front walls, hedges and the park's edge are |
| `game/passages.js`, `game/waycut.js`, `game/passagedraw.js` | The ten ways under a house, six in Kemptown and four by the North Laine, that are open in real life: where they are, how they are cut out of the house, and what one sees inside |
| `game/fronts.js` | The fronts that were read quickly, a whole street at a time: turns a few numbers a house into the same kind of list as `facing.js`, which wins where both have one |
| `game/crescent.js`, `game/crescentdata.js` | Hanover Crescent: its wall, gates, lodges, parking bays and front gardens; where they stand and what stops a vehicle |
| `game/station.js`, `game/stationdata.js` | Brighton station, inside and out: its floor, walls, roof, platforms and ways in; where they stand and what stops a vehicle |
| `game/edges.js` | Along the park's edges: iron railings, benches, bins, bicycle stands and lockers, a flag and a hedge |
| `game/playground.js` | The playground: floors, tower, slides, playhouse, logs, benches, shrubs and grasses |
| `game/entrance.js` | The entrance from St Peter's Place: the arch, curved walls, lodge and café |
| `game/circle.js` | The round path behind that arch: its bed of grasses, the board, the second playground gate and the log swings |
| `game/unionroad.js` | The old brick wall along Union Road and its white gateway with two lions |
| `game/corner.js`, `game/cornerdata.js` | The corner by the Open Market: the bus stop in its bay, the green railings and the planted bed with its short rails |
| `game/pit.js`, `game/pitwall.js` | The middle of The Level, a metre lower than the path round it: the slopes down into it, and the stone wall round its edge |
| `game/pub.js`, `game/pubdata.js` | The blue pub on the corner of Oxford Street, with its tables and the people who sit there |
| `game/graffiti.js` | Paints our own graffiti when the game starts |
| `game/rail.js` | The railway as numbers: tracks, platforms, bridges, tunnels, the level crossing and the trains' timetable |
| `game/railview.js`, `game/trainview.js` | Draw the tracks, small stations, tunnel mouths and footbridges, and the trains |
| `game/landmarks.js` | The i360, the Clock Tower, the West Pier and the roof of the Brighton Dome |
| `game/pavilion.js`, `game/paviliondata.js` | The Royal Pavilion and the India Gate: their shape, from near and from far away, and what the map has to know about them |
| `game/estate.js`, `game/estatedata.js` | The North Gate, Brighton Museum, the Dome, the Corn Exchange and the theatre on New Road, on the north side of the Pavilion's garden |
| `game/pavgarden.js`, `game/pavgardendata.js` | The Pavilion's garden: paths, railings, beds, trees, lamps, seats, the pond, the café and the statues |
| `game/seawall.js`, `game/seawalldata.js`, `game/seawalllevels.js` | The sea wall from Hove to Duke's Mound: its face and railings; where it runs, the ramps, stairs and bridges, and what stops a vehicle; how high the ground is above and below it |
| `game/church.js`, `game/churchdata.js` | St Peter's Church: the tower, nave, sandstone end and low hall; where it stands, and which building on the map it takes the place of |
| `game/steine.js`, `game/steinedata.js` | The gardens from Old Steine to St Peter's Church: the Victoria Fountain, war memorial, Mazda Fountain, obelisk, café, kiosks, planting, lamps and benches; where they stand and what stops a vehicle |
| `game/steinefronts.js` | The 192 fronts along both sides of those gardens, one by one |
| `game/pierdata.js` | The Palace Pier as numbers: where every hall, hut and ride stands, and what stops a vehicle |
| `game/palacepier.js`, `game/pier.js`, `game/pierrides.js`, `game/pierart.js` | Draw the Palace Pier: put it together, the deck with its halls, the rides at the end, and the painted pictures (iron lace, letters, boards) |
| `game/bypass.js`, `game/bypassdata.js`, `game/bypassdraw.js`, `game/bypasssigns.js` | The Brighton and Hove bypass: what is solid and how high each road lies, where everything is, how it is drawn, and the words on its signs |
| `game/carmodel.js` | The shape of every car |
| `game/roof.js` | The camera fixed to the vehicle: where it sits, how wide it sees, and where the mirrors end |
| `game/main.js` | The menu, the cameras and the picture loop |
| `game/behind.js`, `game/hidden.js` | What the sea wall hides from the lower promenade is not drawn. Fine parts of houses that are far away are not drawn either: `sift` and `sizes` in `game/chunks.js` |
| `tools/seawall.py`, `tools/seawall.mjs` | Measure how high the ground is above and below the sea wall, into `game/seawalllevels.js`. Run both after every `build.py` |
| `tools/fetch.py`, `tools/build.py` | Download the map and pack it into `data/city.bin` |
| `tools/lanes.py`, `tools/paths.py` | Download what the map says about cycle lanes, and lay the cycle paths. After `fetch.py` and `lanes.py`, `python tools/build.py paths` changes only the paths and lanes in `data/city.bin`, in about ten seconds |
| `tools/buses.py`, `tools/routes.py` | Download the bus routes and lay them along the map's roads, into `data/buses.json`. Run `buses.py` between the other two |
| `tools/rails.py` | Tells which fences are metal railings or crash barriers. `build.py` does it too; run alone, it marks them in the `data/city.bin` that is there |
| `tools/shops.py`, `tools/kinds.py` | Find the shops and what each one sells. Run `kinds.py` after every `build.py`: it adds that to `data/city.bin` |
| `tools/trees.py` | Downloads the council's list of its trees. `python tools/trees.py plant` puts them into `data/city.bin`: run it after every `build.py` |
| `tools/railway.py`, `tools/timetable.mjs` | Lay the tracks, platforms, cuttings and banks from the map into `data/railway.bin`, then find a timetable in which no two trains meet and write it into `game/rail.js`. Run both, in that order, after every `build.py` |
| `tools/grow.py` | Puts what a larger new map has round the edge of the old one into the `data/city.bin` that is there, and leaves everything inside the old edge as it was |
| `tools/bypass.py` | Works out the heights of the bypass and of every road over and under it, and writes the ground into both files in `data` and the rest into `game/bypassdata.js`. It always runs last. Before `railway.py` runs again, run it with `--undo` |
| `tools/fronts.py`, `tools/fronts.csv` | The fronts of 5,871 houses in Hanover, Kemptown, round Queen's Park and by the North Laine: wall colour, windows, door, balcony, storeys and height. Run `fronts.py` after `kinds.py`: it adds them to `data/city.bin`. A house is found by the middle of its outline, so a new map keeps them |

## What is real and what is not

Streets, street names, building outlines, street and park trees, garden walls, bus stops and the hills are real. So is which buildings are brick or plaster, for about a fifth of them, and the names of shops, pubs, hotels and other buildings. The map does not say what a building looks like, so each gets the style that is usual for its street: Regency along the seafront and round the squares, painted terraces in the old town, brick and render further out. About 60% of the buildings have no height in the map, so theirs is a guess from the kind of building. What most shops sell is real too (a café, a hairdresser, an estate agent), and it decides what is behind the glass. House colours, windows, dormers and skylights, the things in the shops, the look of the signs and traffic are made up. Big chains have about their own colour on the board. Road bridges and flyovers are drawn at ground level.

The sea front from the i360 to the end of Hove Lawns is made from photographs of August 2024: 104 buildings with their heights, colours, balconies and columns, the i360 with its two kiosks, the West Pier's ruin, the Bandstand and the beach huts. Heights are judged by eye, to about a metre, and two for the tallest. The bent iron of the West Pier is our own arrangement and not a copy of each beam. The Brighton Hotel was behind scaffolding and is partly guessed. Of the houses behind the front row, and of a dozen in Courtenay Terrace and Grand Avenue, only height, colour and kind are right. The playground and the paddling pool are simple. The brick arches in the wall are the real length and shape, but what is in each one, a shop, a pair of doors or shutters, is a guess, and so is every poster. The railed areas in front of Brunswick Terrace are missing.

London Road, from Preston Circus to St Peter's Church, is made from photographs of August 2024: 113 fronts with their shops, colours and windows, and the red lines, lamps and crossings of the street. Heights are judged by eye, to about half a metre and sometimes a metre. The fronts of Superdrug and of Dracula's House were behind scaffolding and are guessed. The wall paintings are our own patterns, and shops have their names but no logos. The new tall flats behind Preston Circus are missing.

King's Road and Grand Junction Road, from the i360 to the Palace Pier, are made from photographs of August 2024: the Metropole, the Grand with its balconies, the Brighton Centre, the Odeon with its folded crown and the Leonardo hotel are drawn by hand, and 34 more fronts have their own colours, storeys, bays and shops. Heights are judged by eye, to about a metre. Four fronts between West Street and Middle Street and the Royal Albion stood behind scaffolding; they are drawn without it, and partly guessed. The backs of all of them are made up.

Below, the shops, bars and arches in the sea wall are read from photographs of June 2019 and September 2025, so some names are older than others. Where each arch is, its shape and its colours are real to about two metres; what one sees through the windows is made up. Shelter Hall has its real outline.

In the terraced streets of Hanover the fronts of 1,095 houses are close to real: the colour of the wall and the door, bay or flat windows and on which side, and how many storeys. They were read quickly from photographs, mostly of August 2024. On a sample of 60 that was read twice, 53 had nothing wrong. Heights are good to about half a metre, and roofs, window frames and front steps are still made up. The few that could not be seen keep the usual look.

Brighton station can be ridden through, from the front to the back and along its platforms. The outline and the platforms are from OpenStreetMap. The roof, the columns, the clock and the hall were drawn after photographs from several different years, so the heights and the rooms inside are judged by eye. The ticket gates have wide gaps and the old cab road is open, so that one can ride through. The edges of the platforms stop you, so nothing falls onto the tracks. In real life Trafalgar Street goes under the space in front; here it passes at ground level. The shops inside have no names, and the times on the boards are made up.

The railway lines are real: 58 km of track, each one where the map has it, with the platforms of Brighton station and of the nine small stations (Hove, Preston Park, London Road, Moulsecoomb, Falmer, Aldrington, Portslade, Fishersgate and Southwick), the tunnels, the bridges over streets and the level crossing at Portslade. The map has no heights for them, so how high each track lies, and with it every bank, cutting and bridge, is worked out so that no line is steep and a bus fits under each bridge. Some streets dip a little for that. The buildings of the small stations are plain, and shelters, lamps and signs are placed by us. The trains are made up: their shape and colours are our own, and the timetable is not the real one. It repeats every 15 minutes. Tunnels cannot be driven through, and Volk's Railway on the seafront is not drawn yet.

The Brighton and Hove bypass is there from the Southwick Tunnel to Falmer, about 11 km each way. Where the carriageways, slip roads, bridges, footbridges and crash barriers are is from OpenStreetMap. How they look, the third lanes, the tall lamps and most signs are from photographs of 2024. The barrier in the middle is solid for everything that can be driven. The map has no heights for the bridges, so those are worked out: a road over another is 6.5 m above it. The words on some signs could not be read. Those show the places that the exit leads to. Most of the bushes at the sides are placed by us, and the inside of the tunnel is simpler than the real one.

St Peter's Church has its real size and shape, measured from photographs of 2020 to 2026: a tower of 41 m, five bays of nave, and the sandstone end of 1906. It is drawn without the scaffolding, and with the four spikes on the lower half of the tower that are waiting to be put back. The doors at the foot of the tower were behind boards in every photograph, so they are a guess, and the banners on its walls are our own.

The side streets of Kemptown and of the Queen's Park neighbourhood were read the same quick way: 4,120 houses, with their iron balconies and gables. On a sample of 60 that was read twice, about 55 had nothing wrong. Some 350 that were blurred, behind scaffolding or behind trees, and about as many that no road passes, keep the usual look.

North Road, Trafalgar Street, Queen's Road, Surrey Street, Terminus Road, Frederick Place and Station Street were done one building at a time from photographs, most of August 2024: 288 buildings with their shops, colours, windows and signs in plain letters. Heights are good to about a metre. One house on North Road and the front of the Prince Albert were behind scaffolding, as were the corner shop by the Clock Tower and the long block in Station Street, and are guesses, and so are the backs of the corner buildings and the exact places of lamps and cycle stands. The archway to Barrack Yard is open.

The housing streets between North Road and London Road, and in front of the station, were read the same way: 656 houses, from Kemp Street, Over Street and Tidy Street to Clifton Street and New England Street. On a sample of 40 looked at again, one was wrong and was put right. The doorway of Gloucester Passage is made wider than the real one, so that the car fits too.

From the station down to London Road, 51 big buildings were done one at a time from photographs, most of August 2024: Sainsbury's and the flats and hotels of the New England Quarter, New England House, the MET college with its tower, Theobald House, St Bartholomew's Church and its school. Heights are good to about a metre. The blocks behind scaffolding are guesses, and so are the long sides and the back of the church, which hardly show from the street. The wall paintings are our own patterns.

You can drive up on the roof of the London Road car park from the corner of New England Street, among the houses that really stand on it. Its height is worked out from the streets round it. The floors for cars inside are shut, because nothing shows what they look like.

From Old Steine up to St Peter's Church the 192 fronts along both sides are close to real: colour, storeys, bays, shop fronts and balconies, from photographs of 2020 to 2026. Heights are good to about a metre. Which side the door is on was often hidden and is a guess, and houses that stood behind scaffolding are drawn without it. The two fountains, the war memorial and the obelisk have about their real size. The pool of the Mazda Fountain lies in the ground in real life; here it has a low edge above it. The words on the memorial are only lines, and flower beds, lamps and benches stand about where they do.

The trees that the council looks after are real: about 22,000 of them along the streets, in parks, by council homes and in cemeteries, each in its place, of its own kind and about its own height. Brighton is known for its elms, and nearly 6,000 of them are here. A few trees stand up to 4.5 m from their real place, because our road or house was in the way. Trees in private gardens are missing unless OpenStreetMap has them, and those have no kind. Inside woods, trees are scattered. The shapes are ours: every tree of one kind has about the same form.

The bus routes, their numbers, where they go and most of their stops are real, from OpenStreetMap as it was on 21 December 2026. Numbers that the main operator no longer listed on 27 December 2026 are left out, and so are night buses. Routes 20, 37, 47, 52 and 79 and most school buses are missing, because OpenStreetMap does not have them. How often each bus comes, how long it waits and the colours are made up. Nothing is live.

Cycle lanes and paths are real: which roads have a lane and on which side, and which paths bicycles share with people. A path can be up to 5.5 m from its real place, because some of our roads are wider than the real ones, and its corners are rounded. Where it goes over a road it has white squares, whether or not the real one has.

Preston Park is made by hand, with the Manor, the old church, the clock tower, the Rotunda, the velodrome and the Rockery. The paths, courts, greens, fences and most trees are where OpenStreetMap or the council has them. The heights of the buildings are judged by eye from photographs, and which plant grows where is a guess. The map's ground is too coarse to show the Rockery's hill, its waterfall and its two stairs, so those stand about where they do in the photographs. How steep the velodrome's bends are is a guess, and the grass steps beside it are lower than the real ones. The wooden posts stand further apart than they do, so that the car fits between them. 26 trees that stood on a path or a building are left out, and 87 are moved a little.

The roads round Preston Park are made from photographs, mostly of August 2024: 132 fronts with their heights, colours, bays and gables, their front walls and hedges, and the park's edge with its flint walls, hedges and open sides. Every real way in is open. Heights are judged by eye, to about a metre. Seven fronts stood behind scaffolding or trees or were blurred, and are guessed, and so is where each gate in a front wall is. The three new towers by the south end were still being built and have the place and look we expect of them.

Ditchling Road, from The Level past Fiveways and Hollingbury to the bypass, is made from photographs: 378 fronts with their heights, colours, bays, gables and shops, about 250 front walls and hedges, and the edge of the park and golf course. Heights are judged by eye, to about a metre. The places of the lamps, some roofs, which side some bays are on and where each gate in a front wall is are guesses. Houses that were blurred or behind trees are left plain, and names that could not be read are left blank. The road over the bypass is as the map has it.

Queen's Park is made by hand, with the full ring of roads round it: West Drive, North Drive, East Drive, South Avenue and Queens Park Terrace, and the small streets behind North Drive. 130 fronts have their own heights, colours, bays, gables and front walls, read from photographs of 2015 to 2024. The paths, the pond with its island, the courts, the playground and most trees are where OpenStreetMap or the council has them. Both arched gateways can be ridden through, their small side ways too, which are wider than the real ones so that a bike fits. The pond is shallow and can be ridden through. Heights are judged by eye, to about a metre. Guessed: the brook, the bushes, seats, bins and lamps, the inside of the playground, a few fronts that stood behind trees, and where each gate in a front wall is.

Freshfield Road from Eastern Road to Elm Grove, Montague Street and Montague Place are made from photographs, mostly of August 2024 (parts of Montague Place: May 2023): 261 fronts with their heights, colours, bays, gables and front walls, the flint wall of the old hospital, the wooden fence by the trees, the cars parked nose in on the east side, and the yard walls behind St George's Terrace. Heights are judged by eye, to about half a metre. A few houses were behind trees, hedges or scaffolding or were blurred, and are guessed, and so are where each gate in a front wall is and which cars are parked. The painted walls are our own patterns, not copies. The houses behind the wooden fence cannot be seen from the road and are as the map has them.

The Royal Pavilion is made by hand from photographs. Its domes, tent roofs and minarets stand to about a metre of where they do in reality, and its lawn front is close to the real one. The roofs, the chimneys and the south end are simpler than the real ones.

The Pavilion's garden and the buildings on its north side are made by hand too. The paths, the pond and most trees are where the map has them, and the North Gate stands to about a metre of its real height. Which plant grows where, the exact places of lamps, seats and café tables, and the kinds of many trees are guesses from photographs. The backs of the houses on the south side are only roughly like the real ones.

Along the seafront the ground has two levels, with the sea wall between them. The wall's line and most of its stairs come from OpenStreetMap; what they look like comes from photographs. The electric bike and the scooter can ride up and down all the stairs, which are drawn a little wider than they are so that there is room to turn. The car fits on the two wide ramps on King's Road. The railings are turquoise from the Bandstand to the Marina side and dark green in Hove. How high the wall is comes from the map's ground, which is measured every 8 metres, so it can be a metre out.

The beach is pebbles, as the real one is. The picture of them is our own, made by the game.

Pavements stand 13 cm above the road, with the kerb lowered at crossings and where cycle paths meet the road. Where they are lowered is worked out, not taken from the map. A kerb knocks whatever you drive, harder the faster you go, but never turns it.

The Palace Pier has its real outline, and its halls, huts and rides stand where they really do, from OpenStreetMap. Their heights and looks were judged from photographs of 2011 to 2024. Some rides change from year to year. The shapes of the roller coaster tracks, what the small shops sell and the smaller round rides are close, not exact. The deck is 1.3 m higher than before, so that it meets the paving at the street.

The people are made up. They walk on the real pavements, paths, promenade and pier, and there are more of them near shops. They always jump clear, so nobody can be run over. A few ride bicycles, only on the cycle paths, and steer out of the way or hop over.

## Credits

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), by way of the [Overture Maps Foundation](https://overturemaps.org), with some building outlines from Microsoft. `data/city.bin` and `data/railway.bin` are made from it and are available under the [Open Database License](https://opendatacommons.org/licenses/odbl/).
- Names of shops, pubs, hotels and other buildings: OpenStreetMap as it was on 21 December 2026 (`tools/shops.py` fetches them, `tools/signs.py` puts them on the walls), and where it has none, some from Overture Maps places: from Meta, BrightQuery and others under [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/), and from Foursquare under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). The lettering is plain and no logos are used. Homes and private people are left out. A shop that has no name in the data has a blank board. Some names will be out of date.
- Kinds, heights and many of the places of trees: Brighton & Hove City Council's public map server, layer "Tree Risk Zones", as it was on 29 December 2026. The council states no licence for it there, so the arrays `treeKind` and `trees` in `data/city.bin` are not offered under the Open Database License as far as they come from the council.
- Heights: [AWS Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- [three.js](https://threejs.org), MIT licence, in `vendor/`.

The car is this game's own model. It is not connected with any car maker.

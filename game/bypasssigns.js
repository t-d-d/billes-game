// The signs along the bypass. way: which carriageway, exit: where the slip road leaves, back: how many metres before that the sign stands.
// boards: rows of words, each [words, 1 for a yellow road number]. fork: a picture of the slip road leaving; arrows: one over each lane.
// Read from Street View, except where it says guess: there only the shape and colour could be seen, and the words are the places it leads to.
const fork = (rows, more = {}) => ({ rows, fork: true, big: 0.34, wide: 4.6, high: 3.4, low: 1.5, at: 0, ...more });
export const SIGNS = [
  { way: 'east', exit: [-4184, -2489], back: 700, boards: [{ rows: [[['HANGLETON']], [['INTERCHANGE']]], big: 0.32, wide: 4.2, high: 1.35, low: 3.1, at: 0 }, { rows: [[['Shoreham']], [['Harbour']], [['A 293', 0]]], big: 0.27, wide: 2.5, high: 1.6, low: 1.5, at: -0.85, white: true }, { rows: [[['½ m']]], big: 0.3, wide: 1.7, high: 1.6, low: 1.5, at: 1.25 }] },
  { way: 'east', exit: [-4184, -2489], back: 190, boards: [fork([[['Lewes'], ['A 27', 1]], [['Hove'], ['A 293', 1]]])] }, // guess
  { way: 'east', exit: [-1795, -2826], back: 190, boards: [fork([[['Lewes'], ['A 27', 1]], [["Devil's Dyke"]], [['Hove'], ['A 2038', 1]]])] }, // guess
  { way: 'east', exit: [-464, -3841], back: 55, boards: [{ rows: [[['London']], [['Gatwick']], [['A 23', 1]]], big: 0.36, wide: 2.7, high: 2.9, low: 1.3, at: -1.45 }, { rows: [[['Lewes'], ['A 27', 1]], [['Brighton'], ['(A 23)', 1]]], big: 0.32, wide: 3, high: 2.9, low: 1.3, at: 1.5 }] },
  { way: 'east', exit: [-26, -4145], back: 335, frame: true, boards: [{ rows: [[['London']], [['Gatwick']], [['A 23', 1]]], big: 0.36, wide: 3.2, high: 2.6, low: 5.7, at: -10, arrows: [0] }, { rows: [[['Lewes'], ['A 27', 1]], [['Brighton'], ['(A 23)', 1]]], big: 0.3, wide: 2.9, high: 2.4, low: 5.8, at: -1.83, arrows: [0] }, { rows: [[['Lewes'], ['A 27', 1]]], big: 0.3, wide: 2.9, high: 1.7, low: 5.8, at: 1.83, arrows: [0] }] },
  { way: 'east', exit: [-26, -4145], back: 90, boards: [fork([[['Lewes'], ['A 27', 1]], [['Brighton'], ['A 23', 1]]])] }, // guess
  { way: 'east', exit: [2017, -4463], back: 190, boards: [fork([[['Lewes'], ['A 27', 1]], [['Hollingbury']], [['Hollingdean']]])] }, // the second and third row: guess
  { way: 'east', exit: [5059, -3567], back: 25, frame: true, boards: [{ rows: [[['Rottingdean']], [['Falmer']], [['B 2123', 1]]], big: 0.32, wide: 3.2, high: 2.6, low: 5.7, at: -4.6, arrows: [0] }, { rows: [[['Lewes'], ['A 27', 1]], [['Newhaven']]], big: 0.34, wide: 4.2, high: 2.2, low: 5.8, at: 0.4, arrows: [-1.3, 1.3] }] },
  { way: 'west', exit: [4503, -3359], back: 15, frame: true, boards: [{ rows: [[['Stanmer']], [['Park']]], big: 0.34, wide: 2.8, high: 2.3, low: 5.8, at: -7.8, white: true, arrows: [0] }, { rows: [[['Brighton']], [['A 270', 1]]], big: 0.36, wide: 2.8, high: 2.3, low: 5.8, at: -4.7, arrows: [0] }, { rows: [[['Worthing'], ['A 27', 1]], [['London'], ['(A 23)', 1]]], big: 0.36, wide: 4.8, high: 2.3, low: 5.8, at: 0.6, arrows: [-1.6, 1.6] }] },
  { way: 'west', exit: [2631, -4263], back: 190, boards: [fork([[['Worthing'], ['A 27', 1]], [['Hollingbury']]])] }, // guess
  { way: 'west', exit: [687, -4232], back: 190, boards: [fork([[['Worthing'], ['A 27', 1]], [['London'], ['A 23', 1]], [['Brighton'], ['A 23', 1]]])] }, // guess
  { way: 'west', exit: [-1061, -3354], back: 190, boards: [fork([[['Worthing'], ['A 27', 1]], [['Hove'], ['A 2038', 1]], [["Devil's Dyke"]]])] }, // guess
  { way: 'west', exit: [-3436, -2628], back: 190, boards: [fork([[['Worthing'], ['A 27', 1]], [['Shoreham']], [['Harbour'], ['A 293', 1]]])] }, // guess
];

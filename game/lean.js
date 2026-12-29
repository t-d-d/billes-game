// Keeps the game small in a phone's memory. What is drawn is handed to the graphics chip once and never changes, so the page's own copy of it
// is let go as soon as the chip has it. A phone closes a page that takes too much. If the graphics are ever lost, main.js opens the page again.
export const held = { shapes: 0, pictures: 0 }; // bytes that the chip has been given
// for a shape that is never changed or read again. Its size and middle must have been worked out before
export function lean(g) {
  let mine = 0;
  for (const a of [...Object.values(g.attributes), g.index]) {
    const b = a?.isInterleavedBufferAttribute ? a.data : a;
    if (!b || b.leaned) continue;
    b.leaned = true;
    b.onUploadCallback = () => { mine += b.array.byteLength; held.shapes += b.array.byteLength; b.array = new b.array.constructor(0); };
  }
  g.addEventListener('dispose', () => { held.shapes -= mine; mine = 0; });
  return g;
}
// for a picture that the game has painted itself and never paints again
export function thin(t) {
  t.onUpdate = () => {
    const m = t.image;
    held.pictures += m.width * m.height * (t.generateMipmaps ? 5.33 : 4);
    if (m.getContext) m.width = m.height = 1; // a canvas of one dot
    else if (m.data) m.data = null;
    t.onUpdate = null;
  };
  return t;
}

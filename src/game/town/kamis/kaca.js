// One piece of one of his games, seen through a hole in a television. It is the
// real place, at its own size, with whoever is in it put between its things.
// `f` is the glass, `[vx, vy]` the corner of the piece, `box` where it goes.
export function through(f, t, id, [vx, vy], [x, y, w, h], time, extra = []) {
  const place = t.scenes[id];
  f.save();
  f.beginPath();
  f.rect(x, y, w, h);
  f.clip();
  f.translate(x - vx, y - vy);
  f.drawImage(typeof place.bg === "function" ? place.bg(place.state) : place.bg, 0, 0);
  const list = [...extra];
  for (const i of place.items) {
    if (i.x < vx - 80 || i.x > vx + w + 80 || i.y < vy - 4 || i.y > vy + h + 90) continue;
    // Her table is laid by whoever is showing it, and the way in is only there
    // for somebody who has come in.
    if (id === "mill" && (i.hers || i.way)) continue;
    const img = typeof i.img === "function" ? i.img(place.state, time, t) : i.img;
    if (img) list.push({ img, x: i.x, y: i.y, z: i.y + (i.above || 0) });
  }
  list.sort((a, b) => a.z - b.z);
  for (const q of list) q.draw ? q.draw() : f.drawImage(q.img, Math.round(q.x - q.img.width / 2), Math.round(q.y - q.img.height));
  f.restore();
}
// The small green clock on the box underneath the set.
const LIT = { 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001111", ":": "000010000010000" };
export function led(b, H, text) {
  b.r(62, H - 13, 24, 7, "#0d0b13");
  [...text].forEach((ch, n) => [...LIT[ch]].forEach((on, i) => +on && b.r(64 + n * 4 + (i % 3), H - 12 + Math.floor(i / 3), 1, 1, "#8fe0b0")));
}

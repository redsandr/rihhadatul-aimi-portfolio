// Every picture you can stand in has a gilded frame, with a gap to climb out.
export function gild(b, W, H, gap = 38) {
  const gold = ["#5a4028", "#80613b", "#c4a05a", "#e5cf8b"];
  for (const [x, y, w, h] of [
    [0, 0, W, 10],
    [0, 0, 10, H],
    [W - 10, 0, 10, H],
    [0, H - 14, W, 14],
  ])
    b.r(x, y, w, h, gold[1]);
  b.r(0, 0, W, 2, gold[3])
    .r(0, 0, 2, H, gold[2])
    .r(3, 3, W - 6, 3, gold[2])
    .r(3, 3, 3, H - 8, gold[2]);
  b.r(W - 6, 3, 3, H - 8, gold[2])
    .r(0, H - 14, W, 2, gold[3])
    .r(3, H - 9, W - 6, 3, gold[2])
    .r(0, H - 2, W, 2, gold[0]);
  b.r(9, 9, W - 18, 1, gold[0])
    .r(9, 9, 1, H - 22, gold[0])
    .r(W - 10, 9, 1, H - 22, gold[0]);
  for (let x = 14; x < W - 12; x += 12)
    b.r(x, 4, 4, 1, gold[3]).r(x, H - 8, 4, 1, gold[3]);
  b.r(W / 2 - gap / 2, H - 14, gap, 14, "#2a2636")
    .r(W / 2 - gap / 2 - 3, H - 15, 3, 15, gold[3])
    .r(W / 2 + gap / 2, H - 15, 3, 15, gold[3]);
}

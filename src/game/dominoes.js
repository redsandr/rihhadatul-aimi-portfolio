// The game on the long table. Seven tiles each, one row, two open ends. The
// rules are the same for everybody and the way of playing isn't: that's the
// only thing anybody at that table ever gives away about themselves.
export const deck = () => Array.from({ length: 7 }, (_, a) => Array.from({ length: 7 - a }, (_, b) => [a, a + b])).flat();
export const shuffle = (list, rnd = Math.random) => {
  const a = [...list];
  for (let i = a.length; i-- > 1; ) {
    const k = Math.floor(rnd() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};
export const pips = (hand) => hand.reduce((n, [a, b]) => n + a + b, 0);
export const deal = (rnd) => {
  const d = shuffle(deck(), rnd);
  return { mine: d.slice(0, 7), theirs: d.slice(7, 14), row: [], ends: null, passed: 0, lacks: [] };
};
// Where a tile goes: 0 left, 1 right. On an empty table, anywhere.
export const fits = (tile, ends) => (!ends ? [1] : [0, 1].filter((s) => tile.includes(ends[s])));
export const moves = (hand, ends) => hand.flatMap((tile, i) => fits(tile, ends).map((side) => ({ i, tile, side })));
export function lay(g, tile, side) {
  const [a, b] = tile;
  if (!g.ends) return { ...g, row: [tile], ends: [a, b], passed: 0 };
  const end = g.ends[side];
  const other = a === end ? b : a;
  const ends = [...g.ends];
  ends[side] = other;
  return { ...g, ends, passed: 0, row: side ? [...g.row, [end, other]] : [[other, end], ...g.row] };
}
const best = (list, score) => list.reduce((x, m) => (x === null || score(m) > score(x) ? m : x), null);
const sum = ({ tile }) => tile[0] + tile[1];
// What each of them would do with the same seven tiles.
export const STYLES = {
  // Everything big goes out first, loudly.
  cook: (g, list) => best(list, sum),
  // He remembers what you couldn't answer, and gives you that end again.
  barista: (g, list) => best(list, (m) => lay(g, m.tile, m.side).ends.filter((e) => g.lacks.includes(e)).length * 20 + (m.tile[0] === m.tile[1] ? 6 : 0) + sum(m) * 0.1),
  // In order, from the left, lowest number first. It's a system.
  guard: (g, list) => best(list, (m) => (m.side === 0 ? 50 : 0) - sum(m)),
  // She counts what she'll still be able to answer. Then she counts again.
  student: (g, list) => best(list, (m) => { const { ends } = lay(g, m.tile, m.side); return g.theirs.filter((q) => q !== m.tile && fits(q, ends).length).length * 5 + sum(m) * 0.2; }),
  // She can win whenever she likes. She'd rather it took a while.
  nenek: (g, list) => (g.theirs.length < g.mine.length - 1 && g.passed === 0 && g.ends ? null : best(list, (m) => (m.tile[0] === m.tile[1] ? 9 : 0) - sum(m) * 0.1)),
};
export const answer = (id, g) => {
  const list = moves(g.theirs, g.ends);
  return list.length ? (STYLES[id] || STYLES.guard)(g, list) : null;
};
// null while it goes on; otherwise who has it, and how it ended.
export function result(g) {
  if (!g.mine.length) return { won: true, how: "out" };
  if (!g.theirs.length) return { won: false, how: "out" };
  const stuck = !moves(g.mine, g.ends).length && !moves(g.theirs, g.ends).length;
  if (stuck || g.passed >= 2) return { won: pips(g.mine) <= pips(g.theirs), how: "blocked" };
  return null;
}

// ------------------------------------------------------------- at the table
// hello, now and then after a tile, when he has to pass, when they do, and how
// it ends. Said by whoever is on the other side.
export const TABLE = {
  cook: {
    think: [0.4, 0.9],
    hello: ["happy", "Big ones first! Always big ones first. You don’t leave the house with the heavy bags last."],
    lay: [["happy", "HA. Twelve. Take that."], ["excited", "There! And there’s more where that came from! ... There’s less, actually."], ["curious", "Hm. That’s a small one. I don’t like the small ones."]],
    pass: [["worried", "Nothing. NOTHING. My whole hand is soup."]],
    you: [["laughing", "Knock knock! That’s what a pass sounds like!"]],
    won: ["laughing", "Beaten! At my own table! Sit, sit, you’re not leaving with that face."],
    lost: ["happy", "Out! See? Heavy bags first."],
    even: ["curious", "Shut at both ends. Count them. Slowly. I don’t trust either of us."],
  },
  barista: {
    think: [0.7, 1.1],
    hello: ["calm", "Seven each. I don’t talk while I play. I’m only telling you so you don’t worry."],
    lay: [["calm", "..."], ["calm", "You didn’t have fours. I remembered."], ["calm", "Mm."]],
    pass: [["calm", "I pass."]],
    you: [["calm", "No? ... All right."], ["calm", "That’s twice you’ve looked at the same tile."]],
    won: ["warm", "You held the double back until it hurt. That was good."],
    lost: ["calm", "Out. You play faster when you’re tired. Most people do."],
    even: ["calm", "Closed. Let’s count."],
  },
  guard: {
    think: [0.9, 1.3],
    hello: ["calm", "Left to right, low to high. It’s not in the rules. It ought to be."],
    lay: [["calm", "Tile placed. Left side."], ["smug", "By the book."], ["curious", "You put yours on the right. Interesting. I’m not writing it down."]],
    pass: [["shy", "I have to report ... that I have nothing."]],
    you: [["calm", "Pass: noted. Not in the notebook. In my head."]],
    won: ["shy", "You won. I’d like it on record that I played correctly."],
    lost: ["surprised", "I’m out? I’M out. That’s never happened in uniform."],
    even: ["worried", "Blocked. Nobody touch anything. We count."],
  },
  student: {
    think: [1.4, 2.4],
    hello: ["shy", "I should be upstairs writing. One round. I’ve told myself it’s statistics."],
    lay: [["worried", "This one. No. Yes. This one. Sorry."], ["shy", "There’s a forty percent chance that was stupid."], ["happy", "Oh! Oh, that’s good. That’s a good one, isn’t it."]],
    pass: [["sad", "I can’t. I had three of those and I got rid of them to be polite."]],
    you: [["surprised", "You haven’t got one? But then ... wait. No. I’ve lost count."]],
    won: ["warm", "You won. That’s all right. It’s the only thing I’ve finished this week."],
    lost: ["surprised", "I’m ... out? I finished? I finished something!"],
    even: ["curious", "Stuck. That happens. It doesn’t mean anybody did anything wrong. ... I’ll remember that."],
  },
  nenek: {
    think: [0.6, 1.2],
    hello: ["smug", "I haven’t played in years, nak. You’ll have to explain it to me."],
    lay: [["calm", "Is that how it goes? Like this?"], ["smug", "Oh, look at that. It fits."], ["warm", "My eyes aren’t what they were. Is that a five? It’s a five."]],
    pass: [["calm", "Oh dear. I’ve nothing at all."], ["smug", "Pass again. What bad luck I’m having."]],
    you: [["laughing", "Take your time. I’ve been waiting since 1974."]],
    won: ["warm", "You beat me. Well, well. Eat something, you’ve earned it."],
    lost: ["smug", "Is that all of mine? Then I suppose I’ve won. How did that happen."],
    even: ["smug", "Closed at both ends. I wondered when you’d notice."],
  },
};

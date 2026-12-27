// The letters on his screens and papers. Drawn dot by dot, seven high, because
// on Wednesday an eight has to look like an eight: the player reads these.
const SHAPES = `
A .xxx.|x...x|x...x|xxxxx|x...x|x...x|x...x
B xxxx.|x...x|x...x|xxxx.|x...x|x...x|xxxx.
C .xxx.|x...x|x....|x....|x....|x...x|.xxx.
D xxxx.|x...x|x...x|x...x|x...x|x...x|xxxx.
E xxxx|x...|x...|xxx.|x...|x...|xxxx
F xxxx|x...|x...|xxx.|x...|x...|x...
G .xxx.|x...x|x....|x.xxx|x...x|x...x|.xxx.
H x...x|x...x|x...x|xxxxx|x...x|x...x|x...x
I xxx|.x.|.x.|.x.|.x.|.x.|xxx
J ..xx|...x|...x|...x|...x|x..x|.xx.
K x...x|x..x.|x.x..|xx...|x.x..|x..x.|x...x
L x...|x...|x...|x...|x...|x...|xxxx
M x...x|xx.xx|x.x.x|x.x.x|x...x|x...x|x...x
N x...x|xx..x|x.x.x|x..xx|x...x|x...x|x...x
O .xxx.|x...x|x...x|x...x|x...x|x...x|.xxx.
P xxxx.|x...x|x...x|xxxx.|x....|x....|x....
Q .xxx.|x...x|x...x|x...x|x.x.x|x..x.|.xx.x
R xxxx.|x...x|x...x|xxxx.|x.x..|x..x.|x...x
S .xxxx|x....|x....|.xxx.|....x|....x|xxxx.
T xxxxx|..x..|..x..|..x..|..x..|..x..|..x..
U x...x|x...x|x...x|x...x|x...x|x...x|.xxx.
V x...x|x...x|x...x|x...x|x...x|.x.x.|..x..
W x...x|x...x|x...x|x.x.x|x.x.x|xx.xx|x...x
X x...x|x...x|.x.x.|..x..|.x.x.|x...x|x...x
Y x...x|x...x|.x.x.|..x..|..x..|..x..|..x..
Z xxxxx|....x|...x.|..x..|.x...|x....|xxxxx
a ....|....|.xx.|...x|.xxx|x..x|.xxx
b x...|x...|xxx.|x..x|x..x|x..x|xxx.
c ....|....|.xxx|x...|x...|x...|.xxx
d ...x|...x|.xxx|x..x|x..x|x..x|.xxx
e ....|....|.xx.|x..x|xxxx|x...|.xxx
f .xx|x..|xxx|x..|x..|x..|x..
g ....|....|.xxx|x..x|x..x|x..x|.xxx|...x|.xx.
h x...|x...|xxx.|x..x|x..x|x..x|x..x
i x|.|x|x|x|x|x
j .x|..|.x|.x|.x|.x|.x|.x|x.
k x...|x...|x..x|x.x.|xx..|x.x.|x..x
l x|x|x|x|x|x|x
m .....|.....|xxxx.|x.x.x|x.x.x|x.x.x|x.x.x
n ....|....|xxx.|x..x|x..x|x..x|x..x
o ....|....|.xx.|x..x|x..x|x..x|.xx.
p ....|....|xxx.|x..x|x..x|x..x|xxx.|x...|x...
q ....|....|.xxx|x..x|x..x|x..x|.xxx|...x|...x
r ...|...|x.x|xx.|x..|x..|x..
s ....|....|.xxx|x...|.xx.|...x|xxx.
t .x.|.x.|xxx|.x.|.x.|.x.|..x
u ....|....|x..x|x..x|x..x|x..x|.xxx
v .....|.....|x...x|x...x|x...x|.x.x.|..x..
w .....|.....|x...x|x.x.x|x.x.x|x.x.x|.x.x.
x ....|....|x..x|x..x|.xx.|x..x|x..x
y ....|....|x..x|x..x|x..x|x..x|.xxx|...x|.xx.
z ....|....|xxxx|...x|.xx.|x...|xxxx
0 .xxx.|x...x|x..xx|x.x.x|xx..x|x...x|.xxx.
1 .x.|xx.|.x.|.x.|.x.|.x.|xxx
2 .xxx.|x...x|....x|..xx.|.x...|x....|xxxxx
3 xxxx.|....x|....x|.xxx.|....x|....x|xxxx.
4 x..x.|x..x.|x..x.|xxxxx|...x.|...x.|...x.
5 xxxxx|x....|xxxx.|....x|....x|x...x|.xxx.
6 .xxx.|x....|x....|xxxx.|x...x|x...x|.xxx.
7 xxxxx|....x|...x.|...x.|..x..|..x..|..x..
8 .xxx.|x...x|x...x|.xxx.|x...x|x...x|.xxx.
9 .xxx.|x...x|x...x|.xxxx|....x|....x|.xxx.
. .|.|.|.|.|.|x
, ..|..|..|..|..|..|.x|x.
: .|.|x|.|.|.|x
! x|x|x|x|x|.|x
? .xxx.|x...x|....x|..xx.|..x..|.....|..x..
’ .x|.x|x.
“ x.x|x.x|x.x
” x.x|x.x|x.x
/ ....x|....x|...x.|..x..|.x...|x....|x....
- ...|...|...|xxx`;
const GLYPHS = {};
for (const row of SHAPES.trim().split("\n")) {
  const rows = row.slice(2).split("|");
  GLYPHS[row[0]] = { w: rows[0].length, dots: rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === "x" ? [[x, y]] : []))) };
}
const SPACE = 3;
const scale = (size) => (size < 17 ? 1 : size < 30 ? 2 : 4);
export const wide = (text, size = 13) => {
  let w = 0;
  for (const c of text) w += (GLYPHS[c]?.w ?? SPACE) + 1;
  return Math.max(0, w - 1) * scale(size);
};
// `y` is the top of the line, as it is for every other text in the game.
export function letters(b, text, x, y, size, color, align = "center") {
  const k = scale(size);
  let at = Math.round(align === "center" ? x - wide(text, size) / 2 : x);
  const top = Math.round(y) + (k === 1 ? 3 : 4);
  b.g.fillStyle = color;
  for (const c of text) {
    const shape = GLYPHS[c];
    if (shape) for (const [dx, dy] of shape.dots) b.g.fillRect(at + dx * k, top + dy * k, k, k);
    at += ((shape?.w ?? SPACE) + 1) * k;
  }
  return b;
}

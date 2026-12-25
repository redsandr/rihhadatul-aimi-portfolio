import { flip, sprite } from "./brush.js";

// 32 x 58, feet on the last rows. Heads are drawn by hand as 20 pixel wide
// maps; bodies are built underneath them. Four walk frames per direction.
export const TALL = 58;
const SKIN = ["#a5654f", "#d3977a", "#ecb999"];
export const SEBAS = {
  hair: ["#0f0d14", "#211e29", "#4a4557"],
  coat: ["#121018", "#25222d", "#403b4b"],
  legs: ["#16151d", "#2d2b37", "#454252"],
  shirt: ["#57525f", "#827c89"],
  shoes: ["#121018", "#d8d2cc"],
  drawn: true,
  style: "wolf",
  open: true,
  baggy: true,
  broad: true,
};

// k h l: hair dark, mid, light. d s b: skin shade, mid, light. e: eye.
// w: white of the eye. m: mouth.
const HEADS = {
  wolf: {
    front: `
.......hhh.hh.......
.....hhhhhhhhhh.....
....hhllhhhhhhhh....
...hhllhhkkhhllhh...
...hllhhhkkhhhllh...
...hhhhhkddkhhhhh...
...hhhhkdsskhhhhh...
...hhhkdssbsdkhhh...
...hhksssbbssskhh...
...hhkkksssskkkhh...
...hdswessssewsdh...
...hdssssdbssssdh...
....dbsssddsssbd....
.....ssssssssss.....
.....dssmmmmssd.....
.....ddssssssdd.....
......dssssssd......
......kddddddk......
.......dddddd.......`,
    side: `
......hhh.hhh.......
....hhhhhhhhhhh.....
...hhhllhhhhhhhh....
..hhhllhhhhhhhhhh...
..hhllhhhhhhhhhhhh..
..hhlhhhhhhhhhkkhh..
..hhhhhhhhhhkkssk...
..hhhhhhhhhkssbs....
..khhhhhhkhkskkk....
..khhhhhdsksswes....
..khhhhhdskssssss...
...khhhhddksbssss...
...khhhhkssssssd....
....khhhkssssssm....
....khhhkdssssss....
.....khhkdssssss....
.....kkh.ddddds.....
....kk.k.dddd.......
.........dddd.......`,
    back: `
.......hhh.hh.......
.....hhhhhhhhhh.....
....hhllhhhhhhhh....
...hhllhhhkhhllhh...
...hllhhhkhhhhllh...
...hhhhhhkhhhhhhh...
...hhhkhhhhhhkhhh...
...hhhkhhhhhhkhhh...
...hhkhhhkhhhhkhh...
...hhkhhhkhhhhkhh...
...dhhhhkhhkhhhhd...
...dkhhhkhhkhhhkd...
....khkhhhhhhkhk....
....khkhhkhhhkhk....
.....khhhkhhhhk.....
.....kkhkhhkhkk.....
......khkhhkhk......
.......kdkkdk.......
.......dddddd.......`,
  },
  andrew: {
    front: `
......hhhhh.hhhh....
....hhhhhhhhhhh.....
...hhhhhhhhhhhhhh...
..hhhlhhhhhhhhhhh...
..hhlhhhhhhhhhhhhh..
..hhlhhhhhhhhhhlhh..
.hhhhhhhhhhhhhhlhh..
.hhhhhshhhhhhhhhhhh.
hhhhksshhhhkshhhhhhh
..hhkkkkhhhskkkkhh..
..hhswiihhssiiwshh..
..hhsddshssssddshh..
.hhhsssssssddssshhh.
.hhkdssssssssssdkhh.
..hk.dssssmmmmsd.kh.
..k...dssssssd...k..
.......dddddd.......
........dssd........`,
    side: `
......hhhh.hhhh.....
....hhhhhhhhhhh.....
...hhhhhhhhhhhhh....
..hhhlhhhhhhhhhhh...
..hhlhhhhhhhhhhhhh..
..hhlhhhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
.hhhhhhhhhhhhhhhkh..
.hhhhhhhhhhkhhkshh..
hhhhhhhhhhkskkkshh..
..hhhhhhsskssiish...
..khhhhhsdkssddsss..
.hkhhhhhdksssssss...
.hhkhhhhksssssss....
...hkhhhkdsssmm.....
...k.khhkdsssss.....
......kk.ddddd......
.........dddd.......`,
    back: `
......hhhhh.hhhh....
....hhhhhhhhhhh.....
...hhhhhhhhhhhhhh...
..hhhlhhhhhhhhhhh...
..hhlhhhhkhhhhhhhh..
..hhhhhhhkhhhhhlhh..
.hhhhhhhhhhhhhhlhh..
.hhhhkhhhhhhhkhhhhh.
hhhhhkhhhhhhhkhhhhhh
..hhkhhhhkhhhhkhhh..
..hhkhhhhkhhhhkhhh..
..hhhhhkhhhkhhhhhh..
.hhkhhhkhhhkhhhkhhh.
.hhkhhhhhhhhhhhkhh..
..hk.khhkhhkhhk.kh..
..k..khkhhhhkhk..k..
.....kk.khhk.kk.....
........dddd........`,
  },
  ashley: {
    front: `
....hhh.............
.....hhhhhhhhhhh....
....hhhhhhhhhhhhh...
...hhhhhhhhhlhhhhh..
..hhhhhhhhhhhlhhhh..
h.hhhhhhhhhkhhlhhhh.
hhhhhhhhhhkskhhhhhh.
.hhhhhhhkkssskhhhhhh
.hhhhhkksssssskhhh.h
..hhkkkksssskkkkhh..
..hhkwiissssiiwkhh..
..hhssssssssssssh...
..hhsssssddsssssh.hh
..hhdssssssssssdhhhh
..hkhdssmmmmmsdhhhhh
.hh.hkdssssssdkhhhhh
.h..k..dddddd..hhhhh
.......cccccc...hhh.
........sppd....hkh.
.................k..`,
    side: `
........hhhh........
....hhhhhhhhhhh.....
...hhhhhhhhhhhhh....
..hhhhhhlhhhhhhhh...
..hhhhhlhhhhhhhhhh..
..hhhhhlhhhhhhhhhh..
..hhhhhhhhhhhhhhkh..
..hhhhhhhhhhhhksshh.
..hhhhhhhhhhkksssh..
..hhhhhhhkhkskkkss..
.khhhhhhsskssiisk...
khhhhhhhsdkssssss...
hhhhkhhhdhksssssss..
hhhhhkhhhhkssssss...
hhlhhk.hhhksssmm....
hhlhhk..hkdsssss....
hhhhk....ddddds.....
.hhhk....cccc.......
..hkh....dssp.......
...k................`,
    back: `
....hhh.............
.....hhhhhhhhhhh....
....hhhhhhhhhhhhh...
...hhhhhhhhhlhhhhh..
..hhhhhhhhhhhlhhhh..
h.hhhhhkhhhhhhhhhhh.
hhhhhhhkhhhhhkhhhhh.
.hhhhkhhhhhhhkhhhhhh
.hhhhkhhhhhhhhkhhh.h
..hhkhhhkhhhkhkhhh..
..hhkhhhhkhkhhkhhh..
..hhhkhhhhkhhkhhh...
..khhhkhhhkhkhhhk...
..hkhhhkkkkkhhhk....
..h.kkhhkhhhkhk.....
.....dkhhhkhhkd.....
.......khhhhhk......
.......khkhhhk......
........khhhk.......
.........hkh........
..........k.........`,
  },
  theresa: {
    front: `
.......hhhhhh.......
.....hhhhhhhhhh.....
....hhllhkkhhllh....
...hhlhhhkkhhhlhh...
...hlhhhhkkhhhhlh...
...hhhhhkddkhhhhh...
...hhhhkdsskhhhhh...
...hhhkdssssdkhhh...
...hhksssssssskhh...
...hhskksssskkshh...
...hdswissssiwsdh...
...hdssssddssssdh...
....drrssddssrrd....
.....ssssssssss.....
.....dssmmmmssd.....
......ssssssss......
......dssssssd......
.......dddddd.......
........dddd........`,
    side: `
.......hhhhhh.......
.....hhhhhhhhhh.....
....hhllhhhhhhhh....
...hhllhhhhhhhhhh...
...hlhhhhhhhhkkhh...
...hhhhhhhhhksskk...
...hhhhhhhhkssss....
...hhhhhhhksssss....
..hhhhhhhkhsskkk....
.hhhhhhhdskssiws....
hhlhkhhhdsssssss....
hhhhkhhhkdsssssss...
hhhhk.hhksrrsss.....
.hhk...hkssssmm.....
.......kdsssss......
........ddssss......
.........dddd.......
.........dddd.......`,
    back: `
.......hhhhhh.......
.....hhhhhhhhhh.....
....hhllhkkhhhhh....
...hhlhhhkkhhhhhh...
...hlhhhhkkhhhhhh...
...hhhhhhkkhhhhhh...
...hhhhhhkkhhhhhh...
...hhhhhhkkhhhhhh...
...hhkhhhkkhhhkhh...
...dhhkhhkkhhkhhd...
...dhhhkhhhhkhhhd...
....khhhllhhhhhk....
....khhhhhhhhhhk....
.....khhhhhhhhk.....
......khhhhhhk......
.......kkkkkk.......
.......dddddd.......
........dddd........`,
  },
  ciri: {
    front: `
........hhhh........
.......hhhhhh.......
.....hhhhhhhhhh.....
....hhllhhhhhhhh....
...hhllhhhhkhhlhh...
...hlhhhhhkdkhhlh...
...hhhhhkkddkhhhh...
...hhkkdsssssdkhh...
...hhksssssssskhh...
...hhkkksssskkkhh...
...hdkiksssskikdh...
...hdssssddssasdh...
...h.ssssddsass.h...
...h.ssssssssss.h...
...k.dssmmmmssd.k...
......ssssssss......
......dssssssd......
.......dddddd.......
........dddd........`,
    side: `
..hhhh.hhhhhh.......
.hhlhhhhhhhhhhh.....
.hhhhhhllhhhhhhh....
.khhhhllhhhhhhhhh...
..kkhhlhhhhhhkkhh...
...hhhhhhhhhksskh...
...hhhhhhhhkssskh...
...hhhhhhhksssskh...
...hhhhhhkhsskkk....
...khhhhdskskiks....
...khhhhdsssasss....
....khhhkdssassss...
....khh.kssassd.....
.....kh.kssssmm.....
......h..dsssss.....
.........ddsss......
.........dddd.......
.........dddd.......`,
    back: `
.......hhhhhh.......
.....hhlhhhhhhh.....
.....hhhhhhhhhh.....
....hkkhhhhhhkkh....
...hhhkkkkkkkkhhh...
...hlhhhkhhkhhhhh...
...hhhhhkhhkhhhhh...
...hhhhkhhhhkhhhh...
...hhhhkhhhhkhhhh...
...hhhkhhhhhhkhhh...
...dhhkhhhhhhkhhd...
...dhhhhhhhhhhhhd...
...h.khhhhhhhhk.h...
...h..khhhhhhk..h...
...k...kkkkkk...k...
......dddddddd......
.......dddddd.......
........dddd........`,
  },
  detective: {
    front: `
.......hhhhhhh......
.....hhhhhhhhhhh....
....hhhlhhhhhhhhh...
...hhhllhhhhhhhhh...
...hhllhhhhhhhhhh...
...hhlhhhkhhkhhhh...
...hhhkkdssdkkhhh...
...hhkdssssssdkhh...
...hksssbbssssskh...
...hkkkksssskkkkh...
...hdswessssewsdh...
...hdssssddssssdh...
....dsssdddsssdd....
....tttssssssttt....
....tttttttttttt....
....tttmmmmmmttt....
.....tttttttttt.....
......kttttttk......
.......dddddd.......`,
    side: `
.....hhhhhhhhhh.....
...hhhhhhhhhhhhh....
..hhhllhhhhhhhhhh...
..hhllhhhhhhhhhhh...
..hhlhhhhhhhhhkk....
..hhhhhhhhhhkkss....
..hhhhhhhhhkssss....
..hhhhhhhhksssss....
..khhhhhhkhskkkk....
..khhhhhdsksswes....
..khhhhhdskssssss...
...khhhhddtssssss...
...khhhkttttssst....
....khhktttttmm.....
....khhkttttttt.....
.....kkkttttttt.....
......k.ddtttt......
.........dddd.......
.........dddd.......`,
  },
  wanderer: {
    front: `
....h..hhh..h.......
...hhhhhhhhhhh.h....
....hhhhhhlhhhhhh...
..hhhhhhhllhhhhhh...
...hhhhhhllhhhhhhh..
..hhhkhhhlhkhhkhhh..
...hhhkkkssdkkkhh...
...hhkdssssssdkhh...
...hksssssssssskh...
...hkkkksssskkkkh...
...hdsddssssewsdh...
...hdssssddssssdh...
....dsddddsssddd....
....dssssssssssd....
....ddssssssssdd....
....dddmmmmmmddd....
.....ddssssssdd.....
......kddddddk......
.......dddddd.......`,
    side: `
.....hhhhhhhhhh.....
...hhhhhhhhhhhhh....
..hhhllhhhhhhhhhh...
..hhllhhhhhhhhhhh...
..hhlhhhhhhhhhkk....
..hhhhhhhhhhkkss....
..hhhhhhhhhkssss....
..hhhhhhhhksssss....
..khhhhhhkhskkkk....
..khhhhhdsksswes....
..khhhhhdskssssss...
...khhhhddtssssss...
...khhhkttttssst....
....khhktttttmm.....
....khhkttttttt.....
.....kkkttttttt.....
......k.ddtttt......
.........dddd.......
.........dddd.......`,
  },
  doctor: {
    front: `
.......hhhhhhh......
.....hhhhhhhhhhh....
....hhhlhhhhhhhhh...
...hhhllhhhhhhhhh...
...hhllhhhhhhhhhh...
...hhlhhhkhhkhhhh...
...hhhhhkhhkhhhhh...
...hhhhkshhskhhhh...
...hhksssssssskhh...
...hhkkssssskkkhh...
...hhswessssewshh...
...hhssssddsssshh...
...hhsssdddsssshh...
...khssssssssssdk...
....dssssssssssd....
....ddssmmmmssdd....
.....dssssssssd.....
......ddssssdd......
.......dddddd.......`,
    side: `
.....hhhhhhhhhh.....
...hhhhhhhhhhhhh....
..hhhllhhhhhhhhhh...
..hhllhhhhhhhhhhh...
..hhlhhhhhhhhhkk....
..hhhhhhhhhhkkss....
..hhhhhhhhhkssss....
..hhhhhhhhksssss....
..khhhhhhkhskkkk....
..khhhhhdsksswes....
..khhhhhdskssssss...
...khhhhddsssssss...
...khhhkssssssss....
....khhksssssmm.....
....khhksssssss.....
.....kkksssssss.....
......k.ddssss......
.........dddd.......
.........dddd.......`,
  },
  fran: {
    front: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhhllhhhhhhhhh...
..hhhllhhhhhhhhhhh..
..hhllhhhhhhhhhhhh..
..hhlhhhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhkhkhhkhhkhhkhh..
..hhkkkkkkkkkkkkhh..
..hhswiesssseiwshh..
..hhswiissssiiwshh..
..hhssssssssssssh...
..hhrrssssssssrrhh..
..hhsssssmmssssshh..
..hhdssssssssssdhh..
..hhkdssssssssdkhh..
..khhk.dddddd.khhk..
...kk...dddd...kk...`,
    side: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhhllhhhhhhhhh...
..hhhllhhhhhhhhhhh..
..hhllhhhhhhhhhhhh..
..hhlhhhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhhhhhhkhkhkh..
..hhhhhhhhhkkkkkkk..
..hhhhhhhhhksswies..
..hhhhhhhhhksswiis..
..hhhhhhhhhkssssss..
..hhhhhhhhhksrrsss..
..hhhhhhhhhkssssm...
..khhhhhhhhkdssss...
..khhhhhhhkddsss....
...khhhhhk.dddd.....
....kkkkk..dd.......`,
    back: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhhllhhhhhhhhh...
..hhhllhhhhhhhhhhh..
..hhllhhhhhhhhhhhh..
..hhhhhhhkhhhhhhhh..
..hhhhhhhkhhhhhhhh..
..hhhkhhhkhhhkhhhh..
..hhhkhhhhhhhkhhhh..
..hhhkhhhhhhhkhhhh..
..hhhhhhkhhkhhhhhh..
..hhhhhhkhhkhhhhhh..
..hhkhhhhhhhhhhkhh..
..hhkhhhhhhhhhhkhh..
..khhhhhhhhhhhhhhk..
..khhhkhhkhhkhhhhk..
...kkkkkkkkkkkkkk...
........dddd........`,
  },
  short: {
    front: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhhllhhhhhhhhh...
...hhllhhhhhhhhhh...
...hhhhhhhhkhhhhh...
...hhhhkhhkkhhkhh...
...hhksskssskskhh...
...hksssssssssskh...
...hskkksssskkksh...
...hssssssssssssh...
..ssssessssssesss...
..dssseessssseessd..
...dsssssddsssssd...
....ssssssssssss....
....dsssmmmmsssd....
....dssssssssssd....
.....dssssssssd.....
.......dddddd.......
........dddd........`,
    side: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhhllhhhhhhhhh...
..hhhllhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhhhhhhhkkhkh..
..hhhhhhhhhkssssss..
..hhhhhhhhksssssss..
..khhhhhhhhssssKkk..
..khhhhhhsssssssss..
..khhhhhsdkssssess..
...khhhhhsssssseess.
...khhhhhsssssssssss
....kkhhssssssssss..
.....kssssssssmmm...
......dssssssssss...
......ddssssssss....
.......ddddd........
.......dddd.........`,
    back: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhhllhhhhhhhhh...
...hhllhhhhhhhhhh...
...hhhhhhhhhhhhhh...
...hhhhhhhkhhhhhh...
...hhhkhhhkhhhkhh...
...hhhkhhhhhhhkhh...
...hhhhhhhhhhhhhh...
...hhhhhkhhhkhhhh...
..shhhhhkhhhkhhhhs..
..dhhhhhhhhhhhhhhd..
...khhhhhhhhhhhhk...
....khhhhhhhhhhk....
....skkhhhhhhkks....
....dssskkkksssd....
.....dssssssssd.....
.......dddddd.......
........dddd........`,
  },
  long: {
    front: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhhllhhhhhhhhh...
..hhhllhhhkhhhhhhh..
..hhhhhhhkkhhhhhhh..
..hhhhhhkskhhhhhhh..
..hhhhhksssskhhhhh..
..hhhkssssssskhhhh..
..hhhkkksssskkkhhh..
..hhsssssssssssshh..
..hhsssessssessshh..
..hhssseesssseeshh..
..hhsssssddssssshh..
..khsssssssssssshk..
..khdsssmmmmsssdhk..
..khhdssssssssdhhk..
..khhhdssssssdhhhk..
..khhk.dddddd.khhk..
..hhhk..dddd..khhh..
..khhk........khhk..
...kkk........kkk...`,
    side: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhhllhhhhhhhhh...
..hhhllhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhhhhhhhkshhh..
..hhhhhhhhhhksssss..
..hhhhhhhhhkssssss..
..khhhhhhhhssssKkk..
..khhhhhhhksssssss..
..khhhhhhhkssssess..
..khhhhhhhksssseess.
..khhhhhhhksssssssss
..khhhhhhhhsssssss..
..khhhhhhhhsssmmm...
..khhhhhhhkssssss...
..khhhhhhhkdssss....
..khhhhhhkddd.......
..hhhhhhk.dd........
..khhhhhk...........
...kkkkk............`,
    back: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhhllhhhhhhhhh...
..hhhllhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhhhkhhhhhhhh..
..hhhhhhhkhhhhhhhh..
..hhhkhhhhhhhhkhhh..
..hhhkhhhhhhhhkhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhkhhhhkhhhhh..
..hhhhhkhhhhkhhhhh..
..hhhhhhhhhhhhhhhh..
..khhhhhhhhhhhhhhk..
..khhhkhhhhhhkhhhk..
..khhhkhhhhhhkhhhk..
..khhhhhhkkhhhhhhk..
..khhhhhhhhhhhhhhk..
..hhhkhhhhhhhhkhhh..
..khhhhkhhhhkhhhhk..
...kkkk.kkkk.kkkk...`,
  },
  hijab: {
    front: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhllhhhhhhhhhh...
..hhllhhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhkkkkkkhhhhh..
..hhhkssssssssKhhh..
..hhkssssssssssKhh..
..hhskkksssskkkshh..
..hhsssssssssssshh..
..hhsssessssessshh..
..hhssseesssseeshh..
..hhsssssddssssshh..
..khsssssssssssshk..
..khkdssmmmmssdkhk..
..khhkdssssssdkhhk..
..khhhkkkkkkkkhhhk..
..khhhhhhhhhhhhhhk..
...hhhhllhhhhhhhh...
...khhhhhllhhhhhk...
....khhhhhhhhhhk....
......kkhhhhkk......`,
    side: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhllhhhhhhhhhh...
..hhllhhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhhhhhhhhkkkk..
..hhhhhhhhhhhkssss..
..hhhhhhhhhhkssssss.
..khhhhhhhhhsssKkks.
..khhhhhhhhhsssssss.
..khhhhhhhhhssssess.
..khhhhhhhhhsssseess
..khhhhhhhhhssssssss
..khhhhhhhhhsssssss.
...khhhhhhhhhssmmm..
...khhhhhhhhhhssss..
...khhhhhhhhhhhhk...
...khhhhhhhhhhhk....
...hhhhllhhhhhhk....
...khhhhhllhhhk.....
....kkhhhhhhkk......`,
    back: `
......hhhhhhhh......
....hhhhhhhhhhhh....
...hhllhhhhhhhhhh...
..hhllhhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhhhhhhhhhhhh..
..hhhhhhhkhhhhhhhh..
..hhhhhhhkhhhhhhhh..
..hhhhhhhhkhhhhhhh..
..hhhhhhhhkhhhhhhh..
..hhhhhhhhhhhhhhhh..
..khhhhhhhhhhhhhhk..
..khhkhhhhhhhhkhhk..
..khhhkhhhhhhkhhhk..
..khhhhkkhhkkhhhhk..
..khhhhhhkkhhhhhhk..
..khhhhhhhhhhhhhhk..
...hhhhhhhhhhhhhh...
...khhhhhhhhhhhhk...
....kkhhhhhhhhkk....
......kkkkkkkk......`,
  },
};
HEADS.detective.back = HEADS.wanderer.back = HEADS.doctor.back = HEADS.short.back;
const rows = (map) => map.trim().split("\n");

// What a feeling does to a face: mouth, brows, eyes, and a bit of colour.
const FEEL = {
  calm: {},
  happy: { mouth: "smile" },
  warm: { mouth: "smile", blush: true },
  laughing: { mouth: "grin", eyes: "shut" },
  excited: { mouth: "grin", brow: "up" },
  shy: { mouth: "small", blush: true, brow: "worry" },
  sad: { mouth: "sad", brow: "worry" },
  worried: { mouth: "small", brow: "worry" },
  scared: { mouth: "open", brow: "worry" },
  angry: { mouth: "flat", brow: "cross" },
  smug: { mouth: "smirk" },
  surprised: { mouth: "open", brow: "up" },
  curious: { mouth: "small", brow: "one" },
  tired: { mouth: "small", eyes: "low" },
};
export const FEELINGS = Object.keys(FEEL);
function feel(map, { mood = "calm", blink, talk }) {
  const g = rows(map).map((r) => [...r]);
  const skin = (x, y) => "sdbrta".includes(g[y]?.[x] || "?");
  const at = (x, y, c) => skin(x, y) && (g[y][x] = c);
  const f = FEEL[mood] || {};
  const my = g.findIndex((r) => r.includes("m"));
  const [ma, mb] = [g[my].indexOf("m"), g[my].lastIndexOf("m")];
  const eyes = [];
  g.forEach((r, y) =>
    r.forEach((c, x) => "wei".includes(c) && y < my && eyes.push([x, y])),
  );
  const low = Math.max(...eyes.map(([, y]) => y));
  const top = Math.min(...eyes.map(([, y]) => y));
  const side = (left) => eyes.filter(([x]) => x < 10 === left).map(([x]) => x);
  const [inL, inR] = [Math.max(...side(true)), Math.min(...side(false))];
  const [outL, outR] = [Math.min(...side(true)), Math.max(...side(false))];
  let by = top - 1;
  while (by > top - 4 && !(g[by][inL] === "k" || g[by][inL - 1] === "k")) by--;

  // Brows first: they sit right above the eyes.
  const brow = (left, how) => {
    const inner = left ? inL : inR;
    const away = left ? -1 : 1;
    if (how === "cross") {
      at(inner - away, by + 1, "k");
      return;
    }
    if (how === "worry") {
      if (g[by][inner] === "k") g[by][inner] = "s";
      at(inner, by - 1, "k");
      return;
    }
    for (let i = 0; i < 3; i++) at(inner + away * i, by - 1, "k");
  };
  if (f.brow === "one") brow(false, "up");
  else if (f.brow) for (const left of [true, false]) brow(left, f.brow);

  if (blink || f.eyes === "shut")
    for (const [x, y] of eyes)
      // Right under a brow a dark lid turns into a hole, so shade it.
      g[y][x] = y !== low ? "s" : by === top - 1 ? "d" : "k";
  else if (f.eyes === "low")
    if (low > top) for (const [x, y] of eyes) y === top && (g[y][x] = "d");
    else for (const [x, y] of eyes) at(x, y + 1, "d");
  if (f.blush)
    for (const x of [outL, outR]) {
      at(x, low + 2, "r");
      at(x + (x < 10 ? 1 : -1), low + 2, "r");
    }

  const mouth = talk ? "open" : f.mouth;
  const mid = (ma + mb) >> 1;
  const clear = () => {
    for (let x = ma; x <= mb; x++) g[my][x] = "s";
  };
  if (mouth === "smile" || mouth === "grin") {
    at(ma - 1, my - 1, "m");
    at(mb + 1, my - 1, "m");
    if (mouth === "grin") {
      for (let x = ma; x <= mb; x++) at(x, my + 1, "m");
      for (let x = ma; x <= mb; x++) g[my][x] = "p";
    }
  } else if (mouth === "smirk") at(mb + 1, my - 1, "m");
  else if (mouth === "sad") {
    g[my][ma] = "s";
    g[my][mb] = "s";
    at(ma, my + 1, "m");
    at(mb, my + 1, "m");
  } else if (mouth === "small" || mouth === "open") {
    clear();
    g[my][mid] = g[my][mid + 1] = mouth === "open" ? "e" : "m";
    if (mouth === "open") for (const x of [mid, mid + 1]) at(x, my + 1, "m");
  }
  return g;
}

function head(b, o, view, y = 1) {
  const style = HEADS[o.style] ? o.style : "short";
  const hair = style === "hijab" ? o.cloth : o.hair;
  const skin = o.skin || SKIN;
  const ink = {
    k: hair[0],
    h: hair[1],
    l: hair[2],
    K: o.hair[0],
    d: skin[0],
    s: skin[1],
    b: skin[2],
    e: "#1d1720",
    w: "#d9c8bd",
    m: o.lips || "#a65d50",
    i: o.iris,
    c: "#0f0c12",
    p: "#c9c4cc",
    r: "#e0a090",
    a: "#b4685c",
    t: o.stubble,
  };
  const map = HEADS[style][view];
  const face = view === "front" && o.face;
  (face ? feel(map, face) : rows(map)).forEach((row, j) => {
    for (let i = 0; i < row.length; i++)
      if (row[i] !== ".") b.r(6 + i, y + j, 1, 1, ink[row[i]]);
  });
  if (view !== "back" && !o.drawn) {
    // Light catches the cheek and the brow on one side.
    const x = view === "front" ? 11 : 18;
    b.r(x, y + 9, 3, 1, skin[2]).r(x - 1, y + 12, 2, 1, skin[2]);
  }
  if (o.band)
    b.r(view === "side" ? 8 : 9, y + 7, view === "side" ? 14 : 14, 2, o.band);
  if (o.beard) {
    const [k, h] = o.hair;
    if (view === "front")
      b.spans(16, y + 13, [12, 12, 12, 10, 8], h)
        .r(13, y + 13, 6, 1, skin[1])
        .r(14, y + 14, 4, 1, "#a65d50")
        .r(12, y + 16, 8, 1, k);
    if (view === "front" && face) {
      const m = FEEL[face.mood]?.mouth;
      if (face.talk || m === "open" || m === "grin")
        b.r(14, y + 14, 4, 1, m === "grin" ? "#c9c4cc" : "#2b1a18");
      if (/smile|grin|smirk/.test(m || "")) b.r(18, y + 13, 1, 1, "#a65d50");
      if (/smile|grin/.test(m || "")) b.r(13, y + 13, 1, 1, "#a65d50");
      if (m === "sad" || m === "small")
        b.r(14, y + 14, 1, 1, h).r(17, y + 14, 1, 1, h);
    }
    if (view === "side")
      b.r(15, y + 13, 8, 4, h).r(19, y + 14, 4, 1, "#a65d50");
  }
  if (o.style === "peci")
    b.r(9, y - 1, 14, 6, "#1b1822").r(10, y, 12, 1, "#3a3546");
  if (o.style === "cap") {
    const [a, c, d] = [o.cloth[0], o.cloth[1], o.cloth[2] || o.cloth[1]];
    b.spans(16, y - 1, [8, 12, 14, 16, 16, 16], c).r(11, y + 1, 5, 1, d);
    if (view === "front") b.r(7, y + 5, 18, 2, a);
    if (view === "back") b.r(8, y + 5, 16, 1, a);
    if (view === "side") b.r(15, y + 5, 13, 2, a);
  }
}

// Skirts hang over the legs: from the waist down to `to`.
// One walk is eight drawings: a foot lands on 1 and on 5, and the legs pass each
// other on 3 and 7. Drawing 0 is standing still.
export const STRIDE = 8;
const SWAY = [0, 0, 1, 1, 0, 0, -1, -1, 0];
const BOB = [0, 0, 1, 0, -1, 0, 1, 0, -1];
const LIFT = [0, 0, 0, 1, 2, 4, 3, 1];
const REACH = [7, 4, 0, -4, -7, -5, 1, 6];
const RAISE = [0, 0, 0, 0, 1, 4, 4, 2];
// The near leg, or with half a turn added, the far one.
const phase = (list, f, half = 0) => (f ? list[(f - 1 + half) % STRIDE] : 0);
// Sitting on something with a dress on: the cloth falls over the knees.
function lap(b, o) {
  const { c, trim } = o.dress;
  for (let i = 0; i < 9; i++) {
    const w = 16 + Math.round(i / 3);
    b.r(16 - (w >> 1), 45 + i, w, 1, i < 4 ? c[2] : c[1]);
    b.r(16 + (w >> 1) - 2, 45 + i, 2, 1, c[0]);
  }
  b.r(15, 49, 1, 5, c[0]).r(7, 53, 18, 1, trim || c[0]);
}
function knees(b, o) {
  const [lo, mid, hi = mid] = o.legs;
  const [sole, toe] = o.shoes || ["#2a1c1f", "#4a3230"];
  const bare = o.shorts && o.skin;
  for (const x of [8, 17]) {
    const inner = x === 17 ? x : x + 6;
    // Thigh towards us, then the shin straight down.
    b.r(x, 45, 7, 5, mid).r(x + 1, 46, 5, 2, hi).r(x, 49, 7, 1, lo);
    b.r(x + 1, 50, 5, 5, bare ? bare[1] : mid)
      .r(inner - (x === 17 ? 0 : 1), 50, 1, 5, bare ? bare[0] : lo);
    b.r(x, 54, 7, 3, sole).r(x, 56, 7, 1, toe);
  }
}
// Upper arm down, forearm in, hand on the knee.
function rest(b, o, x, out) {
  const [lo, mid, hi] = o.sleeve || o.coat;
  const skin = o.skin || SKIN;
  const bare = o.open || o.rolled;
  const at = (dx, w) => (out < 0 ? x + dx : x + 4 - dx - w);
  b.r(x, 22, 4, 9, mid).r(out < 0 ? x : x + 3, 23, 1, 8, lo);
  if (bare) b.r(x, 29, 4, 2, hi);
  b.r(at(1, 5), 31, 5, 3, bare ? skin[1] : mid)
    .r(at(1, 5), 33, 5, 1, bare ? skin[0] : lo)
    .r(at(5, 3), 32, 3, 3, skin[2] || skin[1]);
}
function skirt(b, o, cx, f, wide) {
  const { c, to, trim } = o.dress;
  const n = to - 34;
  for (let i = 0; i <= n; i++) {
    const w = wide + Math.round((i / n) * (o.dress.flare || 6));
    const sway = i > n * 0.6 ? SWAY[f] : 0;
    b.r(cx - (w >> 1) + sway, 34 + i, w, 1, c[1]);
    b.r(cx + (w >> 1) - 2 + sway, 34 + i, 2, 1, c[0]);
    if (i > 3) {
      b.r(cx - (w >> 2) + sway, 34 + i, 1, 1, c[0]);
      b.r(cx + (w >> 3) + sway, 34 + i, 1, 1, c[2]);
    }
  }
  const w = wide + (o.dress.flare || 6);
  b.r(cx - (w >> 1) + SWAY[f], to - 1, w, 2, trim || c[0]);
}
// Everything a guest wears on top of the plain torso.
function outfit(b, o, view) {
  const [lo, , hi] = o.coat;
  if (o.bodice) {
    const [a, m, l] = o.bodice;
    if (view === "side") {
      b.r(10, 26, 10, 12, m)
        .r(10, 26, 1, 12, a)
        .r(12, 20, 3, 7, m)
        .r(12, 20, 1, 7, "#d9cbb0");
      return;
    }
    b.r(9, 26, 14, 12, m).r(21, 26, 2, 12, a).r(9, 27, 1, 9, l);
    b.r(9, 20, 3, 7, m).r(20, 20, 3, 7, m);
    for (let y = 20; y < 27; y += 2)
      b.r(11, y, 1, 1, "#e8dcc4").r(20, y, 1, 1, "#e8dcc4");
    if (view === "front")
      for (let y = 27; y < 36; y += 2) b.r(15, y, 2, 1, "#e8dcc4");
  }
  if (o.corset) {
    if (view === "side") {
      b.r(10, 29, 10, 9, "#5a3d2e")
        .r(10, 32, 10, 1, "#2f2019")
        .r(10, 36, 10, 2, "#2f2019")
        .line(11, 21, 19, 30, "#4a3226", 2);
    } else {
      b.r(9, 29, 14, 9, "#5a3d2e")
        .r(9, 29, 14, 1, "#80583f")
        .r(9, 32, 14, 1, "#2f2019")
        .r(9, 36, 14, 2, "#2f2019")
        .r(15, 36, 2, 2, "#c4b27a");
      b.line(
        view === "front" ? 10 : 21,
        21,
        view === "front" ? 20 : 11,
        29,
        "#4a3226",
        2,
      );
    }
  }
  if (o.vest) {
    const [a, m, l] = o.vest;
    if (view === "side")
      b.r(10, 21, 10, 17, m)
        .r(10, 22, 1, 15, a)
        .r(18, 23, 1, 12, l)
        .r(12, 23, 5, 1, "#2a1d18");
    else {
      b.r(9, 21, 14, 17, m).r(21, 23, 2, 15, a).r(10, 22, 1, 14, l);
      if (view === "front") {
        if (o.tie)
          b.spans(16, 20, [8, 7, 6, 5, 4, 3], "#d9d6cc")
            .r(15, 21, 2, 3, o.tie)
            .r(15, 24, 2, 9, o.tie)
            .r(16, 24, 1, 9, "#3a1a1c");
        else b.spans(16, 20, [8, 7, 6, 5, 4, 3], (o.skin || SKIN)[1]).r(15, 26, 1, 11, a);
      }
      b.line(10, 21, 12, 30, "#2a1d18").line(21, 21, 19, 30, "#2a1d18");
      b.r(9, 36, 14, 2, "#2a1d18").r(15, 36, 2, 2, "#c4b27a");
    }
  }
  if (o.bow && view !== "back") {
    const x = view === "front" ? 16 : 19;
    b.r(x - 4, 20, 3, 4, o.bow)
      .r(x + 1, 20, 3, 4, o.bow)
      .r(x - 1, 21, 2, 2, "#1d3a3c");
  }
  if (o.sword) {
    if (view === "front")
      b.line(23, 12, 26, 7, "#3b2c28", 2).line(21, 14, 26, 17, "#a59a7a", 2);
    if (view === "back") {
      b.line(8, 9, 20, 36, "#4a3226", 4).line(9, 9, 20, 35, "#6b4a36", 1);
      b.line(7, 8, 4, 2, "#3b2c28", 2).line(4, 11, 11, 7, "#a59a7a", 2);
    }
    if (view === "side")
      b.line(9, 14, 12, 36, "#4a3226", 3)
        .line(8, 13, 6, 6, "#3b2c28", 2)
        .line(5, 14, 11, 12, "#a59a7a", 2);
  }
}

const TORSO = [
  10, 14, 16, 16, 16, 15, 14, 14, 14, 14, 14, 14, 14, 14, 14, 15, 15,
];
const BROAD = [
  10, 16, 18, 18, 18, 18, 17, 16, 16, 15, 15, 14, 14, 14, 14, 15, 15,
];
const torso = (o) => (o.broad ? BROAD : TORSO);
const wide = (o) => (o.broad ? 1 : 0);

function legFront(b, o, x, lift, inner) {
  const w = o.baggy ? 7 : 6;
  const [lo, mid, hi = mid] = o.legs;
  const [sole, toe] = o.shoes || ["#2a1c1f", "#4a3230"];
  const dx = inner ? 0 : -(w - 6);
  if (o.shorts) {
    const [d, s] = o.skin;
    b.r(x, 37, 6, 7 - Math.min(2, lift), mid)
      .r(x, 43 - Math.min(2, lift), 6, 1, hi)
      .r(x + 1, 44 - lift, 4, 7, s)
      .r(inner ? x + 1 : x + 4, 44 - lift, 1, 7, d)
      .r(x + 1, 50 - lift, 4, 4, sole)
      .r(x, 54 - lift, 6, 3, sole)
      .r(x, 56 - lift, 6, 1, toe);
    return;
  }
  b.r(x + dx, 37, w, 17 - lift, mid);
  b.r(inner ? x : x + dx + w - 1, 39, 1, 14 - lift, lo);
  b.r(x + dx + (inner ? w - 2 : 1), 40, 1, 8 - lift, hi);
  if (o.baggy)
    // Wide hems that stack on the shoe.
    b.r(x + dx - (inner ? 0 : 1), 49 - lift, w + 1, 5, mid)
      .r(x + dx, 50 - lift, w - 1, 1, lo)
      .r(x + dx + 1, 52 - lift, w - 2, 1, lo);
  if (o.striped)
    for (let y = 42; y < 52; y += 3) b.r(x, y - lift, 6, 1, "#ece6da");
  if (o.ripped)
    for (const y of [42, 45, 48])
      b.r(x + 1, y - lift, 4 - (y % 2), 1, o.skin[1]).r(
        x + 1,
        y + 1 - lift,
        4,
        1,
        lo,
      );
  b.r(x + dx, 54 - lift, w, 3, sole).r(x + dx, 56 - lift, w, 1, toe);
}

function arm(b, o, x, len, out) {
  const [lo, mid, hi] = o.sleeve || o.coat;
  const skin = o.skin || SKIN;
  if (o.open || o.rolled) {
    // Sleeves pushed up past the elbow.
    b.r(x, 22, 4, 8, mid)
      .r(out < 0 ? x : x + 3, 23, 1, 7, lo)
      .r(x, 29, 4, 2, hi)
      .r(x + (out < 0 ? 1 : 0), 31, 3, len - 9, skin[1])
      .r(out < 0 ? x + 1 : x + 2, 31, 1, len - 9, skin[0]);
    b.r(x + (out < 0 ? 0 : 0) + (out < 0 ? 1 : 0), 21 + len, 3, 3, skin[2]);
  } else {
    b.r(x, 22, 4, len, mid)
      .r(out < 0 ? x : x + 3, 23, 1, len - 1, lo)
      .r(x, 22 + len - 1, 4, 1, lo)
      .r(x + (out < 0 ? 1 : 0), 22 + len, 3, 3, skin[1]);
  }
}

function front(o, f, sit) {
  return sprite(32, TALL, (b) => {
    const [lo, mid, hi] = o.coat;
    const skin = o.skin || SKIN;
    if (!sit) {
      legFront(b, o, 10, phase(LIFT, f), false);
      legFront(b, o, 16, phase(LIFT, f, 4), true);
    } else if (!o.trunk) knees(b, o);
    b.g.translate(0, sit ? 10 : BOB[f]);
    if (o.trunk) {
      // Only him: arms and legs belong to whatever he's riding.
    } else if (sit) {
      if (!o.free) rest(b, o, 5 - wide(o), -1);
      rest(b, o, 23 + wide(o), 1);
    } else arms(b, o, f, 1);
    b.spans(16, 20, torso(o), mid);
    if (o.open) {
      // Open shirt over a washed tee.
      const [a, c] = o.shirt;
      b.spans(16, 20, [6, 7, 8, 8, 8, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7], c);
      b.r(13, 24, 1, 13, a).r(18, 28, 1, 6, a).r(14, 33, 4, 1, a);
      b.r(13, 20, 6, 1, skin[0]).r(14, 21, 4, 1, skin[1]).r(14, 22, 4, 1, a);
      b.r(12, 37, 8, 1, a);
      // A thin chain.
      b.r(13, 22, 1, 1, "#d6d2c8")
        .r(14, 23, 1, 1, "#d6d2c8")
        .r(15, 24, 2, 1, "#d6d2c8")
        .r(17, 23, 1, 1, "#d6d2c8")
        .r(18, 22, 1, 1, "#d6d2c8");
      // Collar, hems and one light edge down the front.
      b.line(12, 20, 11, 25, hi).line(19, 20, 20, 25, hi);
      b.r(8, 37, 4, 3, mid).r(20, 37, 4, 3, mid);
      b.r(8, 39, 4, 1, lo).r(20, 39, 4, 1, lo);
      b.r(11, 26, 1, 13, lo).r(20, 26, 1, 13, lo);
      b.r(9, 25, 1, 9, hi);
    } else {
      if (o.rib)
        // Stretched ribbed collar on a jumper two sizes up.
        b.spans(16, 20, [8, 6], skin[0])
          .r(11, 20, 1, 2, hi)
          .r(12, 22, 1, 1, hi)
          .r(14, 23, 1, 1, hi)
          .r(16, 23, 1, 1, hi)
          .r(18, 23, 1, 1, hi)
          .r(20, 22, 1, 1, hi)
          .r(20, 20, 1, 2, hi)
          .line(20, 25, 18, 30, hi);
      else if (o.scoop)
        b.spans(16, 20, [10, 8, 6, 4], skin[1])
          .line(12, 20, 13, 23, lo)
          .line(19, 20, 18, 23, lo);
      else b.spans(16, 20, [6, 5, 3], skin[0]);
      b.r(9, 23, 1, 10, hi);
      b.r(9, 36, 14, 2, lo).r(22, 24, 1, 12, lo);
      if (o.apron)
        b.r(11, 24, 10, 6, o.apron)
          .r(9, 29, 14, 10, o.apron)
          .r(12, 20, 1, 4, o.apron)
          .r(19, 20, 1, 4, o.apron)
          .r(12, 32, 8, 1, lo)
          .r(12, 33, 1, 3, lo)
          .r(19, 33, 1, 3, lo);
      else if (!o.rib && !o.scoop)
        b.r(16, 25, 1, 11, lo).r(17, 27, 1, 1, hi).r(17, 31, 1, 1, hi);
    }
    outfit(b, o, "front");
    if (o.dress && !sit) skirt(b, o, 16, f, 14);
    if (sit && !o.trunk) {
      if (o.dress) {
        b.g.translate(0, -10);
        lap(b, o);
        b.g.translate(0, 10);
      }
      // The hands go on top of whatever is in the lap.
      const skin3 = skin[2] || skin[1];
      if (!o.free) b.r(10 - wide(o), 32, 3, 3, skin3);
      b.r(19 + wide(o), 32, 3, 3, skin3);
    }
    if (o.carry && !sit)
      b.r(8, 25, 16, 11, "#a87556")
        .r(8, 25, 16, 2, "#c9946a")
        .r(15, 25, 2, 11, "#785044")
        .r(7, 30, 3, 3, skin[1])
        .r(22, 30, 3, 3, skin[1]);
    head(b, o, "front");
    b.g.setTransform(1, 0, 0, 1, 0, 0);
  });
}

function back(o, f, sit) {
  return sprite(32, TALL, (b) => {
    const [lo, mid, hi] = o.coat;
    if (!sit) {
      legFront(b, o, 10, phase(LIFT, f), false);
      legFront(b, o, 16, phase(LIFT, f, 4), true);
    } else if (!o.trunk) {
      // Hips on the seat, heels tucked underneath.
      const [a, m] = o.dress ? o.dress.c : o.legs;
      const [sole, toe] = o.shoes || ["#2a1c1f", "#4a3230"];
      b.r(10, 51, 4, 4, a).r(18, 51, 4, 4, a);
      b.r(9, 54, 5, 3, sole).r(18, 54, 5, 3, sole);
      b.r(9, 56, 5, 1, toe).r(18, 56, 5, 1, toe);
      b.r(8, 45, 16, 6, m).r(8, 50, 16, 1, a).r(15, 47, 1, 4, a);
    }
    b.g.translate(0, sit ? 10 : BOB[f]);
    if (o.trunk) {
      // As above.
    } else if (sit) {
      arm(b, o, 5 - wide(o), 10, -1);
      arm(b, o, 23 + wide(o), 10, 1);
    } else arms(b, o, f, -1);
    b.spans(16, 20, torso(o), mid);
    b.r(9, 23, 1, 10, hi).r(22, 24, 1, 12, lo);
    if (o.open)
      b.r(8, 37, 16, 3, mid)
        .r(8, 39, 16, 1, lo)
        .r(15, 26, 1, 12, lo)
        .r(10, 24, 12, 1, lo);
    else b.r(9, 36, 14, 2, lo);
    if (o.apron)
      b.r(9, 30, 14, 2, o.apron)
        .r(14, 32, 2, 5, o.apron)
        .r(17, 32, 2, 4, o.apron);
    outfit(b, o, "back");
    if (o.dress && !sit) skirt(b, o, 16, f, 14);
    head(b, o, "back");
    b.g.setTransform(1, 0, 0, 1, 0, 0);
  });
}

const between = (a, b) => {
  const [p, q] = [a, b].map((c) => parseInt(c.slice(1), 16));
  const mid = [16, 8, 0].map((n) => (((p >> n) & 255) + ((q >> n) & 255)) >> 1);
  return `rgb(${mid.join(",")})`;
};
// A leg from the side: hip, knee and ankle, with the knee always bending forward.
function legSide(b, o, dx, lift, far, stance) {
  const [la, lb, lc = lb] = o.legs;
  const skin = o.skin || SKIN;
  const [sole, toe] = o.shoes || ["#2a1c1f", "#4a3230"];
  const w = o.baggy ? 8 : 6;
  const dim = far ? between(la, lb) : lb;
  const [hx, hy] = [12, 38];
  const [ax, ay] = [hx + dx, 54 - lift];
  const d = Math.hypot(ax - hx, ay - hy);
  const bend = Math.sqrt(Math.max(0, 8.4 ** 2 - (d / 2) ** 2)) * 0.8;
  const kx = (hx + ax) / 2 + (bend * (ay - hy)) / d;
  const ky = (hy + ay) / 2 - (bend * (ax - hx)) / d;
  for (let y = hy - 1; y < ay; y++) {
    const x = Math.round(
      y < ky
        ? hx + ((kx - hx) * Math.max(0, y - hy)) / (ky - hy)
        : kx + ((ax - kx) * (y - ky)) / (ay - ky),
    );
    if (o.shorts) {
      if (y < 44) b.r(x, y, 7, 1, y === 43 ? lc : dim);
      else b.r(x + 1, y, 4, 1, y > ay - 4 ? sole : skin[far ? 0 : 1]);
      continue;
    }
    const hem = o.baggy && y > ay - 5 ? 1 : 0;
    b.r(x - hem, y, w + hem, 1, dim).r(x - hem, y, 1, 1, la);
    if (!far && y > hy + 1 && y < ky + 3) b.r(x + w - 2, y, 1, 1, lc);
    if (hem && !far && (ay - y) % 2 === 0) b.r(x + 1, y, w - 2, 1, la);
    if (o.ripped && !far && [42, 45, 48].includes(y)) b.r(x + 2, y, 4, 1, skin[1]);
    if (o.striped && y % 3 === 0 && y > 41) b.r(x, y, w, 1, "#ece6da");
  }
  const x = Math.round(ax);
  // Heel first when it lands, toes last when it leaves.
  if (stance === "land")
    b.r(x, 53, 5, 4, sole).r(x + 4, 52, 4, 3, sole).r(x + 3, 55, 4, 1, toe);
  else if (stance === "push")
    b.r(x - 1, ay - 1, 5, 3, sole).r(x + 2, ay, 5, 3, sole).r(x + 3, ay + 2, 4, 1, toe);
  else b.r(x, ay, 8, 3, sole).r(x, ay + 2, 8, 1, toe);
}
function armSide(b, o, swing, far) {
  const [lo, mid, hi] = o.sleeve || o.coat;
  const skin = o.skin || SKIN;
  const roll = o.open || o.rolled ? 8 : 13;
  let x = 13;
  for (let y = 0; y < 13; y++) {
    // The elbow only gives when the arm is in front.
    const give = swing > 0 && y > 7 ? (y - 7) * 0.22 : 0;
    x = 13 + Math.round((swing * y) / 13 + give);
    const cloth = y < roll;
    b.r(x, 22 + y, 4, 1, cloth ? (far ? lo : y === roll - 1 ? hi : mid) : skin[far ? 0 : 1]);
    b.r(x, 22 + y, 1, 1, cloth ? lo : skin[0]);
  }
  b.r(x, 35 - (Math.abs(swing) > 3 ? 1 : 0), 4, 3, far ? skin[0] : skin[2] || skin[1]);
}
// Seen from the front or the back, the arm behind looks shorter.
function arms(b, o, f, view) {
  const k = o.carry ? 0 : (phase(REACH, f) / 3.5) * view;
  const len = (n) => 13 + Math.round(n > 0 ? -n : -n / 2);
  // `free`: his right arm is busy, and hands.js draws it.
  if (!(o.free && view > 0)) arm(b, o, 5 - wide(o) + (k < -1 ? 1 : 0), len(k), -1);
  if (!(o.free && view < 0)) arm(b, o, 23 + wide(o) - (k > 1 ? 1 : 0), len(-k), 1);
}

// pose: nothing (walking), "ride" (on the bike) or "sit" (on a chair)
function side(o, f, pose) {
  return sprite(32, TALL, (b) => {
    const skin = o.skin || SKIN;
    const [lo, mid, hi] = o.coat;
    const [la, lb] = o.legs;
    const [sole, toe] = o.shoes || ["#2a1c1f", "#4a3230"];
    const ride = pose === "ride";
    const sit = pose === "sit";
    const low = ride || sit;
    if (o.trunk) {
      // As above.
    } else if (low) {
      const [a, m] = o.dress && sit ? o.dress.c : [la, lb];
      b.r(12, 45, 12, 6, m).r(19, 48, 6, 7, m).r(12, 49, 7, 1, a);
      if (o.shorts) b.r(20, 49, 4, 5, skin[1]);
      if (o.dress && sit) b.r(18, 48, 8, 5, m).r(18, 52, 8, 1, a);
      b.r(19, 54, 8, 3, sole).r(19, 56, 8, 1, toe);
    } else {
      const step = (half) => {
        const k = f ? (f - 1 + half) % STRIDE : -1;
        return k === 0 ? "land" : k === 4 ? "push" : "";
      };
      if (f) legSide(b, o, phase(REACH, f, 4), phase(RAISE, f, 4), true, step(4));
      legSide(b, o, phase(REACH, f), phase(RAISE, f), false, step(0));
    }
    b.g.translate(0, low ? 10 : BOB[f]);
    if (f && !o.carry) armSide(b, o, 0.7 * phase(REACH, f), true);
    b.spans(
      15,
      20,
      [7, 9, 10, 11, 11, 11, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10].map(
        (n, i) => n + (o.broad && i > 0 && i < 9 ? 2 : 0),
      ),
      mid,
    );
    b.r(10, 24, 1, 12, lo);
    if (o.open)
      b.r(17, 21, 3, 17, o.shirt[1])
        .r(17, 24, 1, 14, o.shirt[0])
        .r(10, 37, 7, 3, mid)
        .r(10, 39, 7, 1, lo)
        .line(16, 21, 17, 26, hi);
    else b.r(10, 36, 10, 2, lo).r(18, 23, 1, 8, hi);
    if (o.apron) b.r(15, 24, 5, 15, o.apron).r(10, 30, 6, 2, o.apron);
    outfit(b, o, "side");
    if (o.dress && !low)
      skirt(b, o, 15, f, 10 + Math.round(Math.abs(phase(REACH, f)) / 2));
    if (o.trunk) {
      // As above.
    } else if (ride) {
      b.r(13, 23, 5, 6, mid)
        .r(15, 27, 5, 3, hi)
        .r(19, 27, 6, 3, skin[1])
        .r(24, 27, 3, 3, skin[2]);
    } else if (o.free) {
      // Nothing: that arm is busy.
    } else if (sit) {
      // Elbow at the ribs, hand on the knee.
      const [lo, mid] = o.sleeve || o.coat;
      const bare = o.open || o.rolled;
      b.r(13, 22, 4, 10, mid).r(13, 22, 1, 10, lo);
      b.r(14, 31, 7, 3, bare ? skin[1] : mid)
        .r(14, 33, 7, 1, bare ? skin[0] : lo)
        .r(20, 31, 3, 3, skin[2] || skin[1]);
    } else armSide(b, o, o.carry ? 4 : -0.7 * phase(REACH, f), false);
    if (o.carry && !sit)
      b.r(17, 26, 11, 11, "#a87556")
        .r(17, 26, 11, 2, "#c9946a")
        .r(19, 31, 4, 3, skin[1]);
    head(b, o, "side");
    b.g.setTransform(1, 0, 0, 1, 0, 0);
  });
}

// Children: the same sprite with rows taken out of the torso and the legs.
const small = (rows) => (c) =>
  sprite(
    32,
    44,
    (b) => {
      let y = 0;
      for (const [from, n] of rows) {
        b.g.drawImage(c, 0, from, 32, n, 0, y, 32, n);
        y += n;
      }
    },
    null,
  );
const shorten = small([[0, 27], [32, 12], [53, 5]]);
const tuck = small([[9, 28], [42, 16]]);
// Drawn the first time somebody needs them, so the town still opens quickly.
function lazy(n, make) {
  const out = [];
  for (let i = 0; i < n; i++) {
    let c = null;
    Object.defineProperty(out, i, { get: () => (c ||= make(i)) });
  }
  return out;
}
function armOf(o) {
  const [lo, mid, hi] = o.sleeve || o.coat;
  const skin = o.skin || SKIN;
  const rolled = Boolean(o.open || o.rolled);
  return {
    upper: mid,
    shade: lo,
    cuff: hi,
    fore: rolled ? skin[1] : mid,
    under: rolled ? skin[0] : lo,
    hand: skin[2] || skin[1],
    rolled,
  };
}
export function person(o) {
  const cut = o.child ? shorten : (c) => c;
  const low = o.child ? tuck : (c) => c;
  const walk = (fn) => lazy(STRIDE + 1, (f) => cut(fn(o, f)));
  const right = walk(side);
  const made = new Map();
  let spare = null;
  let trunk = null;
  const [ride, sit, fore, aft] = [
    () => side(o, 0, "ride"),
    () => low(side(o, 0, "sit")),
    () => low(front(o, 0, true)),
    () => low(back(o, 0, true)),
  ].map((fn) => lazy(1, fn));
  const [rideL, sitL] = [ride, sit].map((s) => lazy(1, () => flip(s[0])));
  return {
    arm: armOf(o),
    // Too short for these arms, or both of them full.
    small: Boolean(o.child || o.carry),
    // The same body with the right arm left off.
    get free() {
      return (spare ||= o.free ? this : person({ ...o, free: true }));
    },
    // Head and body only, for somebody on a motorbike.
    get trunk() {
      const q = { ...o, trunk: true, carry: false };
      return (trunk ||= {
        side: side(q, 0, "ride"),
        front: front(q, 0, true),
        back: back(q, 0, true),
      });
    },
    leg: {
      mid: (o.dress ? o.dress.c : o.legs)[1],
      sole: (o.shoes || ["#2a1c1f"])[0],
      toe: (o.shoes || [0, "#4a3230"])[1],
    },
    // The same person, facing us, feeling something.
    look: (mood, blink, talk, sit) => {
      const key = [mood, blink, talk, Boolean(sit)].join();
      if (!made.has(key))
        made.set(
          key,
          (sit ? low : cut)(front({ ...o, face: { mood, blink, talk } }, 0, sit)),
        );
      return made.get(key);
    },
    down: walk(front),
    up: walk(back),
    right,
    left: lazy(STRIDE + 1, (f) => flip(right[f])),
    get ride() {
      return ride[0];
    },
    get rideLeft() {
      return rideL[0];
    },
    get sitRight() {
      return sit[0];
    },
    get sitLeft() {
      return sitL[0];
    },
    get sitFront() {
      return fore[0];
    },
    get sitBack() {
      return aft[0];
    },
  };
}

export const CAST = {
  barista: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#33474a", "#4f6a62", "#6f8c78"],
    legs: ["#231d2a", "#352d3b"],
    apron: "#d8c19a",
    style: "peci",
    beard: true,
  },
  cook: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#6b2430", "#96332f", "#bd4a3c"],
    legs: ["#231d2a", "#352d3b"],
    apron: "#e7d8b8",
    style: "cap",
    cloth: ["#6b2430", "#b0453a"],
  },
  archivist: {
    hair: ["#4c4650", "#7a7480", "#a29ca4"],
    coat: ["#49332f", "#785044", "#a87556"],
    legs: ["#231d2a", "#352d3b"],
    style: "short",
    beard: true,
  },
  fomo: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#80613b", "#c4a05a", "#e5cf8b"],
    legs: ["#231d2a", "#352d3b"],
    style: "short",
  },
  loss: {
    hair: ["#3a2420", "#5b3a31", "#7d5545"],
    coat: ["#303c59", "#4b5c78", "#7e8791"],
    legs: ["#231d2a", "#352d3b"],
    style: "short",
    beard: true,
  },
  calm: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#3c4636", "#5b6342", "#777b50"],
    legs: ["#231d2a", "#352d3b"],
    style: "hijab",
    cloth: ["#6b2430", "#a4483f", "#c96b57"],
  },
  sure: {
    hair: ["#1f1720", "#3a2a30", "#5b434a"],
    coat: ["#4a2f4a", "#6d476b", "#8f658a"],
    legs: ["#231d2a", "#352d3b"],
    style: "short",
  },
  nurse: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#33474a", "#4f6a62", "#6f8c78"],
    legs: ["#22283d", "#303c59"],
    style: "hijab",
    cloth: ["#80613b", "#c4a05a", "#e5cf8b"],
  },
  // The courier’s father, who only ever stands in one doorway.
  dad: {
    hair: ["#5d5862", "#8f8a94", "#b9b4bd"],
    coat: ["#d8d2c4", "#ece7dc", "#fffaf0"],
    legs: ["#3a3444", "#544c60"],
    beard: true,
    vest: ["#4f4562", "#6a5a7a", "#8a7a9c"],
  },
  courier: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#80613b", "#b0783f", "#d99a55"],
    legs: ["#22283d", "#303c59"],
    style: "cap",
    cloth: ["#80613b", "#b0783f"],
    carry: true,
  },
  guard: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#303c59", "#4b5c78", "#7e8791"],
    legs: ["#22283d", "#303c59"],
    style: "cap",
    cloth: ["#22283d", "#303c59"],
    beard: true,
  },
  fisher: {
    hair: ["#4c4650", "#7a7480", "#a29ca4"],
    coat: ["#3c4636", "#5b6342", "#777b50"],
    legs: ["#352d3b", "#49332f"],
    style: "cap",
    cloth: ["#8f765f", "#d8c19a"],
    beard: true,
  },
  student: {
    hair: ["#1f1720", "#3a2a30", "#5b434a"],
    coat: ["#6f6660", "#aeaca8", "#d6d2c8"],
    legs: ["#22283d", "#303c59"],
    style: "short",
  },
  driver: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#2f5a43", "#3f7a5b", "#6aa27c"],
    legs: ["#231d2a", "#352d3b"],
    style: "cap",
    cloth: ["#2f5a43", "#3f7a5b"],
  },
  photographer: {
    hair: ["#3a2420", "#5b3a31", "#7d5545"],
    coat: ["#4a2f4a", "#7a3f52", "#a85c66"],
    legs: ["#231d2a", "#352d3b"],
    style: "long",
  },
  // Two guests from another game: a fan tribute to The Coffin of Andy and
  // Leyley by Nemlei. Drawn and written from scratch, nothing copied.
  andrew: {
    hair: ["#0b090d", "#17141b", "#4a4450"],
    coat: ["#0d0b10", "#1c1921", "#4a4450"],
    legs: ["#3c3a42", "#5e5b64", "#77747c"],
    shoes: ["#4a4850", "#8d8a92"],
    skin: ["#b59f88", "#e3d0b6", "#f0e2cb"],
    lips: "#6e4c48",
    iris: "#6fd06a",
    style: "andrew",
    drawn: true,
    rib: true,
    ripped: true,
  },
  ashley: {
    hair: ["#0b090d", "#17141b", "#4a4450"],
    coat: ["#0d0b10", "#1c1921", "#3b3642"],
    legs: ["#3c3a42", "#5e5b64", "#807c86"],
    shoes: ["#0f0c12", "#2d2933"],
    skin: ["#b59f88", "#e6d3ba", "#f3e6d1"],
    lips: "#7a4650",
    iris: "#e57fc4",
    style: "ashley",
    drawn: true,
    scoop: true,
    shorts: true,
  },
  // More guests, all fan tributes drawn from scratch: Theresa (Kingdom Come:
  // Deliverance, Warhorse), Ciri (The Witcher 3, CD Projekt Red), Sebastian
  // Castellanos (The Evil Within, Tango Gameworks), Fran (Fran Bow,
  // Killmonday) and Cahara (Fear & Hunger, Miro Haverinen).
  theresa: {
    hair: ["#3f2a20", "#6b4a34", "#94694a"],
    coat: ["#c9bda6", "#ebe2cf", "#fbf5e8"],
    legs: ["#3b2a22", "#5a4234"],
    skin: ["#c98f76", "#f0c4a6", "#fbdcc4"],
    lips: "#b45a52",
    iris: "#5f8a5a",
    style: "theresa",
    drawn: true,
    scoop: true,
    bodice: ["#4a3123", "#6d4a34", "#8d6446"],
    dress: {
      c: ["#4a3123", "#6d4a34", "#8d6446"],
      to: 54,
      trim: "#d9cbb0",
      flare: 8,
    },
  },
  ciri: {
    hair: ["#837c78", "#c4beb8", "#efebe6"],
    coat: ["#b7ae9c", "#e4dccb", "#f7f1e4"],
    legs: ["#2b2422", "#41373a", "#5a4c4c"],
    shoes: ["#33241d", "#6b4a36"],
    skin: ["#c4937f", "#efcbb4", "#fbe2d0"],
    lips: "#a85b58",
    iris: "#5cc06a",
    style: "ciri",
    drawn: true,
    scoop: true,
    corset: true,
    sword: true,
  },
  sebastian: {
    hair: ["#1a1312", "#33251f", "#56402f"],
    coat: ["#a9a79c", "#d9d6cc", "#f0eee6"],
    legs: ["#3a322c", "#574b40", "#6d5f50"],
    shoes: ["#241a16", "#4a372c"],
    skin: ["#a87459", "#d9a582", "#efc3a2"],
    stubble: "#8d6450",
    lips: "#7d4a3e",
    style: "detective",
    drawn: true,
    broad: true,
    rolled: true,
    vest: ["#3f3630", "#5b4f45", "#786a5b"],
    tie: "#6b2430",
  },
  fran: {
    hair: ["#6b4526", "#a9743c", "#d6a561"],
    coat: ["#b98d2c", "#e6bd4a", "#f6dc85"],
    legs: ["#26212b", "#26212b"],
    shoes: ["#4a2f22", "#6b4632"],
    skin: ["#c9ab98", "#f3dfd0", "#fdf1e6"],
    lips: "#b0605a",
    iris: "#58a5c9",
    style: "fran",
    drawn: true,
    child: true,
    striped: true,
    bow: "#3f8f8a",
    dress: { c: ["#b98d2c", "#e6bd4a", "#f6dc85"], to: 42, flare: 4 },
  },
  cahara: {
    hair: ["#120d0d", "#2a1c18", "#4d372c"],
    coat: ["#3a241a", "#5d3b29", "#85583c"],
    legs: ["#2a231f", "#45392f", "#5a4c3e"],
    shoes: ["#201713", "#45342a"],
    skin: ["#7d4c34", "#ac7350", "#cc946c"],
    sleeve: ["#7d4c34", "#ac7350", "#cc946c"],
    lips: "#6e3d30",
    iris: "#3a2318",
    style: "andrew",
    band: "#8a2f28",
    drawn: true,
    broad: true,
    vest: ["#3a241a", "#5d3b29", "#85583c"],
  },
  // Two who were lying face down on the console, in books.
  guts: {
    hair: ["#0e0c10", "#1d1a22", "#c9ccd6"],
    coat: ["#15131a", "#26232d", "#3d3947"],
    legs: ["#131117", "#201d27", "#322e3b"],
    shoes: ["#17141a", "#4a4a58"],
    skin: ["#8a5b45", "#bd8767", "#d9a583"],
    lips: "#7a4a3e",
    iris: "#2a1f1c",
    style: "wanderer",
    drawn: true,
    broad: true,
    vest: ["#33323e", "#54535f", "#7d7c8a"],
  },
  tenma: {
    hair: ["#1f1512", "#3a2920", "#5e4636"],
    coat: ["#5a4632", "#8a6d4e", "#ac8d69"],
    legs: ["#24262f", "#3a3d49", "#50545f"],
    shoes: ["#1b1512", "#3f3026"],
    skin: ["#b48468", "#e3b795", "#f5d5b8"],
    lips: "#a5665a",
    iris: "#3a2a20",
    style: "doctor",
    drawn: true,
    vest: ["#c9c4ba", "#ece7dc", "#fffaf0"],
    tie: "#33466e",
  },
  // The road out of town
  keeper: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#5b4a2f", "#8f7446", "#c4a05a"],
    legs: ["#33474a", "#4f6a62"],
    style: "hijab",
    cloth: ["#33474a", "#4f6a62", "#93ab8d"],
  },
  stars: {
    hair: ["#1b1620", "#2c2430", "#463a45"],
    coat: ["#22283d", "#3a4670", "#5f74a8"],
    legs: ["#231d2a", "#352d3b"],
    style: "long",
  },
  rider: {
    hair: ["#6a6f78", "#a3a9b0", "#d6dade"],
    coat: ["#262b3b", "#4a5572", "#7486a4"],
    legs: ["#14161f", "#262b3b"],
    style: "short",
    beard: true,
  },
  nenek: {
    hair: ["#4c4650", "#7a7480", "#a29ca4"],
    coat: ["#6b2430", "#8a3a48", "#b05f68"],
    legs: ["#4a2f4a", "#6d476b"],
    style: "hijab",
    cloth: ["#8f765f", "#d8c19a", "#e7d8b8"],
  },
};

// Lyusha: a white kitten, mostly ears.
const FUR = ["#b3b0c2", "#e9e6ee", "#fffdfa"];
const PINK = "#e8a3ae";
const EYE = "#2b3a52";
// Her face from the front. (x, y) is the middle of the head.
function kitten(b, x, y, shut) {
  const [, m, l] = FUR;
  b.r(x - 6, y - 7, 3, 4, m).r(x + 3, y - 7, 3, 4, m);
  b.r(x - 5, y - 6, 1, 2, PINK).r(x + 4, y - 6, 1, 2, PINK);
  b.spans(x, y - 4, [8, 11, 12, 12, 12, 11, 8], m).r(x - 4, y - 4, 7, 1, l);
  if (shut) b.r(x - 4, y, 3, 1, EYE).r(x + 2, y, 3, 1, EYE);
  else
    b.r(x - 4, y - 1, 2, 3, EYE)
      .r(x + 2, y - 1, 2, 3, EYE)
      .r(x - 4, y - 1, 1, 1, l)
      .r(x + 2, y - 1, 1, 1, l);
  b.r(x - 1, y + 1, 2, 1, PINK);
}
export function cat() {
  const [a, m] = FUR;
  const make = (tail, shut) =>
    sprite(26, 20, (b) => {
      // Curled up like something that fell asleep halfway through a thought.
      b.ell(15, 14, 8, 4, m).r(9, 17, 13, 1, a).r(13, 11, 6, 1, FUR[2]);
      b.line(22, 14, 23, 11 - tail, m, 2);
      kitten(b, 8, 10, shut);
      b.r(5, 16, 3, 2, m).r(9, 16, 3, 2, m).r(8, 17, 1, 1, a);
    });
  return [make(0, true), make(3, true), make(0, false)];
}

// The same kitten on her feet, and sitting, seen from each side.
export function catWalk() {
  const [a, m, l] = FUR;
  const make = (f) =>
    sprite(26, 20, (b) => {
      b.r(8, 10, 10, 5, m).r(8, 14, 10, 1, a).r(9, 10, 8, 1, l);
      b.line(8, 11, 4, 5 - (f === 1 ? 1 : 0), m, 2);
      const legs = [
        [8, 10, 14, 16],
        [7, 11, 13, 17],
        [9, 10, 15, 15],
      ][f];
      legs.forEach((x, i) => b.r(x, 15, 2, 3, i % 2 ? a : m));
      profile(b, 18, 8);
    });
  const profile = (b, x, y) => {
    b.r(x - 4, y - 7, 3, 4, m).r(x + 1, y - 7, 2, 4, m).r(x - 3, y - 5, 1, 2, PINK);
    b.spans(x, y - 4, [7, 9, 10, 10, 10, 8], m).r(x - 3, y - 4, 5, 1, l);
    b.r(x + 2, y - 2, 2, 3, EYE).r(x + 2, y - 2, 1, 1, l).r(x + 4, y, 1, 1, PINK);
  };
  const sit = sprite(20, 22, (b) => {
    b.spans(8, 10, [6, 8, 9, 10, 11, 12, 12, 12, 12, 11], m).r(3, 19, 11, 1, a);
    b.r(11, 13, 3, 7, m).r(10, 13, 1, 6, a).line(3, 19, 1, 14, m, 2);
    profile(b, 11, 8);
  });
  const front = sprite(18, 22, (b) => {
    b.spans(9, 11, [6, 8, 9, 10, 10, 10, 10, 10, 9], m);
    b.r(6, 14, 2, 6, l).r(10, 14, 2, 6, l).r(8, 14, 2, 6, a);
    kitten(b, 9, 8, false);
  });
  const back = sprite(18, 22, (b) => {
    b.spans(9, 11, [6, 8, 10, 11, 12, 12, 12, 12, 11], m).r(5, 19, 9, 1, a);
    b.r(3, 1, 3, 4, m).r(12, 1, 3, 4, m);
    b.spans(9, 4, [8, 11, 12, 12, 12, 11, 8], m).r(5, 4, 7, 1, l).r(6, 11, 6, 1, a);
    b.line(13, 18, 15, 13, m, 2);
  });
  const right = [0, 1, 2].map(make);
  return {
    right,
    left: right.map(flip),
    sit: { right: sit, left: flip(sit), down: front, up: back },
  };
}

// The one right thing for each neighbour, waiting where it would really be.
import { friends, trusts } from "../bonds.js";
import { WAIT, rested } from "../pace.js";

export function present(scenes) {
  for (const [id, { gift }] of Object.entries(friends)) {
    const { scene, x, y, mark, verb, sound, text } = gift;
    (scenes[scene].props ||= []).push({
      id: `gift-${id}`,
      x,
      y,
      reach: 34,
      first: true,
      mark,
      gone: (s, t) =>
        t.flags.has(`has-${id}`) ||
        !rested(id, t, WAIT.gift) ||
        !(id === "nurse" ? t.flags.has("nurse-hurt") : trusts(id, t.flags)),
      verb,
      act: (s, t) => {
        t.on.flag(`has-${id}`);
        return [sound, text];
      },
    });
  }
}

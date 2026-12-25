// Friday afternoon. The guests have gone, and he isn't the only one who keeps
// setting out one plate too many.
const after = (...ids) => (k) => (Number(k.vars?.fri) || 0) === 7 && ids.every((id) => k.flags.has(id));

// He's started answering like somebody who's been lying awake.
const slept = (k) => after("knock")(k) && Number(k.vars?.slept) > 0;
const saturday = (k) => slept(k) && Number(k.vars.slept) === 1;
export const missed = {
  cook: [[after("t7"), `[calm] The jar came back, Bang. It was behind the rice. She must’ve left it there on the big night.
    > What’s in it?
    [sad] Rye. A bit of the live stuff, for starting a loaf. There’s a label. “You’ll know when to stop.”
    [shy] I feed it every morning. I tell it who’s been in.`], [slept, `[worried] You ordered two, Bang.
    > Did I?
    [calm] In your normal voice. Two. Like it was nothing.
    > Force of habit. I’ll eat them both.
    [sad] That’s what I say, about the ten.`]],
  nenek: [[after("cc"), `[calm] I finished the sock. There’s nobody in it.
    > Whose was it?
    [sad] The thin one’s. He held the wool for it. He held it as if it were worth something.
    [warm] Well. I’ll start the other one. Somebody always turns up with cold feet.`], [saturday, `[curious] When did you last eat a vegetable, nak?
    > What’s today?
    [worried] Saturday.
    > Then I don’t know.
    [warm] Here. It’s only spinach. You don’t have to be cheerful at it.`]],
  fisher: [[after("gu"), `[calm] Hm. Bench is light.
    > He was heavy.
    [sad] Sword was.
    [calm] He wasn’t. Not by the end.`]],
  courier: [[after("tk"), `[shy] Listen. ... Step, step. No clack.
    > It’s healed.
    [sad] I keep running past the archive so he’ll hear it.`]],
  guard: [[after("knock"), `[worried] I did the count last night. I got to the end, and I did it again.
    > Was it wrong?
    [sad] It was right. That’s the trouble. That’s how many we are.
    [calm] I’ve left the lines in the log. I’ve only stopped filling them in.`], [slept, `[calm] All well?
    > All present.
    [worried] That isn’t the same thing, Sebas.
    > No. But it’s the one with a box for it.`]],
  nurse: [[after("tn"), `[calm] There was a coat on the hook at work this morning. Olive green.
    > Was it his?
    [sad] It was the porter’s.
    [warm] I said thank you to it anyway. I’d been practising.`], [slept, `[calm] Are you sleeping?
    > I’m lying down.
    [warm] That isn’t what I asked.
    > It’s the part I can do.
    [calm] ... All right. Then do that part. And drink some water before it.`]],
  student: [[after("knock"), `[curious] Bang. Is it normal to miss people you’ve known for eleven nights?
    > What does the literature say?
    [sad] That the sample’s too small.
    [calm] ... I don’t think it’s too small.`], [slept, `[curious] How’s it going, Bang?
    > It’s going.
    [worried] Is that good?
    > It’s a direction.
    [shy] ... I’m in the warung till four. I’m not going to talk. I’m just saying where I’ll be.`]],
  barista: [[after("w1"), `[calm] “Seb 2.” I washed the cup, and the name came off.
    > You can use it for somebody else.
    [shy] I wrote it back on.
    [sad] The phone hasn’t rung. That’s good. I know that’s good. I still look at it.`], [slept, `[calm] The usual?
    > What was it like in here before them?
    [calm] You didn’t come in, before them.
    > ... No.
    [warm] So it’s already not like before. Sit down. It’s only a chair.`]],
  photographer: [[after("knock"), `[calm] I’ve developed the last roll. Eleven nights. Thirty-six frames.
    > Are they any good?
    [sad] They’re all looking the same way, and it isn’t at me.
    > What are they looking at?
    [warm] You. You were handing somebody a plate.`]],
  driver: [[after("case-flat"), `[happy] Look at this helmet! There’s a peach on it! A STICKER! She stuck it on and said, “That one’s mine now!”
    > Ashley.
    [sad] A man wanted it this morning. I told him it was taken.`]],
  archivist: [[after("fm"), `[shy] I have a form here. Night staff, one position. In case of emergency, call LEYLEY.
    > You could take it off the wall.
    [sad] The rule is, former staff go in the red cabinet.
    [calm] I’ve lost the key to the red cabinet. It’s in my hand. Don’t look at my hand.`]],
  keeper: [[after("th-hill"), `[angry] Eleven won’t eat out of the bucket any more. She wants it off a PLATE!
    > Who gave her a plate?
    [sad] Your bread woman. Who do you think?
    [shy] ... It’s a nice plate. I’m not taking it back off her.`]],
  stars: [[after("r6"), `[calm] There used to be a light over there. In the trees, very low. I’d put it on my chart. I thought it was a star.
    > It was a campfire.
    [sad] Oh. ... It’s gone out.
    [calm] I haven’t rubbed it off. You don’t, you know. You write down when you last saw it.`]],
  rider: [[after("r6"), `[sad] I looked for her for longer than I can count. And I never once brought her anything.
    > She’d have liked a letter.
    [calm] I wrote one. This morning. It’s only got “Sorry about the weather” in it.
    [shy] There’s nowhere to take it. I’m carrying it anyway. That’s the job.`]],
};

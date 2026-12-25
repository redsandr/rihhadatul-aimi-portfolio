---
name: pixel-art
description: Draw or redraw pixel art for Sebas's game (portraits, walking figures, places, cutscene art) with Python and Pillow, looking at every render. Use for any new or changed picture in src/game.
---
# Pixel art for "Sebas works late"

Draw at native size with Pillow, look at the PNG, name what is wrong, fix it, look again. Never show a first render.

## Engines
- `engine/px.py`: `Scene` for places (material + brightness per pixel, `light()` moves pixels along hue-shifted ramps in bands), plus `sheet`, `iterate`, `inspect`.
- `art/letter/face.py`: `Pic`, `spline` (a third value 1 = sharp point), `lock` (one tapered curl), and `beside()`, which sets a drawing next to the reference at the same size.
- `art/letter/feat.py`: lids, brows, noses, mouths by temperament. A new person gets a new combination.
- `art/letter/walk.py`: the skeleton. Hips are the pivot, 16 frames, the lowest sole is always on the ground.
- `art/cast/guests.py`: the nine guests; one head definition feeds both the portrait and the small figure.
- `art/letter/street.py`: his street, with the map's own sizes.

## What the look is
Reference: the user's own Art Concept folder (the Jacob sheet), not realism.
- Portrait 100x100, three-quarter view. Flat skin, one shadow tone, one plane on the cheek.
- Line weight: silhouette and jaw 2 px, lids 3 px, inner hair lines 1 px. One-pixel jaws and lids read as weak.
- The iris hangs from the upper lid; whites are warm and dim. Brows are thick at the inner end.
- Hair is a hand-shaped outline with pointed curls, 3 or 4 lines from the crown, soft lighter masses, one broken band of shine. No parallel stripes, no blunt tufts, hair over the brow.
- Small figures: man 57 px, door 69, lamp 88, mailbox 48. Guts is taller, Fran is smaller.
- Night: cool everywhere, warm only near a lamp or a window; ends of the frame a step darker.

## Rules
- The game's camera never changes. Only cutscenes may use another view.
- Places in cutscenes match the map: same objects, same order, same sizes. Copy the map's `bg` first and compare.
- Close-ups are drawn at 160x90 and shown at 2x, everything in the frame alike.
- Guests: look up what makes them recognisable, then draw from scratch. No traced or copied art.
- No blur, no smooth gradients, no resizing except whole numbers, nearest neighbour.

## Before showing it
1. Does it read at real size, and at phone width?
2. Beside the reference: head shape, eye size and distance, hair tips, line weight.
3. Could two people swap faces without anybody noticing? Then the features are not done.
4. Walk: shoulders over hips, equal step in front and behind, no sliding, no foot under the ground.
5. Loose pixels, cut-off sleeves, hidden hands, things floating.
Say what is still weak.

## Order of drawing (the user's rule)
Proportion first, attributes after: clay figure, hair, face, clothes. See `art/sebas/build.py`, where `stage` 1 to 4 shows each step.
- Jaw: two straight 45 degree lines from under the ear and from the far cheek, meeting a flat chin about 6 px wide. Never a bowl.
- Figure of 60 px: head with hair 21, body 22, legs 16, arms 6 thick and close to the body.
- Never at attention: weight on one leg, a hand in a pocket, head tipped half a pixel.

## Cutscenes match the game

This rule comes before how good a picture looks. The owner calls a mismatch fatal.

- Use the game's own scene picture, items and sprites. Do not redraw a place by hand.
- Add nothing the game does not have. If a scene needs an item, put it in the game first.
- Same proportions between people, doors, lamps and buildings.
- Before showing a cutscene, put its frame next to a screenshot of the real place and list every difference. Fix all of them.
- A close-up may show more detail of a thing, but not another thing, colour or position.
- Known mismatch to fix: the street in the `letter` film, including the red 2:14 clock in the window.

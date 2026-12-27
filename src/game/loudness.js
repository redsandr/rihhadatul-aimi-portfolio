// How much to turn each song up or down so that they all sit at the same height.
// Not by ear: every one was rendered and measured (`render` in music.js), and
// brought to one level. Fights are a little above it, dark places below it.
// A new or changed song has to be measured again.
export const LEVELS = {
  street: 0.69, home: 1.51, mill: 0.54, forest: 1.57, camp: 0.79, race: 0.69, flat: 0.61,
  close: 1.59, bulbs: 0.55, misty: 1.74, noonday: 1.3, desk: 0.43, candles: 0.59, drip: 2.12,
  flour: 0.52, roots: 1.6, hunt: 0.67, coins: 1.8, cat: 1.3, barista: 0.64, nurse: 1.08,
  nenek: 1.07, student: 1.37, stars: 1.76, calm: 1.51, theresa: 1.07, guts: 1.46, andrew: 0.82,
  kettle: 1.01, dusk: 1.44, morning: 0.54, gallery: 1.3, supper: 0.47, battle: 0.86,
  hill: 0.77, ward: 2.46, dread: 2.01, inside: 1.93, rainy: 0.6, frosty: 1.83, kopi: 0.44,
  window: 1.99, toybox: 2.04, elegy: 1.41, hayloft: 2.54, milky: 1.33, winter: 0.78, tape: 0.5,
  friend: 0.9, courier: 0.75, guard: 0.86, driver: 0.69, archivist: 1.23, rider: 1.31,
  sure: 0.79, ciri: 2.33, tenma: 1.24, ashley: 1.95, noon: 1.09, late: 1.8, warung: 0.44,
  lane: 0.8, courtyard: 2.4, archive: 0.86, crossroad: 1.32, lost: 1.02, noir: 0.29, dungeon: 1.55, watch: 2.03,
  lastbus: 0.45, downpour: 1.59, market: 0.63, regulars: 0.32, velvet: 1.74, sofa: 0.51,
  dustlight: 1.65, milestone: 0.69, embers: 0.91, sleepless: 1.67, sebas: 0.86, cook: 0.66,
  dad: 1.32, fisher: 1.26, photographer: 0.85, keeper: 1.07, fomo: 0.6, loss: 0.98,
  sebastian: 0.76, cahara: 0.84, fran: 1.52, busy: 0.9,
};
// The same for somebody he has just met, when only two or three people play.
export const SKETCHES = {
  cat: 1.35, barista: 0.78, nurse: 1.14, nenek: 1.96, student: 1.19, stars: 2.55, calm: 1.78,
  theresa: 1.89, guts: 1.42, andrew: 0.65, friend: 1.97, courier: 1.24, guard: 0.71,
  driver: 1.23, archivist: 1.03, rider: 1.26, sure: 0.65, ciri: 2.51, tenma: 1.01,
  ashley: 1.79, sebas: 1.04, cook: 2.25, dad: 2.08, fisher: 1.12, photographer: 0.82,
  keeper: 0.89, fomo: 1.94, loss: 0.86, sebastian: 1.16, cahara: 0.67, fran: 1.41,
};

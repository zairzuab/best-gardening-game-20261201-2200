// crops.js — the six original crops of Sunpetal Hollow.
// Each crop pays off on its own schedule: fast cheap carrots for quick coins,
// slow pumpkins for a big autumn payout, and one hardy bean that survives winter.
// `season` is the crop's favourite season: planted there it grows a day faster
// and sells for a bonus. `stages` is how many growth days it needs when watered.
export const CROPS = [
  {
    id: 'starcarrot',
    name: 'Star Carrot',
    short: 'Carrot',
    seedCost: 3,
    sellPrice: 8,
    stages: 2,
    season: 'spring',
    colour: '#ff8c42',
    leaf: '#5da24a',
    blurb: 'Quick and cheerful. Ready in two watered days.',
  },
  {
    id: 'sunpetal',
    name: 'Sunpetal',
    short: 'Sunpetal',
    seedCost: 5,
    sellPrice: 14,
    stages: 3,
    season: 'spring',
    colour: '#ffd23f',
    leaf: '#4c9a3f',
    blurb: 'A golden bloom that follows the morning sun.',
  },
  {
    id: 'moonberry',
    name: 'Moonberry',
    short: 'Moonberry',
    seedCost: 6,
    sellPrice: 18,
    stages: 4,
    season: 'summer',
    colour: '#8e6cc8',
    leaf: '#3f7d5a',
    blurb: 'Plump violet berries that ripen under summer moons.',
  },
  {
    id: 'dewmelon',
    name: 'Dewmelon',
    short: 'Dewmelon',
    seedCost: 8,
    sellPrice: 24,
    stages: 5,
    season: 'summer',
    colour: '#3fae8a',
    leaf: '#2f7d4f',
    blurb: 'Heavy and sweet, thirsty in the summer heat.',
  },
  {
    id: 'emberpumpkin',
    name: 'Ember Pumpkin',
    short: 'Pumpkin',
    seedCost: 10,
    sellPrice: 34,
    stages: 6,
    season: 'autumn',
    colour: '#e86a1c',
    leaf: '#6a8f3c',
    blurb: 'Slow, huge, and worth the wait when autumn comes.',
  },
  {
    id: 'cloudbean',
    name: 'Cloudbean',
    short: 'Cloudbean',
    seedCost: 7,
    sellPrice: 20,
    stages: 4,
    season: 'winter',
    colour: '#eef3f7',
    leaf: '#5b8a6a',
    blurb: 'The only crop that shrugs off winter frost.',
  },
];

/** Look a crop up by id; returns null for an unknown id. */
export function cropById(id) {
  for (const crop of CROPS) {
    if (crop.id === id) return crop;
  }
  return null;
}

/** Growth days a crop needs in a season: one day faster in its favourite season. */
export function growthDays(crop, season) {
  return crop.season === season ? Math.max(1, crop.stages - 1) : crop.stages;
}

/** Coins one harvested crop sells for, with the favourite-season bonus applied. */
export function sellValue(crop, season) {
  return crop.season === season ? crop.sellPrice + 4 : crop.sellPrice;
}

/** Stage names shown in the plot tooltip, from seed to ready. */
export function stageName(stage, total) {
  if (stage <= 0) return 'Seed';
  if (stage < total * 0.5) return 'Sprout';
  if (stage < total) return 'Growing';
  return 'Ready!';
}

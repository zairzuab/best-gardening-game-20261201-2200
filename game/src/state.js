// state.js — the garden itself: twelve beds, the seed pouch, the harvest
// basket, the coin purse, and the day the garden is living through.
// A plot only grows on a day it was watered, so water carries the garden
// forward and a dry spell stalls it; weeds steal a day of growth if left.
import { CROPS, cropById, growthDays, sellValue } from './crops.js';
import { YEAR_DAYS, seasonForDay } from './seasons.js';

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;
export const START_COINS = 40;

/** A fresh plot: tilled soil, nothing planted, dry. */
export function newPlot() {
  return { crop: null, growth: 0, water: 0, weed: false };
}

/** A fresh garden on the morning of day 1, with a starter pouch of seeds. */
export function newGarden() {
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = crop.id === 'starcarrot' ? 4 : crop.id === 'sunpetal' ? 3 : 2;
    harvest[crop.id] = 0;
  }
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) plots.push(newPlot());
  return {
    day: 1,
    coins: START_COINS,
    seeds,
    harvest,
    plots,
    weather: 'sunny',
    rainTomorrow: false,
    message: 'Welcome to Sunpetal Hollow! Pick a seed, then click a bed to plant it.',
    score: 0,
    harvestedTotal: 0,
    plantedTotal: 0,
    muted: false,
  };
}

/** Plant a seed from the pouch into an empty plot. Returns true when it worked. */
export function plantSeed(garden, plotIndex, cropId) {
  const plot = garden.plots[plotIndex];
  const crop = cropById(cropId);
  if (!plot || plot.crop || !crop || garden.seeds[cropId] <= 0) return false;
  garden.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.water = 30;
  plot.weed = false;
  garden.plantedTotal += 1;
  garden.message = `Planted a ${crop.name} seed. Keep it watered!`;
  return true;
}

/** Water a plot with the can. Watered soil is what lets a crop grow overnight. */
export function waterPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot) return false;
  plot.water = 100;
  if (plot.weed) {
    plot.weed = false;
    garden.message = 'Watered the bed and washed the weeds away.';
  } else {
    garden.message = plot.crop
      ? `Watered the ${cropById(plot.crop).name}. It will grow tonight.`
      : 'Watered the soil. Ready for a seed.';
  }
  return true;
}

/** Harvest a ready crop into the basket. Returns the crop, or null. */
export function harvestPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot || !plot.crop) return null;
  const crop = cropById(plot.crop);
  const need = growthDays(crop, seasonForDay(garden.day).id);
  if (plot.growth < need) return null;
  garden.harvest[crop.id] += 1;
  garden.harvestedTotal += 1;
  garden.plots[plotIndex] = newPlot();
  garden.message = `Harvested a ${crop.name}! Sell it from the basket (S).`;
  return crop;
}

/** Buy one seed of a crop when the purse can afford it. */
export function buySeed(garden, cropId) {
  const crop = cropById(cropId);
  if (!crop || garden.coins < crop.seedCost) return false;
  garden.coins -= crop.seedCost;
  garden.seeds[cropId] += 1;
  garden.message = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

/** Sell the whole harvest basket at the day's prices. Returns coins earned. */
export function sellHarvest(garden) {
  const season = seasonForDay(garden.day).id;
  let earned = 0;
  for (const crop of CROPS) {
    const count = garden.harvest[crop.id];
    if (count > 0) {
      earned += count * sellValue(crop, season);
      garden.harvest[crop.id] = 0;
    }
  }
  if (earned > 0) {
    garden.coins += earned;
    garden.message = `Sold the harvest for ${earned} coins!`;
  } else {
    garden.message = 'The basket is empty — harvest something first.';
  }
  return earned;
}

/** Coins the basket would fetch if sold right now. */
export function basketValue(garden) {
  const season = seasonForDay(garden.day).id;
  let value = 0;
  for (const crop of CROPS) value += garden.harvest[crop.id] * sellValue(crop, season);
  return value;
}

/** Roll tomorrow's weather: rain waters every bed for free. */
function rollWeather(garden, rng) {
  const roll = rng();
  garden.weather = roll < 0.3 ? 'rainy' : roll < 0.45 ? 'cloudy' : 'sunny';
}

/** End the day: crops grow on watered beds, water dries, weeds may sprout. */
export function endDay(garden, rng = Math.random) {
  const season = seasonForDay(garden.day);
  for (const plot of garden.plots) {
    if (!plot.crop) {
      plot.water = Math.max(0, plot.water - 40);
      continue;
    }
    const crop = cropById(plot.crop);
    const need = growthDays(crop, season.id);
    if (plot.water >= 50 && plot.growth < need) {
      plot.growth += 1;
      if (plot.weed) plot.growth = Math.max(0, plot.growth - 1);
    }
    plot.water = Math.max(0, plot.water - 60);
    if (rng() < 0.12) plot.weed = true;
  }
  garden.day += 1;
  if (garden.day > YEAR_DAYS) {
    garden.score = garden.coins + basketValue(garden) + garden.harvestedTotal * 2;
    garden.message = `The year is over! Final score: ${garden.score}. Press R to garden again.`;
    return;
  }
  rollWeather(garden, rng);
  if (garden.weather === 'rainy') {
    for (const plot of garden.plots) plot.water = 100;
    garden.message = `Day ${garden.day}: rain fell overnight — every bed is watered!`;
  } else {
    garden.message = `Day ${garden.day}: a ${garden.weather} morning in ${seasonForDay(garden.day).name}.`;
  }
}

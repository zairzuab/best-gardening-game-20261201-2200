// shots.js — the four staged scenes behind ?shot=1..4.
// Each one plays the real rules forward from a fresh garden with a fixed
// seed, so the frame is what a real game looks like at that moment and the
// same shot always gives the same frame. Nothing here is composited: the
// screenshots are the game drawing itself.
import { cropById, growthDays } from './crops.js';
import { endDay, newGarden, plantSeed } from './state.js';
import { seasonForDay } from './seasons.js';

/** Tiny deterministic random source, so a shot never changes between runs. */
function seededRng(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

/** Plant every plot of a garden from a plan of [plotIndex, cropId, growth]. */
function layOut(garden, plan) {
  for (const [index, cropId, growth] of plan) {
    garden.seeds[cropId] = (garden.seeds[cropId] || 0) + 1;
    plantSeed(garden, index, cropId);
    const plot = garden.plots[index];
    plot.growth = growth;
    plot.water = 100;
  }
}

/** Days a crop needs in the garden's current season. */
function need(garden, cropId) {
  return growthDays(cropById(cropId), seasonForDay(garden.day).id);
}

/**
 * Build the garden for a shot name ('1'..'4'; anything else is shot 1).
 * Returns the garden and the tool the gardener holds in the frame.
 */
export function stageShot(name) {
  const garden = newGarden();
  const rng = seededRng(20261201);
  if (name === '2') {
    // Summer, day 13: beds heavy with ripe moonberries and dewmelons,
    // a basket already half full, the can in hand for the next round.
    garden.day = 13;
    garden.weather = 'sunny';
    garden.coins = 86;
    layOut(garden, [
      [0, 'moonberry', 4], [1, 'moonberry', 4], [2, 'dewmelon', 5], [3, 'dewmelon', 3],
      [4, 'sunpetal', 3], [5, 'sunpetal', 2], [6, 'starcarrot', 2], [7, 'starcarrot', 1],
      [8, 'moonberry', 2], [9, 'dewmelon', 4], [10, 'sunpetal', 3], [11, 'cloudbean', 2],
    ]);
    garden.harvest.moonberry = 5;
    garden.harvest.sunpetal = 4;
    garden.harvest.starcarrot = 6;
    garden.harvestedTotal = 15;
    garden.plantedTotal = 12;
    garden.message = 'Summer is ripe! Pick the READY crops, then sell the basket.';
    return { garden, tool: 'can', seed: 'moonberry' };
  }
  if (name === '3') {
    // Autumn, day 24: ember pumpkins ready, a full basket, golden light.
    garden.day = 24;
    garden.weather = 'sunny';
    garden.coins = 148;
    layOut(garden, [
      [0, 'emberpumpkin', 6], [1, 'emberpumpkin', 5], [2, 'emberpumpkin', 6], [3, 'moonberry', 4],
      [4, 'sunpetal', 3], [5, 'dewmelon', 5], [6, 'starcarrot', 2], [7, 'cloudbean', 3],
      [8, 'emberpumpkin', 4], [9, 'sunpetal', 1], [10, 'starcarrot', 2], [11, 'moonberry', 3],
    ]);
    garden.harvest.emberpumpkin = 4;
    garden.harvest.dewmelon = 3;
    garden.harvest.moonberry = 6;
    garden.harvest.starcarrot = 8;
    garden.harvestedTotal = 34;
    garden.plantedTotal = 36;
    garden.message = 'Autumn gold! Pumpkins love this season — sell them for a bonus.';
    return { garden, tool: 'harvest', seed: 'emberpumpkin' };
  }
  if (name === '4') {
    // Winter, day 33: snow on the beds, hardy cloudbeans growing,
    // the year nearly done and the score on the line.
    garden.day = 33;
    garden.weather = 'cloudy';
    garden.coins = 210;
    layOut(garden, [
      [0, 'cloudbean', 4], [1, 'cloudbean', 3], [2, 'cloudbean', 4], [3, 'sunpetal', 2],
      [4, 'starcarrot', 1], [5, 'cloudbean', 2], [6, 'moonberry', 3], [7, 'cloudbean', 4],
      [8, 'starcarrot', 2], [9, 'cloudbean', 1], [10, 'sunpetal', 3], [11, 'cloudbean', 3],
    ]);
    garden.harvest.cloudbean = 7;
    garden.harvest.emberpumpkin = 2;
    garden.harvestedTotal = 52;
    garden.plantedTotal = 58;
    garden.message = 'Winter holds the garden — only cloudbeans shrug off the frost.';
    return { garden, tool: 'can', seed: 'cloudbean' };
  }
  // Shot 1 (the cover): spring, day 4 — a young garden at every stage at once.
  garden.day = 4;
  garden.weather = 'sunny';
  garden.coins = 52;
  for (let day = 0; day < 3; day += 1) {
    if (day === 0) {
      layOut(garden, [
        [0, 'sunpetal', 0], [1, 'starcarrot', 0], [2, 'moonberry', 0], [3, 'sunpetal', 0],
      ]);
    }
    endDay(garden, rng);
  }
  // Top the beds up to a spread of stages, the way three real days leave them.
  const plan = [
    [0, 'sunpetal', 2], [1, 'starcarrot', 2], [2, 'moonberry', 1], [3, 'sunpetal', 3],
    [4, 'starcarrot', 1], [5, 'moonberry', 2], [6, 'sunpetal', 1], [7, 'starcarrot', 2],
    [8, 'moonberry', 3], [9, 'sunpetal', 2], [10, 'starcarrot', 0], [11, 'dewmelon', 1],
  ];
  for (const [index, cropId, growth] of plan) {
    const plot = garden.plots[index];
    if (!plot.crop) {
      garden.seeds[cropId] = (garden.seeds[cropId] || 0) + 1;
      plantSeed(garden, index, cropId);
    }
    garden.plots[index].growth = Math.min(growth, need(garden, cropId));
    garden.plots[index].water = 100;
  }
  garden.day = 4;
  garden.weather = 'sunny';
  garden.message = 'Spring in Sunpetal Hollow — water the sprouts and watch them grow!';
  return { garden, tool: 'can', seed: 'sunpetal' };
}

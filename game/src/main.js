// main.js — the loop that ties Sunpetal Hollow together.
// It owns the canvas, the garden state and the tool in hand, answers every
// click and key at once, and draws the garden sixty times a second. A staged
// screenshot (?shot=1..4) plays the real rules forward first, then draws the
// same garden a player would see.
import { buySeed, endDay, harvestPlot, newGarden, plantSeed, sellHarvest, waterPlot } from './state.js';
import { cropById, CROPS } from './crops.js';
import { drawGame, plotAt, VIEW_HEIGHT, VIEW_WIDTH } from './render.js';
import { canvasPoint, endDayAt, handleKey, handleMove, muteAt, newUi, seedCardAt, sellAt } from './input.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let garden;
let ui = newUi();
if (shot) {
  const staged = stageShot(shot);
  garden = staged.garden;
  ui.tool = staged.tool;
  ui.seed = staged.seed;
} else {
  garden = newGarden();
}

/** Use the tool in hand on a bed. */
function useToolOn(plotIndex) {
  if (ui.tool === 'can') {
    if (waterPlot(garden, plotIndex)) playSound(garden.muted, 'water');
  } else if (ui.tool === 'harvest') {
    const crop = harvestPlot(garden, plotIndex);
    playSound(garden.muted, crop ? 'harvest' : 'error');
  } else {
    const crop = cropById(ui.seed);
    if (plantSeed(garden, plotIndex, ui.seed)) {
      playSound(garden.muted, 'plant');
    } else if (garden.plots[plotIndex].crop) {
      garden.message = 'That bed is already planted — water it or wait for it to grow.';
      playSound(garden.muted, 'error');
    } else {
      garden.message = `No ${crop ? crop.name : 'seed'} seeds left — buy more with the coins you have.`;
      playSound(garden.muted, 'error');
    }
  }
}

canvas.addEventListener('mousemove', (event) => {
  handleMove(ui, canvasPoint(canvas, event));
});

canvas.addEventListener('click', (event) => {
  const point = canvasPoint(canvas, event);
  if (endDayAt(point.x, point.y)) {
    endDay(garden);
    playSound(garden.muted, 'day');
    return;
  }
  if (sellAt(point.x, point.y)) {
    const earned = sellHarvest(garden);
    playSound(garden.muted, earned > 0 ? 'coin' : 'error');
    return;
  }
  if (muteAt(point.x, point.y)) {
    garden.muted = !garden.muted;
    return;
  }
  const card = seedCardAt(point.x, point.y);
  if (card >= 0) {
    const crop = CROPS[card];
    if (ui.tool === 'seed' && ui.seed === crop.id) {
      // A second click on the selected seed buys one more of it.
      if (buySeed(garden, crop.id)) playSound(garden.muted, 'coin');
      else playSound(garden.muted, 'error');
    } else {
      ui.tool = 'seed';
      ui.seed = crop.id;
      garden.message = `${crop.name} in hand — click an empty bed to plant it. (${crop.blurb})`;
    }
    return;
  }
  const plot = plotAt(point.x, point.y);
  if (plot >= 0) useToolOn(plot);
});

window.addEventListener('keydown', (event) => {
  const action = handleKey(ui, event);
  if (action === 'end-day') {
    endDay(garden);
    playSound(garden.muted, 'day');
  } else if (action === 'sell') {
    const earned = sellHarvest(garden);
    playSound(garden.muted, earned > 0 ? 'coin' : 'error');
  } else if (action === 'mute') {
    garden.muted = !garden.muted;
  } else if (action === 'restart') {
    garden = newGarden();
    ui = newUi();
  }
  if ([' ', 'enter', 'arrowup', 'arrowdown'].includes(event.key.toLowerCase())) event.preventDefault();
});

/** Draw the garden again and again; the clock drives the watering droplets. */
function frame(time) {
  drawGame(ctx, garden, ui, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

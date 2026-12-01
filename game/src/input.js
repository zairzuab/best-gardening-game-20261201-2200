// input.js — mouse and keyboard for Sunpetal Hollow.
// Click a seed card (or press 1–6) to take that seed in hand, W for the
// watering can, E for the harvest hand, Space to end the day, S to sell,
// M to mute, R to start a new year. Clicking a bed uses the tool in hand.
import { CROPS } from './crops.js';
import { plotAt } from './render.js';

export const TOOL_SEED = 'seed';
export const TOOL_CAN = 'can';
export const TOOL_HARVEST = 'harvest';

/** Fresh UI state: the seed pouch in hand, nothing hovered yet. */
export function newUi() {
  return { tool: TOOL_SEED, seed: CROPS[0].id, hover: -1, mouseX: 0, mouseY: 0 };
}

/** Canvas coordinates of a pointer event, scaled to the 1280×800 view. */
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

/** Which seed card (if any) a canvas point falls on; -1 when none. */
export function seedCardAt(x, y) {
  if (y < 676 || y > 768) return -1;
  for (let i = 0; i < CROPS.length; i += 1) {
    const cx = 52 + i * 122;
    if (x >= cx && x <= cx + 112) return i;
  }
  return -1;
}

/** True when a canvas point falls on the End Day button. */
export function endDayAt(x, y) {
  return x >= 860 && x <= 990 && y >= 10 && y <= 46;
}

/** True when a canvas point falls on the Sell button. */
export function sellAt(x, y) {
  return x >= 1000 && x <= 1150 && y >= 10 && y <= 46;
}

/** True when a canvas point falls on the sound toggle. */
export function muteAt(x, y) {
  return x >= 1160 && x <= 1270 && y >= 10 && y <= 46;
}

/**
 * Handle a key press. Returns an action name for the game loop
 * ('end-day', 'sell', 'mute', 'restart', 'none') and updates the tool in hand.
 */
export function handleKey(ui, event) {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= String(CROPS.length)) {
    ui.tool = TOOL_SEED;
    ui.seed = CROPS[Number(key) - 1].id;
    return 'none';
  }
  if (key === 'w' || key === 'q') {
    ui.tool = TOOL_CAN;
    return 'none';
  }
  if (key === 'e' || key === 'h') {
    ui.tool = TOOL_HARVEST;
    return 'none';
  }
  if (key === ' ' || key === 'enter') return 'end-day';
  if (key === 's') return 'sell';
  if (key === 'm') return 'mute';
  if (key === 'r') return 'restart';
  return 'none';
}

/** Track the hovered plot as the mouse moves, for the highlight ring. */
export function handleMove(ui, point) {
  ui.mouseX = point.x;
  ui.mouseY = point.y;
  ui.hover = plotAt(point.x, point.y);
}

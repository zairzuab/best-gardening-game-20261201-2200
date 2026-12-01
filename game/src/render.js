// render.js — everything the player sees, drawn on one canvas with plain
// shapes: the beds and their crops at every stage, the gardener holding the
// watering can, the seed and harvest inventories, and the season calendar.
// The beds stay the hero; the panels frame them, never cover them.
import { cropById, growthDays, sellValue, stageName } from './crops.js';
import { SEASONS, DAYS_PER_SEASON, seasonForDay, dayInSeason } from './seasons.js';
import { PLOT_COLS, PLOT_ROWS, basketValue } from './state.js';

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

const BED_X = 36;
const BED_Y = 122;
const BED_W = 196;
const BED_H = 148;
const BED_GAP_X = 18;
const BED_GAP_Y = 14;

/** Pixel rectangle of a plot on the canvas. */
export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  return {
    x: BED_X + col * (BED_W + BED_GAP_X),
    y: BED_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

/** Which plot (if any) a canvas point falls on. */
export function plotAt(x, y) {
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCrop(ctx, crop, stage, total, cx, baseY, size, time) {
  const scale = size / 64;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.lineWidth = 3;
  if (stage <= 0) {
    // Seeds: three little dots tucked in the soil.
    ctx.fillStyle = '#f5e6c8';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(dx, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage < total * 0.5) {
    // Sprout: two fresh leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-9, -14, 10, 5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(9, -14, 10, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage < total) {
    // Growing: a stem, leaves and a bud.
    ctx.strokeStyle = '#3d7a33';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -18, 0, -30);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-12, -16, 12, 6, -0.5, 0, Math.PI * 2);
    ctx.ellipse(12, -22, 12, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(0, -34, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ready: the full plant, fruit or flower in the crop's own colour.
    const sway = Math.sin(time / 500 + cx) * 2;
    ctx.strokeStyle = '#3d7a33';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway, -22, sway, -40);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-14, -20, 14, 7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(14, -28, 14, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.colour;
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (const [dx, dy, r] of [[-10, -44, 9], [10, -48, 9], [sway, -56, 11]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Sparkle: this one is ready to pick.
    ctx.fillStyle = '#fff8c4';
    const tw = 0.6 + 0.4 * Math.sin(time / 240);
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc(20, -62, 4, 0, Math.PI * 2);
    ctx.arc(-22, -58, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawBed(ctx, garden, index, hover, time) {
  const r = plotRect(index);
  const plot = garden.plots[index];
  const season = seasonForDay(garden.day);
  const wet = plot.water >= 50;
  ctx.fillStyle = wet ? '#6b4a2f' : '#8a6844';
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.fillStyle = wet ? '#5d3f27' : '#7a5a38';
  roundRect(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 34, 10);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    const y = r.y + 8 + ((r.h - 34) * i) / 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 14, y);
    ctx.lineTo(r.x + r.w - 14, y);
    ctx.stroke();
  }
  if (plot.crop) {
    const crop = cropById(plot.crop);
    const total = growthDays(crop, season.id);
    const ready = plot.growth >= total;
    drawCrop(ctx, crop, plot.growth, total, r.x + r.w / 2, r.y + r.h - 52, ready ? 78 : 64, time);
    ctx.fillStyle = ready ? '#fff3b0' : '#f3e9d2';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      ready ? `${crop.short} — READY!` : `${crop.short} · ${stageName(plot.growth, total)}`,
      r.x + r.w / 2,
      r.y + r.h - 8,
    );
    if (ready) {
      ctx.fillStyle = '#2f9e44';
      roundRect(ctx, r.x + r.w / 2 - 34, r.y + 6, 68, 20, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('PICK ME', r.x + r.w / 2, r.y + 20);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Empty bed — plant a seed', r.x + r.w / 2, r.y + r.h / 2 - 6);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '13px sans-serif';
    ctx.fillText('click with a seed selected', r.x + r.w / 2, r.y + r.h / 2 + 14);
  }
  if (plot.weed) {
    ctx.fillStyle = '#4c7a3a';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('🌿', r.x + r.w - 10, r.y + 24);
    ctx.textAlign = 'center';
  }
  // Water gauge along the bottom of the bed.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, r.x + 12, r.y + r.h - 30, r.w - 24, 8, 4);
  ctx.fill();
  ctx.fillStyle = plot.water >= 50 ? '#3aa7e8' : '#9db8c8';
  roundRect(ctx, r.x + 12, r.y + r.h - 30, (r.w - 24) * (plot.water / 100), 8, 4);
  ctx.fill();
  if (hover === index) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 4;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 16);
    ctx.stroke();
  }
}

function drawCalendar(ctx, garden) {
  const x0 = 36;
  const y0 = 64;
  const cell = 22;
  const gap = 3;
  const seasonGap = 18;
  for (let s = 0; s < SEASONS.length; s += 1) {
    const season = SEASONS[s];
    const sx = x0 + s * (DAYS_PER_SEASON * (cell + gap) + seasonGap);
    ctx.fillStyle = season.accent;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(season.name, sx, y0 + 14);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = s * DAYS_PER_SEASON + d + 1;
      const cx = sx + d * (cell + gap);
      const current = day === garden.day;
      const past = day < garden.day;
      ctx.fillStyle = current ? '#ffd23f' : past ? season.accent : '#ffffff';
      ctx.globalAlpha = past && !current ? 0.55 : 1;
      roundRect(ctx, cx, y0 + 20, cell, 24, 6);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (current) {
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 3;
        roundRect(ctx, cx, y0 + 20, cell, 24, 6);
        ctx.stroke();
      }
      ctx.fillStyle = current ? '#3a2a00' : '#2b2118';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), cx + cell / 2, y0 + 37);
    }
  }
  ctx.textAlign = 'left';
  const season = seasonForDay(garden.day);
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${season.name} · Day ${dayInSeason(garden.day)} of 10`, 1244, y0 + 16);
  ctx.font = '14px sans-serif';
  ctx.fillText(garden.weather === 'rainy' ? '🌧 Rainy — beds watered free' : garden.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny', 1244, y0 + 38);
  ctx.textAlign = 'left';
}

/** The gardener, standing at the right of the beds with the watering can in hand. */
function drawGardener(ctx, garden, tool, time) {
  const x = 1080;
  const y = 300;
  const watering = tool === 'can';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  roundRect(ctx, 900, 122, 344, 472, 16);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('YOUR GARDENER', 1072, 146);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText(watering ? 'Watering can in hand — click a bed!' : 'Pick a tool below, then click a bed', 1072, 168);
  // Body and head.
  ctx.fillStyle = '#4c9a3f';
  roundRect(ctx, x - 34, y + 40, 68, 96, 18);
  ctx.fill();
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(x, y + 8, 30, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(x, y - 12, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 16, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(x - 10, y + 4, 3, 0, Math.PI * 2);
  ctx.arc(x + 10, y + 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y + 16, 8, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Arm + watering can, tilted when watering.
  const tilt = watering ? -0.35 + Math.sin(time / 300) * 0.05 : 0.15;
  ctx.save();
  ctx.translate(x + 34, y + 70);
  ctx.rotate(tilt);
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, -6);
  ctx.stroke();
  ctx.fillStyle = '#3a7bd5';
  roundRect(ctx, 22, -26, 52, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#2f6ab0';
  ctx.beginPath();
  ctx.moveTo(74, -18);
  ctx.lineTo(96, -8);
  ctx.lineTo(96, 0);
  ctx.lineTo(74, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fb3e8';
  ctx.beginPath();
  ctx.arc(99, -4, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (watering) {
    ctx.fillStyle = '#5db9f0';
    for (let i = 0; i < 5; i += 1) {
      const drop = (time / 12 + i * 26) % 90;
      ctx.beginPath();
      ctx.arc(x + 128 + Math.sin(i * 2.1) * 6, y + 66 + drop, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Tool in hand label.
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(tool === 'can' ? '🪣 Watering Can' : tool === 'harvest' ? '🧺 Harvest Basket' : '🌱 Seed Pouch', 1072, y + 168);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText(tool === 'can' ? 'Click a bed to water it (W)' : tool === 'harvest' ? 'Click a READY crop to pick it (E)' : 'Click a bed to plant the seed (1–6)', 1072, y + 190);
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`Harvested: ${garden.harvestedTotal}  ·  Planted: ${garden.plantedTotal}`, 1072, y + 224);
  ctx.textAlign = 'left';
}

import { CROPS } from './crops.js';

/** The six seed cards: name, pouch count, price, favourite season, selected ring. */
function drawSeedPanel(ctx, garden, ui) {
  const y0 = 640;
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  roundRect(ctx, 36, y0, 760, 142, 14);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🌱 SEED POUCH — click a seed (or press 1–6), then click a bed', 52, y0 + 24);
  const season = seasonForDay(garden.day);
  CROPS.forEach((crop, i) => {
    const x = 52 + i * 122;
    const y = y0 + 36;
    const selected = ui.tool === 'seed' && ui.seed === crop.id;
    ctx.fillStyle = selected ? '#fff3b0' : '#ffffff';
    roundRect(ctx, x, y, 112, 92, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#e8a100';
      ctx.lineWidth = 3;
      roundRect(ctx, x, y, 112, 92, 10);
      ctx.stroke();
    }
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(x + 20, y + 22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.short, x + 36, y + 18);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#5a4632';
    ctx.fillText(`have ${garden.seeds[crop.id]} · ${crop.seedCost}c`, x + 8, y + 44);
    ctx.fillText(`${crop.stages}d · sells ${sellValue(crop, season.id)}c`, x + 8, y + 62);
    ctx.fillStyle = crop.season === season.id ? '#c47f00' : '#8a8a8a';
    ctx.fillText(crop.season === season.id ? `★ loves ${crop.season}!` : `loves ${crop.season}`, x + 8, y + 80);
  });
  ctx.textAlign = 'left';
}

export function drawGame(ctx, garden, ui, time) {
  const season = seasonForDay(garden.day);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, season.sky[0]);
  sky.addColorStop(1, season.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Grass.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 108, VIEW_WIDTH, 500);
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(0, 108, VIEW_WIDTH, 500);
  }
  // Top bar.
  ctx.fillStyle = 'rgba(43,33,24,0.92)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 56);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Sunpetal Hollow', 20, 37);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`🪙 ${garden.coins} coins`, 330, 37);
  ctx.font = '18px sans-serif';
  ctx.fillText(`Day ${garden.day} / 40`, 520, 36);
  ctx.fillText(`Score ${garden.score || garden.coins + garden.harvestedTotal * 2}`, 660, 36);
  // End Day button.
  ctx.fillStyle = '#e86a1c';
  roundRect(ctx, 860, 10, 130, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day ⏎', 925, 34);
  // Sell button.
  ctx.fillStyle = '#2f9e44';
  roundRect(ctx, 1000, 10, 150, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Sell harvest (S)`, 1075, 34);
  ctx.fillStyle = garden.muted ? '#888888' : '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(garden.muted ? '🔇 Muted (M)' : '🔊 Sound (M)', 1200, 34);
  ctx.textAlign = 'left';
  drawCalendar(ctx, garden);
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i += 1) drawBed(ctx, garden, i, ui.hover, time);
  drawGardener(ctx, garden, ui.tool, time);
  // Message bar.
  ctx.fillStyle = 'rgba(43,33,24,0.85)';
  roundRect(ctx, 36, 600, 844, 30, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '15px sans-serif';
  ctx.fillText(garden.message, 50, 620);
  drawSeedPanel(ctx, garden, ui);
  drawHarvestPanel(ctx, garden);
  if (garden.day > 40) drawYearOver(ctx, garden);
}

function drawHarvestPanel(ctx, garden) {
  const y0 = 640;
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  roundRect(ctx, 812, y0, 432, 142, 14);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`🧺 HARVEST BASKET — worth ${basketValue(garden)} coins (S to sell)`, 828, y0 + 24);
  ctx.font = '14px sans-serif';
  const season = seasonForDay(garden.day);
  let x = 828;
  let y = y0 + 52;
  let shown = 0;
  for (const crop of CROPS) {
    const count = garden.harvest[crop.id];
    if (count <= 0) continue;
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(x + 8, y - 4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    ctx.fillText(`${crop.short} × ${count}  (${count * sellValue(crop, season.id)}c)`, x + 22, y);
    y += 22;
    shown += 1;
    if (shown === 3) {
      x = 1030;
      y = y0 + 52;
    }
  }
  if (shown === 0) {
    ctx.fillStyle = '#5a4632';
    ctx.fillText('Nothing picked yet — harvest a READY crop!', x, y);
  }
}

function drawYearOver(ctx, garden) {
  ctx.fillStyle = 'rgba(20,16,10,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#fff8dc';
  roundRect(ctx, 340, 220, 600, 340, 20);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌻 The year is over!', 640, 300);
  ctx.font = '22px sans-serif';
  ctx.fillText(`Final score: ${garden.score}`, 640, 350);
  ctx.fillText(`Crops harvested: ${garden.harvestedTotal}`, 640, 388);
  ctx.fillText(`Coins in the purse: ${garden.coins}`, 640, 426);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#2f9e44';
  ctx.fillText('Press R to garden a new year', 640, 490);
  ctx.textAlign = 'left';
}

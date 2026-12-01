// seasons.js — the year in Sunpetal Hollow: four seasons of ten days each.
// Water and soil carry between days, and the season on the calendar is what
// decides which crop the garden rewards, so the choice of what to plant now
// is always a bet on the season ahead.
export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 10, sky: ['#bfe8ff', '#e8f7d9'], grass: '#7cc46a', accent: '#ff8fb3' },
  { id: 'summer', name: 'Summer', days: 10, sky: ['#8fd4ff', '#fff3b0'], grass: '#5fb84f', accent: '#ffb703' },
  { id: 'autumn', name: 'Autumn', days: 10, sky: ['#ffd9a0', '#ffe9c9'], grass: '#a8a04e', accent: '#e86a1c' },
  { id: 'winter', name: 'Winter', days: 10, sky: ['#dfe9f5', '#f4f8ff'], grass: '#9db8a4', accent: '#7fb3d5' },
];

export const DAYS_PER_SEASON = 10;
export const SEASON_COUNT = 4;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASON_COUNT;

/** Season object for an absolute day number (1-based). */
export function seasonForDay(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASON_COUNT;
  return SEASONS[index];
}

/** Day number inside its season (1-based). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** True once the fortieth day has been played through. */
export function yearIsOver(day) {
  return day > YEAR_DAYS;
}

/** Short label for the calendar strip, e.g. "Spring · Day 4". */
export function seasonLabel(day) {
  const season = seasonForDay(day);
  return `${season.name} · Day ${dayInSeason(day)}`;
}

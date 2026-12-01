// Tuning for Sunpetal Acres: canvas size, the garden grid, the four crops, the
// four seasons and the day/energy economy. Nothing here touches the DOM, so the
// world tests import the crop and season tables straight from this file.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const BEST_KEY = 'sunpetal-acres-best';
export const STEP = 1 / 60;

/** The garden bed grid: 6 columns by 4 rows of plots. */
export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_W = 152;
export const PLOT_H = 104;
export const GRID_X = 128;
export const GRID_Y = 118;

/** Actions a player can spend in one day; End Day restores them all. */
export const ENERGY_PER_DAY = 16;
/** Days in one season; four seasons make the 16-day year. */
export const DAYS_PER_SEASON = 4;
export const TOTAL_DAYS = 16;
/** Coins the player starts with. */
export const START_COINS = 24;
/** A plot left dry this many day-ends in a row withers. */
export const WITHER_DRY_DAYS = 2;
/** Watering a plot sets its moisture to this many days of water. */
export const WATER_DAYS = 2;

/** Tools on the belt, in belt order. */
export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';
export const TOOL_SHOVEL = 'shovel';

/** The four crops. growthNeeded is the growth points to ripen; a watered plot
 *  gains one point a day, plus one more in its star season or on fertile soil.
 *  sell is what one ripe crop pays; seed is what one packet costs. */
export const CROPS = {
  sunpetal: {
    id: 'sunpetal',
    name: 'Sunpetal',
    seed: 2,
    sell: 6,
    growthNeeded: 2,
    starSeason: 0,
    petal: '#ffd23e',
    centre: '#e07b1f',
    leaf: '#3f9e4d',
    blurb: 'Quick and cheerful. Ripe in 2 watered days.',
  },
  carrot: {
    id: 'carrot',
    name: 'Cinder Carrot',
    seed: 4,
    sell: 12,
    growthNeeded: 3,
    starSeason: 1,
    petal: '#ff7a2f',
    centre: '#c94f0e',
    leaf: '#4caf50',
    blurb: 'Sweet orange roots. Loves the summer sun.',
  },
  melon: {
    id: 'melon',
    name: 'Moonmelon',
    seed: 6,
    sell: 20,
    growthNeeded: 4,
    starSeason: 2,
    petal: '#bfe8c9',
    centre: '#7fb98a',
    leaf: '#2e7d4f',
    blurb: 'Slow, heavy, worth the wait. Autumn star.',
  },
  frostberry: {
    id: 'frostberry',
    name: 'Frostberry',
    seed: 5,
    sell: 15,
    growthNeeded: 3,
    starSeason: 3,
    petal: '#a8d8ff',
    centre: '#5b8fd6',
    leaf: '#7fb3d5',
    blurb: 'Icy berries that only sweeten in the cold.',
  },
};
export const CROP_ORDER = ['sunpetal', 'carrot', 'melon', 'frostberry'];

/** The four seasons, in year order. Each names its star crop, which grows one
 *  extra point a day while it is that season. */
export const SEASONS = [
  { id: 'spring', name: 'Spring', short: 'SPR', star: 'sunpetal', sky: '#bfe3ff', grass: '#7cc46a' },
  { id: 'summer', name: 'Summer', short: 'SUM', star: 'carrot', sky: '#ffe9a8', grass: '#5da244' },
  { id: 'autumn', name: 'Autumn', short: 'AUT', star: 'melon', sky: '#ffd9b0', grass: '#8a9a4b' },
  { id: 'winter', name: 'Winter', short: 'WIN', star: 'frostberry', sky: '#dfe9f5', grass: '#9db8a0' },
];

/** Rank titles for the final score screen, by coins earned in the year. */
export const RANKS = [
  { min: 500, title: 'Master Gardener' },
  { min: 300, title: 'Head Gardener' },
  { min: 150, title: 'Journeyman Gardener' },
  { min: 0, title: 'Seedling Gardener' },
];

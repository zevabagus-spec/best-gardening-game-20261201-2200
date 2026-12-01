// The garden's state and rules, with no DOM in it: plots, coins, energy, the
// season calendar, pests and the day cycle. The renderer draws this state; the
// input layer calls these functions. Node tests import this file directly.
import {
  CROPS,
  DAYS_PER_SEASON,
  ENERGY_PER_DAY,
  GRID_COLS,
  GRID_ROWS,
  RANKS,
  SEASONS,
  START_COINS,
  TOTAL_DAYS,
  WATER_DAYS,
} from './config.js';
import { cropStage, growthGain, isRipe, sellPrice, shouldWither } from './crops.js';
import { randomInt } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_PLANTED = 1;
export const EVENT_WATERED = 2;
export const EVENT_HARVESTED = 3;
export const EVENT_SHOVELLED = 4;
export const EVENT_SHOOED = 5;
export const EVENT_DAY = 6;
export const EVENT_OVER = 7;
export const EVENT_ERROR = 8;

/** One empty plot: no crop, dry soil, no water, never dry, not fertile. */
export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, dryDays: 0, fertile: false, pest: false, withered: false };
}

/** A fresh garden: 24 empty plots, starting coins and seeds, day 1 of spring. */
export function createWorld(rng) {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) plots.push(emptyPlot());
  return {
    rng,
    plots,
    coins: START_COINS,
    earned: 0,
    day: 1,
    energy: ENERGY_PER_DAY,
    seeds: { sunpetal: 4, carrot: 2, melon: 1, frostberry: 1 },
    harvests: 0,
    bestDay: 0,
    dayEarned: 0,
    dayHarvests: 0,
    over: false,
    events: [],
    lastError: '',
    floats: [],
  };
}

/** The season index (0-3) for a day number. */
export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** The day number inside its season (1-4). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** The crop id that is the current season's star. */
export function starCropOf(day) {
  return SEASONS[seasonOf(day)].star;
}

function pushEvent(world, type, detail) {
  world.events.push({ type, ...detail });
}

function spendEnergy(world) {
  world.energy -= 1;
}

/** Plant one seed of cropId on plotIndex. Buys a packet first when the
 *  inventory is empty and the coins cover it. Returns false with lastError
 *  set when the plot is taken, the energy is gone or the coins fall short. */
export function plantSeed(world, plotIndex, cropId) {
  const plot = world.plots[plotIndex];
  if (!plot || plot.crop !== null || plot.withered) {
    world.lastError = 'That bed is already planted.';
    pushEvent(world, EVENT_ERROR, { message: world.lastError });
    return false;
  }
  if (world.energy <= 0) {
    world.lastError = 'Out of energy — end the day to rest.';
    pushEvent(world, EVENT_ERROR, { message: world.lastError });
    return false;
  }
  const crop = CROPS[cropId];
  if (!crop) return false;
  if (world.seeds[cropId] <= 0) {
    if (world.coins < crop.seed) {
      world.lastError = `Not enough coins for ${crop.name} seeds.`;
      pushEvent(world, EVENT_ERROR, { message: world.lastError });
      return false;
    }
    world.coins -= crop.seed;
  } else {
    world.seeds[cropId] -= 1;
  }
  plot.crop = cropId;
  plot.growth = 0;
  plot.dryDays = 0;
  plot.withered = false;
  spendEnergy(world);
  pushEvent(world, EVENT_PLANTED, { plot: plotIndex, crop: cropId });
  return true;
}

/** Water a plot: sets its moisture to two days of water. Watering wet soil or
 *  an empty plot is a no-op that costs nothing. */
export function waterPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || plot.moisture >= WATER_DAYS) return false;
  if (world.energy <= 0) {
    world.lastError = 'Out of energy — end the day to rest.';
    pushEvent(world, EVENT_ERROR, { message: world.lastError });
    return false;
  }
  plot.moisture = WATER_DAYS;
  plot.dryDays = 0;
  spendEnergy(world);
  pushEvent(world, EVENT_WATERED, { plot: plotIndex });
  return true;
}

/** Harvest a ripe crop: pays its sell price, counts the harvest, and leaves
 *  the bed fertile for whatever is planted next. */
export function harvestPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || plot.crop === null || plot.withered) return false;
  const crop = CROPS[plot.crop];
  if (!isRipe(crop, plot.growth)) return false;
  if (world.energy <= 0) {
    world.lastError = 'Out of energy — end the day to rest.';
    pushEvent(world, EVENT_ERROR, { message: world.lastError });
    return false;
  }
  const paid = sellPrice(plot.crop);
  world.coins += paid;
  world.earned += paid;
  world.dayEarned += paid;
  world.harvests += 1;
  world.dayHarvests += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  plot.dryDays = 0;
  plot.fertile = true;
  spendEnergy(world);
  pushEvent(world, EVENT_HARVESTED, { plot: plotIndex, paid });
  return true;
}

/** Clear a withered crop (or an unwanted planting) with the shovel. Clearing
 *  a healthy crop is allowed too — the shovel is the undo button. */
export function shovelPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || (plot.crop === null && !plot.withered)) return false;
  if (world.energy <= 0) {
    world.lastError = 'Out of energy — end the day to rest.';
    pushEvent(world, EVENT_ERROR, { message: world.lastError });
    return false;
  }
  plot.crop = null;
  plot.growth = 0;
  plot.dryDays = 0;
  plot.withered = false;
  spendEnergy(world);
  pushEvent(world, EVENT_SHOVELLED, { plot: plotIndex });
  return true;
}

/** Shoo a pest off a plot. A pest blocks that plot's growth until shooed. */
export function shooPest(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || !plot.pest) return false;
  if (world.energy <= 0) {
    world.lastError = 'Out of energy — end the day to rest.';
    pushEvent(world, EVENT_ERROR, { message: world.lastError });
    return false;
  }
  plot.pest = false;
  spendEnergy(world);
  pushEvent(world, EVENT_SHOOED, { plot: plotIndex });
  return true;
}

/** End the day: every planted plot grows or dries, withered crops die, the
 *  calendar moves on, energy refills, and from day 3 pests may appear. On
 *  the last day the year ends and the game is over. */
export function endDay(world) {
  if (world.over) return false;
  const season = seasonOf(world.day);
  let grew = 0;
  let withered = 0;
  for (const plot of world.plots) {
    if (plot.crop === null) {
      plot.moisture = Math.max(0, plot.moisture - 1);
      continue;
    }
    if (plot.pest) {
      // A pest eats the day: no growth, but the soil still dries.
      plot.moisture = Math.max(0, plot.moisture - 1);
      continue;
    }
    const gain = growthGain(plot, season, plot.fertile);
    if (gain > 0) {
      plot.growth += gain;
      grew += 1;
    } else {
      plot.dryDays += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - 1);
    if (shouldWither(plot)) {
      plot.withered = true;
      withered += 1;
    }
  }
  world.bestDay = Math.max(world.bestDay, world.dayEarned);
  pushEvent(world, EVENT_DAY, {
    day: world.day,
    earned: world.dayEarned,
    harvested: world.dayHarvests,
    grew,
    withered,
  });
  world.dayEarned = 0;
  world.dayHarvests = 0;
  if (world.day >= TOTAL_DAYS) {
    world.over = true;
    pushEvent(world, EVENT_OVER, { earned: world.earned, harvests: world.harvests });
    return true;
  }
  world.day += 1;
  world.energy = ENERGY_PER_DAY;
  // Pests arrive from day 3: one or two aphids on random planted plots.
  if (world.day >= 3) {
    const planted = world.plots
      .map((plot, i) => ({ plot, i }))
      .filter(({ plot }) => plot.crop !== null && !plot.withered && !plot.pest);
    const count = world.rng() < 0.5 ? 1 : 2;
    for (let n = 0; n < count && planted.length > 0; n += 1) {
      const pick = randomInt(world.rng, 0, planted.length - 1);
      planted[pick].plot.pest = true;
      planted.splice(pick, 1);
    }
  }
  return true;
}

/** The stage a plot's crop shows, or -1 for an empty bed. */
export function plotStage(plot) {
  if (plot.crop === null) return -1;
  return cropStage(CROPS[plot.crop], plot.growth);
}

/** True when the plot holds a crop ready to pick. */
export function plotRipe(plot) {
  if (plot.crop === null) return false;
  return isRipe(CROPS[plot.crop], plot.growth);
}

/** The rank title for a final coins-earned total. Ranks are ordered best
 *  first in config, so the first threshold the total reaches wins. */
export function rankFor(earned) {
  for (const rank of RANKS) {
    if (earned >= rank.min) return rank.title;
  }
  return 'Seedling Gardener';
}

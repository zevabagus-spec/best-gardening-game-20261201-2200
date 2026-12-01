// Crop growth rules: what stage a planted crop shows, how fast it grows, and
// when it withers. Pure functions over a plot and the season — no DOM, no
// drawing — so the world tests exercise exactly the rules the player sees.
import { CROPS, WITHER_DRY_DAYS } from './config.js';

/** Growth stages a crop passes through, in order. */
export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_GROWING = 2;
export const STAGE_MATURE = 3;
export const STAGE_RIPE = 4;

/** The stage a crop shows from its growth points and the points it needs. */
export function cropStage(crop, growth) {
  if (growth >= crop.growthNeeded) return STAGE_RIPE;
  if (growth >= crop.growthNeeded - 1) return STAGE_MATURE;
  if (growth >= Math.ceil(crop.growthNeeded / 2)) return STAGE_GROWING;
  if (growth >= 1) return STAGE_SPROUT;
  return STAGE_SEED;
}

/** True when the crop is ready to pick. */
export function isRipe(crop, growth) {
  return growth >= crop.growthNeeded;
}

/** Growth points a plot gains at one day-end: one for being watered, one more
 *  when the crop is the season's star, one more on fertile (composted) soil. */
export function growthGain(plot, seasonIndex, fertile) {
  if (plot.moisture <= 0) return 0;
  let gain = 1;
  const crop = CROPS[plot.crop];
  if (crop && crop.starSeason === seasonIndex) gain += 1;
  if (fertile) gain += 1;
  return gain;
}

/** True when a planted, unwatered plot has been dry long enough to wither. */
export function shouldWither(plot) {
  return plot.crop !== null && plot.moisture <= 0 && plot.dryDays >= WITHER_DRY_DAYS;
}

/** The price of one seed packet, or null for an unknown crop id. */
export function seedPrice(cropId) {
  const crop = CROPS[cropId];
  return crop ? crop.seed : null;
}

/** What one ripe crop sells for, or 0 for an unknown crop id. */
export function sellPrice(cropId) {
  const crop = CROPS[cropId];
  return crop ? crop.sell : 0;
}

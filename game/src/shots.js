// Deterministic screenshot staging: ?shot=start|play|harvest|end (with
// &seed=N) arranges a fixed garden instead of running the loop, paints it
// twice and sets window.__shotReady. The shots are real renders of the game's
// own code — the same world, renderer and rules as play.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createWorld } from './world.js';

/** Plant a crop on a plot and force its growth points (a staged garden). */
function stagePlot(world, plot, cropId, growth, moisture, fertile = false) {
  const p = world.plots[plot];
  p.crop = cropId;
  p.growth = growth;
  p.moisture = moisture;
  p.dryDays = 0;
  p.fertile = fertile;
  p.withered = false;
  p.pest = false;
}

/** The staged scene for a shot name: the screen to paint and a world to
 *  paint it from. Unknown names fall back to the title scene. */
export function stageShot(name, rng) {
  const world = createWorld(rng);
  if (name === 'start') {
    // Title over a young spring garden: a little of everything growing.
    stagePlot(world, 0, 'sunpetal', 1, 2);
    stagePlot(world, 1, 'sunpetal', 2, 2);
    stagePlot(world, 2, 'carrot', 1, 1);
    stagePlot(world, 3, 'carrot', 2, 2);
    stagePlot(world, 6, 'melon', 2, 2);
    stagePlot(world, 7, 'sunpetal', 0, 1);
    stagePlot(world, 8, 'frostberry', 1, 2);
    stagePlot(world, 13, 'carrot', 3, 2);
    world.day = 2;
    world.coins = 30;
    world.earned = 6;
    world.harvests = 1;
    return { world, screen: SCREEN_TITLE };
  }
  if (name === 'harvest') {
    // A rich autumn morning: ripe melons and carrots, basket full of pickings.
    world.day = 10;
    stagePlot(world, 0, 'melon', 4, 1);
    stagePlot(world, 1, 'melon', 4, 2);
    stagePlot(world, 2, 'carrot', 3, 2);
    stagePlot(world, 3, 'carrot', 3, 1);
    stagePlot(world, 4, 'sunpetal', 2, 2);
    stagePlot(world, 6, 'melon', 3, 2);
    stagePlot(world, 7, 'frostberry', 2, 1);
    stagePlot(world, 8, 'carrot', 2, 2);
    stagePlot(world, 9, 'sunpetal', 1, 2);
    stagePlot(world, 12, 'melon', 4, 1);
    stagePlot(world, 14, 'carrot', 3, 2, true);
    world.coins = 186;
    world.earned = 162;
    world.harvests = 14;
    world.bestDay = 40;
    world.dayEarned = 0;
    return { world, screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // The year is over: final tally on the game-over screen.
    world.day = 16;
    world.over = true;
    world.coins = 512;
    world.earned = 512;
    world.harvests = 41;
    world.bestDay = 58;
    stagePlot(world, 0, 'frostberry', 3, 0);
    stagePlot(world, 5, 'sunpetal', 2, 0);
    return { world, screen: SCREEN_OVER };
  }
  // 'play' (the cover): a busy summer day 6 — beds at every stage, the
  // gardener mid-water with the can in hand, moisture showing, one pest to
  // shoo, and the full HUD: coins, calendar, inventory, tools.
  world.day = 6;
  stagePlot(world, 0, 'sunpetal', 0, 2);
  stagePlot(world, 1, 'sunpetal', 1, 2);
  stagePlot(world, 2, 'sunpetal', 2, 1);
  stagePlot(world, 3, 'carrot', 1, 2);
  stagePlot(world, 4, 'carrot', 2, 2);
  stagePlot(world, 5, 'carrot', 3, 1);
  stagePlot(world, 6, 'melon', 1, 2);
  stagePlot(world, 7, 'melon', 2, 2);
  stagePlot(world, 8, 'melon', 3, 1);
  stagePlot(world, 9, 'frostberry', 1, 2);
  stagePlot(world, 10, 'frostberry', 2, 1);
  stagePlot(world, 12, 'sunpetal', 2, 2, true);
  stagePlot(world, 13, 'carrot', 2, 2);
  stagePlot(world, 14, 'melon', 4, 2);
  stagePlot(world, 15, 'carrot', 3, 2);
  world.plots[9].pest = true;
  world.coins = 74;
  world.earned = 50;
  world.harvests = 5;
  world.bestDay = 24;
  world.energy = 11;
  return { world, screen: SCREEN_PLAY };
}


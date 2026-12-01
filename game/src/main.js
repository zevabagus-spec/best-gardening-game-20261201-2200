// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and game over.
//
// ?seed=N fixes the pest pattern. ?shot=start|play|harvest|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, CROP_ORDER, STEP, TOOL_HARVEST, TOOL_PLANT, TOOL_SHOVEL, TOOL_WATER, VIEW_H, VIEW_W } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createInput, plotCentre } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import {
  createWorld,
  endDay,
  harvestPlot,
  plantSeed,
  rankFor,
  shooPest,
  shovelPlot,
  waterPlot,
} from './world.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;
/** How long a floating "+12c" text and an error toast stay on screen. */
const FLOAT_LIFE = 1.2;
const TOAST_LIFE = 2.2;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const audio = createAudio();
const input = createInput(canvas);
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

/** The clickable rectangles of the bottom bar: seed cards, tool buttons and End Day. */
function bottomHit(x, y) {
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const bx = 128 + i * 158;
    if (x >= bx && x < bx + 148 && y >= 566 && y < 644) return { type: 'seed', crop: CROP_ORDER[i] };
  }
  const tools = [TOOL_WATER, TOOL_HARVEST, TOOL_SHOVEL];
  for (let i = 0; i < tools.length; i += 1) {
    const bx = 800 + i * 118;
    if (x >= bx && x < bx + 108 && y >= 566 && y < 644) return { type: 'tool', tool: tools[i] };
  }
  if (x >= 1064 && x < 1152 && y >= 664 && y < 708) return { type: 'endday' };
  return null;
}

function runShot(name) {
  const scene = stageShot(name, createRandom(seed));
  const view = {
    world: scene.world,
    screen: scene.screen,
    tool: name === 'play' || name === 'harvest' ? TOOL_WATER : TOOL_PLANT,
    selectedCrop: 'carrot',
    hoverPlot: name === 'play' ? 8 : name === 'harvest' ? 0 : -1,
    cursorPlot: 0,
    useKeyboardCursor: false,
    floats: name === 'harvest' ? [{ x: 300, y: 300, text: '+20c', color: '#ffd23e', age: 0.3, life: FLOAT_LIFE }] : [],
    toast: null,
    muted: false,
    best: 512,
    rankTitle: rankFor(scene.world.earned),
    time: 1.2,
  };
  let painted = 0;
  function paint() {
    renderer.draw(scene.world, view);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const world = createWorld(createRandom(seed));
  let screen = SCREEN_TITLE;
  let best = readBest();
  let tool = TOOL_PLANT;
  let selectedCrop = 'sunpetal';
  let floats = [];
  let toast = null;
  let toastAge = 0;
  let time = 0;
  let accumulator = 0;
  let last = performance.now();

  function showToast(text) {
    toast = { text };
    toastAge = 0;
    status.textContent = text;
  }

  function addFloat(x, y, text, color) {
    floats.push({ x, y, text, color, age: 0, life: FLOAT_LIFE });
  }

  /** Apply the current tool to a plot, with sound and floating feedback. */
  function applyTo(plotIndex) {
    const plot = world.plots[plotIndex];
    if (!plot) return;
    if (plot.pest) {
      if (shooPest(world, plotIndex)) {
        audio.shoo();
        const c = plotCentre(plotIndex);
        addFloat(c.x, c.y - 30, 'Shooed!', '#ffffff');
      }
      return;
    }
    if (tool === TOOL_PLANT) {
      const before = world.coins;
      if (plantSeed(world, plotIndex, selectedCrop)) {
        audio.plant();
        if (world.coins < before) {
          const c = plotCentre(plotIndex);
          addFloat(c.x, c.y - 30, `-${before - world.coins}c`, '#ff8a7a');
        }
      } else {
        audio.error();
        showToast(world.lastError);
      }
    } else if (tool === TOOL_WATER) {
      if (waterPlot(world, plotIndex)) audio.water();
    } else if (tool === TOOL_HARVEST) {
      const before = world.coins;
      if (harvestPlot(world, plotIndex)) {
        audio.harvest();
        audio.coin();
        const c = plotCentre(plotIndex);
        addFloat(c.x, c.y - 30, `+${world.coins - before}c`, '#ffd23e');
      }
    } else if (tool === TOOL_SHOVEL) {
      if (shovelPlot(world, plotIndex)) audio.plant();
    }
  }

  function doEndDay() {
    if (world.over) return;
    const before = world.day;
    endDay(world);
    audio.dayEnd();
    if (world.over) {
      screen = SCREEN_OVER;
      if (world.earned > best) {
        best = world.earned;
        saveBest(best);
      }
      status.textContent = `Year over: ${world.earned} coins, ${rankFor(world.earned)}.`;
    } else {
      showToast(`Day ${before} done — the garden grows while you sleep.`);
    }
  }

  function handlePress(press) {
    if (press.type === 'mute') {
      const muted = audio.toggleMute();
      showToast(muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    if (screen === SCREEN_TITLE) {
      if (press.type === 'apply' || press.type === 'plot' || press.type === 'point') {
        audio.unlock();
        screen = SCREEN_PLAY;
        status.textContent = 'Plant seeds, water the beds, pick what ripens.';
      }
      return;
    }
    if (screen === SCREEN_OVER) {
      if (press.type === 'restart') restart();
      return;
    }
    if (press.type === 'pause') {
      screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
      return;
    }
    if (screen === SCREEN_PAUSED) return;
    if (press.type === 'endday') {
      doEndDay();
      return;
    }
    if (press.type === 'key') {
      const n = Number.parseInt(press.key, 10);
      if (n >= 1 && n <= 4) {
        selectedCrop = CROP_ORDER[n - 1];
        tool = TOOL_PLANT;
      } else if (press.key === '5') tool = TOOL_WATER;
      else if (press.key === '6') tool = TOOL_HARVEST;
      else if (press.key === '7') tool = TOOL_SHOVEL;
      return;
    }
    if (press.type === 'apply') {
      applyTo(input.activePlot());
      return;
    }
    if (press.type === 'plot') {
      applyTo(press.plot);
      return;
    }
    if (press.type === 'point') {
      const hit = bottomHit(press.x, press.y);
      if (!hit) return;
      if (hit.type === 'seed') {
        selectedCrop = hit.crop;
        tool = TOOL_PLANT;
      } else if (hit.type === 'tool') {
        tool = hit.tool;
      } else if (hit.type === 'endday') {
        doEndDay();
      }
    }
  }

  function restart() {
    const fresh = createWorld(createRandom(Math.floor(Math.random() * 4294967296)));
    world.plots = fresh.plots;
    world.coins = fresh.coins;
    world.earned = 0;
    world.day = 1;
    world.energy = fresh.energy;
    world.seeds = fresh.seeds;
    world.harvests = 0;
    world.bestDay = 0;
    world.dayEarned = 0;
    world.dayHarvests = 0;
    world.over = false;
    world.events = [];
    world.lastError = '';
    floats = [];
    toast = null;
    screen = SCREEN_PLAY;
    status.textContent = 'A new year, a fresh garden.';
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      time += STEP;
      if (toast) {
        toastAge += STEP;
        if (toastAge > TOAST_LIFE) toast = null;
      }
      for (const f of floats) f.age += STEP;
      floats = floats.filter((f) => f.age < f.life);
    }
    for (const press of input.takePresses()) handlePress(press);
    const view = {
      world,
      screen,
      tool,
      selectedCrop,
      hoverPlot: input.state.hoverPlot,
      cursorPlot: input.state.cursorPlot,
      useKeyboardCursor: input.state.useKeyboardCursor,
      floats,
      toast,
      muted: audio.isMuted(),
      best,
      rankTitle: rankFor(world.earned),
      time,
    };
    renderer.draw(world, view);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) last = performance.now();
  });
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

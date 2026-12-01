// Keyboard and mouse input for the garden: the mouse hovers and clicks plots,
// the keyboard moves a cursor with WASD or arrows and applies the tool with
// Space or Enter. Number keys pick a seed or a tool; E ends the day, P pauses,
// M mutes. No game rules live here — this only reports what the player did.
import { GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, PLOT_H, PLOT_W, TOOL_HARVEST, TOOL_PLANT, TOOL_SHOVEL, TOOL_WATER } from './config.js';

export const ACTION_NONE = 0;
export const ACTION_APPLY = 1;
export const ACTION_END_DAY = 2;
export const ACTION_PAUSE = 3;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 5;
export const ACTION_CONFIRM = 6;

/** The plot under a canvas point, or -1 when the point is not on a bed. */
export function plotAt(x, y) {
  const col = Math.floor((x - GRID_X) / PLOT_W);
  const row = Math.floor((y - GRID_Y) / PLOT_H);
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return -1;
  return row * GRID_COLS + col;
}

/** The centre of a plot in canvas pixels, for drawing the gardener there. */
export function plotCentre(plotIndex) {
  const col = plotIndex % GRID_COLS;
  const row = Math.floor(plotIndex / GRID_COLS);
  return { x: GRID_X + col * PLOT_W + PLOT_W / 2, y: GRID_Y + row * PLOT_H + PLOT_H / 2 };
}

export function createInput(canvas) {
  const state = {
    mouse: { x: -1, y: -1, inside: false },
    hoverPlot: -1,
    cursorPlot: 0,
    useKeyboardCursor: false,
    pressed: [],
    released: [],
    keys: new Set(),
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
    state.mouse.inside = true;
    state.hoverPlot = plotAt(point.x, point.y);
    state.useKeyboardCursor = false;
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    state.hoverPlot = -1;
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const point = canvasPoint(event);
    const plot = plotAt(point.x, point.y);
    if (plot >= 0) state.pressed.push({ type: 'plot', plot });
    else state.pressed.push({ type: 'point', x: point.x, y: point.y });
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault();
    }
    state.keys.add(key);
    if (key === 'arrowup' || key === 'w') moveCursor(0, -1);
    else if (key === 'arrowdown' || key === 's') moveCursor(0, 1);
    else if (key === 'arrowleft' || key === 'a') moveCursor(-1, 0);
    else if (key === 'arrowright' || key === 'd') moveCursor(1, 0);
    else if (key === ' ' || key === 'enter') state.pressed.push({ type: 'apply' });
    else if (key === 'e') state.pressed.push({ type: 'endday' });
    else if (key === 'p' || key === 'escape') state.pressed.push({ type: 'pause' });
    else if (key === 'm') state.pressed.push({ type: 'mute' });
    else if (key === 'r') state.pressed.push({ type: 'restart' });
    else if (key >= '1' && key <= '7') state.pressed.push({ type: 'key', key });
  });
  window.addEventListener('keyup', (event) => {
    state.keys.delete(event.key.toLowerCase());
  });

  function moveCursor(dx, dy) {
    const col = state.cursorPlot % GRID_COLS;
    const row = Math.floor(state.cursorPlot / GRID_COLS);
    const nextCol = Math.min(GRID_COLS - 1, Math.max(0, col + dx));
    const nextRow = Math.min(GRID_ROWS - 1, Math.max(0, row + dy));
    state.cursorPlot = nextRow * GRID_COLS + nextCol;
    state.useKeyboardCursor = true;
  }

  return {
    state,
    /** The plot the player is pointing at, keyboard cursor or mouse hover. */
    activePlot() {
      if (state.useKeyboardCursor) return state.cursorPlot;
      return state.hoverPlot;
    },
    /** Drain and return the presses since the last frame. Key presses ride
     *  in the same list as clicks (type 'key'), so the caller handles both. */
    takePresses() {
      const out = state.pressed;
      state.pressed = [];
      return out;
    },
  };
}

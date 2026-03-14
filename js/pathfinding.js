/**
 * pathfinding.js — Pathfinding Visualizer (BFS & DFS)
 * Interactive grid with wall drawing, start/end placement
 */

'use strict';

// ===== GRID CONFIG =====
const ROWS = 20;
const COLS = 40;

// Cell types
const CELL = { EMPTY: 0, WALL: 1, START: 2, END: 3, VISITED: 4, PATH: 5, FRONTIER: 6 };

// ===== STATE =====
const state = {
  grid: [],
  startCell: { r: 10, c: 5 },
  endCell: { r: 10, c: 35 },
  running: false,
  stopFlag: false,
  algorithm: 'bfs',
  drawMode: 'wall',
  mouseDown: false,
  drawingWall: null, // true=placing wall, false=removing wall
  visitedCount: 0,
  operations: 0,
};

// ===== INIT GRID =====
function initGrid() {
  state.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(CELL.EMPTY));
  state.grid[state.startCell.r][state.startCell.c] = CELL.START;
  state.grid[state.endCell.r][state.endCell.c] = CELL.END;
}

// ===== BUILD DOM GRID =====
function buildGridDOM() {
  const container = document.getElementById('pathfinding-grid');
  container.innerHTML = '';
  container.style.gridTemplateColumns = `repeat(${COLS}, 28px)`;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'grid-cell';
      cell.dataset.r = r;
      cell.dataset.c = c;

      cell.addEventListener('mousedown', (e) => {
        e.preventDefault();
        if (state.running) return;
        state.mouseDown = true;
        handleCellInteraction(r, c, true);
      });

      cell.addEventListener('mouseenter', () => {
        if (!state.mouseDown || state.running) return;
        handleCellInteraction(r, c, false);
      });

      container.appendChild(cell);
    }
  }

  document.addEventListener('mouseup', () => { state.mouseDown = false; state.drawingWall = null; });
  renderGrid();
}

// ===== CELL INTERACTION =====
function handleCellInteraction(r, c, isClick) {
  const isStart = r === state.startCell.r && c === state.startCell.c;
  const isEnd = r === state.endCell.r && c === state.endCell.c;

  if (state.drawMode === 'start') {
    if (isEnd) return;
    state.grid[state.startCell.r][state.startCell.c] = CELL.EMPTY;
    state.startCell = { r, c };
    state.grid[r][c] = CELL.START;
    renderGrid();
    return;
  }

  if (state.drawMode === 'end') {
    if (isStart) return;
    state.grid[state.endCell.r][state.endCell.c] = CELL.EMPTY;
    state.endCell = { r, c };
    state.grid[r][c] = CELL.END;
    renderGrid();
    return;
  }

  // Wall mode
  if (isStart || isEnd) return;

  if (isClick) {
    // Determine if we're adding or removing walls
    state.drawingWall = state.grid[r][c] !== CELL.WALL;
  }

  if (state.drawingWall === null) return;

  if (state.drawingWall) {
    state.grid[r][c] = CELL.WALL;
  } else {
    if (state.grid[r][c] === CELL.WALL) state.grid[r][c] = CELL.EMPTY;
  }

  renderGrid();
}

// ===== RENDER GRID =====
function renderGrid() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cellEl = document.querySelector(`[data-r="${r}"][data-c="${c}"]`);
      if (!cellEl) continue;
      const val = state.grid[r][c];
      cellEl.className = 'grid-cell';
      if (val === CELL.WALL)     cellEl.classList.add('wall');
      if (val === CELL.START)    cellEl.classList.add('start');
      if (val === CELL.END)      cellEl.classList.add('end');
      if (val === CELL.VISITED)  cellEl.classList.add('visited');
      if (val === CELL.PATH)     cellEl.classList.add('path');
      if (val === CELL.FRONTIER) cellEl.classList.add('frontier');

      // Icons
      if (val === CELL.START) cellEl.textContent = '▶';
      else if (val === CELL.END) cellEl.textContent = '◉';
      else cellEl.textContent = '';
    }
  }
}

// ===== CLEAR FUNCTIONS =====
function clearPath() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (state.grid[r][c] === CELL.VISITED || state.grid[r][c] === CELL.PATH || state.grid[r][c] === CELL.FRONTIER) {
        state.grid[r][c] = CELL.EMPTY;
      }
    }
  }
  state.visitedCount = 0;
  state.operations = 0;
  updateStat('visited-count', 0);
  updateStat('path-length', '—');
  updateStat('operations', 0);
  renderGrid();
}

function clearAll() {
  initGrid();
  clearPath();
  renderGrid();
}

// ===== NEIGHBORS =====
function getNeighbors(r, c) {
  const dirs = [[-1,0],[1,0],[0,-1],[0,1]]; // up, down, left, right
  const neighbors = [];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && state.grid[nr][nc] !== CELL.WALL) {
      neighbors.push([nr, nc]);
    }
  }
  return neighbors;
}

// ===== SPEED =====
function getDelay() {
  return speedToDelay(parseInt(document.getElementById('speed-slider').value));
}

// ===== BFS =====
async function runBFS() {
  const { r: sr, c: sc } = state.startCell;
  const { r: er, c: ec } = state.endCell;

  const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
  const parent = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  const queue = [[sr, sc]];
  visited[sr][sc] = true;

  while (queue.length > 0 && !state.stopFlag) {
    const [r, c] = queue.shift();

    if (r !== sr && r !== er || c !== sc && c !== ec) {
      // Mark visited (but not start/end)
    }

    state.operations++;
    updateStat('operations', state.operations);

    if (r === er && c === ec) {
      // Found! Reconstruct path
      await drawPath(parent, er, ec);
      return true;
    }

    const neighbors = getNeighbors(r, c);
    for (const [nr, nc] of neighbors) {
      if (!visited[nr][nc]) {
        visited[nr][nc] = true;
        parent[nr][nc] = [r, c];

        const cellType = state.grid[nr][nc];
        if (cellType !== CELL.END) {
          state.grid[nr][nc] = CELL.FRONTIER;
        }
        queue.push([nr, nc]);
      }
    }

    // Mark current as visited (unless start)
    if (!(r === sr && c === sc)) {
      const cellType = state.grid[r][c];
      if (cellType !== CELL.END && cellType !== CELL.START) {
        state.grid[r][c] = CELL.VISITED;
      }
    }

    state.visitedCount++;
    updateStat('visited-count', state.visitedCount);
    renderGrid();
    await sleep(getDelay() / 2);
  }
  return false;
}

// ===== DFS =====
async function runDFS() {
  const { r: sr, c: sc } = state.startCell;
  const { r: er, c: ec } = state.endCell;

  const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
  const parent = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

  const found = await dfsHelper(sr, sc, er, ec, visited, parent);
  if (found) {
    await drawPath(parent, er, ec);
    return true;
  }
  return false;
}

async function dfsHelper(r, c, er, ec, visited, parent) {
  if (state.stopFlag) return false;
  visited[r][c] = true;

  if (r === er && c === ec) return true;

  state.operations++;
  updateStat('operations', state.operations);

  const neighbors = getNeighbors(r, c);
  for (const [nr, nc] of neighbors) {
    if (!visited[nr][nc]) {
      parent[nr][nc] = [r, c];

      const { r: sr, c: sc } = state.startCell;
      if (!(r === sr && c === sc)) {
        state.grid[r][c] = CELL.VISITED;
      }
      state.grid[nr][nc] === CELL.EMPTY && (state.grid[nr][nc] = CELL.FRONTIER);

      state.visitedCount++;
      updateStat('visited-count', state.visitedCount);
      renderGrid();
      await sleep(getDelay() / 2);

      if (await dfsHelper(nr, nc, er, ec, visited, parent)) return true;
    }
  }
  return false;
}

// ===== DRAW PATH =====
async function drawPath(parent, er, ec) {
  let curr = [er, ec];
  const path = [];

  while (curr) {
    path.unshift(curr);
    curr = parent[curr[0]][curr[1]];
  }

  let pathLen = 0;
  for (const [r, c] of path) {
    if (state.stopFlag) return;
    const { r: sr, c: sc } = state.startCell;
    const { r: er2, c: ec2 } = state.endCell;
    if (!(r === sr && c === sc) && !(r === er2 && c === ec2)) {
      state.grid[r][c] = CELL.PATH;
      pathLen++;
    }
    renderGrid();
    await sleep(getDelay());
  }
  updateStat('path-length', pathLen);
}

// ===== RUN ALGORITHM =====
async function runAlgorithm() {
  clearPath();
  state.running = true;
  state.stopFlag = false;
  state.visitedCount = 0;
  state.operations = 0;

  document.getElementById('run-btn').disabled = true;
  setStatus('status-msg', `⚡ Running ${state.algorithm.toUpperCase()}...`, '');

  let found = false;
  if (state.algorithm === 'bfs') {
    found = await runBFS();
  } else {
    found = await runDFS();
  }

  state.running = false;
  document.getElementById('run-btn').disabled = false;

  if (state.stopFlag) return;

  if (found) {
    setStatus('status-msg', `✅ Path found! ${state.visitedCount} nodes visited`, 'success');
  } else {
    setStatus('status-msg', `❌ No path found! (${state.visitedCount} nodes explored)`, 'error');
    updateStat('path-length', '∞');
  }
}

// ===== EVENT LISTENERS =====
document.getElementById('run-btn').addEventListener('click', () => {
  if (!state.running) runAlgorithm();
});

document.getElementById('clear-path-btn').addEventListener('click', () => {
  if (!state.running) {
    clearPath();
    setStatus('status-msg', 'Path cleared', '');
  }
});

document.getElementById('clear-all-btn').addEventListener('click', () => {
  if (!state.running) {
    state.stopFlag = true;
    setTimeout(() => {
      clearAll();
      setStatus('status-msg', 'Grid cleared', '');
      document.getElementById('run-btn').disabled = false;
    }, 100);
  }
});

document.querySelectorAll('.algo-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    if (state.running) return;
    document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    state.algorithm = this.dataset.algo;

    const timeEl = document.getElementById('time-complexity');
    const optEl = document.getElementById('optimal');
    if (state.algorithm === 'bfs') {
      if (timeEl) timeEl.textContent = 'O(V + E)';
      if (optEl) optEl.textContent = 'Yes (BFS)';
    } else {
      if (timeEl) timeEl.textContent = 'O(V + E)';
      if (optEl) optEl.textContent = 'No (DFS)';
    }
    clearPath();
  });
});

document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    state.drawMode = this.dataset.mode;

    const labels = {
      wall: 'Click/drag to draw walls',
      start: 'Click to move start point',
      end: 'Click to move end point',
    };
    setStatus('status-msg', labels[state.drawMode] || '', '');
  });
});

// ===== INIT =====
initGrid();
buildGridDOM();

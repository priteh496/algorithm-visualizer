/**
 * graph.js — Interactive Graph Traversal Visualizer
 * BFS and DFS on user-built graphs
 */

'use strict';

// ===== STATE =====
const state = {
  nodes: [],      // { id, x, y, label, color, visited }
  edges: [],      // { from, to }
  nextId: 0,
  mode: 'node',   // 'node' | 'edge' | 'delete'
  algorithm: 'bfs',
  running: false,
  selectedNode: null,   // for edge creation: first node
  draggingNode: null,
  dragOffsetX: 0,
  dragOffsetY: 0,
  visitedCount: 0,
};

// ===== NODE COLORS =====
const NODE_COLORS = {
  default: '#00f5d4',
  visited: '#7c3aed',
  current: '#fbbf24',
  start:   '#22c55e',
};

// ===== CANVAS =====
const canvas = document.getElementById('graph-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = 500;
}

// ===== DRAW =====
function draw() {
  resizeCanvas();
  const W = canvas.width;
  const H = canvas.height;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0f0f1a';
  ctx.fillRect(0, 0, W, H);

  // Grid dots
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let x = 20; x < W; x += 40) {
    for (let y = 20; y < H; y += 40) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw edges
  for (const edge of state.edges) {
    const from = state.nodes.find(n => n.id === edge.from);
    const to   = state.nodes.find(n => n.id === edge.to);
    if (!from || !to) continue;

    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Arrow
    drawArrow(from.x, from.y, to.x, to.y);
  }

  // Highlight selected node for edge mode
  if (state.selectedNode !== null && state.mode === 'edge') {
    const sel = state.nodes.find(n => n.id === state.selectedNode);
    if (sel) {
      ctx.beginPath();
      ctx.arc(sel.x, sel.y, 28, 0, Math.PI * 2);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Draw nodes
  for (const node of state.nodes) {
    const r = 22;

    // Glow
    ctx.shadowColor = node.color || NODE_COLORS.default;
    ctx.shadowBlur = 16;

    // Circle fill
    const grad = ctx.createRadialGradient(node.x - 5, node.y - 5, 0, node.x, node.y, r);
    grad.addColorStop(0, lightenColor(node.color || NODE_COLORS.default));
    grad.addColorStop(1, node.color || NODE_COLORS.default);
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.shadowBlur = 0;

    // Border
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Label
    ctx.fillStyle = '#000';
    ctx.font = 'bold 13px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.label, node.x, node.y);
  }

  updateCounts();
}

function drawArrow(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 50) return;

  const ux = dx / len;
  const uy = dy / len;

  // Arrow tip (stop before node radius=22)
  const tx = x2 - ux * 24;
  const ty = y2 - uy * 24;

  const angle = Math.atan2(dy, dx);
  const arrowSize = 10;

  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx - arrowSize * Math.cos(angle - Math.PI / 6), ty - arrowSize * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(tx - arrowSize * Math.cos(angle + Math.PI / 6), ty - arrowSize * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fill();
}

function lightenColor(hex) {
  // Simple lightening for gradient
  return hex + '99';
}

// ===== UPDATE COUNTS =====
function updateCounts() {
  updateStat('node-count', state.nodes.length);
  updateStat('edge-count', state.edges.length);
  updateStat('visited-count', state.visitedCount);
}

// ===== HIT TEST =====
function hitNode(x, y) {
  for (let i = state.nodes.length - 1; i >= 0; i--) {
    const n = state.nodes[i];
    const dx = x - n.x;
    const dy = y - n.y;
    if (dx * dx + dy * dy <= 22 * 22) return n;
  }
  return null;
}

function hitEdge(x, y) {
  for (const edge of state.edges) {
    const from = state.nodes.find(n => n.id === edge.from);
    const to   = state.nodes.find(n => n.id === edge.to);
    if (!from || !to) continue;
    const dist = pointToSegDist(x, y, from.x, from.y, to.x, to.y);
    if (dist < 8) return edge;
  }
  return null;
}

function pointToSegDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

// ===== CANVAS EVENTS =====
canvas.addEventListener('mousedown', (e) => {
  const { x, y } = getCanvasPos(e);
  const hit = hitNode(x, y);

  if (state.mode === 'node') {
    if (hit) {
      // Start dragging
      state.draggingNode = hit;
      state.dragOffsetX = x - hit.x;
      state.dragOffsetY = y - hit.y;
    } else {
      // Add new node
      addNode(x, y);
    }
  } else if (state.mode === 'edge') {
    if (hit) {
      if (state.selectedNode === null) {
        state.selectedNode = hit.id;
        setStatus('status-msg', `Node ${hit.label} selected — click another node`, '');
      } else {
        if (state.selectedNode !== hit.id) {
          addEdge(state.selectedNode, hit.id);
        }
        state.selectedNode = null;
        setStatus('status-msg', 'Edge added — click a node to start another', '');
      }
      draw();
    }
  } else if (state.mode === 'delete') {
    if (hit) {
      deleteNode(hit.id);
    } else {
      const edge = hitEdge(x, y);
      if (edge) deleteEdge(edge);
    }
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (state.draggingNode && state.mode === 'node') {
    const { x, y } = getCanvasPos(e);
    state.draggingNode.x = clamp(x - state.dragOffsetX, 30, canvas.width - 30);
    state.draggingNode.y = clamp(y - state.dragOffsetY, 30, canvas.height - 30);
    draw();
  }
});

canvas.addEventListener('mouseup', () => {
  state.draggingNode = null;
});

function getCanvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

// ===== ADD / DELETE =====
function addNode(x, y) {
  const label = String.fromCharCode(65 + (state.nextId % 26));
  state.nodes.push({
    id: state.nextId++,
    x, y,
    label,
    color: NODE_COLORS.default,
    visited: false,
  });
  draw();
}

function addEdge(fromId, toId) {
  // Prevent duplicate edges
  const exists = state.edges.some(e => e.from === fromId && e.to === toId);
  if (!exists) {
    state.edges.push({ from: fromId, to: toId });
    draw();
  }
}

function deleteNode(id) {
  state.nodes = state.nodes.filter(n => n.id !== id);
  state.edges = state.edges.filter(e => e.from !== id && e.to !== id);
  if (state.selectedNode === id) state.selectedNode = null;
  draw();
}

function deleteEdge(edge) {
  state.edges = state.edges.filter(e => e !== edge);
  draw();
}

// ===== BUILD ADJACENCY =====
function buildAdj() {
  const adj = {};
  for (const n of state.nodes) adj[n.id] = [];
  for (const e of state.edges) {
    if (adj[e.from]) adj[e.from].push(e.to);
    // Undirected: also add reverse
    if (adj[e.to] !== undefined) adj[e.to].push(e.from);
  }
  return adj;
}

// ===== RESET COLORS =====
function resetColors() {
  for (const n of state.nodes) {
    n.color = NODE_COLORS.default;
    n.visited = false;
  }
  state.visitedCount = 0;
  draw();
}

// ===== TRAVERSAL LOG =====
function logTraversal(msg) {
  const log = document.getElementById('traversal-log');
  if (!log) return;
  log.innerHTML += `<span style="color:var(--accent-cyan)">${msg}</span><br>`;
  log.scrollTop = log.scrollHeight;
}

function clearLog() {
  const log = document.getElementById('traversal-log');
  if (log) log.innerHTML = '';
}

// ===== SPEED =====
function getDelay() {
  return speedToDelay(parseInt(document.getElementById('speed-slider').value)) * 2;
}

// ===== BFS TRAVERSAL =====
async function runBFS() {
  if (state.nodes.length === 0) {
    setStatus('status-msg', '⚠ Add some nodes first', 'error');
    return;
  }

  resetColors();
  clearLog();

  const adj = buildAdj();
  const startNode = state.nodes[0];
  const queue = [startNode.id];
  const visited = new Set([startNode.id]);
  let order = 1;

  startNode.color = NODE_COLORS.start;
  logTraversal(`Start: ${startNode.label}`);
  draw();
  await sleep(getDelay());

  while (queue.length > 0 && !state.stopFlag) {
    const currId = queue.shift();
    const currNode = state.nodes.find(n => n.id === currId);
    if (!currNode) continue;

    currNode.color = NODE_COLORS.current;
    draw();
    await sleep(getDelay());

    currNode.color = NODE_COLORS.visited;
    currNode.visited = true;
    state.visitedCount++;
    logTraversal(`${order++}. Visited: ${currNode.label}`);
    updateStat('visited-count', state.visitedCount);
    draw();
    await sleep(getDelay() / 2);

    for (const neighborId of (adj[currId] || [])) {
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        queue.push(neighborId);
      }
    }
  }

  if (!state.stopFlag) {
    logTraversal(`✅ BFS complete — ${state.visitedCount} nodes visited`);
    setStatus('status-msg', `✅ BFS complete — visited ${state.visitedCount} nodes`, 'success');
  }
}

// ===== DFS TRAVERSAL =====
async function runDFS() {
  if (state.nodes.length === 0) {
    setStatus('status-msg', '⚠ Add some nodes first', 'error');
    return;
  }

  resetColors();
  clearLog();

  const adj = buildAdj();
  const visited = new Set();
  let order = 1;

  const startNode = state.nodes[0];
  startNode.color = NODE_COLORS.start;
  draw();

  async function dfs(nodeId) {
    if (state.stopFlag || visited.has(nodeId)) return;
    visited.add(nodeId);

    const node = state.nodes.find(n => n.id === nodeId);
    if (!node) return;

    node.color = NODE_COLORS.current;
    draw();
    await sleep(getDelay());

    node.color = NODE_COLORS.visited;
    node.visited = true;
    state.visitedCount++;
    logTraversal(`${order++}. Visited: ${node.label}`);
    updateStat('visited-count', state.visitedCount);
    draw();
    await sleep(getDelay() / 2);

    for (const neighborId of (adj[nodeId] || [])) {
      if (!visited.has(neighborId)) await dfs(neighborId);
    }
  }

  await dfs(startNode.id);

  if (!state.stopFlag) {
    logTraversal(`✅ DFS complete — ${state.visitedCount} nodes visited`);
    setStatus('status-msg', `✅ DFS complete — visited ${state.visitedCount} nodes`, 'success');
  }
}

// ===== SAMPLE GRAPH =====
function loadSample() {
  state.nodes = [];
  state.edges = [];
  state.nextId = 0;
  state.selectedNode = null;

  const W = canvas.width;
  const H = canvas.height;
  const cx = W / 2;
  const cy = H / 2;

  const positions = [
    { x: cx,      y: cy - 160 }, // A
    { x: cx - 180, y: cy - 60 }, // B
    { x: cx + 180, y: cy - 60 }, // C
    { x: cx - 100, y: cy + 100 }, // D
    { x: cx + 100, y: cy + 100 }, // E
    { x: cx,       y: cy + 200 }, // F
  ];

  for (const pos of positions) {
    addNode(pos.x, pos.y);
  }

  // Edges: 0-1, 0-2, 1-3, 2-4, 3-5, 4-5, 1-4
  const edgePairs = [[0,1],[0,2],[1,3],[2,4],[3,5],[4,5],[1,4]];
  for (const [f, t] of edgePairs) {
    if (state.nodes[f] && state.nodes[t]) {
      addEdge(state.nodes[f].id, state.nodes[t].id);
    }
  }

  draw();
  setStatus('status-msg', 'Sample graph loaded — run BFS or DFS', '');
}

// ===== EVENT LISTENERS =====
document.getElementById('run-btn').addEventListener('click', async () => {
  if (state.running) return;
  state.running = true;
  state.stopFlag = false;
  document.getElementById('run-btn').disabled = true;

  if (state.algorithm === 'bfs') {
    await runBFS();
  } else {
    await runDFS();
  }

  state.running = false;
  document.getElementById('run-btn').disabled = false;
});

document.getElementById('reset-btn').addEventListener('click', () => {
  state.stopFlag = true;
  state.running = false;
  setTimeout(() => {
    resetColors();
    clearLog();
    state.visitedCount = 0;
    draw();
    setStatus('status-msg', 'Colors reset', '');
    document.getElementById('run-btn').disabled = false;
  }, 100);
});

document.getElementById('clear-btn').addEventListener('click', () => {
  state.stopFlag = true;
  state.running = false;
  setTimeout(() => {
    state.nodes = [];
    state.edges = [];
    state.nextId = 0;
    state.selectedNode = null;
    state.visitedCount = 0;
    clearLog();
    draw();
    setStatus('status-msg', 'Graph cleared — click canvas to add nodes', '');
    document.getElementById('run-btn').disabled = false;
  }, 100);
});

document.getElementById('sample-btn').addEventListener('click', () => {
  if (state.running) return;
  loadSample();
});

document.querySelectorAll('.algo-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    if (state.running) return;
    document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    state.algorithm = this.dataset.algo;

    const stratEl = document.getElementById('strategy');
    if (stratEl) {
      stratEl.textContent = state.algorithm === 'bfs' ? 'Level-by-level (BFS)' : 'Depth-first (DFS)';
    }
  });
});

document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    state.mode = this.dataset.mode;
    state.selectedNode = null;

    const msgs = {
      node: 'Click to add nodes, drag to move',
      edge: 'Click first node, then second to connect',
      delete: 'Click a node or edge to delete it',
    };
    setStatus('status-msg', msgs[state.mode] || '', '');
    draw();
  });
});

window.addEventListener('resize', draw);

// ===== INIT =====
resizeCanvas();
draw();
setStatus('status-msg', 'Click canvas to add nodes, or load a sample graph', '');

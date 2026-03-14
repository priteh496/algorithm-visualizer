/**
 * searching.js — Searching Algorithm Visualizer
 * Algorithms: Linear Search, Binary Search
 */

'use strict';

// ===== STATE =====
const state = {
  array: [],
  colors: [],
  running: false,
  stopFlag: false,
  algorithm: 'linear',
  steps: 0,
  comparisons: 0,
  resultIdx: -1,
};

// ===== CANVAS =====
const canvas = document.getElementById('searching-canvas');
const ctx = canvas.getContext('2d');

// ===== COMPLEXITY =====
const COMPLEXITY = {
  linear: { best: 'O(1)', avg: 'O(n)', worst: 'O(n)', space: 'O(1)', sorted: 'No' },
  binary: { best: 'O(1)', avg: 'O(log n)', worst: 'O(log n)', space: 'O(1)', sorted: 'Yes' },
};
// ===== ALGORITHM EXPLANATIONS =====
      const EXPLANATIONS = {

      linear:{
      title:"Linear Search",
      description:"Linear Search checks each element in the array one by one until the target value is found or the array ends.",
      steps:[
      "Start from the first element",
      "Compare current element with target",
      "If equal → element found",
      "If not equal → move to next element",
      "Repeat until array ends"
      ],
      code:`for i = 0 to n-1
        if arr[i] == target
          return i
      return -1`
      },

      binary:{
      title:"Binary Search",
      description:"Binary Search works on sorted arrays by repeatedly dividing the search range in half until the target is found.",
      steps:[
      "Start with the middle element",
      "If middle equals target → found",
      "If target is greater → search right half",
      "If target is smaller → search left half",
      "Repeat until element is found or range is empty"
      ],
      code:`low = 0
      high = n-1

      while low <= high
        mid = (low + high) / 2

        if arr[mid] == target
            return mid

        if arr[mid] < target
            low = mid + 1
        else
            high = mid - 1`
      }

      };

function updateComplexity(algo) {
  const c = COMPLEXITY[algo];
  document.getElementById('best-case').textContent = c.best;
  document.getElementById('avg-case').textContent = c.avg;
  document.getElementById('worst-case').textContent = c.worst;
  document.getElementById('space-case').textContent = c.space;
  document.getElementById('sorted-case').textContent = c.sorted;
}

// ===== UPDATE ALGORITHM EXPLANATION =====
function updateExplanation(algo){

 const e = EXPLANATIONS[algo]

 document.getElementById("algo-title").textContent = e.title
 document.getElementById("algo-description").textContent = e.description

 const stepsList = document.getElementById("algo-steps")
 stepsList.innerHTML=""

 e.steps.forEach(step=>{
  const li = document.createElement("li")
  li.textContent = step
  stepsList.appendChild(li)
 })

 document.getElementById("algo-code").textContent = e.code
}

// ===== ARRAY GENERATION =====
function generateArray() {
  const n = 40;
  let arr = Array.from({ length: n }, () => randomInt(1, 99));
  // Binary search needs sorted
  if (state.algorithm === 'binary') {
    arr.sort((a, b) => a - b);
  }
  state.array = arr;
  state.colors = Array(n).fill(COLORS.default);
  state.resultIdx = -1;
  resetStats();
  draw();
}

function resetStats() {
  state.steps = 0;
  state.comparisons = 0;
  updateStat('steps', 0);
  updateStat('comparisons', 0);
  updateStat('result-idx', '—');
}

// ===== DRAWING =====
function draw() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  const W = canvas.width;
  const H = canvas.height;
  const n = state.array.length;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0f0f1a';
  ctx.fillRect(0, 0, W, H);

  const pad = 24;
  const gap = 4;
  const barW = Math.max(8, (W - pad * 2 - gap * (n - 1)) / n);
  const maxVal = 99;
  const maxBarH = H - 60;

  for (let i = 0; i < n; i++) {
    const x = pad + i * (barW + gap);
    const barH = Math.floor((state.array[i] / maxVal) * maxBarH);
    const y = H - 30 - barH;

    // Bar
    ctx.fillStyle = state.colors[i];
    roundRect(ctx, x, y, barW, barH, 3);
    ctx.fill();

    // Glow for highlighted
    if (state.colors[i] !== COLORS.default) {
      ctx.shadowColor = state.colors[i];
      ctx.shadowBlur = 12;
      roundRect(ctx, x, y, barW, barH, 3);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Value label
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = `bold ${Math.min(11, barW)}px JetBrains Mono, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(state.array[i], x + barW / 2, H - 10);

    // Index label
    if (barW >= 14) {
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = `9px JetBrains Mono, monospace`;
      ctx.fillText(i, x + barW / 2, y - 6);
    }
  }
}

// ===== SPEED =====
function getDelay() {
  return speedToDelay(parseInt(document.getElementById('speed-slider').value));
}

// ===== LINEAR SEARCH =====
async function linearSearch(target) {
  const a = state.array;
  const n = a.length;

  for (let i = 0; i < n; i++) {
    if (state.stopFlag) return -1;

    state.colors[i] = COLORS.checking;
    draw();
    state.steps++;
    state.comparisons++;
    updateStat('steps', state.steps);
    updateStat('comparisons', state.comparisons);
    await sleep(getDelay());

    if (a[i] === target) {
      state.colors[i] = COLORS.found;
      draw();
      return i;
    }

    state.colors[i] = COLORS.eliminated;
    draw();
  }
  return -1;
}

// ===== BINARY SEARCH =====
async function binarySearch(target) {
  const a = state.array;
  let lo = 0, hi = a.length - 1;

  while (lo <= hi) {
    if (state.stopFlag) return -1;

    // Highlight search range
    for (let k = lo; k <= hi; k++) state.colors[k] = COLORS.range;
    // Dim out-of-range
    for (let k = 0; k < lo; k++) state.colors[k] = COLORS.eliminated;
    for (let k = hi + 1; k < a.length; k++) state.colors[k] = COLORS.eliminated;

    const mid = Math.floor((lo + hi) / 2);
    state.colors[mid] = COLORS.checking;
    draw();

    state.steps++;
    state.comparisons++;
    updateStat('steps', state.steps);
    updateStat('comparisons', state.comparisons);
    await sleep(getDelay());

    if (a[mid] === target) {
      state.colors[mid] = COLORS.found;
      draw();
      return mid;
    } else if (a[mid] < target) {
      state.colors[mid] = COLORS.eliminated;
      lo = mid + 1;
    } else {
      state.colors[mid] = COLORS.eliminated;
      hi = mid - 1;
    }
  }
  return -1;
}

// ===== RUN SEARCH =====
async function runSearch() {
  const targetStr = document.getElementById('target-input').value.trim();
  const target = parseInt(targetStr);

  if (isNaN(target)) {
    setStatus('status-msg', '⚠ Please enter a valid number', 'error');
    return;
  }

  // For binary search ensure array is sorted
  if (state.algorithm === 'binary') {
    state.array.sort((a, b) => a - b);
  }

  state.running = true;
  state.stopFlag = false;
  state.colors.fill(COLORS.default);
  resetStats();
  draw();

  document.getElementById('search-btn').disabled = true;
  setStatus('status-msg', `🔍 Searching for ${target}...`, '');

  let result = -1;
  if (state.algorithm === 'linear') {
    result = await linearSearch(target);
  } else {
    result = await binarySearch(target);
  }

  state.running = false;
  document.getElementById('search-btn').disabled = false;

  if (state.stopFlag) return;

  state.resultIdx = result;
  updateStat('result-idx', result === -1 ? 'Not found' : result);

  if (result !== -1) {
    setStatus('status-msg', `✅ Found ${target} at index ${result}! (${state.steps} steps)`, 'success');
  } else {
    setStatus('status-msg', `❌ ${target} not found in array (${state.steps} steps)`, 'error');
  }
}

// ===== RESET =====
function reset() {
  state.stopFlag = true;
  state.running = false;
  setTimeout(() => {
    generateArray();
    setStatus('status-msg', 'Enter a target and search', '');
    document.getElementById('search-btn').disabled = false;
    document.getElementById('target-input').value = '';
  }, 100);
}

// ===== EVENT LISTENERS =====
document.getElementById('search-btn').addEventListener('click', () => {
  if (!state.running) runSearch();
});

document.getElementById('reset-btn').addEventListener('click', reset);

document.getElementById('generate-btn').addEventListener('click', () => {
  if (!state.running) generateArray();
});

document.getElementById('target-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !state.running) runSearch();
});

document.querySelectorAll('.algo-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    if (state.running) return;
    document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
   state.algorithm = this.dataset.algo;
    updateComplexity(state.algorithm);
    updateExplanation(state.algorithm);
    generateArray();
    setStatus('status-msg', state.algorithm === 'binary' ? 'Array sorted for binary search' : 'Enter a target and search', '');
  });
});

window.addEventListener('resize', () => { if (!state.running) draw(); });

// ===== INIT =====
updateComplexity('linear');
updateExplanation('linear');
generateArray();

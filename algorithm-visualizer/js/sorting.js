/**
 * sorting.js — Sorting Algorithm Visualizer
 * Algorithms: Bubble, Selection, Insertion, Merge, Quick Sort
 */

'use strict';

// ===== STATE =====
const state = {
  array: [],
  colors: [],
  running: false,
  paused: false,
  stopFlag: false,
  algorithm: 'bubble',
  comparisons: 0,
  swaps: 0,
  operations: 0,
};

// ===== CANVAS SETUP =====
const canvas = document.getElementById('sorting-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  // height set in HTML
}

// ===== COMPLEXITY DATA =====
const COMPLEXITY = {
  bubble:    { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes' },
  selection: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'No' },
  insertion: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes' },
  merge:     { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'Yes' },
  quick:     { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: 'No' },
};

// ===== ALGORITHM EXPLANATIONS =====
const EXPLANATIONS = {

bubble:{
title:"Bubble Sort",
description:"Bubble Sort repeatedly compares adjacent elements and swaps them if they are in the wrong order. Larger elements gradually move to the end of the array.",
steps:[
"Compare adjacent elements",
"If the first element is greater than the second, swap them",
"Move to the next pair",
"Repeat passes until no swaps occur"
],
code:`for i = 0 to n-1
  for j = 0 to n-i-1
    if arr[j] > arr[j+1]
       swap(arr[j],arr[j+1])`
},

selection:{
title:"Selection Sort",
description:"Selection Sort finds the smallest element from the unsorted portion and places it at the beginning.",
steps:[
"Find minimum element in array",
"Swap with first unsorted position",
"Move sorted boundary forward",
"Repeat until sorted"
],
code:`for i = 0 to n-1
  min = i
  for j = i+1 to n
    if arr[j] < arr[min]
      min = j
  swap(arr[i],arr[min])`
},

insertion:{
title:"Insertion Sort",
description:"Insertion Sort builds the sorted array one element at a time by inserting elements into their correct position.",
steps:[
"Take next element",
"Compare with previous values",
"Shift larger elements right",
"Insert value in correct position"
],
code:`for i = 1 to n
 key = arr[i]
 j = i-1
 while j>=0 and arr[j]>key
   arr[j+1]=arr[j]
   j--
 arr[j+1]=key`
},

merge:{
title:"Merge Sort",
description:"Merge Sort divides the array into halves, recursively sorts them, and merges them back together.",
steps:[
"Divide array into halves",
"Recursively sort halves",
"Merge sorted halves"
],
code:`mergeSort(arr):
 split array
 mergeSort(left)
 mergeSort(right)
 merge(left,right)`
},

quick:{
title:"Quick Sort",
description:"Quick Sort selects a pivot and partitions the array so smaller values go left and larger values go right.",
steps:[
"Choose pivot",
"Partition array",
"Sort left side",
"Sort right side"
],
code:`quickSort(arr):
 choose pivot
 partition array
 quickSort(left)
 quickSort(right)`
}

};

function updateComplexity(algo) {
  const c = COMPLEXITY[algo];
  document.getElementById('best-case').textContent = c.best;
  document.getElementById('avg-case').textContent = c.avg;
  document.getElementById('worst-case').textContent = c.worst;
  document.getElementById('space-case').textContent = c.space;
  document.getElementById('stable-case').textContent = c.stable;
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
function getSize() {
  return parseInt(document.getElementById('size-slider').value);
}

function generateArray() {
  const n = getSize();
  state.array = Array.from({ length: n }, () => randomInt(10, 420));
  state.colors = Array(n).fill(COLORS.default);
  resetStats();
  draw();
}

function resetStats() {
  state.comparisons = 0;
  state.swaps = 0;
  state.operations = 0;
  updateStat('comparisons', 0);
  updateStat('swaps', 0);
  updateStat('operations', 0);
}

// ===== DRAWING =====
function draw() {
  resizeCanvas();
  const W = canvas.width;
  const H = canvas.height;
  const n = state.array.length;

  ctx.clearRect(0, 0, W, H);

  // Dark background
  ctx.fillStyle = '#0f0f1a';
  ctx.fillRect(0, 0, W, H);

  const gap = 1;
  const barW = Math.max(1, (W - gap * (n - 1)) / n);
  const maxVal = Math.max(...state.array, 1);

  for (let i = 0; i < n; i++) {
    const x = i * (barW + gap);
    const barH = Math.floor((state.array[i] / maxVal) * (H - 20));
    const y = H - barH;

    // Bar fill
    ctx.fillStyle = state.colors[i];
    roundRect(ctx, x, y, barW, barH, Math.min(3, barW / 3));
    ctx.fill();

    // Subtle glow for highlighted bars
    if (state.colors[i] !== COLORS.default) {
      ctx.shadowColor = state.colors[i];
      ctx.shadowBlur = 8;
      roundRect(ctx, x, y, barW, barH, Math.min(3, barW / 3));
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Value label (only if bars are wide enough)
    if (barW >= 20 && n <= 40) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = `${Math.min(11, barW - 2)}px JetBrains Mono, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(state.array[i], x + barW / 2, y - 4);
    }
  }
}

// ===== SPEED =====
function getDelay() {
  return speedToDelay(parseInt(document.getElementById('speed-slider').value));
}

// ===== PAUSE CHECK =====
async function checkPause() {
  while (state.paused && !state.stopFlag) {
    await sleep(100);
  }
}

// ===== STATS UPDATE =====
function incComparisons() {
  state.comparisons++;
  state.operations++;
  updateStat('comparisons', state.comparisons);
  updateStat('operations', state.operations);
}

function incSwaps() {
  state.swaps++;
  state.operations++;
  updateStat('swaps', state.swaps);
  updateStat('operations', state.operations);
}

// ===== SWAP HELPER =====
async function animSwap(i, j) {
  state.colors[i] = COLORS.swapping;
  state.colors[j] = COLORS.swapping;
  draw();
  await sleep(getDelay());
  [state.array[i], state.array[j]] = [state.array[j], state.array[i]];
  incSwaps();
  draw();
  await sleep(getDelay() / 2);
}

// ===== COMPARE HELPER =====
async function animCompare(i, j, keepColor) {
  state.colors[i] = COLORS.comparing;
  state.colors[j] = COLORS.comparing;
  draw();
  incComparisons();
  await sleep(getDelay());
  await checkPause();
  if (!keepColor) {
    state.colors[i] = COLORS.default;
    state.colors[j] = COLORS.default;
  }
}

// ===== BUBBLE SORT =====
async function bubbleSort() {
  const a = state.array;
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (state.stopFlag) return;
      await checkPause();
      await animCompare(j, j + 1, false);
      if (a[j] > a[j + 1]) {
        await animSwap(j, j + 1);
      }
      state.colors[j] = COLORS.default;
      state.colors[j + 1] = COLORS.default;
    }
    state.colors[n - i - 1] = COLORS.sorted;
    draw();
  }
  state.colors[0] = COLORS.sorted;
  draw();
}

// ===== SELECTION SORT =====
async function selectionSort() {
  const a = state.array;
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    if (state.stopFlag) return;
    let minIdx = i;
    state.colors[minIdx] = COLORS.pivot;
    for (let j = i + 1; j < n; j++) {
      if (state.stopFlag) return;
      await checkPause();
      state.colors[j] = COLORS.comparing;
      draw();
      incComparisons();
      await sleep(getDelay());
      if (a[j] < a[minIdx]) {
        if (minIdx !== i) state.colors[minIdx] = COLORS.default;
        minIdx = j;
        state.colors[minIdx] = COLORS.pivot;
      } else {
        state.colors[j] = COLORS.default;
      }
    }
    if (minIdx !== i) {
      await animSwap(i, minIdx);
    }
    state.colors[i] = COLORS.sorted;
    state.colors[minIdx] = COLORS.default;
    draw();
  }
  state.colors[n - 1] = COLORS.sorted;
  draw();
}

// ===== INSERTION SORT =====
async function insertionSort() {
  const a = state.array;
  const n = a.length;
  state.colors[0] = COLORS.sorted;
  for (let i = 1; i < n; i++) {
    if (state.stopFlag) return;
    const key = a[i];
    let j = i - 1;
    state.colors[i] = COLORS.comparing;
    draw();
    await sleep(getDelay());
    while (j >= 0 && a[j] > key) {
      if (state.stopFlag) return;
      await checkPause();
      incComparisons();
      a[j + 1] = a[j];
      state.colors[j + 1] = COLORS.swapping;
      state.colors[j] = COLORS.comparing;
      incSwaps();
      draw();
      await sleep(getDelay());
      state.colors[j + 1] = COLORS.sorted;
      state.colors[j] = COLORS.sorted;
      j--;
    }
    a[j + 1] = key;
    state.colors[j + 1] = COLORS.sorted;
    for (let k = 0; k <= i; k++) state.colors[k] = COLORS.sorted;
    draw();
  }
}

// ===== MERGE SORT =====
async function mergeSort() {
  await mergeSortHelper(0, state.array.length - 1);
  if (!state.stopFlag) {
    state.colors.fill(COLORS.sorted);
    draw();
  }
}

async function mergeSortHelper(l, r) {
  if (l >= r || state.stopFlag) return;
  const mid = Math.floor((l + r) / 2);
  await mergeSortHelper(l, mid);
  await mergeSortHelper(mid + 1, r);
  await merge(l, mid, r);
}

async function merge(l, mid, r) {
  const a = state.array;
  const left = a.slice(l, mid + 1);
  const right = a.slice(mid + 1, r + 1);

  // Highlight merge range
  for (let k = l; k <= r; k++) state.colors[k] = COLORS.pivot;
  draw();
  await sleep(getDelay());

  let i = 0, j = 0, k = l;
  while (i < left.length && j < right.length) {
    if (state.stopFlag) return;
    await checkPause();
    incComparisons();
    state.colors[k] = COLORS.comparing;
    draw();
    await sleep(getDelay());
    if (left[i] <= right[j]) {
      a[k] = left[i++];
    } else {
      a[k] = right[j++];
      incSwaps();
    }
    state.colors[k] = COLORS.swapping;
    draw();
    await sleep(getDelay() / 2);
    state.colors[k] = COLORS.default;
    k++;
  }
  while (i < left.length) { a[k++] = left[i++]; incSwaps(); }
  while (j < right.length) { a[k++] = right[j++]; incSwaps(); }

  for (let x = l; x <= r; x++) state.colors[x] = COLORS.default;
  draw();
}

// ===== QUICK SORT =====
async function quickSort() {
  await quickSortHelper(0, state.array.length - 1);
  if (!state.stopFlag) {
    state.colors.fill(COLORS.sorted);
    draw();
  }
}

async function quickSortHelper(low, high) {
  if (low >= high || state.stopFlag) return;
  const pivotIdx = await partition(low, high);
  if (state.stopFlag) return;
  state.colors[pivotIdx] = COLORS.sorted;
  draw();
  await quickSortHelper(low, pivotIdx - 1);
  await quickSortHelper(pivotIdx + 1, high);
}

async function partition(low, high) {
  const a = state.array;
  const pivot = a[high];
  state.colors[high] = COLORS.pivot;
  let i = low - 1;

  for (let j = low; j < high; j++) {
    if (state.stopFlag) return low;
    await checkPause();
    state.colors[j] = COLORS.comparing;
    draw();
    incComparisons();
    await sleep(getDelay());
    if (a[j] < pivot) {
      i++;
      await animSwap(i, j);
      state.colors[i] = COLORS.default;
    }
    state.colors[j] = COLORS.default;
  }
  await animSwap(i + 1, high);
  state.colors[high] = COLORS.pivot;
  draw();
  return i + 1;
}

// ===== RUN ALGORITHM =====
async function runAlgorithm() {
  state.running = true;
  state.paused = false;
  state.stopFlag = false;
  resetStats();
  setStatus('status-msg', '⚡ Running ' + state.algorithm + ' sort...', '');
  document.getElementById('start-btn').disabled = true;
  document.getElementById('pause-btn').disabled = false;
  document.getElementById('generate-btn').disabled = true;
  document.getElementById('size-slider').disabled = true;

  // Reset colors
  state.colors.fill(COLORS.default);
  draw();
  await sleep(200);

  switch (state.algorithm) {
    case 'bubble':    await bubbleSort();    break;
    case 'selection': await selectionSort(); break;
    case 'insertion': await insertionSort(); break;
    case 'merge':     await mergeSort();     break;
    case 'quick':     await quickSort();     break;
  }

  if (!state.stopFlag) {
    state.colors.fill(COLORS.sorted);
    draw();
    setStatus('status-msg', '✅ Sorted! ' + state.comparisons + ' comparisons, ' + state.swaps + ' swaps', 'success');
  }

  state.running = false;
  document.getElementById('start-btn').disabled = false;
  document.getElementById('pause-btn').disabled = true;
  document.getElementById('generate-btn').disabled = false;
  document.getElementById('size-slider').disabled = false;
}

// ===== RESET =====
function reset() {
  state.stopFlag = true;
  state.running = false;
  state.paused = false;
  setTimeout(() => {
    generateArray();
    setStatus('status-msg', 'Ready to sort', '');
    document.getElementById('start-btn').disabled = false;
    document.getElementById('pause-btn').disabled = true;
    document.getElementById('generate-btn').disabled = false;
    document.getElementById('size-slider').disabled = false;
    document.getElementById('pause-btn').textContent = '⏸ Pause';
  }, 100);
}

// ===== EVENT LISTENERS =====
document.getElementById('start-btn').addEventListener('click', () => {
  if (!state.running) runAlgorithm();
});

document.getElementById('pause-btn').addEventListener('click', () => {
  if (!state.running) return;
  state.paused = !state.paused;
  document.getElementById('pause-btn').textContent = state.paused ? '▶ Resume' : '⏸ Pause';
  setStatus('status-msg', state.paused ? '⏸ Paused' : '⚡ Running...', '');
});

document.getElementById('reset-btn').addEventListener('click', reset);
document.getElementById('generate-btn').addEventListener('click', () => {
  if (!state.running) generateArray();
});

document.getElementById('size-slider').addEventListener('input', function () {
  document.getElementById('size-display').textContent = this.value;
  if (!state.running) generateArray();
});

document.getElementById('speed-slider').addEventListener('input', function () {
  document.getElementById('speed-display').textContent = this.value;
});

// Algorithm selector buttons
document.querySelectorAll('.algo-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    if (state.running) return;
    document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
   state.algorithm = this.dataset.algo;
    updateComplexity(state.algorithm);
    updateExplanation(state.algorithm);
    generateArray();
  });
});

// ===== INIT =====
window.addEventListener('resize', () => {
  if (!state.running) draw();
});

updateComplexity('bubble');
updateExplanation('bubble');
generateArray();
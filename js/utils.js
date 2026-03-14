/**
 * utils.js — Shared utility functions for Algorithm Visualizer
 */

'use strict';

// ===== SLEEP / DELAY =====
/**
 * Returns a promise that resolves after `ms` milliseconds.
 * Used for async animation stepping.
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== SPEED MAPPING =====
/**
 * Converts a slider value (1–10) to a delay in milliseconds.
 * Higher slider = faster = smaller delay.
 */
function speedToDelay(sliderVal) {
  const delays = [800, 600, 400, 250, 150, 80, 40, 20, 8, 2];
  const idx = Math.min(Math.max(Math.round(sliderVal) - 1, 0), 9);
  return delays[idx];
}

// ===== RANDOM INT =====
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ===== SHUFFLE ARRAY =====
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ===== CLAMP =====
function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

// ===== SET STATUS MESSAGE =====
function setStatus(elementId, msg, type = '') {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = msg;
  el.className = 'status-msg' + (type ? ' ' + type : '');
}

// ===== UPDATE STAT =====
function updateStat(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// ===== COLOR CONSTANTS =====
const COLORS = {
  default:   '#00f5d4',
  comparing: '#fbbf24',
  swapping:  '#ef4444',
  sorted:    '#22c55e',
  pivot:     '#7c3aed',
  found:     '#22c55e',
  checking:  '#fbbf24',
  eliminated:'#ef4444',
  range:     '#7c3aed',
  bar_bg:    'rgba(0,245,212,0.08)',
};

// ===== CANVAS UTILITIES =====

/**
 * Resize a canvas to match its CSS display size (for sharp rendering).
 */
function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  if (canvas.width !== rect.width || canvas.height !== rect.height) {
    canvas.width = rect.width;
  }
}

/**
 * Draw a rounded rectangle on a canvas context.
 */
function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

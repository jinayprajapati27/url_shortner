/* ============================================
   SNAPLINK — CLIENT-SIDE JAVASCRIPT
   Handles: URL shortening, clipboard, history,
            particle canvas, counter animation
   ============================================ */

const BASE_URL = window.location.origin;

// ─── State ─────────────────────────────────────
let currentShortURL = '';
let linkCount = parseInt(localStorage.getItem('snaplink_count') || '0');

// ─── DOM refs ──────────────────────────────────
const urlInput     = document.getElementById('urlInput');
const shortenBtn   = document.getElementById('shortenBtn');
const loadingBar   = document.getElementById('loadingBar');
const errorMsg     = document.getElementById('errorMsg');
const errorText    = document.getElementById('errorText');
const resultBox    = document.getElementById('resultBox');
const resultURL    = document.getElementById('resultURL');
const copyBtn      = document.getElementById('copyBtn');
const copyText     = document.getElementById('copyText');
const toast        = document.getElementById('toast');
const toastMsg     = document.getElementById('toastMsg');
const historyList  = document.getElementById('historyList');
const emptyHistory = document.getElementById('emptyHistory');
const statLinks    = document.getElementById('statLinks');

// ─── Init ───────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  renderHistory();
  animateCounter(statLinks, 0, linkCount, 1200);

  // Enter key support
  urlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') shortenURL();
  });

  // Input clear on typing
  urlInput.addEventListener('input', () => {
    hideError();
    if (resultBox.classList.contains('show')) {
      resultBox.classList.remove('show');
    }
  });
});

// ─── Shorten URL ────────────────────────────────
async function shortenURL() {
  const raw = urlInput.value.trim();

  // Validate
  if (!raw) {
    showError('Please enter a URL to shorten.');
    shakeInput();
    return;
  }

  if (!isValidURL(raw)) {
    showError('Please enter a valid URL (e.g. https://example.com)');
    shakeInput();
    return;
  }

  hideError();
  hideResult();
  showLoading(true);
  shortenBtn.classList.add('loading');

  try {
    const res = await fetch(`${BASE_URL}/getLink`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalurl: raw })
    });

    const json = await res.json();

    if (!res.ok) {
      throw new Error(json.message || 'Server error. Please try again.');
    }

    // The backend returns either { data } or { findURI }
    const urlData = json.data || json.findURI;
    if (!urlData || !urlData.shortURL) {
      throw new Error('Unexpected response from server.');
    }

    const shortCode  = urlData.shortURL;
    const fullShort  = `${BASE_URL}/${shortCode}`;
    currentShortURL  = fullShort;

    showResult(fullShort, raw);
    saveToHistory(raw, fullShort);
    incrementCounter();

  } catch (err) {
    showError(err.message || 'Something went wrong. Please try again.');
  } finally {
    showLoading(false);
    shortenBtn.classList.remove('loading');
  }
}

// ─── Copy Link ──────────────────────────────────
async function copyLink() {
  if (!currentShortURL) return;
  try {
    await navigator.clipboard.writeText(currentShortURL);
    copyBtn.classList.add('copied');
    copyText.textContent = 'Copied!';
    showToast('Link copied to clipboard!');
    setTimeout(() => {
      copyBtn.classList.remove('copied');
      copyText.textContent = 'Copy Link';
    }, 2500);
  } catch {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = currentShortURL;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Link copied!');
  }
}

// ─── Visit Link ─────────────────────────────────
function visitLink() {
  if (currentShortURL) window.open(currentShortURL, '_blank', 'noopener,noreferrer');
}

// ─── Reset Form ──────────────────────────────────
function resetForm() {
  urlInput.value = '';
  currentShortURL = '';
  hideResult();
  hideError();
  urlInput.focus();
}

// ─── UI Helpers ─────────────────────────────────
function showLoading(state) {
  loadingBar.classList.toggle('active', state);
  if (state) {
    loadingBar.querySelector('.loading-progress').style.animation = 'none';
    requestAnimationFrame(() => {
      loadingBar.querySelector('.loading-progress').style.animation = '';
    });
  }
}

function showError(msg) {
  errorText.textContent = msg;
  errorMsg.classList.add('show');
}

function hideError() {
  errorMsg.classList.remove('show');
}

function showResult(short, original) {
  resultURL.href = short;
  resultURL.textContent = short;
  resultBox.classList.add('show');
}

function hideResult() {
  resultBox.classList.remove('show');
}

function shakeInput() {
  const group = document.getElementById('inputGroup');
  group.style.animation = 'none';
  group.offsetHeight; // reflow
  group.classList.add('shake');
  setTimeout(() => group.classList.remove('shake'), 500);
}

function showToast(msg = 'Done!') {
  toastMsg.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

// ─── History ────────────────────────────────────
const HISTORY_KEY = 'snaplink_history';

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveToHistory(original, short) {
  const history = getHistory();
  // Avoid duplicates
  const exists = history.find(h => h.short === short);
  if (exists) return;
  history.unshift({ original, short, date: Date.now() });
  // Keep last 20
  if (history.length > 20) history.pop();
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const history = getHistory();
  historyList.innerHTML = '';

  if (!history.length) {
    emptyHistory.style.display = 'flex';
    return;
  }

  emptyHistory.style.display = 'none';
  history.forEach(item => {
    const el = document.createElement('div');
    el.className = 'history-item';
    el.innerHTML = `
      <div class="history-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
        </svg>
      </div>
      <div class="history-details">
        <a class="history-short" href="${item.short}" target="_blank" rel="noopener noreferrer">${item.short}</a>
        <div class="history-original">${truncate(item.original, 65)}</div>
      </div>
      <button class="history-copy" onclick="copyToClipboard('${item.short}', this)" title="Copy">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
      </button>
    `;
    historyList.appendChild(el);
  });
}

function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
  showToast('History cleared');
}

async function copyToClipboard(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    const orig = btn.innerHTML;
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
    showToast('Copied!');
    setTimeout(() => { btn.innerHTML = orig; }, 2000);
  } catch {
    showToast('Copied!');
  }
}

// ─── URL Validation ─────────────────────────────
function isValidURL(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function truncate(str, max) {
  return str.length > max ? str.slice(0, max) + '…' : str;
}

// ─── Counter ────────────────────────────────────
function incrementCounter() {
  linkCount++;
  localStorage.setItem('snaplink_count', linkCount.toString());
  animateCounter(statLinks, parseInt(statLinks.textContent.replace(/\D/g,'')||'0'), linkCount, 600);
}

function animateCounter(el, from, to, duration) {
  const start = performance.now();
  const diff   = to - from;
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(from + diff * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ─── Particles ──────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticles(count = 55) {
    return Array.from({ length: count }, () => ({
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 1.5 + 0.3,
      dx:   (Math.random() - 0.5) * 0.3,
      dy:   (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.5 ? '124,58,237' : '6,182,212'
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      ctx.fill();

      p.x += p.dx;
      p.y += p.dy;

      if (p.x < 0 || p.x > W) p.dx *= -1;
      if (p.y < 0 || p.y > H) p.dy *= -1;
    });
    requestAnimationFrame(draw);
  }

  resize();
  particles = createParticles();
  draw();
  window.addEventListener('resize', () => {
    resize();
    particles = createParticles();
  });
}

// ─── Shake Keyframe (injected) ──────────────────
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  .shake {
    animation: shake 0.45s cubic-bezier(.36,.07,.19,.97) both !important;
  }
  @keyframes shake {
    10%, 90% { transform: translateX(-2px); }
    20%, 80% { transform: translateX(4px); }
    30%, 50%, 70% { transform: translateX(-6px); }
    40%, 60% { transform: translateX(6px); }
  }
`;
document.head.appendChild(shakeStyle);

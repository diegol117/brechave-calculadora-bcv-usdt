import { calculateExchange } from './calculator.js';
import { fetchLiveRates, loadCachedRates, saveCachedRates } from './ratesService.js';
import { copyText, renderCalculation, renderModeUI, showToast } from './ui.js';

const SYNC_INTERVAL_SECONDS = 300;
let secondsRemaining = SYNC_INTERVAL_SECONDS;
let isInverted = false;
let isFetching = false;

const els = {
  paralelo: document.getElementById('input-paralelo'),
  oficial: document.getElementById('input-oficial'),
  monto: document.getElementById('input-monto'),
  descuento: document.getElementById('input-descuento'),
  sliderDescuento: document.getElementById('slider-descuento'),
  quickUsd: document.getElementById('input-quick-usd'),
  quickUsdt: document.getElementById('input-quick-usdt'),

  syncStatusDot: document.getElementById('sync-status-dot'),
  syncStatusText: document.getElementById('sync-status-text'),
  syncCountdown: document.getElementById('sync-countdown'),
  toggleAutoSync: document.getElementById('toggle-auto-sync'),
  btnSyncRates: document.getElementById('btn-sync-rates'),
  iconSync: document.getElementById('icon-sync'),
  badgeSrcParalelo: document.getElementById('badge-src-paralelo'),
  badgeSrcOficial: document.getElementById('badge-src-oficial'),

  subRateBcv: document.getElementById('sub-rate-bcv'),
  subRateP2p: document.getElementById('sub-rate-p2p'),
  resBsBcv: document.getElementById('res-bs-bcv'),
  resBsP2p: document.getElementById('res-bs-p2p'),
  metricDiffBs: document.getElementById('metric-diff-bs'),

  btnSwapText: document.getElementById('btn-swap-text'),
  modePillInput: document.getElementById('mode-pill-input'),
  labelMontoBase: document.getElementById('label-monto-base'),
  sublabelMontoBase: document.getElementById('sublabel-monto-base'),
  prefixMontoBase: document.getElementById('prefix-monto-base'),
  badgeMontoBase: document.getElementById('badge-monto-base'),

  modePillResult: document.getElementById('mode-pill-result'),
  modeDotResult: document.getElementById('mode-dot-result'),
  modeTextResult: document.getElementById('mode-text-result'),
  labelTotalNeto: document.getElementById('label-total-neto'),
  unitTotalNeto: document.getElementById('unit-total-neto'),
  formulaTotalNeto: document.getElementById('formula-total-neto'),
  unitMontoDescontado: document.getElementById('unit-monto-descontado'),
  unitSinDescuento: document.getElementById('unit-sin-descuento'),
  formulaSinDescuento: document.getElementById('formula-sin-descuento'),

  resUsdtDescuento: document.getElementById('res-usdt-descuento'),
  resMontoDescontado: document.getElementById('res-monto-descontado'),
  resUsdtSinDescuento: document.getElementById('res-usdt-sin-descuento'),

  metricOfPar: document.getElementById('metric-of-par'),
  metricParOf: document.getElementById('metric-par-of'),
  metricCambioOfPar: document.getElementById('metric-cambio-of-par'),
  metricCambioParOf: document.getElementById('metric-cambio-par-of'),
  barRatio: document.getElementById('bar-ratio'),

  resQuickUsdt: document.getElementById('res-quick-usdt'),
  resQuickUsd: document.getElementById('res-quick-usd'),

  validationBanner: document.getElementById('validation-banner'),
  validationText: document.getElementById('validation-text'),
  toast: document.getElementById('toast'),
  toastMessage: document.getElementById('toast-message'),

  btnSwap: document.getElementById('btn-swap'),
  btnClear: document.getElementById('btn-clear'),
  btnTheme: document.getElementById('btn-theme'),
  btnCopyMain: document.getElementById('btn-copy-main'),
};

function parseVal(inputEl) {
  const raw = inputEl.value.trim();
  return raw === '' ? NaN : Number(raw);
}

function recalculate() {
  const values = {
    paralelo: parseVal(els.paralelo),
    oficial: parseVal(els.oficial),
    monto: parseVal(els.monto),
    descuento: parseVal(els.descuento),
    quickUsd: parseVal(els.quickUsd),
    quickUsdt: parseVal(els.quickUsdt),
    isInverted,
  };
  const result = calculateExchange(values);
  renderCalculation(els, values, result);
}

function hydrateCache() {
  const cached = loadCachedRates();
  if (!cached) return;
  els.paralelo.value = cached.paralelo.toFixed(2);
  els.oficial.value = cached.oficial.toFixed(2);
  els.badgeSrcParalelo.textContent = cached.srcParalelo;
  els.badgeSrcOficial.textContent = cached.srcOficial;
  if (cached.updatedAt) {
    els.syncStatusDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0';
    els.syncStatusText.textContent = `Caché (${cached.updatedAt}) · BCV: Bs. ${els.oficial.value} | USDT P2P: Bs. ${els.paralelo.value}`;
  }
}

async function syncRates(manual = false) {
  if (isFetching) return;
  isFetching = true;
  els.iconSync.classList.add('animate-spin');
  els.syncStatusDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping shrink-0';
  els.syncStatusText.textContent = 'Consultando tasas BCV y USDT P2P...';

  const res = await fetchLiveRates({
    currentParalelo: parseVal(els.paralelo),
    currentOficial: parseVal(els.oficial),
    currentSrcParalelo: els.badgeSrcParalelo.textContent,
    currentSrcOficial: els.badgeSrcOficial.textContent,
  });

  if (res.updatedBcv) {
    els.oficial.value = res.oficial.toFixed(2);
    els.badgeSrcOficial.textContent = res.srcOficial;
  }
  if (res.updatedP2p) {
    els.paralelo.value = res.paralelo.toFixed(2);
    els.badgeSrcParalelo.textContent = res.srcParalelo;
  }

  const nowStr = new Date().toLocaleTimeString('es-VE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  if (res.anyUpdated) {
    els.syncStatusDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0';
    const parts = [];
    if (res.updatedBcv) parts.push(`BCV: Bs. ${els.oficial.value}`);
    if (res.updatedP2p) parts.push(`USDT P2P: Bs. ${els.paralelo.value}`);
    els.syncStatusText.textContent = `Actualizado (${nowStr}) · ${parts.join(' | ')}`;
    saveCachedRates({
      paralelo: parseVal(els.paralelo),
      oficial: parseVal(els.oficial),
      srcParalelo: els.badgeSrcParalelo.textContent,
      srcOficial: els.badgeSrcOficial.textContent,
      updatedAt: nowStr,
    });
    if (manual) showToast(els, 'Tasas actualizadas');
  } else {
    els.syncStatusDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0';
    els.syncStatusText.textContent = `Sin conexión con API (${nowStr}) · Resultado calculado con valores activos`;
    if (manual) showToast(els, 'No se pudo obtener respuesta de las APIs');
  }

  secondsRemaining = SYNC_INTERVAL_SECONDS;
  els.iconSync.classList.remove('animate-spin');
  isFetching = false;
  recalculate();
}

function bindEvents() {
  els.paralelo.addEventListener('input', () => {
    els.badgeSrcParalelo.textContent = 'Manual';
    recalculate();
  });

  els.oficial.addEventListener('input', () => {
    els.badgeSrcOficial.textContent = 'Manual';
    recalculate();
  });

  els.sliderDescuento.addEventListener('input', (e) => {
    els.descuento.value = e.target.value;
    recalculate();
  });

  els.descuento.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    if (Number.isFinite(val)) {
      els.sliderDescuento.value = Math.max(0, Math.min(100, val));
    }
    recalculate();
  });

  [els.monto, els.quickUsd, els.quickUsdt].forEach((input) => {
    input.addEventListener('input', recalculate);
  });

  document.querySelectorAll('.preset-monto').forEach((btn) => {
    btn.addEventListener('click', () => {
      els.monto.value = btn.dataset.presetMonto;
      recalculate();
    });
  });

  els.btnSyncRates.addEventListener('click', () => syncRates(true));

  els.btnSwap.addEventListener('click', () => {
    isInverted = !isInverted;
    renderModeUI(els, isInverted);
    recalculate();
    showToast(
      els,
      isInverted
        ? 'Modo Invertido: Monto Base (USDT) → TOTAL NETO EN USD (BCV)'
        : 'Modo Normal: Monto Base (USD/EUR) → TOTAL NETO EN USDT'
    );
  });

  els.btnClear.addEventListener('click', () => {
    els.monto.value = '0';
    els.descuento.value = '0';
    els.sliderDescuento.value = '0';
    els.quickUsd.value = '0';
    els.quickUsdt.value = '0';
    recalculate();
    showToast(els, 'Montos y descuento puestos en 0');
  });

  els.btnCopyMain.addEventListener('click', () => {
    const label = isInverted ? 'TOTAL NETO EN USD (BCV)' : 'TOTAL NETO EN USDT';
    copyText(els, els.resUsdtDescuento.textContent, label);
  });

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetEl = document.getElementById(btn.dataset.copyTarget);
      if (targetEl) copyText(els, targetEl.textContent, 'Monto');
    });
  });

  els.btnTheme.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
  });

  setInterval(() => {
    if (!els.toggleAutoSync.checked) {
      els.syncCountdown.textContent = 'Auto pausado';
      return;
    }
    secondsRemaining--;
    if (secondsRemaining <= 0) {
      syncRates(false);
    } else {
      const mins = String(Math.floor(secondsRemaining / 60)).padStart(2, '0');
      const secs = String(secondsRemaining % 60).padStart(2, '0');
      els.syncCountdown.textContent = `Próxima act.: ${mins}:${secs}`;
    }
  }, 1000);
}

bindEvents();
hydrateCache();
renderModeUI(els, isInverted);
recalculate();
syncRates(false);
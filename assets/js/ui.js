let toastTimer = null;

export function formatMoney(val) {
  if (!Number.isFinite(val)) return '--';
  return val.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatRatio(val) {
  if (!Number.isFinite(val)) return '--';
  return val.toFixed(4);
}

export function formatPercent(val, withSign = false) {
  if (!Number.isFinite(val)) return '--';
  const sign = withSign && val > 0 ? '+' : '';
  return `${sign}${val.toFixed(2)}%`;
}

export function showToast(els, msg) {
  els.toastMessage.textContent = msg;
  els.toast.classList.remove('opacity-0', 'translate-y-3');
  els.toast.classList.add('opacity-100', 'translate-y-0');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('opacity-100', 'translate-y-0');
    els.toast.classList.add('opacity-0', 'translate-y-3');
  }, 2500);
}

export function copyText(els, text, label) {
  if (!text || text === '--') return;
  const cleanText = text.replace(/,/g, '');
  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(cleanText)
      .then(() => showToast(els, `${label} copiado: ${text}`))
      .catch(() => fallbackCopy(els, cleanText, text, label));
  } else {
    fallbackCopy(els, cleanText, text, label);
  }
}

function fallbackCopy(els, cleanText, displayText, label) {
  const tempInput = document.createElement('textarea');
  tempInput.value = cleanText;
  tempInput.style.position = 'fixed';
  tempInput.style.opacity = '0';
  document.body.appendChild(tempInput);
  tempInput.select();
  document.execCommand('copy');
  document.body.removeChild(tempInput);
  showToast(els, `${label} copiado: ${displayText}`);
}

export function renderModeUI(els, isInverted) {
  if (!isInverted) {
    els.btnSwap.classList.remove('border-cyan-500', 'bg-cyan-500/10', 'text-cyan-600', 'dark:text-cyan-300');
    els.btnSwapText.textContent = 'Invertir tasas';

    els.modePillInput.textContent = 'USD/EUR → USDT';
    els.modePillInput.className =
      'text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';

    els.labelMontoBase.textContent = 'Monto Base (USD/EUR)';
    els.sublabelMontoBase.textContent = 'Monto de referencia en divisa oficial / efectivo';
    els.prefixMontoBase.textContent = '$';
    els.badgeMontoBase.textContent = 'USD/EUR';

    els.modePillResult.className =
      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/20';
    els.modeDotResult.className = 'w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse';
    els.modeTextResult.textContent = 'USD/EUR → USDT';

    els.labelTotalNeto.textContent = 'TOTAL NETO EN USDT';
    els.unitTotalNeto.textContent = 'USDT';
    els.unitTotalNeto.className = 'text-lg sm:text-xl font-bold text-emerald-400 font-mono';
    els.formulaTotalNeto.textContent = 'Fórmula: Monto × ((100 − Desc%) / 100) × (Oficial / Paralelo)';

    els.unitMontoDescontado.textContent = 'USD';
    els.unitSinDescuento.textContent = 'USDT';
    els.formulaSinDescuento.textContent = 'Monto × (Oficial / Paralelo)';
  } else {
    els.btnSwap.classList.add('border-cyan-500', 'bg-cyan-500/10', 'text-cyan-600', 'dark:text-cyan-300');
    els.btnSwapText.textContent = 'Modo Normal';

    els.modePillInput.textContent = 'USDT → USD (BCV)';
    els.modePillInput.className =
      'text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20';

    els.labelMontoBase.textContent = 'Monto Base (USDT)';
    els.sublabelMontoBase.textContent = 'Monto de referencia en USDT / Tasa Paralelo';
    els.prefixMontoBase.textContent = '₮';
    els.badgeMontoBase.textContent = 'USDT';

    els.modePillResult.className =
      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-400/20';
    els.modeDotResult.className = 'w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse';
    els.modeTextResult.textContent = 'USDT → USD (BCV)';

    els.labelTotalNeto.textContent = 'TOTAL NETO EN USD (BCV)';
    els.unitTotalNeto.textContent = 'USD (BCV)';
    els.unitTotalNeto.className = 'text-lg sm:text-xl font-bold text-cyan-400 font-mono';
    els.formulaTotalNeto.textContent = 'Fórmula: Monto (USDT) × ((100 − Desc%) / 100) × (Paralelo / Oficial)';

    els.unitMontoDescontado.textContent = 'USDT';
    els.unitSinDescuento.textContent = 'USD (BCV)';
    els.formulaSinDescuento.textContent = 'Monto (USDT) × (Paralelo / Oficial)';
  }
}

export function renderCalculation(els, { paralelo, oficial }, result) {
  if (!result.validRates) {
    els.validationBanner.classList.remove('hidden');
    els.validationText.textContent =
      paralelo === 0 || oficial === 0
        ? 'Atención: La tasa Oficial o Paralelo es 0. Ingresa valores mayores a 0 para calcular.'
        : 'Ingresa valores numéricos válidos para Tasa Paralelo y Tasa Oficial.';
  } else {
    els.validationBanner.classList.add('hidden');
  }

  els.resMontoDescontado.textContent = formatMoney(result.montoDescontado);

  if (result.validRates) {
    els.subRateBcv.textContent = `1 USD = Bs. ${formatMoney(oficial)}`;
    els.subRateP2p.textContent = `1 USD = Bs. ${formatMoney(paralelo)}`;
    els.resBsBcv.textContent = Number.isFinite(result.totalBsBcv) ? `Bs. ${formatMoney(result.totalBsBcv)}` : '--';
    els.resBsP2p.textContent = Number.isFinite(result.totalBsP2p) ? `Bs. ${formatMoney(result.totalBsP2p)}` : '--';
    els.metricDiffBs.textContent = Number.isFinite(result.diffBs) ? `Dif. monto: Bs. ${formatMoney(result.diffBs)}` : 'Dif. monto: --';

    els.resUsdtSinDescuento.textContent = formatMoney(result.totalSinDescuento);
    els.resUsdtDescuento.textContent = formatMoney(result.totalConDescuento);

    els.metricOfPar.textContent = formatRatio(result.ratioOfPar);
    els.metricParOf.textContent = formatRatio(result.ratioParOf);
    els.metricCambioOfPar.textContent = formatPercent(result.cambioOfPar, true);
    els.metricCambioParOf.textContent = formatPercent(result.cambioParOf, true);

    els.metricCambioOfPar.className = `text-2xl font-bold font-mono tabular-nums ${
      result.cambioOfPar < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
    }`;
    els.metricCambioParOf.className = `text-2xl font-bold font-mono tabular-nums ${
      result.cambioParOf >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
    }`;

    els.barRatio.style.width = `${result.barPct}%`;
    els.resQuickUsdt.textContent = formatMoney(result.resQuickUsdt);
    els.resQuickUsd.textContent = formatMoney(result.resQuickUsd);
  } else {
    els.resBsBcv.textContent = '--';
    els.resBsP2p.textContent = '--';
    els.resUsdtSinDescuento.textContent = '--';
    els.resUsdtDescuento.textContent = '--';
    els.metricOfPar.textContent = '--';
    els.metricParOf.textContent = '--';
    els.metricCambioOfPar.textContent = '--';
    els.metricCambioParOf.textContent = '--';
    els.barRatio.style.width = '0%';
    els.resQuickUsdt.textContent = '--';
    els.resQuickUsd.textContent = '--';
  }
}
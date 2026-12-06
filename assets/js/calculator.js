export function calculateExchange({ paralelo, oficial, monto, descuento, quickUsd, quickUsdt, isInverted }) {
  const validRates = Number.isFinite(paralelo) && Number.isFinite(oficial) && paralelo > 0 && oficial > 0;
  const validMonto = Number.isFinite(monto) && monto >= 0;
  const validDesc = Number.isFinite(descuento);
  const factorDescuento = validDesc ? (100 - descuento) / 100 : NaN;

  const montoDescontado = validMonto && Number.isFinite(factorDescuento)
    ? monto * factorDescuento
    : NaN;

  if (!validRates) {
    return {
      validRates: false,
      montoDescontado,
      totalBsBcv: NaN,
      totalBsP2p: NaN,
      diffBs: NaN,
      totalSinDescuento: NaN,
      totalConDescuento: NaN,
      ratioOfPar: NaN,
      ratioParOf: NaN,
      cambioOfPar: NaN,
      cambioParOf: NaN,
      barPct: 0,
      resQuickUsdt: NaN,
      resQuickUsd: NaN,
    };
  }

  const ratioOfPar = oficial / paralelo;
  const ratioParOf = paralelo / oficial;
  const activeMultiplier = isInverted ? ratioParOf : ratioOfPar;

  const totalBsBcv = validMonto ? monto * oficial : NaN;
  const totalBsP2p = validMonto ? monto * paralelo : NaN;
  const diffBs = validMonto ? Math.abs(totalBsP2p - totalBsBcv) : NaN;

  const totalSinDescuento = validMonto ? monto * activeMultiplier : NaN;
  const totalConDescuento = validMonto && Number.isFinite(factorDescuento)
    ? monto * factorDescuento * activeMultiplier
    : NaN;

  const cambioOfPar = -(1 - ratioOfPar) * 100;
  const cambioParOf = -(1 - ratioParOf) * 100;
  const barPct = Math.max(0, Math.min(100, ratioOfPar * 100));

  const resQuickUsdt = Number.isFinite(quickUsd) && quickUsd >= 0 ? quickUsd * ratioOfPar : NaN;
  const resQuickUsd = Number.isFinite(quickUsdt) && quickUsdt >= 0 ? quickUsdt * ratioParOf : NaN;

  return {
    validRates: true,
    montoDescontado,
    totalBsBcv,
    totalBsP2p,
    diffBs,
    totalSinDescuento,
    totalConDescuento,
    ratioOfPar,
    ratioParOf,
    cambioOfPar,
    cambioParOf,
    barPct,
    resQuickUsdt,
    resQuickUsd,
  };
}
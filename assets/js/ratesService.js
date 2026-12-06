const CACHE_STORAGE_KEY = 'brechave_last_rates_v1';

function extractRateFromObj(obj, keys) {
  if (!obj || typeof obj !== 'object') return NaN;
  for (const key of keys) {
    const val = Number(obj[key]);
    if (Number.isFinite(val) && val > 0) return val;
  }
  return NaN;
}

export function loadCachedRates() {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    const p = Number(cached.paralelo);
    const o = Number(cached.oficial);
    if (Number.isFinite(p) && p > 0 && Number.isFinite(o) && o > 0) {
      return {
        paralelo: p,
        oficial: o,
        srcParalelo: cached.srcParalelo || 'Mercado P2P',
        srcOficial: cached.srcOficial || 'BCV',
        updatedAt: cached.updatedAt || null,
      };
    }
  } catch (e) {
    console.warn('No se pudo leer caché de tasas:', e);
  }
  return null;
}

export function saveCachedRates({ paralelo, oficial, srcParalelo, srcOficial, updatedAt }) {
  try {
    if (Number.isFinite(paralelo) && paralelo > 0 && Number.isFinite(oficial) && oficial > 0) {
      localStorage.setItem(
        CACHE_STORAGE_KEY,
        JSON.stringify({ paralelo, oficial, srcParalelo, srcOficial, updatedAt })
      );
    }
  } catch (e) {
    console.warn('No se pudo guardar caché de tasas:', e);
  }
}

export async function fetchLiveRates({ currentParalelo, currentOficial, currentSrcParalelo, currentSrcOficial }) {
  let paralelo = currentParalelo;
  let oficial = currentOficial;
  let srcParalelo = currentSrcParalelo;
  let srcOficial = currentSrcOficial;
  let updatedBcv = false;
  let updatedP2p = false;

  try {
    const resUsdtCom = await fetch('https://www.usdt.com.ve/api/v1/rates/current', { cache: 'no-store' });
    if (resUsdtCom.ok) {
      const data = await resUsdtCom.json();
      const root = data.data || data.rates || data;

      const bcvSource = root.bcv || root.oficial || root.official;
      const rateBcv = typeof bcvSource === 'number'
        ? bcvSource
        : extractRateFromObj(bcvSource, ['rate', 'promedio', 'price', 'value', 'buy_rate', 'sell_rate']) ||
          extractRateFromObj(root, ['bcv', 'bcv_rate', 'oficial']);

      const p2pSource = root.p2p || root.usdt_p2p || root.usdt || root.binance || root.bybit;
      const rateP2p = typeof p2pSource === 'number'
        ? p2pSource
        : extractRateFromObj(p2pSource, ['rate', 'promedio', 'price', 'value', 'buy_rate', 'sell_rate', 'buy', 'sell']) ||
          extractRateFromObj(root, ['p2p', 'usdt_p2p', 'usdt_rate', 'binance_rate']);

      if (Number.isFinite(rateBcv) && rateBcv > 0) {
        oficial = Number(rateBcv.toFixed(2));
        srcOficial = 'BCV';
        updatedBcv = true;
      }

      if (Number.isFinite(rateP2p) && rateP2p > 0) {
        paralelo = Number(rateP2p.toFixed(2));
        srcParalelo = 'Mercado P2P';
        updatedP2p = true;
      }
    }
  } catch (err) {
    console.warn('Fallo al consultar usdt.com.ve:', err);
  }

  if (!updatedBcv) {
    try {
      const resBcv = await fetch('https://ve.dolarapi.com/v1/dolares/oficial', { cache: 'no-store' });
      if (resBcv.ok) {
        const dataBcv = await resBcv.json();
        const rateBcv = Number(dataBcv.promedio);
        if (Number.isFinite(rateBcv) && rateBcv > 0) {
          oficial = Number(rateBcv.toFixed(2));
          srcOficial = 'DolarApi · BCV';
          updatedBcv = true;
        }
      }
    } catch (err) {
      console.warn('Error obteniendo tasa BCV de respaldo:', err);
    }
  }

  if (!updatedP2p) {
    try {
      const resPar = await fetch('https://ve.dolarapi.com/v1/dolares/paralelo', { cache: 'no-store' });
      if (resPar.ok) {
        const dataPar = await resPar.json();
        const ratePar = Number(dataPar.promedio);
        if (Number.isFinite(ratePar) && ratePar > 0) {
          paralelo = Number(ratePar.toFixed(2));
          srcParalelo = 'DolarApi · Paralelo';
          updatedP2p = true;
        }
      }

      if (!updatedP2p) {
        const resCripto = await fetch('https://criptoya.com/api/binancep2p/USDT/VES/1', { cache: 'no-store' });
        if (resCripto.ok) {
          const dataCripto = await resCripto.json();
          const rateBinance = Number(dataCripto.ask || dataCripto.bid);
          if (Number.isFinite(rateBinance) && rateBinance > 0) {
            paralelo = Number(rateBinance.toFixed(2));
            srcParalelo = 'CriptoYa · Binance';
            updatedP2p = true;
          }
        }
      }
    } catch (err) {
      console.warn('Error obteniendo tasa USDT P2P de respaldo:', err);
    }
  }

  return {
    paralelo,
    oficial,
    srcParalelo,
    srcOficial,
    updatedBcv,
    updatedP2p,
    anyUpdated: updatedBcv || updatedP2p,
  };
}
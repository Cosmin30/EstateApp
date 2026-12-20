/**
 * Reguli de business pentru prețuri — funcții pure, fără efecte secundare,
 * ușor de testat și refolosit (inclusiv de modulul agentului).
 */

/** Rotunjește un număr la `decimals` zecimale. */
export const round = (value, decimals = 0) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

/**
 * Prețul pe metru pătrat. Returnează null pentru date invalide.
 * @param {number} price
 * @param {number} area suprafața în m²
 */
export const pricePerSqm = (price, area) =>
  Number.isFinite(price) && Number.isFinite(area) && price > 0 && area > 0
    ? round(price / area, 0)
    : null;

/** Adevărat dacă noul preț este strict mai mic decât cel vechi. */
export const isPriceDrop = (oldPrice, newPrice) =>
  Number.isFinite(oldPrice) && Number.isFinite(newPrice) && newPrice < oldPrice;

/** Scăderea procentuală dintre două prețuri (pozitivă pentru scădere). */
export const dropPercent = (oldPrice, newPrice) =>
  oldPrice > 0 ? round(((oldPrice - newPrice) / oldPrice) * 100, 1) : 0;

/**
 * Ultima schimbare de preț din istoric: { previousPrice, changedAt, direction } sau null.
 * @param {{price:number, changedAt:Date}[]} history
 */
export const latestPriceChange = (history = []) => {
  if (history.length < 2) return null;
  const [prev, last] = history.slice(-2);
  if (prev.price === last.price) return null;
  return {
    previousPrice: prev.price,
    changedAt: last.changedAt,
    direction: last.price < prev.price ? 'down' : 'up',
    percent: dropPercent(prev.price, last.price),
  };
};

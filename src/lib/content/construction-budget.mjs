const sampleRates = new Map([
  ['fit-out', [900, 1500]],
  ['structural', [1200, 2100]],
  ['mep', [650, 1150]],
  ['value-engineering', [150, 300]],
]);

export function estimateTender(areaM2, services) {
  if (!Number.isSafeInteger(areaM2) || areaM2 < 1 || areaM2 > 100_000 ||
      !Array.isArray(services) || services.length < 2 || services.length > sampleRates.size ||
      new Set(services).size !== services.length) return null;

  let low = 0;
  let high = 0;
  for (const service of services) {
    const rate = sampleRates.get(service);
    if (!rate) return null;
    low += rate[0];
    high += rate[1];
  }
  return { currency: 'EGP', low: low * areaM2, high: high * areaM2, basis: 'illustrative-v1' };
}

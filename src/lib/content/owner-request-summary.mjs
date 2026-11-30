/**
 * @param {{ flow_type: string, status: string, payload: Record<string, unknown> }[]} submissions
 */
export function summarizeOwnerRequests(submissions) {
  let pending = 0;
  let priced = 0;
  let lowCents = 0;
  let highCents = 0;

  for (const { flow_type: flow, status, payload } of submissions) {
    if (status === 'new' || status === 'simulated' || status === 'pending') pending++;
    if (['archived', 'lost', 'rejected'].includes(status) || !payload) continue;

    const estimate = payload.estimate;
    if (flow === 'construction_quote' && estimate && typeof estimate === 'object' &&
        'currency' in estimate && estimate.currency === 'EGP' &&
        'basis' in estimate && estimate.basis === 'illustrative-v1' &&
        'low' in estimate && 'high' in estimate &&
        isAmount(estimate.low) && isAmount(estimate.high) && estimate.high >= estimate.low) {
      lowCents += estimate.low * 100;
      highCents += estimate.high * 100;
      priced++;
      continue;
    }

    const serverPriced = (flow === 'ecommerce_order' && payload.serverRecalculated === true) ||
      (flow === 'restaurant_order' && payload.kitchenSubmission === false);
    if (serverPriced && isAmount(payload.totalCents)) {
      lowCents += payload.totalCents;
      highCents += payload.totalCents;
      priced++;
    }
  }

  return { total: submissions.length, pending, priced, lowCents, highCents };
}

/**
 * @param {unknown} value
 * @returns {value is number}
 */
function isAmount(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

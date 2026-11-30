import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeOwnerRequests } from '../../src/lib/content/owner-request-summary.mjs';

test('owner request summary counts schema statuses and aggregates recorded EGP values', () => {
  const estimate = { basis: 'illustrative-v1', currency: 'EGP', low: 2000, high: 4200 };
  assert.deepEqual(summarizeOwnerRequests([
    { flow_type: 'construction_quote', status: 'simulated', payload: { estimate } },
    { flow_type: 'ecommerce_order', status: 'reviewed', payload: { serverRecalculated: true, totalCents: 123456 } },
    { flow_type: 'restaurant_order', status: 'simulated', payload: { kitchenSubmission: false, totalCents: 20000 } },
    { flow_type: 'wholesale_rfq', status: 'new', payload: { total_egp: 400 } },
    { flow_type: 'construction_quote', status: 'archived', payload: { estimate } },
    { flow_type: 'construction_quote', status: 'reviewed', payload: { estimate: { ...estimate, high: 20 } } },
    { flow_type: 'construction_quote', status: 'reviewed', payload: { estimate: { ...estimate, currency: 'USD' } } },
    { flow_type: 'ecommerce_order', status: 'simulated', payload: { totalCents: 10 } },
  ]), { total: 8, pending: 4, priced: 3, lowCents: 343456, highCents: 563456 });
  assert.deepEqual(summarizeOwnerRequests([]), { total: 0, pending: 0, priced: 0, lowCents: 0, highCents: 0 });
});

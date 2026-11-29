import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateTender } from '../../src/lib/content/construction-budget.mjs';

test('calculates a repeatable illustrative range based on area and packages', () => {
  assert.deepEqual(estimateTender(100, ['fit-out', 'mep']),
    { currency: 'EGP', low: 155000, high: 265000, basis: 'illustrative-v1' });
  assert.equal(estimateTender(100, ['mep', 'mep']), null);
  assert.equal(estimateTender(100, ['mep', 'unknown']), null);
  assert.equal(estimateTender(100001, ['mep', 'fit-out']), null);
  assert.equal(estimateTender(3.1, ['mep', 'fit-out']), null);
});

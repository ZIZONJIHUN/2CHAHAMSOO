import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demand, profit, optimalPrice, maxProfit, DEFAULT_PARAMS } from './model.js';

test('수요는 가격이 오르면 줄어든다', () => {
  assert.equal(demand(0, DEFAULT_PARAMS), 200);
  assert.equal(demand(2000, DEFAULT_PARAMS), 160);
});

test('수요는 음수가 되지 않는다', () => {
  assert.equal(demand(100000, DEFAULT_PARAMS), 0);
});

test('특정 가격의 이익: P=6000 → 320000', () => {
  // Q = 200 - 0.02*6000 = 80, 이익 = (6000-2000)*80 = 320000
  assert.equal(profit(6000, DEFAULT_PARAMS), 320000);
});

test('근에서 이익은 0이다 (P=c, P=a/b)', () => {
  assert.equal(profit(2000, DEFAULT_PARAMS), 0);
  assert.equal(profit(10000, DEFAULT_PARAMS), 0);
});

test('최적 가격은 꼭짓점이다', () => {
  assert.equal(optimalPrice(DEFAULT_PARAMS), 6000);
});

test('최대 이익은 최적 가격의 이익과 같다', () => {
  assert.equal(maxProfit(DEFAULT_PARAMS), 320000);
});

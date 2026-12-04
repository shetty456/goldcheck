import test from "node:test";
import assert from "node:assert/strict";
import { calculateLoan, estimateRange, maximumSecuredAmount, referencePrice } from "../lib/loan.ts";

const prices = Array.from({ length: 30 }, (_, i) => ({ date: `day-${i}`, prices: { "18K": 86250, "22K": 115000, "24K": 125000 } }));

test("uses the lower of the 30-day average and previous-day price", () => {
  prices[29].prices["22K"] = 110000;
  assert.equal(referencePrice(prices, "22K"), 110000);
  prices[29].prices["22K"] = 120000;
  assert.ok(referencePrice(prices, "22K") < 120000);
  prices[29].prices["22K"] = 115000;
});

test("bullet interest fits under the same LTV limit", () => {
  const monthly = calculateLoan(20, "22K", prices, "monthly");
  const bullet = calculateLoan(20, "22K", prices, "bullet");
  assert.equal(monthly.collateralValue, 230000);
  assert.equal(monthly.principal, 195500);
  assert.equal(monthly.ltv, 0.85);
  assert.ok(Math.abs(bullet.principal - 178571) <= 1);
  assert.ok(bullet.totalPayable <= bullet.cap);
  assert.equal(estimateRange(20, "22K", prices).high, monthly.principal);
});

test("checks slab against full amount, including the 2.5 lakh discontinuity", () => {
  assert.deepEqual(maximumSecuredAmount(230000), { amount: 195500, ltv: 0.85 });
  assert.deepEqual(maximumSecuredAmount(300000), { amount: 250000, ltv: 0.85 });
  assert.deepEqual(maximumSecuredAmount(500000), { amount: 400000, ltv: 0.8 });
  assert.deepEqual(maximumSecuredAmount(800000), { amount: 600000, ltv: 0.75 });
  const bullet = calculateLoan(43.48, "22K", prices, "bullet");
  assert.ok(bullet.totalPayable <= bullet.cap);
  assert.ok(bullet.totalPayable > 250000);
  assert.equal(bullet.ltv, 0.8);
});

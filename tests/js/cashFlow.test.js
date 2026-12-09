import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCashFlowSeries } from '../../resources/js/lib/cashFlow.js';

test('monthly totals separate income and expenses across the trailing year boundary', () => {
    const series = buildCashFlowSeries([
        { month: '2025-12', type: 'income', amount: '900.00' },
        { month: '2026-01', type: 'income', amount: '125.50' },
        { month: '2026-01', type: 'income', amount: '24.50' },
        { month: '2026-01', type: 'expense', amount: '30.25' },
        { month: '2026-12', type: 'expense', amount: '12.50' },
        { month: '2027-01', type: 'income', amount: '700.00' },
    ], new Date(2026, 11, 15));

    assert.equal(series.keys.length, 12);
    assert.equal(series.keys[0], '2026-01');
    assert.equal(series.keys.at(-1), '2026-12');
    assert.equal(series.income[0], 150);
    assert.equal(series.expenses[0], 30.25);
    assert.equal(series.expenses.at(-1), 12.5);
    assert.equal(series.hasActivity, true);
});

test('invalid month keys, transaction types, and amounts are ignored', () => {
    const series = buildCashFlowSeries([
        { month: '2026-13', type: 'income', amount: 50 },
        { month: '2026-02-30', type: 'income', amount: 50 },
        { month: 'not-a-date', type: 'income', amount: 50 },
        { month: '2026-02', type: 'refund', amount: 50 },
        { month: '2026-02', type: 'income', amount: 'not-a-number' },
        { month: '2026-02', type: 'income', amount: Number.NaN },
        { month: '2026-02', type: 'income', amount: Number.POSITIVE_INFINITY },
        { month: '2026-02', type: 'income', amount: -1 },
        { month: '2026-02', type: 'income', amount: null },
        { month: '2026-02', type: 'income', amount: '' },
        { month: '2026-02', type: 'income', amount: true },
    ], new Date(2026, 11, 15));

    assert.equal(series.income.reduce((sum, amount) => sum + amount, 0), 0);
    assert.equal(series.expenses.reduce((sum, amount) => sum + amount, 0), 0);
    assert.equal(series.hasActivity, false);
});

test('empty transaction history produces twelve zero months without fabricated activity', () => {
    const series = buildCashFlowSeries([], new Date(2026, 11, 15));

    assert.equal(series.keys.length, 12);
    assert.equal(series.income.every((amount) => amount === 0), true);
    assert.equal(series.expenses.every((amount) => amount === 0), true);
    assert.equal(series.hasActivity, false);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCashFlowSeries, cashFlowChartHoverEvents, getSelectedCashFlowIndex } from '../../resources/js/lib/cashFlow.js';

const sampleTransactions = [
    { transaction_date: '2024-07-04', type: 'income', amount: '25.00' },
    { transaction_date: '2025-01-03', type: 'income', amount: '100.00' },
    { transaction_date: '2025-01-14', type: 'income', amount: '50.00' },
    { transaction_date: '2025-01-20', type: 'expense', amount: '30.00' },
    { transaction_date: '2025-06-09', type: 'expense', amount: '12.50' },
    { transaction_date: '2023-12-31', type: 'income', amount: '900.00' },
    { transaction_date: '2025-03-01', type: 'refund', amount: '40.00' },
];

test('monthly cash flow groups actual income and expenses over the latest 12 months', () => {
    const series = buildCashFlowSeries(sampleTransactions, 'monthly', new Date(2025, 5, 15));

    assert.equal(series.labels.length, 12);
    assert.equal(series.labels[0], 'Jul 24');
    assert.equal(series.income[0], 25);
    assert.equal(series.income[6], 150);
    assert.equal(series.expenses[6], 30);
    assert.equal(series.expenses[11], 12.5);
    assert.equal(series.hasActivity, true);
});

test('yearly cash flow totals every recorded year and includes the current year', () => {
    const series = buildCashFlowSeries(sampleTransactions, 'yearly', new Date(2025, 5, 15));

    assert.deepEqual(series.labels, ['2023', '2024', '2025']);
    assert.deepEqual(series.income, [900, 25, 150]);
    assert.deepEqual(series.expenses, [0, 0, 42.5]);
    assert.equal(series.hasActivity, true);
});

test('an empty transaction list produces no fabricated chart series', () => {
    const series = buildCashFlowSeries([], 'yearly', new Date(2025, 5, 15));

    assert.deepEqual(series, { labels: [], income: [], expenses: [], hasActivity: false });
});

test('chart hover tooltips ignore clicks while bar clicks select an intersecting month', () => {
    assert.deepEqual(cashFlowChartHoverEvents, ['mousemove', 'mouseout']);

    let receivedArguments;
    const chart = {
        getElementsAtEventForMode: (...args) => {
            receivedArguments = args;
            return [{ index: 4 }];
        },
    };
    const event = { type: 'click' };

    assert.equal(getSelectedCashFlowIndex(chart, event), 4);
    assert.deepEqual(receivedArguments, [event, 'nearest', { intersect: true }, true]);
    assert.equal(getSelectedCashFlowIndex(null, event), null);
});

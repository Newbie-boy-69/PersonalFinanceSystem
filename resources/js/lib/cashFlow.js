export function readCashFlowTransactions(transactions) {
    return transactions.reduce((entries, transaction) => {
        const match = String(transaction.transaction_date || '').match(/^(\d{4})-(\d{2})/);
        const amount = Number(transaction.amount);
        const month = match ? Number(match[2]) : 0;

        if (!match || month < 1 || month > 12 || !Number.isFinite(amount) || !['income', 'expense'].includes(transaction.type)) {
            return entries;
        }

        entries.push({ year: Number(match[1]), month, type: transaction.type, amount });
        return entries;
    }, []);
}

export const cashFlowChartHoverEvents = ['mousemove', 'mouseout'];

export function getSelectedCashFlowIndex(chart, event) {
    if (!chart) return null;
    const [element] = chart.getElementsAtEventForMode(event, 'nearest', { intersect: true }, true);
    return element ? element.index : null;
}

export function buildCashFlowSeries(transactions, view, now = new Date()) {
    const entries = readCashFlowTransactions(transactions);
    const totals = new Map();

    if (view === 'monthly') {
        const currentIndex = now.getFullYear() * 12 + now.getMonth();
        const firstIndex = currentIndex - 11;
        for (let index = firstIndex; index <= currentIndex; index += 1) {
            const year = Math.floor(index / 12);
            const month = (index % 12) + 1;
            totals.set(`${year}-${String(month).padStart(2, '0')}`, { income: 0, expense: 0 });
        }
        entries.forEach(({ year, month, type, amount }) => {
            const key = `${year}-${String(month).padStart(2, '0')}`;
            if (totals.has(key)) totals.get(key)[type] += amount;
        });
        const labels = [...totals.keys()];
        return {
            labels: labels.map((key) => {
                const [year, month] = key.split('-').map(Number);
                return new Intl.DateTimeFormat('en-PH', { month: 'short', year: '2-digit' }).format(new Date(year, month - 1, 1));
            }),
            income: labels.map((key) => totals.get(key).income),
            expenses: labels.map((key) => totals.get(key).expense),
            hasActivity: entries.some(({ year, month }) => totals.has(`${year}-${String(month).padStart(2, '0')}`)),
        };
    }

    if (view !== 'yearly' || entries.length === 0) return { labels: [], income: [], expenses: [], hasActivity: false };

    const firstYear = Math.min(...entries.map(({ year }) => year));
    const lastYear = Math.max(now.getFullYear(), ...entries.map(({ year }) => year));
    for (let year = firstYear; year <= lastYear; year += 1) {
        totals.set(String(year), { income: 0, expense: 0 });
    }
    entries.forEach(({ year, type, amount }) => {
        const key = String(year);
        if (totals.has(key)) totals.get(key)[type] += amount;
    });
    const labels = [...totals.keys()];
    return {
        labels,
        income: labels.map((key) => totals.get(key).income),
        expenses: labels.map((key) => totals.get(key).expense),
        hasActivity: true,
    };
}

const MONTH_KEY_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

function parseMonthKey(value) {
    const match = typeof value === 'string' ? MONTH_KEY_PATTERN.exec(value) : null;

    if (!match) {
        return null;
    }

    return { year: Number(match[1]), month: Number(match[2]) };
}

function parseAmount(value) {
    if (typeof value === 'boolean' || value === null || value === undefined || value === '') {
        return null;
    }

    const amount = Number(value);
    return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

/**
 * Build a complete trailing 12-calendar-month chart from database monthly totals.
 * Expected entries contain a YYYY-MM month key, an income/expense type, and a total.
 */
export function buildCashFlowSeries(monthlyTotals, now = new Date()) {
    const currentIndex = now.getFullYear() * 12 + now.getMonth();
    const firstIndex = currentIndex - 11;
    const totals = new Map();

    for (let index = firstIndex; index <= currentIndex; index += 1) {
        const year = Math.floor(index / 12);
        const month = (index % 12) + 1;
        const key = `${year}-${String(month).padStart(2, '0')}`;
        totals.set(key, { income: 0, expense: 0 });
    }

    let hasActivity = false;

    if (Array.isArray(monthlyTotals)) {
        monthlyTotals.forEach((entry) => {
            const month = parseMonthKey(entry?.month);
            const amount = parseAmount(entry?.amount);

            if (!month || amount === null || !['income', 'expense'].includes(entry?.type)) {
                return;
            }

            const key = `${month.year}-${String(month.month).padStart(2, '0')}`;
            const bucket = totals.get(key);

            if (!bucket) {
                return;
            }

            bucket[entry.type] += amount;
            hasActivity = true;
        });
    }

    const keys = [...totals.keys()];
    const labels = keys.map((key) => {
        const [year, month] = key.split('-').map(Number);

        return new Intl.DateTimeFormat('en-PH', {
            month: 'short',
            year: '2-digit',
            timeZone: 'UTC',
        }).format(new Date(Date.UTC(year, month - 1, 1)));
    });

    return {
        keys,
        labels,
        income: keys.map((key) => totals.get(key).income),
        expenses: keys.map((key) => totals.get(key).expense),
        hasActivity,
    };
}

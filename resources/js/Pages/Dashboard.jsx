import { useEffect, useMemo, useRef } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Chart, registerables } from 'chart.js';
import AppLayout from '../Layouts/AppLayout';
import Badge from '../Components/Badge';
import Button from '../Components/Button';
import Card from '../Components/Card';
import EmptyState from '../Components/EmptyState';
import PageHeader from '../Components/PageHeader';
import { useTheme } from '../Components/ThemeProvider';
import { formatCompactCurrency, formatCurrency } from '../Utils/formatCurrency';
import { buildCashFlowSeries } from '../lib/cashFlow';

Chart.register(...registerables);

function getThemeToken(name, fallback) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function formatTransactionDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ''));

    if (!match) {
        return 'Date unavailable';
    }

    const [, year, month, day] = match;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));

    if (date.getUTCFullYear() !== Number(year) || date.getUTCMonth() !== Number(month) - 1 || date.getUTCDate() !== Number(day)) {
        return 'Date unavailable';
    }

    return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(date);
}

function CashFlowChart({ monthlyTotals }) {
    const { resolvedTheme } = useTheme();
    const canvasRef = useRef(null);
    const chartRef = useRef(null);
    const series = useMemo(() => buildCashFlowSeries(monthlyTotals), [monthlyTotals]);

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas || !series.hasActivity) {
            return undefined;
        }

        const success = getThemeToken('--theme-success', resolvedTheme === 'dark' ? '#5cdbac' : '#059669');
        const danger = getThemeToken('--theme-danger', resolvedTheme === 'dark' ? '#ff9290' : '#c2414b');
        const muted = getThemeToken('--theme-muted', resolvedTheme === 'dark' ? '#bac7cd' : '#7c8798');
        const text = getThemeToken('--theme-text', resolvedTheme === 'dark' ? '#edf3f5' : '#172033');
        const surface = getThemeToken('--theme-surface', resolvedTheme === 'dark' ? '#202b33' : '#ffffff');
        const border = getThemeToken('--theme-border', resolvedTheme === 'dark' ? '#3b4a54' : '#dfe5e9');

        chartRef.current = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: series.labels,
                datasets: [
                    { label: 'Income', data: series.income, backgroundColor: success, hoverBackgroundColor: success, borderRadius: 5, maxBarThickness: 28 },
                    { label: 'Expenses', data: series.expenses, backgroundColor: danger, hoverBackgroundColor: danger, borderRadius: 5, maxBarThickness: 28 },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8, boxHeight: 8, padding: 18, color: muted },
                    },
                    tooltip: {
                        backgroundColor: surface,
                        titleColor: text,
                        bodyColor: text,
                        borderColor: border,
                        borderWidth: 1,
                        callbacks: { label: (context) => `${context.dataset.label}: ${formatCurrency(context.parsed.y)}` },
                    },
                },
                scales: {
                    x: { grid: { display: false }, border: { display: false }, ticks: { color: muted, maxRotation: 0, autoSkip: true, maxTicksLimit: 12 } },
                    y: { beginAtZero: true, border: { display: false }, grid: { color: border }, ticks: { color: muted, maxTicksLimit: 5, callback: (value) => formatCompactCurrency(value) } },
                },
            },
        });

        return () => {
            chartRef.current?.destroy();
            chartRef.current = null;
        };
    }, [resolvedTheme, series]);

    return (
        <Card as="section" className="min-w-0 xl:col-span-3" aria-labelledby="cash-flow-heading">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 id="cash-flow-heading" className="text-lg font-bold tracking-tight text-slate-900">Cash flow</h2>
                    <p className="mt-1 text-sm text-slate-500">Recorded income and expenses by month.</p>
                </div>
                <Badge variant="primary" size="sm">Last 12 calendar months</Badge>
            </div>

            {series.hasActivity ? (
                <>
                    <div className="relative mt-5 h-[260px] min-w-0 w-full sm:h-[310px]">
                        <canvas ref={canvasRef} role="img" aria-label="Bar chart comparing recorded income and expenses for each of the last 12 calendar months." />
                    </div>
                    <ul className="sr-only" aria-label="Cash flow chart values">
                        {series.labels.map((label, index) => (
                            <li key={series.keys[index]}>
                                {label}: income {formatCurrency(series.income[index])}, expenses {formatCurrency(series.expenses[index])}.
                            </li>
                        ))}
                    </ul>
                </>
            ) : (
                <EmptyState
                    className="mt-5"
                    title="No cash flow in this period"
                    description="Monthly income and expense totals will appear here when you record transactions in the last 12 calendar months."
                    action={<Button href="/transactions/create" size="sm">Add transaction</Button>}
                />
            )}
        </Card>
    );
}

export default function Dashboard({
    totalIncome = 0,
    totalExpenses = 0,
    currentBalance = 0,
    totalSavings = 0,
    cashFlowMonthlyTotals = [],
    recentTransactions = [],
}) {
    const { auth } = usePage().props;
    const userName = typeof auth?.user?.name === 'string' ? auth.user.name.trim().split(/\s+/)[0] : '';
    const recentItems = Array.isArray(recentTransactions) ? recentTransactions : [];
    const monthlyTotals = Array.isArray(cashFlowMonthlyTotals) ? cashFlowMonthlyTotals : [];

    const summary = [
        { title: 'Total Income', amount: totalIncome ?? 0, note: 'Money received', type: 'income' },
        { title: 'Total Expenses', amount: totalExpenses ?? 0, note: 'Money spent', type: 'expense' },
        { title: 'Current Balance', amount: currentBalance ?? 0, note: 'Income minus expenses', type: 'balance' },
        { title: 'Total Savings', amount: totalSavings ?? 0, note: 'Across your savings goals', type: 'savings' },
    ];

    const shortcuts = [
        { label: 'Add transaction', href: '/transactions/create', icon: '＋' },
        { label: 'Manage transactions', href: '/transactions', icon: '↔' },
        { label: 'Review budgets', href: '/budgets', icon: '▤' },
        { label: 'Savings goals', href: '/savings-goals', icon: '◷' },
        { label: 'Explore reports', href: '/reports', icon: '▥' },
    ];

    return (
        <AppLayout>
            <div className="space-y-6 sm:space-y-7">
                <PageHeader
                    title="Overview"
                    description={`Welcome back, ${userName || 'there'}. Here’s your financial picture at a glance.`}
                    action={<Button href="/transactions/create" size="md">＋ Add transaction</Button>}
                    className="mb-0"
                />

                <section className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Financial summary">
                    {summary.map((item) => {
                        const isNegativeBalance = item.type === 'balance' && Number(item.amount) < 0;
                        const color = item.type === 'income'
                            ? 'text-theme-success'
                            : item.type === 'expense' || isNegativeBalance
                                ? 'text-theme-danger'
                                : item.type === 'savings'
                                    ? 'text-amber-700 dark:text-amber-300'
                                    : 'text-theme-brand';

                        return (
                            <Card key={item.title} className="min-w-0 p-5 sm:p-6">
                                <p className="text-sm font-medium text-slate-500">{item.title}</p>
                                <p className={`mt-3 break-words text-2xl font-bold leading-tight tracking-tight tabular-nums sm:text-3xl ${color}`}>
                                    {formatCurrency(item.amount)}
                                </p>
                                <p className="mt-2 text-xs text-slate-500">{item.note}</p>
                            </Card>
                        );
                    })}
                </section>

                <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-5" aria-label="Cash flow and account overview">
                    <CashFlowChart monthlyTotals={monthlyTotals} />
                    <Card as="section" className="min-w-0 xl:col-span-2" aria-labelledby="snapshot-heading">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h2 id="snapshot-heading" className="text-lg font-bold tracking-tight text-slate-900">Financial snapshot</h2>
                                <p className="mt-1 text-sm text-slate-500">Your all-time totals at a glance.</p>
                            </div>
                            <Badge variant="neutral" size="sm">All-time</Badge>
                        </div>
                        <div className="mt-5 rounded-xl bg-emerald-50 p-5 dark:bg-theme-success/10">
                            <p className="text-sm font-medium text-slate-600">Current balance</p>
                            <p className="mt-2 break-words text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">
                                {formatCurrency(currentBalance ?? 0)}
                            </p>
                            <p className="mt-2 text-xs text-slate-600">Recorded income minus recorded expenses.</p>
                        </div>
                        <dl className="mt-5 divide-y divide-slate-100 dark:divide-theme-border">
                            <div className="flex min-w-0 items-center justify-between gap-3 py-3">
                                <dt className="text-sm text-slate-500">Total income</dt>
                                <dd className="min-w-0 break-words text-right text-sm font-semibold text-theme-success">{formatCurrency(totalIncome ?? 0)}</dd>
                            </div>
                            <div className="flex min-w-0 items-center justify-between gap-3 py-3">
                                <dt className="text-sm text-slate-500">Total expenses</dt>
                                <dd className="min-w-0 break-words text-right text-sm font-semibold text-theme-danger">{formatCurrency(totalExpenses ?? 0)}</dd>
                            </div>
                            <div className="flex min-w-0 items-center justify-between gap-3 py-3">
                                <dt className="text-sm text-slate-500">Total savings</dt>
                                <dd className="min-w-0 break-words text-right text-sm font-semibold text-slate-800">{formatCurrency(totalSavings ?? 0)}</dd>
                            </div>
                        </dl>
                    </Card>
                </section>

                <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3" aria-label="Recent transactions and shortcuts">
                    <Card as="section" className="min-w-0 xl:col-span-2" aria-labelledby="recent-transactions-heading">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 id="recent-transactions-heading" className="text-lg font-bold tracking-tight text-slate-900">Recent transactions</h2>
                                <p className="mt-1 text-sm text-slate-500">Your latest recorded activity.</p>
                            </div>
                            <Link href="/transactions" className="rounded-lg px-3 py-2 text-sm font-semibold text-theme-brand hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-brand dark:hover:bg-theme-success/10">
                                View all <span aria-hidden="true">→</span>
                            </Link>
                        </div>

                        {recentItems.length === 0 ? (
                            <EmptyState
                                className="mt-5"
                                title="No transactions yet"
                                description="Add your first transaction to see it in your recent activity."
                                action={<Button href="/transactions/create" size="sm">Add transaction</Button>}
                            />
                        ) : (
                            <ul className="mt-5 grid min-w-0 gap-2">
                                {recentItems.map((transaction) => {
                                    const isIncome = transaction.type === 'income';
                                    const title = typeof transaction.title === 'string' && transaction.title.trim() ? transaction.title : 'Untitled transaction';
                                    const category = typeof transaction.category === 'string' && transaction.category.trim() ? transaction.category : 'Uncategorized';
                                    const dateLabel = formatTransactionDate(transaction.transaction_date);

                                    return (
                                        <li key={transaction.id} className="min-w-0">
                                            <Link
                                                href={`/transactions/${transaction.id}/edit`}
                                                aria-label={`Edit ${title}`}
                                                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-xl border border-slate-200 p-3 transition hover:border-emerald-200 hover:bg-emerald-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-brand focus-visible:ring-offset-2 dark:border-theme-border dark:hover:bg-theme-success/10 sm:px-4"
                                            >
                                                <span className="min-w-0">
                                                    <span className="block break-words text-sm font-semibold text-slate-800">{title}</span>
                                                    <span className="mt-1 block text-xs text-slate-500">{category} · {dateLabel}</span>
                                                </span>
                                                <span className="flex flex-col items-end gap-1">
                                                    <span className={`break-words text-right text-sm font-bold tabular-nums ${isIncome ? 'text-theme-success' : 'text-theme-danger'}`}>
                                                        {isIncome ? '+' : '−'}{formatCurrency(transaction.amount)}
                                                    </span>
                                                    <Badge
                                                        variant={isIncome ? 'income' : 'expense'}
                                                        size="sm"
                                                        className={isIncome
                                                            ? 'dark:border-theme-success/30 dark:bg-theme-success/10 dark:text-theme-success'
                                                            : 'dark:border-theme-danger/30 dark:bg-theme-danger/10 dark:text-theme-danger'}
                                                    >
                                                        {isIncome ? 'Income' : 'Expense'}
                                                    </Badge>
                                                </span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </Card>

                    <Card as="section" aria-labelledby="quick-access-heading">
                        <h2 id="quick-access-heading" className="text-lg font-bold tracking-tight text-slate-900">Quick access</h2>
                        <p className="mt-1 text-sm text-slate-500">Jump straight into your finance tools.</p>
                        <nav className="mt-5 grid gap-2" aria-label="Dashboard shortcuts">
                            {shortcuts.map((item) => (
                                <Link key={item.href} href={item.href} className="group flex min-h-12 min-w-0 items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-brand focus-visible:ring-offset-2 dark:border-theme-border dark:hover:bg-theme-success/10">
                                    <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-slate-100 text-lg text-slate-600 dark:bg-theme-background dark:text-theme-text" aria-hidden="true">{item.icon}</span>
                                    <span className="min-w-0 flex-1 break-words">{item.label}</span>
                                    <span className="text-slate-400 transition group-hover:translate-x-0.5" aria-hidden="true">→</span>
                                </Link>
                            ))}
                        </nav>
                    </Card>
                </section>
            </div>
        </AppLayout>
    );
}

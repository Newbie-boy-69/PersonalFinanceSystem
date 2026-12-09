import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Chart, registerables } from 'chart.js';
import { usePage } from '@inertiajs/react';
import { buildCashFlowSeries, cashFlowChartHoverEvents, getSelectedCashFlowIndex } from '../lib/cashFlow';
import { useTheme } from '../Components/ThemeProvider';

Chart.register(...registerables);

const formatCurrency = (amount) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(amount || 0));

const compactCurrency = (amount) => new Intl.NumberFormat('en-PH', {
    style: 'currency', currency: 'PHP', notation: 'compact', maximumFractionDigits: 1,
}).format(Number(amount || 0));
const themeToken = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

const formatTransactionDate = (value) => {
    const [year, month, day] = String(value || '').slice(0, 10).split('-').map(Number);
    if (!year || !month || !day) return value || 'Date unavailable';
    return new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(year, month - 1, day));
};

function CashFlowChart({ transactions }) {
    const { resolvedTheme } = useTheme();
    const canvasRef = useRef(null);
    const chartRef = useRef(null);
    const [view, setView] = useState('monthly');
    const [selectedIndex, setSelectedIndex] = useState(null);
    const series = useMemo(() => buildCashFlowSeries(transactions, view), [transactions, view]);

    useEffect(() => {
        setSelectedIndex(null);
    }, [view]);

    useEffect(() => {
        if (!canvasRef.current || series.labels.length === 0) return undefined;

        chartRef.current = new Chart(canvasRef.current, {
            type: 'bar',
            data: {
                labels: series.labels,
                datasets: [
                    { label: 'Income', data: series.income, backgroundColor: themeToken('--color-success', '#087451'), hoverBackgroundColor: '#087c5b', borderRadius: 5, maxBarThickness: 28 },
                    { label: 'Expenses', data: series.expenses, backgroundColor: themeToken('--color-danger', '#b42335'), hoverBackgroundColor: '#db5e5a', borderRadius: 5, maxBarThickness: 28 },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                events: cashFlowChartHoverEvents,
                interaction: { mode: 'nearest', intersect: true },
                plugins: {
                    legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8, boxHeight: 8, padding: 18, color: themeToken('--color-muted', '#596873'), font: { family: 'Instrument Sans, sans-serif', size: 12 } } },
                    tooltip: {
                        backgroundColor: themeToken('--color-surface', '#ffffff'),
                        titleColor: themeToken('--color-text', '#24313a'),
                        bodyColor: themeToken('--color-text', '#24313a'),
                        borderColor: themeToken('--color-border', '#dfe5e9'),
                        borderWidth: 1,
                        callbacks: {
                            label: (context) => `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`,
                        },
                    },
                },
                scales: {
                    x: { grid: { display: false }, border: { display: false }, ticks: { color: themeToken('--color-muted', '#596873'), maxRotation: 0, autoSkip: true, maxTicksLimit: view === 'monthly' ? 12 : 8 } },
                    y: { beginAtZero: true, border: { display: false }, grid: { color: themeToken('--color-border', '#dfe5e9') }, ticks: { color: themeToken('--color-muted', '#596873'), maxTicksLimit: 5, callback: (value) => compactCurrency(value) } },
                },
            },
        });

        return () => {
            chartRef.current?.destroy();
            chartRef.current = null;
        };
    }, [series, view]);

    useLayoutEffect(() => {
        const chart = chartRef.current;
        if (!chart) return;
        const active = chart.getActiveElements();
        const anchor = active[0]?.element?.getCenterPoint?.();
        const green = themeToken('--color-success', resolvedTheme === 'dark' ? '#5cdbac' : '#087451');
        const danger = themeToken('--color-danger', resolvedTheme === 'dark' ? '#ff9290' : '#b42335');
        const tokenText = themeToken('--color-muted', resolvedTheme === 'dark' ? '#bac7cd' : '#596873');
        const text = themeToken('--color-text', resolvedTheme === 'dark' ? '#edf3f5' : '#24313a');
        const surface = themeToken('--color-surface', resolvedTheme === 'dark' ? '#202b33' : '#ffffff');
        const border = themeToken('--color-border', resolvedTheme === 'dark' ? '#3b4a54' : '#dfe5e9');
        chart.data.datasets[0].backgroundColor = green;
        chart.data.datasets[0].hoverBackgroundColor = resolvedTheme === 'dark' ? '#38c997' : '#065f46';
        chart.data.datasets[1].backgroundColor = danger;
        chart.data.datasets[1].hoverBackgroundColor = resolvedTheme === 'dark' ? '#ffaaa8' : '#a91f2f';
        chart.options.plugins.legend.labels.color = tokenText;
        Object.assign(chart.options.plugins.tooltip, { backgroundColor: surface, titleColor: text, bodyColor: text, borderColor: border });
        chart.options.scales.x.ticks.color = tokenText;
        chart.options.scales.y.ticks.color = tokenText;
        chart.options.scales.y.grid.color = border;
        chart.update('none');
        if (active.length && anchor) {
            chart.setActiveElements(active);
            chart.tooltip?.setActiveElements(active, anchor);
            chart.draw();
        }
    }, [resolvedTheme]);

    const selectChartValue = (event) => {
        setSelectedIndex(getSelectedCashFlowIndex(chartRef.current, event.nativeEvent));
    };

    return <article className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
                <h2 className="text-lg font-bold tracking-tight text-slate-900">Cash flow</h2>
                <p className="mt-1 text-sm text-slate-500">Compare recorded income and expenses over time.</p>
            </div>
            <div className="inline-flex flex-none rounded-xl border border-slate-200 bg-slate-50 p-1" role="group" aria-label="Cash flow period">
                {['monthly', 'yearly'].map((period) => <button key={period} type="button" aria-pressed={view === period} onClick={() => setView(period)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${view === period ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{period}</button>)}
            </div>
        </div>
        <p className="mt-4 text-xs font-medium text-slate-400">{view === 'monthly' ? 'Monthly totals · last 12 months' : 'Annual totals · all recorded years'}</p>
        {series.hasActivity ? <>
            <div className="relative mt-2 h-[270px] min-w-0 w-full sm:h-[320px]">
                <canvas ref={canvasRef} onClick={selectChartValue} role="img" aria-label={`Income and expenses, ${view} view. Hover for values or click a bar to pin its values below.`} />
            </div>
            {selectedIndex !== null && series.labels[selectedIndex] && <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs" aria-live="polite">
                <strong className="text-slate-700">{series.labels[selectedIndex]}</strong>
                <span className="text-emerald-700">Income: {formatCurrency(series.income[selectedIndex])}</span>
                <span className="text-rose-700">Expenses: {formatCurrency(series.expenses[selectedIndex])}</span>
            </div>}
        </> : <div className="mt-5 grid h-[270px] place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 text-center text-sm text-slate-500 sm:h-[320px]">
            {transactions.length === 0 ? 'No transactions have been recorded yet.' : 'No transactions in this period. Try the yearly view to see earlier activity.'}
        </div>}
    </article>;
}

export default function Dashboard({ totalIncome = 0, totalExpenses = 0, currentBalance = 0, totalSavings = 0, cashFlowTransactions = [], recentTransactions = [] }) {
    const { auth } = usePage().props;
    const cards = [
        { title: 'Total Income', amount: totalIncome, icon: 'income', note: 'Money received' },
        { title: 'Total Expenses', amount: totalExpenses, icon: 'expenses', note: 'Money spent' },
        { title: 'Current Balance', amount: currentBalance, icon: 'balance', note: 'Available balance', primary: true },
        { title: 'Total Savings', amount: totalSavings, icon: 'savings', note: 'Across your goals' },
    ];

    const metricIcons = {
        income: <><path d="M5 16 16 5" /><path d="M7 5h9v9" /></>,
        expenses: <><path d="M5 8h14v11H5z" /><path d="M8 8V6a4 4 0 0 1 8 0v2M9 12h6" /></>,
        balance: <><rect x="3.5" y="6" width="17" height="13" rx="2.5" /><path d="M3.5 10h17M15 14h2" /><path d="M7 6V4.5h10" /></>,
        savings: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2M8 3.8 6.5 2M16 3.8 17.5 2" /></>,
    };

    const shortcutIcons = {
        transactions: <><path d="M4 7h15M15 3l4 4-4 4M20 17H5m4 4-4-4 4-4" /></>,
        budgets: <><path d="M4 5.5h16M4 12h16M4 18.5h16" /><circle cx="8" cy="5.5" r="1.8" fill="currentColor" /><circle cx="15" cy="12" r="1.8" fill="currentColor" /><circle cx="10" cy="18.5" r="1.8" fill="currentColor" /></>,
        savings: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2M8 3.8 6.5 2M16 3.8 17.5 2" /></>,
        reports: <><path d="M4 19V5m0 14h16" /><path d="m7 15 4-4 3 2 5-6" /><path d="M16 7h3v3" /></>,
    };

    const shortcuts = [
        { label: 'Manage transactions', href: '/transactions', icon: 'transactions' },
        { label: 'Review budgets', href: '/budgets', icon: 'budgets' },
        { label: 'Savings goals', href: '/savings-goals', icon: 'savings' },
        { label: 'Explore reports', href: '/reports', icon: 'reports' },
    ];

    return <>
        <div className="space-y-7">
            <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0">
                    <h1 className="mb-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Overview</h1>
                    <p className="text-slate-500">Welcome back, {auth?.user?.name?.split(' ')[0] || 'there'}. Here’s your financial picture at a glance.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <a href="/transactions/create" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm shadow-emerald-700/20 transition hover:bg-emerald-700">＋ Add transaction</a>
                    <a href="/reports" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50">View reports <span aria-hidden="true">↗</span></a>
                </div>
            </section>
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-label="Financial summary">
                {cards.map((card) => <article key={card.title} className={`relative flex min-h-[168px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md md:p-6 ${card.primary ? 'border-emerald-700 bg-gradient-to-br from-emerald-700 to-emerald-600 text-white shadow-emerald-900/10' : 'border-slate-200/80 bg-white text-slate-900'}`}>
                    {card.primary && <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border-[22px] border-white/5" />}
                    <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className={`text-sm font-medium ${card.primary ? 'text-emerald-50/90' : 'text-slate-500'}`}>{card.title}</p>
                            <p className="mt-4 break-words text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{formatCurrency(card.amount)}</p>
                        </div>
                        <span className={`grid h-11 w-11 flex-none place-items-center rounded-xl ${card.primary ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-700'}`}>
                            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{metricIcons[card.icon]}</svg>
                        </span>
                    </div>
                    <p className={`relative mt-4 text-xs ${card.primary ? 'text-emerald-50/80' : 'text-slate-400'}`}>{card.note}</p>
                    {!card.primary && <span aria-hidden="true" className="absolute bottom-0 left-5 right-5 h-0.5 rounded-full bg-emerald-500/35" />}
                </article>)}
            </section>
            <section className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-5" aria-label="Wallet and cash flow">
                <article className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <h2 className="text-lg font-bold tracking-tight text-slate-900">My Wallet</h2>
                            <p className="mt-1 text-sm text-slate-500">Your personal finance overview.</p>
                        </div>
                        <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-emerald-50 text-emerald-700"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{metricIcons.balance}</svg></span>
                    </div>
                    <div className="mt-5 rounded-xl bg-gradient-to-br from-emerald-700 to-emerald-600 p-5 text-white shadow-sm shadow-emerald-900/10">
                        <p className="text-sm font-medium text-emerald-50/90">Current balance</p>
                        <p className="mt-2 break-words text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{formatCurrency(currentBalance)}</p>
                        <p className="mt-2 text-xs text-emerald-50/80">Available after recorded expenses</p>
                    </div>
                    <div className="mt-5 divide-y divide-slate-100">
                        {[
                            { label: 'Total income', amount: totalIncome, tone: 'text-emerald-700', icon: metricIcons.income },
                            { label: 'Total expenses', amount: totalExpenses, tone: 'text-rose-700', icon: metricIcons.expenses },
                            { label: 'Total savings', amount: totalSavings, tone: 'text-slate-800', icon: metricIcons.savings },
                        ].map((item) => <div key={item.label} className="flex min-w-0 items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                            <div className="flex min-w-0 items-center gap-2.5 text-sm text-slate-500">
                                <span className={`grid h-8 w-8 flex-none place-items-center rounded-lg bg-slate-50 ${item.tone}`}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.icon}</svg></span>
                                <span className="truncate">{item.label}</span>
                            </div>
                            <strong className={`min-w-0 break-words text-right text-sm font-semibold ${item.tone}`}>{formatCurrency(item.amount)}</strong>
                        </div>)}
                    </div>
                </article>
                <CashFlowChart transactions={cashFlowTransactions} />
            </section>
            <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="recent-activities-heading">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2 id="recent-activities-heading" className="text-lg font-bold tracking-tight text-slate-900">Recent activities</h2>
                        <p className="mt-1 text-sm text-slate-500">Your latest recorded transactions.</p>
                    </div>
                    <a href="/transactions" className="inline-flex min-h-9 flex-none items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800">View all <span aria-hidden="true">→</span></a>
                </div>
                {recentTransactions.length === 0 ? <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-8 text-center">
                    <p className="text-sm font-medium text-slate-700">No transactions recorded yet.</p>
                    <a href="/transactions/create" className="mt-2 inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800">Add your first transaction <span className="ml-1" aria-hidden="true">→</span></a>
                </div> : <>
                    <div className="mt-6 hidden grid-cols-[minmax(0,1.5fr)_minmax(110px,.9fr)_minmax(110px,.8fr)_minmax(125px,.8fr)] gap-4 border-b border-slate-100 px-4 pb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400 lg:grid">
                        <span>Transaction</span><span>Category</span><span>Date</span><span className="text-right">Amount</span>
                    </div>
                    <div className="mt-3 grid min-w-0 gap-2">
                        {recentTransactions.map((transaction) => {
                            const income = transaction.type === 'income';
                            const dateLabel = formatTransactionDate(transaction.transaction_date);
                            return <a key={transaction.id} href={`/transactions/${transaction.id}/edit`} aria-label={`Edit ${transaction.title}`} className="group grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 rounded-xl border border-slate-100 bg-white px-3.5 py-3 transition-colors hover:border-emerald-200 hover:bg-emerald-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(110px,.9fr)_minmax(110px,.8fr)_minmax(125px,.8fr)] lg:gap-4 lg:px-4">
                                <span className="flex min-w-0 items-center gap-3">
                                    <span className={`grid h-9 w-9 flex-none place-items-center rounded-xl ${income ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{income ? <><path d="M12 19V5" /><path d="m6 11 6-6 6 6" /></> : <><path d="M12 5v14" /><path d="m18 13-6 6-6-6" /></>}</svg>
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block break-words text-sm font-semibold text-slate-800 group-hover:text-slate-950">{transaction.title}</span>
                                        <span className={`mt-0.5 block text-xs font-medium ${income ? 'text-emerald-700' : 'text-rose-700'}`}>{income ? 'Income' : 'Expense'}</span>
                                    </span>
                                </span>
                                <span className="hidden min-w-0 truncate text-sm text-slate-600 lg:block">{transaction.category || 'Uncategorized'}</span>
                                <time dateTime={transaction.transaction_date} className="hidden text-sm text-slate-500 lg:block">{dateLabel}</time>
                                    <span className={`min-w-0 break-words text-right text-sm font-bold tabular-nums ${income ? 'text-emerald-700' : 'text-rose-700'}`}>{income ? '+' : '−'}{formatCurrency(transaction.amount)}</span>
                                <span className="col-span-2 flex min-w-0 flex-wrap items-center gap-x-2 text-xs text-slate-500 lg:hidden">
                                    <span className="max-w-[70%] break-words">{transaction.category || 'Uncategorized'}</span><span aria-hidden="true">·</span><time dateTime={transaction.transaction_date}>{dateLabel}</time>
                                </span>
                            </a>;
                        })}
                    </div>
                </>}
            </section>
            <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3" aria-label="Financial details and shortcuts">
                <article className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                            <h2 className="text-lg font-bold tracking-tight text-slate-900">Financial snapshot</h2>
                            <p className="mt-1 text-sm text-slate-500">A simple breakdown of your current finances.</p>
                        </div>
                        <span className="rounded-full border border-slate-100 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500">All-time</span>
                    </div>
                    <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
                        <div className="flex min-w-0 flex-col justify-between rounded-xl border border-emerald-100 bg-emerald-50/70 p-5 sm:p-6">
                            <div className="flex items-center gap-2 text-sm font-medium text-emerald-800">
                                <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/80 text-emerald-700"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{metricIcons.balance}</svg></span>
                                Current balance
                            </div>
                            <p className="mt-5 break-words text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">{formatCurrency(currentBalance)}</p>
                            <p className="mt-2 text-xs text-emerald-800/75">Income after recorded expenses</p>
                        </div>
                        <div className="grid min-w-0 grid-cols-1 gap-3">
                            <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-emerald-50 text-emerald-700"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{metricIcons.income}</svg></span>
                                    <div className="min-w-0"><p className="text-xs font-medium text-slate-500">Total income</p><p className="mt-1 break-words text-base font-bold leading-tight text-emerald-700 sm:text-lg">{formatCurrency(totalIncome)}</p></div>
                                </div>
                                <span className="h-8 w-1 flex-none rounded-full bg-emerald-400/70" aria-hidden="true" />
                            </div>
                            <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-rose-50 text-rose-700"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{metricIcons.expenses}</svg></span>
                                    <div className="min-w-0"><p className="text-xs font-medium text-slate-500">Total expenses</p><p className="mt-1 break-words text-base font-bold leading-tight text-rose-700 sm:text-lg">{formatCurrency(totalExpenses)}</p></div>
                                </div>
                                <span className="h-8 w-1 flex-none rounded-full bg-rose-400/70" aria-hidden="true" />
                            </div>
                        </div>
                    </div>
                </article>
                <article className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                    <div>
                        <h2 className="text-lg font-bold tracking-tight text-slate-900">Quick access</h2>
                        <p className="mt-1 text-sm text-slate-500">Go straight to a common task.</p>
                    </div>
                    <div className="mt-5 grid gap-2.5">
                        {shortcuts.map((item) => <a key={item.href} href={item.href} className="group flex min-h-14 min-w-0 items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 text-sm font-semibold text-slate-700 transition duration-150 hover:border-emerald-200 hover:bg-emerald-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2">
                            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-slate-50 text-slate-600 transition-colors group-hover:bg-emerald-100 group-hover:text-emerald-700"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shortcutIcons[item.icon]}</svg></span>
                            <span className="min-w-0 flex-1 break-words">{item.label}</span>
                            <span className="flex-none text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600" aria-hidden="true">→</span>
                        </a>)}
                    </div>
                </article>
            </section>
        </div>
    </>;
}

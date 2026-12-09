import { useEffect, useMemo, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { router } from '@inertiajs/react';
import Badge from '../../Components/Badge';
import Card from '../../Components/Card';
import EmptyState from '../../Components/EmptyState';
import Input from '../../Components/Input';
import PageHeader from '../../Components/PageHeader';
import { useTheme } from '../../Components/ThemeProvider';
import AppLayout from '../../Layouts/AppLayout';

Chart.register(...registerables);

function getThemeToken(name, fallback) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function hexToRgba(color, alpha) {
    const normalizedColor = color.replace('#', '');
    const hex = normalizedColor.length === 3
        ? normalizedColor.split('').map((character) => character + character).join('')
        : normalizedColor;

    if (!/^[\da-f]{6}$/i.test(hex)) {
        return `rgba(5, 150, 105, ${alpha})`;
    }

    const red = Number.parseInt(hex.slice(0, 2), 16);
    const green = Number.parseInt(hex.slice(2, 4), 16);
    const blue = Number.parseInt(hex.slice(4, 6), 16);

    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function getChartTheme(resolvedTheme) {
    return {
        success: getThemeToken('--theme-success', resolvedTheme === 'dark' ? '#5cdbac' : '#059669'),
        danger: getThemeToken('--theme-danger', resolvedTheme === 'dark' ? '#ff9290' : '#c2414b'),
        muted: getThemeToken('--theme-muted', resolvedTheme === 'dark' ? '#bac7cd' : '#7c8798'),
        surface: getThemeToken('--theme-surface', resolvedTheme === 'dark' ? '#202b33' : '#ffffff'),
        text: getThemeToken('--theme-text', resolvedTheme === 'dark' ? '#edf3f5' : '#172033'),
        border: getThemeToken('--theme-border', resolvedTheme === 'dark' ? '#3b4a54' : '#dfe5e9'),
        brand: getThemeToken('--theme-brand', resolvedTheme === 'dark' ? '#5cdbac' : '#0f766e'),
    };
}

function getCategoryPalette(chartTheme, resolvedTheme) {
    const additionalColors = resolvedTheme === 'dark'
        ? ['#f4c46b', '#79b9ff', '#c3a3ff', '#76d7d0', '#ffad7a']
        : ['#b88a3b', '#2874a6', '#7653a5', '#168b83', '#c25b24'];

    return [chartTheme.success, chartTheme.danger, chartTheme.brand, ...additionalColors];
}

export default function Index({
    month,
    transactions,
    totalIncome,
    totalExpenses,
    balance,
    expensesByCategory,
}) {
    const { resolvedTheme } = useTheme();
    const pieCanvas = useRef(null);
    const trendCanvas = useRef(null);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(Number(amount) || 0);
    };

    const categoryLabels = Object.keys(expensesByCategory || {});
    const categoryValues = Object.values(expensesByCategory || {});
    const dailySeries = useMemo(() => {
        const dailyData = {};

        transactions.forEach((transaction) => {
            const date = transaction.transaction_date;

            if (!dailyData[date]) {
                dailyData[date] = {
                    income: 0,
                    expense: 0,
                };
            }

            dailyData[date][transaction.type] += Number(transaction.amount);
        });

        const dates = Object.keys(dailyData).sort();

        return {
            dates,
            incomeData: dates.map((date) => dailyData[date].income),
            expenseData: dates.map((date) => dailyData[date].expense),
        };
    }, [transactions]);

    const dailyChartSummary = dailySeries.dates.length === 0
        ? 'No daily income or expense data is available for this month.'
        : dailySeries.dates.map((date, index) =>
            `${date}: income ${formatCurrency(dailySeries.incomeData[index])}, expenses ${formatCurrency(dailySeries.expenseData[index])}`,
        ).join('. ');

    useEffect(() => {
        if (!pieCanvas.current || categoryLabels.length === 0) {
            return undefined;
        }

        const chartTheme = getChartTheme(resolvedTheme);
        const categoryPalette = getCategoryPalette(chartTheme, resolvedTheme);
        const chart = new Chart(pieCanvas.current, {
            type: 'pie',
            data: {
                labels: categoryLabels,
                datasets: [{
                    data: categoryValues,
                    backgroundColor: categoryLabels.map((_, index) =>
                        categoryPalette[index % categoryPalette.length],
                    ),
                    borderColor: chartTheme.surface,
                    borderWidth: 2,
                }],
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: chartTheme.muted,
                            usePointStyle: true,
                            padding: 18,
                        },
                    },
                    tooltip: {
                        backgroundColor: chartTheme.surface,
                        titleColor: chartTheme.text,
                        bodyColor: chartTheme.text,
                        borderColor: chartTheme.border,
                        borderWidth: 1,
                        callbacks: {
                            label: (context) => {
                                return context.label + ': ' +
                                    formatCurrency(context.raw);
                            },
                        },
                    },
                },
            },
        });

        return () => chart.destroy();
    }, [month, expensesByCategory, resolvedTheme]);

    useEffect(() => {
        if (!trendCanvas.current || dailySeries.dates.length === 0) {
            return undefined;
        }

        const chartTheme = getChartTheme(resolvedTheme);
        const chart = new Chart(trendCanvas.current, {
            type: 'line',
            data: {
                labels: dailySeries.dates,
                datasets: [
                    {
                        label: 'Income',
                        data: dailySeries.incomeData,
                        borderColor: chartTheme.success,
                        backgroundColor: hexToRgba(chartTheme.success, 0.14),
                        pointBackgroundColor: chartTheme.success,
                        tension: 0.4,
                        fill: true,
                    },
                    {
                        label: 'Expenses',
                        data: dailySeries.expenseData,
                        borderColor: chartTheme.danger,
                        backgroundColor: hexToRgba(chartTheme.danger, 0.12),
                        pointBackgroundColor: chartTheme.danger,
                        tension: 0.4,
                        fill: true,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index',
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: chartTheme.muted,
                            usePointStyle: true,
                            padding: 18,
                        },
                    },
                    tooltip: {
                        backgroundColor: chartTheme.surface,
                        titleColor: chartTheme.text,
                        bodyColor: chartTheme.text,
                        borderColor: chartTheme.border,
                        borderWidth: 1,
                    },
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: chartTheme.border },
                        ticks: { color: chartTheme.muted },
                        border: { display: false },
                        title: {
                            display: true,
                            text: 'Amount (₱)',
                            color: chartTheme.muted,
                        },
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: chartTheme.muted },
                        border: { display: false },
                        title: {
                            display: true,
                            text: 'Transaction Date',
                            color: chartTheme.muted,
                        },
                    },
                },
            },
        });

        return () => chart.destroy();
    }, [month, dailySeries, resolvedTheme]);

    const handleMonthChange = (e) => {
        router.get('/reports', {
            month: e.target.value,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const emptyStateClassName = 'dark:border-theme-border dark:bg-theme-surface/40';

    return (
        <AppLayout>
            <div className="space-y-8">
                <PageHeader
                    title="Financial Reports"
                    description="Analyze your income, expenses, and financial activities."
                />

                <Card as="section">
                    <Card.Header
                        title="Monthly Financial Summary"
                        subtitle="Choose a month to review your financial activity."
                    />
                    <Input
                        id="reports-month"
                        type="month"
                        label="Select Month"
                        value={month}
                        onChange={handleMonthChange}
                        className="max-w-xs"
                    />
                </Card>

                <section aria-labelledby="reports-overview-heading">
                    <div className="mb-5">
                        <h2
                            id="reports-overview-heading"
                            className="text-xl font-bold text-slate-900 sm:text-2xl"
                        >
                            Financial Overview
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Your financial performance for the selected month.
                        </p>
                    </div>

                    <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        <Card as="div" className="min-w-0">
                            <dt className="mb-2 text-sm font-medium text-slate-500">
                                Total Income
                            </dt>
                            <dd className="break-words text-2xl font-bold text-theme-success">
                                {formatCurrency(totalIncome)}
                            </dd>
                        </Card>
                        <Card as="div" className="min-w-0">
                            <dt className="mb-2 text-sm font-medium text-slate-500">
                                Total Expenses
                            </dt>
                            <dd className="break-words text-2xl font-bold text-theme-danger">
                                {formatCurrency(totalExpenses)}
                            </dd>
                        </Card>
                        <Card as="div" className="min-w-0">
                            <dt className="mb-2 text-sm font-medium text-slate-500">
                                Monthly Balance
                            </dt>
                            <dd className={`break-words text-2xl font-bold ${Number(balance) >= 0 ? 'text-theme-brand' : 'text-theme-danger'}`}>
                                {formatCurrency(balance)}
                            </dd>
                        </Card>
                    </dl>
                </section>

                <Card as="section">
                    <Card.Header
                        title="Expense Distribution"
                        subtitle="See how your expenses are divided among categories."
                    />
                    {categoryLabels.length === 0 ? (
                        <EmptyState
                            title="No expenses recorded for this month"
                            description="Category expense data will appear here when available."
                            className={emptyStateClassName}
                        />
                    ) : (
                        <>
                            <div
                                role="img"
                                aria-label="Expense distribution by category"
                                aria-describedby="expense-chart-summary"
                                className="mx-auto w-full max-w-[450px]"
                            >
                                <canvas ref={pieCanvas} aria-hidden="true" />
                            </div>
                            <p id="expense-chart-summary" className="sr-only">
                                {categoryLabels.map((category, index) =>
                                    `${category}: ${formatCurrency(categoryValues[index])}`,
                                ).join('. ')}
                            </p>
                        </>
                    )}
                </Card>

                <Card as="section">
                    <Card.Header
                        title="Financial Activity Trend"
                        subtitle="Track your daily income and expenses using a line chart."
                    />
                    {transactions.length === 0 ? (
                        <EmptyState
                            title="No financial activity recorded for this month"
                            description="Daily income and expense trends will appear here when available."
                            className={emptyStateClassName}
                        />
                    ) : (
                        <>
                            <div className="w-full overflow-x-auto">
                                <div
                                    role="img"
                                    aria-label="Daily income and expense trend"
                                    aria-describedby="activity-chart-summary"
                                    className="h-[320px] min-w-[500px]"
                                >
                                    <canvas ref={trendCanvas} aria-hidden="true" />
                                </div>
                            </div>
                            <p id="activity-chart-summary" className="sr-only">
                                {dailyChartSummary}
                            </p>
                        </>
                    )}
                </Card>

                <Card as="section">
                    <Card.Header title="Expenses by Category" />
                    {categoryLabels.length === 0 ? (
                        <EmptyState
                            title="No expenses recorded for this month"
                            description="There are no category totals to display."
                            className={emptyStateClassName}
                        />
                    ) : (
                        <dl>
                            {categoryLabels.map((category, index) => (
                                <div
                                    key={category}
                                    className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-b-0 dark:border-theme-border"
                                >
                                    <dt className="break-words text-sm text-slate-600">
                                        {category}
                                    </dt>
                                    <dd className="break-words text-right text-sm font-semibold tabular-nums text-slate-900">
                                        {formatCurrency(categoryValues[index])}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </Card>

                <Card as="section">
                    <Card.Header title="Transaction Details" />
                    {transactions.length === 0 ? (
                        <EmptyState
                            title="No transactions found for this month"
                            description="Transactions for the selected month will appear here."
                            className={emptyStateClassName}
                        />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <caption className="sr-only">
                                    Transactions for the selected month
                                </caption>
                                <thead>
                                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                                        <th scope="col" className="p-3">Date</th>
                                        <th scope="col" className="p-3">Title</th>
                                        <th scope="col" className="p-3">Category</th>
                                        <th scope="col" className="p-3">Type</th>
                                        <th scope="col" className="p-3 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map((transaction) => {
                                        const isIncome = transaction.type === 'income';
                                        const transactionType = transaction.type.charAt(0).toUpperCase()
                                            + transaction.type.slice(1);

                                        return (
                                            <tr
                                                key={transaction.id}
                                                className="border-b border-slate-100 last:border-b-0 dark:border-theme-border"
                                            >
                                                <td className="whitespace-nowrap p-3 text-sm text-slate-600">
                                                    {transaction.transaction_date}
                                                </td>
                                                <td className="max-w-xs break-words p-3 text-sm font-medium text-slate-900">
                                                    {transaction.title}
                                                </td>
                                                <td className="max-w-xs break-words p-3 text-sm text-slate-600">
                                                    {transaction.category?.name || 'Uncategorized'}
                                                </td>
                                                <td className="p-3">
                                                    <Badge variant={isIncome ? 'income' : 'expense'}>
                                                        {transactionType}
                                                    </Badge>
                                                </td>
                                                <td className="whitespace-nowrap p-3 text-right text-sm font-semibold tabular-nums text-slate-900">
                                                    {formatCurrency(transaction.amount)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}

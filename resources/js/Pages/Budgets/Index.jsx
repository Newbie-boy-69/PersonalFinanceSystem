import { useForm } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import Badge from '../../Components/Badge';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import EmptyState from '../../Components/EmptyState';
import Input from '../../Components/Input';
import PageHeader from '../../Components/PageHeader';
import Select from '../../Components/Select';

function BudgetStatusBadge({ isExceeded }) {
    return (
        <Badge
            variant={isExceeded ? 'expense' : 'income'}
            size="sm"
            className={isExceeded
                ? 'dark:border-theme-danger/30 dark:bg-theme-danger/10 dark:text-theme-danger'
                : 'dark:border-theme-success/30 dark:bg-theme-success/10 dark:text-theme-success'}
        >
            {isExceeded ? 'Budget Exceeded!' : 'Within Budget'}
        </Badge>
    );
}

export default function Index({ budgets, categories }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        category_id: '',
        amount: '',
        start_date: '',
        end_date: '',
    });

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount);
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        post('/budgets', {
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout>
            <div>
                <PageHeader
                    title="Budgets"
                    description="Set spending limits for expense categories and keep track of what remains."
                />

                <Card as="section" aria-labelledby="create-budget-heading" className="mb-6 p-5 sm:p-6">
                    <div className="mb-6">
                        <h2 id="create-budget-heading" className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Create a budget
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Choose an expense category, amount, and date range.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
                        <Select
                            id="category_id"
                            name="category_id"
                            label="Expense category"
                            value={data.category_id}
                            onChange={(event) => setData('category_id', event.target.value)}
                            placeholder={null}
                            required
                            error={errors.category_id}
                        >
                            <option value="">Select Category</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </Select>

                        <Input
                            id="amount"
                            name="amount"
                            label="Budget amount (₱)"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={data.amount}
                            onChange={(event) => setData('amount', event.target.value)}
                            placeholder="Enter budget amount"
                            required
                            error={errors.amount}
                        />

                        <Input
                            id="start_date"
                            name="start_date"
                            label="Start date"
                            type="date"
                            value={data.start_date}
                            onChange={(event) => setData('start_date', event.target.value)}
                            required
                            error={errors.start_date}
                        />

                        <Input
                            id="end_date"
                            name="end_date"
                            label="End date"
                            type="date"
                            value={data.end_date}
                            onChange={(event) => setData('end_date', event.target.value)}
                            required
                            error={errors.end_date}
                        />

                        <div className="md:col-span-2">
                            <Button type="submit" loading={processing} className="w-full sm:w-auto">
                                {processing ? 'Creating budget…' : 'Create budget'}
                            </Button>
                        </div>
                    </form>
                </Card>

                <Card as="section" aria-labelledby="your-budgets-heading" className="p-5 sm:p-6">
                    <div className="mb-5">
                        <h2 id="your-budgets-heading" className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Your budgets
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Review spending, remaining amounts, and budget status.
                        </p>
                    </div>

                    {budgets.length === 0 ? (
                        <EmptyState
                            title="No budgets yet"
                            description="Create a budget above to start tracking spending against an expense category."
                        />
                    ) : (
                        <>
                            <ul className="grid gap-3 xl:hidden" aria-label="Your budgets">
                                {budgets.map((budget) => (
                                    <li key={budget.id} className="min-w-0 rounded-xl border border-slate-200/90 bg-white p-4 dark:border-theme-border">
                                        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
                                            <h3 className="min-w-0 break-words text-sm font-bold text-slate-900">
                                                {budget.category?.name || 'Unknown'}
                                            </h3>
                                            <BudgetStatusBadge isExceeded={budget.is_exceeded} />
                                        </div>

                                        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                                            <div className="min-w-0">
                                                <dt className="text-xs text-slate-500">Budget amount</dt>
                                                <dd className="mt-1 break-words text-sm font-semibold tabular-nums text-slate-800">
                                                    {formatCurrency(budget.amount)}
                                                </dd>
                                            </div>
                                            <div className="min-w-0">
                                                <dt className="text-xs text-slate-500">Total spent</dt>
                                                <dd className="mt-1 break-words text-sm font-semibold tabular-nums text-slate-800">
                                                    {formatCurrency(budget.total_spent)}
                                                </dd>
                                            </div>
                                            <div className="min-w-0">
                                                <dt className="text-xs text-slate-500">Remaining budget</dt>
                                                <dd className={`mt-1 break-words text-sm font-bold tabular-nums ${Number(budget.remaining) < 0 ? 'text-theme-danger' : 'text-theme-success'}`}>
                                                    {formatCurrency(budget.remaining)}
                                                </dd>
                                            </div>
                                            <div className="min-w-0">
                                                <dt className="text-xs text-slate-500">Date range</dt>
                                                <dd className="mt-1 break-words text-xs font-medium text-slate-700">
                                                    {budget.start_date} – {budget.end_date}
                                                </dd>
                                            </div>
                                        </dl>
                                    </li>
                                ))}
                            </ul>

                            <div className="hidden overflow-x-auto xl:block">
                                <table className="w-full min-w-[900px] text-left">
                                    <thead>
                                        <tr className="border-b border-slate-200 dark:border-theme-border">
                                            <th scope="col" className="px-4 py-3 text-xs font-semibold text-slate-600">Category</th>
                                            <th scope="col" className="px-4 py-3 text-xs font-semibold text-slate-600">Budget amount</th>
                                            <th scope="col" className="px-4 py-3 text-xs font-semibold text-slate-600">Total spent</th>
                                            <th scope="col" className="px-4 py-3 text-xs font-semibold text-slate-600">Remaining budget</th>
                                            <th scope="col" className="px-4 py-3 text-xs font-semibold text-slate-600">Start date</th>
                                            <th scope="col" className="px-4 py-3 text-xs font-semibold text-slate-600">End date</th>
                                            <th scope="col" className="px-4 py-3 text-xs font-semibold text-slate-600">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {budgets.map((budget) => (
                                            <tr key={budget.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50 dark:border-theme-border dark:hover:bg-theme-success/10">
                                                <td className="max-w-[220px] break-words px-4 py-4 text-sm font-medium text-slate-800">
                                                    {budget.category?.name || 'Unknown'}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4 text-sm tabular-nums text-slate-700">
                                                    {formatCurrency(budget.amount)}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4 text-sm tabular-nums text-slate-700">
                                                    {formatCurrency(budget.total_spent)}
                                                </td>
                                                <td className={`whitespace-nowrap px-4 py-4 text-sm font-bold tabular-nums ${Number(budget.remaining) < 0 ? 'text-theme-danger' : 'text-theme-success'}`}>
                                                    {formatCurrency(budget.remaining)}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">{budget.start_date}</td>
                                                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">{budget.end_date}</td>
                                                <td className="whitespace-nowrap px-4 py-4">
                                                    <BudgetStatusBadge isExceeded={budget.is_exceeded} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}

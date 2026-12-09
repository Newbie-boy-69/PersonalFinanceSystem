import { useForm } from '@inertiajs/react';
import Badge from '../../Components/Badge';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import EmptyState from '../../Components/EmptyState';
import Input from '../../Components/Input';
import PageHeader from '../../Components/PageHeader';
import AppLayout from '../../Layouts/AppLayout';

function SavingsGoalCard({ goal, formatCurrency }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        amount: '',
    });

    const isCompleted =
        Number(goal.current_amount) >= Number(goal.target_amount);

    const progress = isCompleted
        ? 100
        : Math.min(100, Math.max(0, Number(goal.progress) || 0));

    const handleAddSavings = (e) => {
        e.preventDefault();

        post(`/savings-goals/${goal.id}/add`, {
            onSuccess: () => reset(),
        });
    };

    const amountInputId = `goal-${goal.id}-savings-amount`;

    return (
        <Card as="article" className="flex h-full flex-col">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <h2
                    id={`goal-${goal.id}-title`}
                    className="min-w-0 break-words text-xl font-bold text-slate-900"
                >
                    {goal.name}
                </h2>
                <Badge variant={isCompleted ? 'success' : 'primary'}>
                    {isCompleted ? 'Completed' : 'In progress'}
                </Badge>
            </div>

            <p className="mb-6 break-words text-sm leading-6 text-slate-500">
                {goal.description || 'No description provided.'}
            </p>

            <dl className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0 rounded-xl bg-slate-50 p-4">
                    <dt className="text-sm font-medium text-slate-500">
                        Current savings
                    </dt>
                    <dd className="mt-1 break-words text-xl font-bold text-emerald-700">
                        {formatCurrency(goal.current_amount)}
                    </dd>
                </div>
                <div className="min-w-0 rounded-xl bg-slate-50 p-4">
                    <dt className="text-sm font-medium text-slate-500">
                        Target amount
                    </dt>
                    <dd className="mt-1 break-words text-lg font-semibold text-slate-900">
                        {formatCurrency(goal.target_amount)}
                    </dd>
                </div>
            </dl>

            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-slate-700">Progress</span>
                <span className="font-semibold tabular-nums text-slate-900">
                    {progress.toFixed(1)}%
                </span>
            </div>
            <div
                role="progressbar"
                aria-label={`Progress toward ${goal.name}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="mb-5 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-theme-border"
            >
                <div
                    aria-hidden="true"
                    className="block h-full rounded-full transition-[width] duration-300"
                    style={{
                        width: `${progress}%`,
                        backgroundColor: 'var(--theme-success, #059669)',
                    }}
                />
            </div>

            <p className="mb-5 text-sm text-slate-600">
                <span className="font-semibold text-slate-700">Deadline:</span>{' '}
                {goal.deadline || 'No deadline'}
            </p>

            {isCompleted ? (
                <p className="mt-auto rounded-xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800">
                    Goal completed. You reached your target.
                </p>
            ) : (
                <div className="mt-auto border-t border-slate-200 pt-5">
                    <p className="mb-4 text-sm text-slate-500">
                        Keep saving! You&apos;re making progress.
                    </p>

                    <form onSubmit={handleAddSavings} className="space-y-4">
                        <Input
                            id={amountInputId}
                            name="amount"
                            label="Add savings (₱)"
                            type="number"
                            value={data.amount}
                            onChange={(e) => setData('amount', e.target.value)}
                            error={errors.amount}
                            placeholder="Enter amount"
                            min="0.01"
                            step="0.01"
                            required
                        />

                        <Button type="submit" loading={processing}>
                            {processing ? 'Adding...' : '+ Add Savings'}
                        </Button>
                    </form>
                </div>
            )}
        </Card>
    );
}

export default function Index({ goals }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        target_amount: '',
        deadline: '',
        description: '',
    });

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(Number(amount) || 0);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        post('/savings-goals', {
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout>
            <div className="space-y-8">
                <PageHeader
                    title="Savings Goals"
                    description="Set financial goals and track your savings progress over time."
                />

                <Card as="section">
                    <Card.Header
                        title="Create a savings goal"
                        subtitle="Define a target and make a plan to reach it."
                    />

                    <form
                        onSubmit={handleSubmit}
                        className="grid grid-cols-1 gap-5 md:grid-cols-2"
                    >
                        <Input
                            id="savings-goal-name"
                            name="name"
                            label="Goal name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            error={errors.name}
                            placeholder="e.g. Emergency fund"
                            required
                        />

                        <Input
                            id="savings-goal-target-amount"
                            name="target_amount"
                            label="Target amount (₱)"
                            type="number"
                            value={data.target_amount}
                            onChange={(e) =>
                                setData('target_amount', e.target.value)
                            }
                            error={errors.target_amount}
                            placeholder="Enter target amount"
                            min="0.01"
                            step="0.01"
                            required
                        />

                        <Input
                            id="savings-goal-deadline"
                            name="deadline"
                            label="Target deadline"
                            type="date"
                            value={data.deadline}
                            onChange={(e) => setData('deadline', e.target.value)}
                            error={errors.deadline}
                        />

                        <div className="space-y-1.5 md:col-span-2">
                            <label
                                htmlFor="savings-goal-description"
                                className="block text-sm font-semibold text-slate-700"
                            >
                                Description
                            </label>
                            <textarea
                                id="savings-goal-description"
                                name="description"
                                rows={3}
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                placeholder="Describe what you are saving for..."
                                aria-invalid={errors.description ? 'true' : 'false'}
                                aria-describedby={
                                    errors.description
                                        ? 'savings-goal-description-error'
                                        : undefined
                                }
                                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                                    errors.description
                                        ? 'border-rose-300 focus:border-rose-600 focus:ring-rose-100'
                                        : 'border-slate-300 focus:border-teal-700 focus:ring-teal-100'
                                }`}
                            />
                            {errors.description && (
                                <p
                                    id="savings-goal-description-error"
                                    className="text-xs font-medium text-rose-600"
                                    role="alert"
                                >
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        <div className="md:col-span-2">
                            <Button type="submit" loading={processing}>
                                {processing
                                    ? 'Creating...'
                                    : '+ Create Savings Goal'}
                            </Button>
                        </div>
                    </form>
                </Card>

                <section aria-labelledby="savings-goals-list-heading">
                    <div className="mb-5">
                        <h2
                            id="savings-goals-list-heading"
                            className="text-xl font-bold text-slate-900 sm:text-2xl"
                        >
                            Your savings goals
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Monitor your progress and add savings to each goal.
                        </p>
                    </div>

                    {goals.length === 0 ? (
                        <Card>
                            <EmptyState
                                title="No savings goals yet"
                                description="Create a goal above to start tracking what you are saving for."
                            />
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
                            {goals.map((goal) => (
                                <SavingsGoalCard
                                    key={goal.id}
                                    goal={goal}
                                    formatCurrency={formatCurrency}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}

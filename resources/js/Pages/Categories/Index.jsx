import { useForm } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import Badge from '../../Components/Badge';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import EmptyState from '../../Components/EmptyState';
import Input from '../../Components/Input';
import PageHeader from '../../Components/PageHeader';
import Select from '../../Components/Select';

export default function Index({ categories }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        type: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();

        post('/categories', {
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout>
            <div>
                <PageHeader
                    title="Categories"
                    description="Organize your income and expenses with categories that fit the way you manage your money."
                />

                <Card as="section" aria-labelledby="add-category-heading" className="mb-6 p-5 sm:p-6">
                    <div className="mb-6">
                        <h2 id="add-category-heading" className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Add a category
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Choose a name and whether it tracks income or expenses.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
                        <Input
                            id="name"
                            name="name"
                            label="Category name"
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            placeholder="e.g. Food, Salary, Transportation"
                            required
                            error={errors.name}
                        />

                        <Select
                            id="type"
                            name="type"
                            label="Category type"
                            value={data.type}
                            onChange={(event) => setData('type', event.target.value)}
                            placeholder={null}
                            required
                            error={errors.type}
                        >
                            <option value="">Select Type</option>
                            <option value="income">Income</option>
                            <option value="expense">Expense</option>
                        </Select>

                        <div className="md:col-span-2">
                            <Button type="submit" loading={processing} className="w-full sm:w-auto">
                                {processing ? 'Adding category…' : 'Add category'}
                            </Button>
                        </div>
                    </form>
                </Card>

                <Card as="section" aria-labelledby="saved-categories-heading" className="p-5 sm:p-6">
                    <div className="mb-5">
                        <h2 id="saved-categories-heading" className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Your categories
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Categories available for organizing your transactions.
                        </p>
                    </div>

                    {categories.length === 0 ? (
                        <EmptyState
                            title="No categories yet"
                            description="Add an income or expense category above to start organizing transactions."
                        />
                    ) : (
                        <ul className="grid min-w-0 gap-3 sm:grid-cols-2" aria-label="Saved categories">
                            {categories.map((category) => {
                                const isIncome = category.type === 'income';

                                return (
                                    <li
                                        key={category.id}
                                        className="flex min-w-0 items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-4 transition-colors hover:border-emerald-200 hover:bg-emerald-50/40 dark:border-theme-border dark:hover:bg-theme-success/10"
                                    >
                                        <span className="min-w-0 break-words text-sm font-semibold text-slate-800">
                                            {category.name}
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
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}

import { useForm } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import Input from '../../Components/Input';
import PageHeader from '../../Components/PageHeader';
import Select from '../../Components/Select';

export default function Create({ categories }) {
    const today = new Date().toLocaleDateString('en-CA');

    const { data, setData, post, processing, errors } = useForm({
        title: '',
        type: '',
        amount: '',
        category_id: '',
        transaction_date: today,
        description: '',
    });

    const filteredCategories = categories.filter(
        (category) => category.type === data.type
    );

    const handleTypeChange = (e) => {
        setData((previousData) => ({
            ...previousData,
            type: e.target.value,
            category_id: '',
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/transactions');
    };

    return (
        <AppLayout>
            <div className="mx-auto max-w-4xl space-y-6">
                <PageHeader
                    title="Add New Transaction"
                    description="Record your income or expenses."
                    className="mb-0"
                    action={
                        <Button href="/transactions" variant="secondary">
                            ← Back to Transactions
                        </Button>
                    }
                />

                <Card as="section" padding="lg" className="w-full">
                    <Card.Header
                        title="Transaction details"
                        subtitle="Add the details for this income or expense."
                    />

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <Input
                                id="title"
                                label="Transaction Title"
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="e.g. Monthly Allowance"
                                required
                                error={errors.title}
                            />

                            <Select
                                id="type"
                                label="Transaction Type"
                                value={data.type}
                                onChange={handleTypeChange}
                                required
                                error={errors.type}
                                placeholder=""
                            >
                                <option value="">Select Type</option>
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                            </Select>

                            <Input
                                id="amount"
                                label="Amount (₱)"
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                placeholder="0.00"
                                required
                                error={errors.amount}
                            />

                            <Select
                                id="category_id"
                                label="Category"
                                value={data.category_id}
                                onChange={(e) => setData('category_id', e.target.value)}
                                disabled={!data.type}
                                error={errors.category_id}
                                placeholder="No Category"
                            >
                                {filteredCategories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name} ({category.type.charAt(0).toUpperCase() + category.type.slice(1)})
                                    </option>
                                ))}
                            </Select>

                            <Input
                                id="transaction_date"
                                label="Transaction Date"
                                type="date"
                                value={data.transaction_date}
                                onChange={(e) => setData('transaction_date', e.target.value)}
                                required
                                error={errors.transaction_date}
                            />

                            <div className="space-y-1.5 md:col-span-2">
                                <label
                                    htmlFor="description"
                                    className="block text-sm font-semibold text-slate-700"
                                >
                                    Description (Optional)
                                </label>
                                <textarea
                                    id="description"
                                    rows="4"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Add additional details..."
                                    aria-invalid={errors.description ? 'true' : 'false'}
                                    aria-describedby={errors.description ? 'description-error' : undefined}
                                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                                        errors.description
                                            ? 'border-rose-300 focus:border-rose-600 focus:ring-rose-100'
                                            : 'border-slate-300 focus:border-teal-700 focus:ring-teal-100'
                                    }`}
                                />
                                {errors.description && (
                                    <p
                                        id="description-error"
                                        className="mt-1 text-xs font-medium text-rose-600"
                                        role="alert"
                                    >
                                        {errors.description}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end border-t border-slate-100 pt-5">
                            <Button type="submit" loading={processing}>
                                {processing ? 'Saving...' : 'Save Transaction'}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </AppLayout>
    );
}

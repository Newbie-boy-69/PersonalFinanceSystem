import { useCallback, useRef, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import Badge from '../../Components/Badge';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import EmptyState from '../../Components/EmptyState';
import Modal from '../../Components/Modal';
import PageHeader from '../../Components/PageHeader';
import { formatCurrency } from '../../Utils/formatCurrency';

export default function Index({ transactions = [] }) {
    const [transactionToDelete, setTransactionToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isDeletingRef = useRef(false);

    const openDeleteModal = (transaction) => {
        if (!isDeletingRef.current) {
            setTransactionToDelete(transaction);
        }
    };

    const closeDeleteModal = useCallback(() => {
        if (!isDeletingRef.current) {
            setTransactionToDelete(null);
        }
    }, []);

    const confirmDelete = useCallback(() => {
        if (!transactionToDelete || isDeletingRef.current) {
            return;
        }

        isDeletingRef.current = true;
        setIsDeleting(true);

        router.delete(`/transactions/${transactionToDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setTransactionToDelete(null);
            },
            onFinish: () => {
                isDeletingRef.current = false;
                setIsDeleting(false);
            },
        });
    }, [transactionToDelete]);

    const getTransactionType = (type) => {
        if (type === 'income') {
            return { label: 'Income', variant: 'income' };
        }

        if (type === 'expense') {
            return { label: 'Expense', variant: 'expense' };
        }

        return { label: 'Unknown', variant: 'neutral' };
    };

    return (
        <AppLayout>
            <div className="space-y-6">
                <PageHeader
                    title="Transaction History"
                    description="Manage your income and expenses."
                    className="mb-0"
                    action={
                        <Button href="/transactions/create" size="md">
                            + Add Transaction
                        </Button>
                    }
                />

                <Card
                    as="section"
                    aria-labelledby="transactions-heading"
                    padding="none"
                    className="overflow-hidden"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
                        <h2
                            id="transactions-heading"
                            className="text-base font-bold tracking-tight text-slate-900 sm:text-lg"
                        >
                            All Transactions
                        </h2>
                        <Badge variant="neutral" size="sm">
                            {transactions.length} {transactions.length === 1 ? 'record' : 'records'}
                        </Badge>
                    </div>

                    {transactions.length === 0 ? (
                        <div className="p-4 sm:p-6">
                            <EmptyState
                                title="No transactions recorded yet"
                                description="Start tracking your finances by recording your first income or expense transaction."
                                action={
                                    <Button href="/transactions/create" size="sm">
                                        Record First Transaction
                                    </Button>
                                }
                            />
                        </div>
                    ) : (
                        <>
                            <div className="divide-y divide-slate-100 md:hidden">
                                {transactions.map((transaction) => {
                                    const type = getTransactionType(transaction.type);

                                    return (
                                        <article
                                            key={transaction.id}
                                            className="space-y-3 p-4"
                                        >
                                            <h3 className="min-w-0 break-words text-sm font-semibold text-slate-900 [overflow-wrap:anywhere]">
                                                {transaction.title || 'Untitled transaction'}
                                            </h3>

                                            <div className="flex min-w-0 items-center justify-between gap-3">
                                                <Badge variant={type.variant} size="sm" dot>
                                                    {type.label}
                                                </Badge>
                                                <p className="min-w-0 max-w-[65%] break-words text-right text-sm font-bold tabular-nums text-slate-900 [overflow-wrap:anywhere]">
                                                    {formatCurrency(transaction.amount)}
                                                </p>
                                            </div>

                                            <p className="break-words text-xs leading-relaxed text-slate-500 [overflow-wrap:anywhere]">
                                                {transaction.transaction_date || 'Date unavailable'}
                                                <span aria-hidden="true"> · </span>
                                                {transaction.category?.name || 'Uncategorized'}
                                            </p>

                                            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-2">
                                                <Link
                                                    href={`/transactions/${transaction.id}/edit`}
                                                    aria-label={`Edit transaction: ${transaction.title || 'Untitled transaction'}`}
                                                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-navy-surface transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => openDeleteModal(transaction)}
                                                    aria-label={`Delete transaction: ${transaction.title || 'Untitled transaction'}`}
                                                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-expense-accent transition hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-expense-accent"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>

                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full min-w-[820px] table-fixed text-left">
                                    <colgroup>
                                        <col className="w-[12%]" />
                                        <col className="w-[22%]" />
                                        <col className="w-[18%]" />
                                        <col className="w-[12%]" />
                                        <col className="w-[18%]" />
                                        <col className="w-[18%]" />
                                    </colgroup>
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-theme-background dark:text-theme-muted">
                                            <th scope="col" className="px-4 py-3.5">Date</th>
                                            <th scope="col" className="px-4 py-3.5">Title</th>
                                            <th scope="col" className="px-4 py-3.5">Category</th>
                                            <th scope="col" className="px-4 py-3.5">Type</th>
                                            <th scope="col" className="px-4 py-3.5 text-right">Amount</th>
                                            <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-sm">
                                        {transactions.map((transaction) => {
                                            const type = getTransactionType(transaction.type);

                                            return (
                                                <tr key={transaction.id} className="transition-colors duration-150 hover:bg-slate-50/70 dark:hover:bg-theme-background">
                                                    <td className="whitespace-nowrap px-4 py-4 text-xs tabular-nums text-slate-500">
                                                        {transaction.transaction_date || '—'}
                                                    </td>
                                                    <td className="break-words px-4 py-4 font-semibold text-slate-900 [overflow-wrap:anywhere]">
                                                        {transaction.title || 'Untitled transaction'}
                                                    </td>
                                                    <td className="break-words px-4 py-4 text-slate-600 [overflow-wrap:anywhere]">
                                                        {transaction.category?.name || 'Uncategorized'}
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <Badge variant={type.variant} size="sm" dot>
                                                            {type.label}
                                                        </Badge>
                                                    </td>
                                                    <td className="break-words px-4 py-4 text-right font-bold tabular-nums text-slate-900 [overflow-wrap:anywhere]">
                                                        {formatCurrency(transaction.amount)}
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Link
                                                                href={`/transactions/${transaction.id}/edit`}
                                                                aria-label={`Edit transaction: ${transaction.title || 'Untitled transaction'}`}
                                                                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-navy-surface transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary dark:text-theme-brand dark:hover:bg-theme-border/50"
                                                            >
                                                                Edit
                                                            </Link>
                                                            <button
                                                                type="button"
                                                                onClick={() => openDeleteModal(transaction)}
                                                                aria-label={`Delete transaction: ${transaction.title || 'Untitled transaction'}`}
                                                                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-expense-accent transition hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-expense-accent dark:text-theme-danger dark:hover:bg-theme-danger/15"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </Card>
            </div>

            <Modal
                isOpen={Boolean(transactionToDelete)}
                onClose={closeDeleteModal}
                title="Delete Transaction"
                description="Review this transaction before deleting it. This action cannot be undone."
                confirmText={isDeleting ? 'Deleting...' : 'Delete Transaction'}
                confirmVariant="danger"
                onConfirm={confirmDelete}
                loading={isDeleting}
            >
                {transactionToDelete && (() => {
                    const type = getTransactionType(transactionToDelete.type);

                    return (
                        <dl className="space-y-3 rounded-xl border border-border-subtle bg-surface-bg p-4 text-sm">
                            <div className="min-w-0">
                                <dt className="text-xs font-medium text-text-muted">Title</dt>
                                <dd className="mt-1 break-words font-semibold text-text-main [overflow-wrap:anywhere]">
                                    {transactionToDelete.title || 'Untitled transaction'}
                                </dd>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <dt className="mb-1 text-xs font-medium text-text-muted">Type</dt>
                                    <dd><Badge variant={type.variant} size="sm">{type.label}</Badge></dd>
                                </div>
                                <div className="min-w-0 text-right">
                                    <dt className="text-xs font-medium text-text-muted">Amount</dt>
                                    <dd className="mt-1 break-words font-bold tabular-nums text-text-main [overflow-wrap:anywhere]">
                                        {formatCurrency(transactionToDelete.amount)}
                                    </dd>
                                </div>
                            </div>
                            <div className="grid gap-3 border-t border-border-subtle pt-3 sm:grid-cols-2">
                                <div className="min-w-0">
                                    <dt className="text-xs font-medium text-text-muted">Date</dt>
                                    <dd className="mt-1 break-words text-text-main [overflow-wrap:anywhere]">
                                        {transactionToDelete.transaction_date || 'Date unavailable'}
                                    </dd>
                                </div>
                                <div className="min-w-0">
                                    <dt className="text-xs font-medium text-text-muted">Category</dt>
                                    <dd className="mt-1 break-words text-text-main [overflow-wrap:anywhere]">
                                        {transactionToDelete.category?.name || 'Uncategorized'}
                                    </dd>
                                </div>
                            </div>
                        </dl>
                    );
                })()}
            </Modal>
        </AppLayout>
    );
}

import Badge from '../Components/Badge';
import Card from '../Components/Card';
import PageHeader from '../Components/PageHeader';
import AppLayout from '../Layouts/AppLayout';

const sections = [
    {
        title: '1. Dashboard',
        description: 'The Dashboard provides an overview of your financial status.',
        items: [
            'Total Income: Shows all recorded income.',
            'Total Expenses: Shows all recorded expenses.',
            'Current Balance: Shows income minus expenses.',
            'Total Savings: Shows the total amount saved toward your goals.',
        ],
        ordered: false,
    },
    {
        title: '2. Categories',
        description: 'Categories help organize your financial transactions.',
        items: [
            'Open the Categories section.',
            'Enter a category name, such as Food, Salary, or Transportation.',
            'Select whether the category is Income or Expense.',
            'Click Add Category to save it.',
        ],
        ordered: true,
    },
    {
        title: '3. Transactions',
        description: 'Use Transactions to record money coming in and going out.',
        items: [
            'Open the Transactions section.',
            'Click Add Transaction.',
            'Enter the transaction title and amount.',
            'Select Income or Expense.',
            'Select the appropriate category.',
            'Enter the transaction date and optional description.',
            'Save your transaction.',
        ],
        ordered: true,
        note: 'You can also edit or delete your recorded transactions.',
    },
    {
        title: '4. Budgets',
        description: 'Budgets help you set spending limits for your expense categories.',
        items: [
            'Open the Budgets section.',
            'Select an Expense Category.',
            'Enter your budget amount.',
            'Set the start date and end date.',
            'Save your budget.',
        ],
        ordered: true,
        note: 'The system calculates your total spending and remaining budget. It also shows whether you have exceeded your budget.',
    },
    {
        title: '5. Savings Goals',
        description: 'Savings Goals help you track the money you want to save.',
        items: [
            'Open the Savings section.',
            'Enter your savings goal name.',
            'Set your target amount.',
            'Enter an optional deadline and description.',
            'Create your savings goal.',
            'Use Add Savings to record money saved toward your goal.',
        ],
        ordered: true,
        note: 'The system displays your current savings and progress toward your target.',
    },
    {
        title: '6. Reports',
        description: 'Reports provide a summary of your financial activities.',
        items: [
            'Open the Reports section.',
            'Select the month you want to review.',
            'View your total income, expenses, and balance.',
            'Check the charts to understand your spending activities.',
            'Review your expense categories and transaction details.',
        ],
        ordered: true,
    },
    {
        title: '7. Account',
        description: 'The Account section displays your registered account information, including your name and email address.',
        note: 'You can also use the Log Out button to securely end your session.',
    },
];

function GuideIcon() {
    return (
        <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-theme-brand dark:border-theme-success/30 dark:bg-theme-success/10"
            aria-hidden="true"
        >
            <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M5 4.75h9.5A2.5 2.5 0 0 1 17 7.25v12H7.5A2.5 2.5 0 0 0 5 21.75v-17Z" />
                <path d="M5 18.75a2.5 2.5 0 0 1 2.5-2.5H17" />
                <path d="M9 9h4M9 12h5" />
            </svg>
        </span>
    );
}

export default function HowToUse() {
    return (
        <AppLayout>
            <div className="mx-auto max-w-6xl space-y-6">
                <PageHeader
                    title="How to Use the System"
                    description="A simple guide to help you manage your income, expenses, budgets, and savings."
                    badge={<Badge variant="primary">User guide</Badge>}
                />

                <Card as="section" className="border-emerald-200/80 dark:border-theme-success/30">
                    <Card.Header
                        title="Welcome to Personal Finance System!"
                        action={<GuideIcon />}
                    />
                    <p className="max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                        This system helps you record your financial transactions,
                        organize your expenses, set budgets, monitor your savings,
                        and review your financial activities.
                    </p>
                </Card>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {sections.map((section) => (
                        <Card
                            as="section"
                            key={section.title}
                            className="h-full min-w-0"
                        >
                            <Card.Header
                                title={section.title}
                                subtitle={section.description}
                                action={<GuideIcon />}
                                className="mb-4"
                            />

                            {section.items && (
                                section.ordered ? (
                                    <ol className="mt-4 list-outside list-decimal space-y-2 pl-5 text-sm leading-7 text-slate-600 marker:font-semibold marker:text-theme-brand sm:text-base">
                                        {section.items.map((item) => (
                                            <li key={item} className="pl-1">
                                                {item}
                                            </li>
                                        ))}
                                    </ol>
                                ) : (
                                    <ul className="mt-4 list-outside list-disc space-y-2 pl-5 text-sm leading-7 text-slate-600 marker:text-theme-brand sm:text-base">
                                        {section.items.map((item) => (
                                            <li key={item} className="pl-1">
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                )
                            )}

                            {section.note && (
                                <p className="mt-5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-sm leading-6 text-emerald-800 dark:border-theme-success/30 dark:bg-theme-success/10 dark:text-theme-success">
                                    {section.note}
                                </p>
                            )}
                        </Card>
                    ))}
                </div>

                <Card as="section">
                    <Card.Header
                        title="Important Reminders"
                        action={<GuideIcon />}
                    />
                    <ul className="list-outside list-disc space-y-2 pl-5 text-sm leading-7 text-slate-600 marker:text-theme-brand sm:text-base">
                        <li>Create your categories before recording transactions.</li>
                        <li>Use the correct transaction type and category.</li>
                        <li>Enter accurate amounts and transaction dates.</li>
                        <li>Regularly update your savings progress.</li>
                        <li>Review your reports to monitor your spending habits.</li>
                    </ul>
                </Card>
            </div>
        </AppLayout>
    );
}

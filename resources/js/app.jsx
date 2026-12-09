
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import AppLayout from './Layouts/AppLayout';

const financePages = new Set([
    'Dashboard',
    'Account',
    'HowToUse',
    'Categories/Index',
    'Transactions/Index',
    'Transactions/Create',
    'Transactions/Edit',
    'Budgets/Index',
    'SavingsGoals/Index',
    'Reports/Index',
]);

const financeLayout = (page) => <AppLayout>{page}</AppLayout>;

createInertiaApp({
    resolve: async (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx');
        const page = pages[`./Pages/${name}.jsx`];

        if (!page) {
            throw new Error(`Page not found: ${name}`);
        }

        const module = await page();
        if (financePages.has(name)) module.default.layout = financeLayout;
        return module;
    },

    setup({ el, App, props }) {
        if (el.dataset.serverRendered === 'true') {
            hydrateRoot(el, <App {...props} />);
        } else {
            createRoot(el).render(<App {...props} />);
        }
    },
});

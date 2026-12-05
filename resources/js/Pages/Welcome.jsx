import { Link } from '@inertiajs/react';

function CheckIcon({ className = "h-4 w-4" }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
    );
}

function ArrowRightIcon({ className = "h-5 w-5" }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
        </svg>
    );
}

function PlusIcon({ className = "h-5 w-5" }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
    );
}

function MinusIcon({ className = "h-5 w-5" }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
            <path d="M3.75 9.25a.75.75 0 01.75-.75h12.5a.75.75 0 010 1.5h-12.5a.75.75 0 01-.75-.75z" />
        </svg>
    );
}

function GridIcon({ className = "h-5 w-5" }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
            <path d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h12V4H6z" />
        </svg>
    );
}

function TargetIcon({ className = "h-5 w-5" }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
            <path d="M10 2a8 8 0 108 8 8 8 0 00-8-8zm0 14a6 6 0 116-6 6 6 0 01-6 6zm0-10a4 4 0 104 4 4 4 0 00-4-4z" />
        </svg>
    );
}

export default function Welcome() {
    return (
        <div className="min-h-screen overflow-hidden bg-[#f5f8fc] text-slate-900">
            <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
                <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#10243a] text-xl font-black text-emerald-300 shadow-lg">₱</div>
                    <div>
                        <p className="text-base font-bold tracking-tight">Personal Finance</p>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">Management System</p>
                    </div>
                </div>
                <Link href="/login" className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700 min-h-[44px] flex items-center">
                    Login
                </Link>
            </header>

            <main className="relative mx-auto grid min-h-[calc(100vh-88px)] w-full max-w-7xl items-center gap-14 px-6 pb-16 pt-8 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24">
                <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />
                <div aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

                <section className="relative max-w-2xl">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" /> A clearer way to manage your money
                    </div>
                    <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#10243a] sm:text-5xl lg:text-6xl">
                        Your money matters. <span className="text-emerald-600">Make every peso count.</span>
                    </h1>
                    <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                        Welcome to your Personal Finance Management System. Keep your income and expenses organized, monitor your spending, and stay focused on your savings goals—all in one simple place.
                    </p>
                    <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                        Whether you are planning your monthly budget or checking where your money goes, this system helps you understand your finances and make more confident everyday decisions.
                    </p>
                    <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Link href="/login" className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#10243a] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-slate-900/15 transition hover:-translate-y-0.5 hover:bg-[#183451] min-h-[44px]">
                            Get started <ArrowRightIcon className="h-5 w-5" />
                        </Link>
                        <span className="text-xs leading-5 text-slate-600">Sign in to access your personal finance dashboard.</span>
                    </div>
                    <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-slate-200 pt-6 text-xs font-medium text-slate-600">
                        <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /> Track income and expenses</span>
                        <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /> Plan your budget</span>
                        <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /> Follow savings goals</span>
                    </div>
                </section>

                <section className="relative mx-auto w-full max-w-lg" aria-label="Personal finance features">
                    <div aria-hidden="true" className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-emerald-200/60 to-sky-200/60 blur-2xl" />
                    <div className="relative rounded-[2rem] border border-white bg-white p-6 shadow-[0_30px_90px_-35px_rgba(15,23,42,0.28)] sm:p-8 z-10">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Your financial overview</p>
                                <p className="mt-1 text-lg font-bold text-[#10243a]">Stay informed. Plan ahead.</p>
                            </div>
                            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                                <ArrowRightIcon className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="rounded-2xl bg-slate-50 p-5 min-h-[44px] transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 hover:bg-white">
                                <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                                    <PlusIcon className="h-5 w-5" />
                                </div>
                                <p className="text-sm font-bold text-slate-800">Income</p>
                                <p className="mt-1 text-xs leading-5 text-slate-600">Keep track of the money you receive.</p>
                            </div>
                            <div className="rounded-2xl bg-slate-50 p-5 min-h-[44px] transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 hover:bg-white">
                                <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-rose-100 text-rose-600">
                                    <MinusIcon className="h-5 w-5" />
                                </div>
                                <p className="text-sm font-bold text-slate-800">Expenses</p>
                                <p className="mt-1 text-xs leading-5 text-slate-600">See what you spend and where it goes.</p>
                            </div>
                            <div className="rounded-2xl bg-slate-50 p-5 min-h-[44px] transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 hover:bg-white">
                                <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-700">
                                    <GridIcon className="h-5 w-5" />
                                </div>
                                <p className="text-sm font-bold text-slate-800">Budgets</p>
                                <p className="mt-1 text-xs leading-5 text-slate-600">Set spending limits that work for you.</p>
                            </div>
                            <div className="rounded-2xl bg-slate-50 p-5 min-h-[44px] transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 hover:bg-white">
                                <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-700">
                                    <TargetIcon className="h-5 w-5" />
                                </div>
                                <p className="text-sm font-bold text-slate-800">Savings goals</p>
                                <p className="mt-1 text-xs leading-5 text-slate-600">Keep your goals visible and on track.</p>
                            </div>
                        </div>
                        <div className="mt-5 rounded-2xl bg-[#10243a] p-5 text-white">
                            <p className="text-sm font-semibold">Small steps make a difference.</p>
                            <p className="mt-1 text-xs leading-5 text-slate-300">Build better money habits one day at a time.</p>
                        </div>
                    </div>
                </section>
            </main>
            <footer className="relative z-10 border-t border-slate-200/80 px-6 py-5 text-center text-xs text-slate-400">
                © {new Date().getFullYear()} Personal Finance Management System
            </footer>
        </div>
    );
}

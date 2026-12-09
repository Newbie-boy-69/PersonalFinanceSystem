import { Link } from '@inertiajs/react';

export default function AuthLayout({ children }) {
    return (
        <div className="pfs-auth-layout min-h-screen bg-slate-100 flex items-center justify-center p-5">
            <div className="w-full max-w-[430px]">
                <div className="text-center mb-6">
                    <Link href="/" className="inline-flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 rounded-lg" aria-label="Go to homepage">
                        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#10243a] text-xl font-black text-emerald-300 shadow-lg">₱</div>
                        <div className="text-left">
                            <p className="text-base font-bold tracking-tight text-slate-800">Personal Finance</p>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Management System</p>
                        </div>
                    </Link>

                    <p className="text-slate-500 text-sm mt-4">
                        Manage your money. Track your progress. Reach your goals.
                    </p>
                </div>

                <main className="bg-white p-[35px] rounded-[14px] shadow-lg">
                    {children}
                </main>

                <div className="text-center text-slate-400 text-xs mt-[22px]">
                    Personal Savings and Expense Monitoring System
                </div>
            </div>
        </div>
    );
}

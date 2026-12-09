import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import FinanceSidebar from '../Components/FinanceSidebar';

export default function AppLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { auth } = usePage().props;
    const user = auth?.user;
    const initials = (user?.name || 'User')
        .split(' ')
        .map((name) => name[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return <div className={`finance-shell pfs-app-shell ${sidebarOpen ? 'is-sidebar-open' : ''}`}>
        {sidebarOpen && <button
            type="button"
            className="pfs-sidebar-backdrop"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
        />}
        <FinanceSidebar open={sidebarOpen} setOpen={setSidebarOpen} user={user} initials={initials} />
        <div className="finance-main-shell pfs-main-shell">
            <header className="finance-topbar">
                <button
                    type="button"
                    className="finance-menu-button"
                    onClick={() => setSidebarOpen((wasOpen) => !wasOpen)}
                    aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
                    aria-expanded={sidebarOpen}
                >
                    ☰
                </button>
                <div className="finance-topbar-title">Personal Finance</div>
                <div className="finance-topbar-actions">
                    <span className="finance-topbar-date">Your money, organized.</span>
                    <Link href="/account" className="finance-top-avatar" aria-label="Account settings">
                        {user?.profile_photo_url
                            ? <img src={user.profile_photo_url} alt="" className="h-full w-full rounded-full object-cover" />
                            : initials}
                    </Link>
                </div>
            </header>
            <main className="finance-content">{children}</main>
            <footer className="finance-footer">Personal Finance System <span>·</span> Stay mindful. Spend wisely.</footer>
        </div>
    </div>;
}

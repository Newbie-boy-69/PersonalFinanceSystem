import { useEffect, useState } from 'react';
import { usePage, router } from '@inertiajs/react';

const groups = [
    { label: 'MAIN MENU', items: [
        { label: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
        { label: 'Transactions', href: '/transactions', icon: 'transactions' },
        { label: 'Categories', href: '/categories', icon: 'categories' },
    ] },
    { label: 'PLANNING', items: [
        { label: 'Budgets', href: '/budgets', icon: 'budgets' },
        { label: 'Savings Goals', href: '/savings-goals', icon: 'savings' },
    ] },
    { label: 'INSIGHTS', items: [
        { label: 'Reports', href: '/reports', icon: 'reports' },
    ] },
    { label: 'GENERAL', items: [
        { label: 'How to Use', href: '/how-to-use', icon: 'help' },
        { label: 'Account', href: '/account', icon: 'account' },
    ] },
];

function Icon({ name, size = 20 }) {
    const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };
    const shapes = {
        dashboard: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
        transactions: <><path d="M4 7h15M15 3l4 4-4 4M20 17H5m4 4-4-4 4-4" /></>,
        categories: <><circle cx="8" cy="8" r="4" /><circle cx="16" cy="16" r="4" /><path d="m16.8 3.2 4 4m-13.6 9.6-4 4" /></>,
        budgets: <><path d="M4 5.5h16M4 12h16M4 18.5h16" /><circle cx="8" cy="5.5" r="1.8" fill="currentColor" /><circle cx="15" cy="12" r="1.8" fill="currentColor" /><circle cx="10" cy="18.5" r="1.8" fill="currentColor" /></>,
        savings: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2M8 3.8 6.5 2M16 3.8 17.5 2" /></>,
        reports: <><path d="M4 19V5m0 14h16" /><path d="m7 15 4-4 3 2 5-6" /><path d="M16 7h3v3" /></>,
        help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.7c-1.3 1.2-1.9 1.5-1.9 3.3M12 17.5h.01" /></>,
        account: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.5-3.5 3-5.5 7-5.5s6.5 2 7 5.5" /></>,
        logout: <><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
        search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
        chevron: <path d="m9 18 6-6-6-6" />,
    };
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...common}>{shapes[name]}</svg>;
}

function Sidebar({ user, initials, path, collapsed = false, onToggle, onNavigate, mobile = false }) {
    const [query, setQuery] = useState('');
    const filteredGroups = groups.map((group) => ({ ...group, items: group.items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase())) })).filter((group) => group.items.length);
    const isActive = (href) => path === href || (href !== '/dashboard' && path.startsWith(href));

    return <>
        <div className="finance-sidebar-head">
            <a className="finance-brand" href="/dashboard" aria-label="Financia dashboard" onClick={onNavigate}>
                <span className="finance-brand-mark">₱</span>
                {!collapsed && <span className="finance-brand-copy"><strong>Financia</strong><span>PERSONAL FINANCE</span></span>}
            </a>
            {!mobile && <button type="button" className="finance-collapse-button" onClick={onToggle} aria-expanded={!collapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}><Icon name="chevron" size={16} /></button>}
        </div>

        {!collapsed && <label className="finance-sidebar-search">
            <Icon name="search" size={18} />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search navigation" aria-label="Search navigation" />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
        </label>}

        <nav className="finance-sidebar-nav" aria-label="Main navigation">
            {filteredGroups.length ? filteredGroups.map((group) => <section className="finance-nav-group" key={group.label}>
                {!collapsed && <h2 className="finance-nav-label">{group.label}</h2>}
                <div className="finance-nav-list">{group.items.map((item) => {
                    const active = isActive(item.href);
                    return <a key={item.href} href={item.href} title={collapsed ? item.label : undefined} aria-current={active ? 'page' : undefined} className={`finance-nav-link ${active ? 'active' : ''}`} onClick={onNavigate}>
                        <span className="finance-nav-icon"><Icon name={item.icon} /></span>{!collapsed && <span className="finance-nav-link-label">{item.label}</span>}{active && !collapsed && <span className="finance-nav-dot" />}
                    </a>;
                })}</div>
            </section>) : <p className="finance-search-empty">No matching pages</p>}
        </nav>

        <div className="finance-sidebar-bottom">
            <div className="finance-nav-list">
                <button type="button" title={collapsed ? 'Log out' : undefined} onClick={() => router.post('/logout')} className="finance-nav-link finance-logout-link">
                    <span className="finance-nav-icon"><Icon name="logout" /></span>{!collapsed && <span className="finance-nav-link-label">Log out</span>}
                </button>
            </div>
            <div className={`finance-user-card ${collapsed ? 'collapsed' : ''}`}>
                <a href="/account" className="finance-avatar" aria-label="Open account">
                    {user?.profile_photo_url ? <img src={user.profile_photo_url} alt="Profile" className="h-full w-full rounded-full object-cover" /> : initials}
                </a>
                {!collapsed && <><div className="finance-user-info"><strong>{user?.name || 'Account'}</strong><span>Personal account</span></div><a href="/account" className="finance-user-more" aria-label="Account settings">···</a></>}
            </div>
        </div>
    </>;
}

export default function AppLayout({ children }) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const { auth } = usePage().props;
    const user = auth?.user;
    const path = window.location.pathname;
    const initials = (user?.name || 'User').split(' ').map((name) => name[0]).slice(0, 2).join('').toUpperCase();
    const closeMobile = () => setMobileOpen(false);

    useEffect(() => {
        if (!mobileOpen) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') closeMobile();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileOpen]);

    return <div className={`finance-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <aside className={`finance-sidebar ${collapsed ? 'collapsed' : ''}`} aria-label="Sidebar navigation">
            <Sidebar user={user} initials={initials} path={path} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        </aside>
        {mobileOpen && <div className="finance-mobile-backdrop" onClick={closeMobile} />}
        <aside id="finance-mobile-sidebar" className={`finance-mobile-sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Mobile sidebar navigation">
            <Sidebar user={user} initials={initials} path={path} onNavigate={closeMobile} mobile />
        </aside>
        <div className="finance-main-shell">
            <header className="finance-topbar"><button className="finance-menu-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle sidebar" aria-expanded={mobileOpen} aria-controls="finance-mobile-sidebar">☰</button><div className="finance-topbar-title">Personal Finance</div><div className="finance-topbar-actions"><span className="finance-topbar-date">Your money, organized.</span><a href="/account" className="finance-top-avatar" aria-label="Account">{user?.profile_photo_url ? <img src={user.profile_photo_url} alt="Profile" className="h-full w-full rounded-full object-cover" /> : initials}</a></div></header>
            <main className="finance-content">{children}</main>
            <footer className="finance-footer">Personal Finance System <span>·</span> Stay mindful. Spend wisely.</footer>
        </div>
    </div>;
}

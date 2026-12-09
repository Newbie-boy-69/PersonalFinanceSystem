import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { createPortal } from 'react-dom';
import ThemeToggle from './ThemeToggle';

const navigationGroups = [
    {
        label: 'MAIN MENU',
        items: [
            { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
            { id: 'transactions', label: 'Transactions', href: '/transactions', icon: 'transactions' },
            { id: 'categories', label: 'Categories', href: '/categories', icon: 'categories' },
        ],
    },
    {
        label: 'PLANNING',
        items: [
            { id: 'budgets', label: 'Budgets', href: '/budgets', icon: 'budgets' },
            { id: 'savings-goals', label: 'Savings Goals', href: '/savings-goals', icon: 'savings' },
        ],
    },
    {
        label: 'INSIGHTS',
        items: [{ id: 'reports', label: 'Reports', href: '/reports', icon: 'reports' }],
    },
    {
        label: 'GENERAL',
        items: [
            { id: 'how-to-use', label: 'How to Use', href: '/how-to-use', icon: 'help' },
            { id: 'account', label: 'Account', href: '/account', icon: 'account' },
        ],
    },
];

const actionItems = [
    { id: 'search', label: 'Search navigation', icon: 'search' },
    { id: 'logout', label: 'Log out', icon: 'logout' },
];

function Icon({ name, size = 20 }) {
    const common = {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
    };
    const shapes = {
        dashboard: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
        transactions: <path d="M4 7h15M15 3l4 4-4 4M20 17H5m4 4-4-4 4-4" />,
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

function getFocusableElements(container) {
    if (!container) return [];

    return [...container.querySelectorAll('a[href], button, input, [tabindex]:not([tabindex="-1"])')]
        .filter((element) => !element.matches(':disabled')
            && element.tabIndex >= 0
            && element.getAttribute('aria-disabled') !== 'true'
            && !element.closest('[aria-hidden="true"], [inert]')
            && element.getClientRects().length > 0);
}

function getInitials(user, providedInitials) {
    if (providedInitials) return providedInitials;

    return (user?.name || 'User')
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

function getFlyoutPosition(anchor) {
    const rect = anchor.getBoundingClientRect();
    const width = Math.min(230, Math.max(120, window.innerWidth - 16));

    return {
        top: Math.max(8, Math.min(rect.top + rect.height / 2 - 22, window.innerHeight - 52)),
        left: Math.max(8, Math.min(rect.right + 8, window.innerWidth - width - 8)),
    };
}

export default function FinanceSidebar({ open, setOpen, user, initials }) {
    const { url } = usePage();
    const [query, setQuery] = useState('');
    const [flyout, setFlyout] = useState(null);
    const [flyoutPosition, setFlyoutPosition] = useState({ top: 8, left: 84 });
    const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined'
        && typeof window.matchMedia === 'function'
        && window.matchMedia('(max-width: 900px)').matches);
    const [shouldFocusSearch, setShouldFocusSearch] = useState(false);
    const sidebarRef = useRef(null);
    const searchRef = useRef(null);
    const toggleRef = useRef(null);
    const flyoutRef = useRef(null);
    const flyoutCloseTimerRef = useRef(null);
    const returnFocusRef = useRef(null);
    const wasMobileOpenRef = useRef(false);

    const currentPath = (url || '/dashboard').split(/[?#]/, 1)[0];
    const allItems = navigationGroups.flatMap((group) => group.items);
    const activeItem = allItems.find((item) => currentPath === item.href
        || (item.href !== '/dashboard' && currentPath.startsWith(`${item.href}/`)));
    const normalizedQuery = query.trim().toLowerCase();
    const visibleGroups = navigationGroups.map((group) => ({
        ...group,
        items: group.items.filter((item) => item.label.toLowerCase().includes(normalizedQuery)),
    })).filter((group) => group.items.length > 0);

    const clearFlyoutClose = () => {
        if (flyoutCloseTimerRef.current !== null) {
            window.clearTimeout(flyoutCloseTimerRef.current);
            flyoutCloseTimerRef.current = null;
        }
    };

    const closeFlyout = (restoreFocus = false) => {
        clearFlyoutClose();
        const anchor = flyout?.anchor;
        setFlyout(null);
        if (restoreFocus && anchor?.isConnected) anchor.focus();
    };

    const closeFlyoutSoon = () => {
        clearFlyoutClose();
        flyoutCloseTimerRef.current = window.setTimeout(() => {
            setFlyout(null);
            flyoutCloseTimerRef.current = null;
        }, 220);
    };

    const showFlyout = (item, anchor) => {
        if (open || !anchor || isMobile) return;
        clearFlyoutClose();
        setFlyoutPosition(getFlyoutPosition(anchor));
        setFlyout({ item, anchor });
    };

    const openSearch = () => {
        closeFlyout();
        setShouldFocusSearch(true);
        setOpen(true);
    };

    useEffect(() => {
        if (typeof window.matchMedia !== 'function') return undefined;

        const mediaQuery = window.matchMedia('(max-width: 900px)');
        const handleChange = (event) => setIsMobile(event.matches);
        setIsMobile(mediaQuery.matches);
        mediaQuery.addEventListener?.('change', handleChange);

        return () => mediaQuery.removeEventListener?.('change', handleChange);
    }, []);

    useEffect(() => {
        if (shouldFocusSearch && open) {
            searchRef.current?.focus();
            setShouldFocusSearch(false);
        }
    }, [open, shouldFocusSearch]);

    useEffect(() => () => clearFlyoutClose(), []);

    useEffect(() => {
        const isMobileOpen = isMobile && open;
        const wasMobileOpen = wasMobileOpenRef.current;
        wasMobileOpenRef.current = isMobileOpen;

        if (isMobileOpen && !wasMobileOpen) {
            const activeElement = document.activeElement;
            returnFocusRef.current = activeElement instanceof HTMLElement && !sidebarRef.current?.contains(activeElement)
                ? activeElement
                : toggleRef.current;
            const [firstFocusable] = getFocusableElements(sidebarRef.current);
            (firstFocusable || sidebarRef.current)?.focus();
        } else if (!isMobileOpen && wasMobileOpen) {
            const target = returnFocusRef.current;
            if (target?.isConnected) target.focus();
            returnFocusRef.current = null;
        }
    }, [isMobile, open]);

    useEffect(() => {
        if (!isMobile || !open) return undefined;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isMobile, open]);

    useEffect(() => {
        const handleKeyDown = (event) => {
            const target = event.target;
            const isEditableTarget = target instanceof HTMLElement
                && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'b' && !isEditableTarget) {
                event.preventDefault();
                closeFlyout();
                setOpen((wasOpen) => !wasOpen);
                return;
            }

            if (event.key === 'Escape') {
                if (flyout) {
                    event.preventDefault();
                    closeFlyout(true);
                } else if (isMobile && open) {
                    event.preventDefault();
                    setOpen(false);
                }
                return;
            }

            if (event.key !== 'Tab' || !isMobile || !open) return;

            const focusableElements = getFocusableElements(sidebarRef.current);
            if (focusableElements.length === 0) {
                event.preventDefault();
                sidebarRef.current?.focus();
                return;
            }

            const first = focusableElements[0];
            const last = focusableElements[focusableElements.length - 1];
            if (event.shiftKey && (document.activeElement === first || !sidebarRef.current?.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || !sidebarRef.current?.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [flyout, isMobile, open, setOpen]);

    useEffect(() => {
        if (!flyout) return undefined;

        const handleOutsidePointerDown = (event) => {
            if (flyoutRef.current?.contains(event.target) || flyout.anchor?.contains(event.target)) return;
            closeFlyout();
        };
        const handleScroll = () => closeFlyout();
        const handleResize = () => {
            if (flyout.anchor?.isConnected) setFlyoutPosition(getFlyoutPosition(flyout.anchor));
            else closeFlyout();
        };

        document.addEventListener('pointerdown', handleOutsidePointerDown, true);
        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', handleResize);

        return () => {
            document.removeEventListener('pointerdown', handleOutsidePointerDown, true);
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleResize);
        };
    }, [flyout]);

    const handleClosedItemAction = (item) => {
        if (item.id === 'search') {
            openSearch();
        } else if (item.id === 'theme') {
            closeFlyout();
        } else if (item.id === 'logout') {
            closeFlyout();
            router.post('/logout');
        }
    };

    const renderFlyoutProps = (item) => ({
        onPointerEnter: (event) => {
            if (event.pointerType === 'mouse') showFlyout(item, event.currentTarget);
        },
        onPointerLeave: closeFlyoutSoon,
        onFocus: (event) => showFlyout(item, event.currentTarget),
        onBlur: (event) => {
            if (!flyoutRef.current?.contains(event.relatedTarget)) closeFlyoutSoon();
        },
    });

    const renderRouteLink = (item) => {
        const active = activeItem?.href === item.href;

        return <Link
            key={item.id}
            href={item.href}
            className={`pfs-sidebar-link ${active ? 'is-active' : ''}`}
            data-pfs-route={item.href}
            aria-label={!open ? item.label : undefined}
            aria-current={active ? 'page' : undefined}
            aria-describedby={!open && flyout?.item.id === item.id ? 'pfs-sidebar-flyout' : undefined}
            title={!open ? item.label : undefined}
            {...(!open ? renderFlyoutProps(item) : {})}
            onClick={() => {
                closeFlyout();
                if (isMobile) setOpen(false);
            }}
        >
            <span className="pfs-sidebar-icon"><Icon name={item.icon} /></span>
            {open && <span className="pfs-sidebar-link-label">{item.label}</span>}
            {active && <span className="pfs-sidebar-current-dot" aria-hidden="true" />}
        </Link>;
    };

    const renderClosedAction = (item) => {
        const active = activeItem?.id === item.id;
        const commonProps = {
            className: `pfs-sidebar-action ${flyout?.item.id === item.id ? 'is-flyout-open' : ''} ${active ? 'is-active' : ''}`,
            'data-pfs-sidebar-action': 'true',
            'aria-label': item.label,
            'aria-expanded': flyout?.item.id === item.id,
            'aria-controls': flyout?.item.id === item.id ? 'pfs-sidebar-flyout' : undefined,
            title: item.label,
            ...renderFlyoutProps(item),
        };

        return <button
            key={item.id}
            {...commonProps}
            type="button"
            onClick={() => handleClosedItemAction(item)}
        >
            <span className="pfs-sidebar-icon"><Icon name={item.icon} /></span>
        </button>;
    };

    const initialsText = getInitials(user, initials);
    const flyoutContent = flyout?.item.href
        ? <Link href={flyout.item.href} onClick={() => closeFlyout()}>{flyout.item.label}</Link>
        : flyout?.item.id === 'search'
            ? <button type="button" onClick={openSearch}>Search navigation</button>
            : flyout?.item.id === 'logout'
                ? <button type="button" onClick={() => router.post('/logout')}>Log out</button>
                : null;

    return <>
        <aside
            ref={sidebarRef}
            className={`pfs-sidebar ${open ? 'is-open' : ''}`}
            role={isMobile && open ? 'dialog' : undefined}
            aria-label="Personal Finance System navigation"
            aria-modal={isMobile && open ? true : undefined}
            tabIndex={isMobile && open ? -1 : undefined}
        >
            <div className="pfs-sidebar-main">
                <header className="pfs-sidebar-header">
                    <button
                        ref={toggleRef}
                        type="button"
                        className="pfs-sidebar-toggle"
                        onClick={() => setOpen((wasOpen) => !wasOpen)}
                        aria-label={isMobile
                            ? (open ? 'Close navigation' : 'Open navigation')
                            : (open ? 'Collapse navigation' : 'Expand navigation')}
                        aria-expanded={open}
                    >
                        <Icon name="chevron" size={17} />
                    </button>
                    <Link href="/dashboard" className="pfs-sidebar-brand" aria-label="Financia dashboard">
                        <span className="pfs-sidebar-brand-mark">₱</span>
                        {open && <span className="pfs-sidebar-brand-copy"><strong>Financia</strong><small>PERSONAL FINANCE</small></span>}
                    </Link>
                </header>

                <div className="pfs-sidebar-tools">
                    {open ? <label className="pfs-sidebar-search">
                        <Icon name="search" size={18} />
                        <input
                            ref={searchRef}
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search navigation"
                            aria-label="Search navigation"
                        />
                        {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
                    </label> : renderClosedAction(actionItems[0])}
                </div>

                <nav className={`pfs-sidebar-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
                    {open ? (visibleGroups.length ? visibleGroups.map((group) => <section className="pfs-sidebar-group" key={group.label}>
                        <h2>{group.label}</h2>
                        {group.items.map(renderRouteLink)}
                    </section>) : <p className="pfs-sidebar-empty" role="status">No matching pages</p>)
                        : navigationGroups.flatMap((group) => group.items).map(renderRouteLink)}
                </nav>

                <div className="pfs-sidebar-footer">
                    {open
                        ? <ThemeToggle className="pfs-theme-toggle" />
                        : <ThemeToggle variant="icon" className="pfs-sidebar-action is-theme-action" />}
                    {open
                        ? <button type="button" className="pfs-sidebar-link pfs-sidebar-logout" onClick={() => router.post('/logout')}>
                            <span className="pfs-sidebar-icon"><Icon name="logout" /></span>
                            <span className="pfs-sidebar-link-label">Log out</span>
                        </button>
                        : renderClosedAction(actionItems[1])}
                    <Link href="/account" className="pfs-sidebar-profile" aria-label={`Open ${user?.name || 'account'} account`}>
                        <span className="pfs-sidebar-avatar">
                            {user?.profile_photo_url ? <img src={user.profile_photo_url} alt="" /> : initialsText}
                        </span>
                        {open && <span className="pfs-sidebar-profile-copy"><strong>{user?.name || 'Account'}</strong><small>Personal account</small></span>}
                    </Link>
                </div>
            </div>
        </aside>

        {flyout && !open && !isMobile && typeof document !== 'undefined' && createPortal(
            <div
                id="pfs-sidebar-flyout"
                ref={flyoutRef}
                className="pfs-sidebar-flyout"
                role="group"
                aria-label={`${flyout.item.label} navigation`}
                style={{ top: `${flyoutPosition.top}px`, left: `${flyoutPosition.left}px` }}
                onPointerEnter={clearFlyoutClose}
                onPointerLeave={closeFlyoutSoon}
                onFocus={clearFlyoutClose}
                onBlur={(event) => {
                    if (!flyoutRef.current?.contains(event.relatedTarget)) closeFlyoutSoon();
                }}
            >
                {flyoutContent}
            </div>,
            document.body,
        )}
    </>;
}

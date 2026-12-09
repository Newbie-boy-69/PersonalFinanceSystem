import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { createPortal, flushSync } from 'react-dom';
import ThemeToggle, { ThemeIcon } from './ThemeToggle';
import { useTheme } from './ThemeProvider';

const navigationGroups = [
    { label: 'MAIN MENU', items: [
        { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
        { id: 'transactions', label: 'Transactions', href: '/transactions', icon: 'transactions' },
        { id: 'categories', label: 'Categories', href: '/categories', icon: 'categories' },
    ] },
    { label: 'PLANNING', items: [
        { id: 'budgets', label: 'Budgets', href: '/budgets', icon: 'budgets' },
        { id: 'savings-goals', label: 'Savings Goals', href: '/savings-goals', icon: 'savings' },
    ] },
    { label: 'INSIGHTS', items: [
        { id: 'reports', label: 'Reports', href: '/reports', icon: 'reports' },
    ] },
    { label: 'GENERAL', items: [
        { id: 'how-to-use', label: 'How to Use', href: '/how-to-use', icon: 'help' },
        { id: 'account', label: 'Account', href: '/account', icon: 'account' },
    ] },
];

const searchItem = { id: 'search', label: 'Search', icon: 'search' };
const logoutItem = { id: 'logout', label: 'Log out', icon: 'logout' };
const themeItem = { id: 'theme', label: 'Theme', icon: 'theme' };

function Icon({ name, size = 20 }) {
    const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };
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

function flyoutPosition(anchor) {
    const rect = anchor.getBoundingClientRect();
    const width = Math.min(230, window.innerWidth - 92);
    return {
        top: Math.max(8, Math.min(rect.top + rect.height / 2 - 22, window.innerHeight - 52)),
        left: Math.min(rect.right + 8, window.innerWidth - width - 8),
    };
}

export default function FinanceSidebar({ open, setOpen, user, initials }) {
    const { url } = usePage();
    const { resolvedTheme, toggleResolvedTheme } = useTheme();
    const currentPath = (url || '/dashboard').split('?')[0];
    const [query, setQuery] = useState('');
    const [flyout, setFlyout] = useState(null);
    const [flyoutPositionStyle, setFlyoutPositionStyle] = useState({ top: 0, left: 84 });
    const [touchArmed, setTouchArmed] = useState(false);
    const mainRef = useRef(null);
    const railRef = useRef(null);
    const searchRef = useRef(null);
    const highlightRef = useRef(null);
    const flyoutRef = useRef(null);
    const flyoutCloseTimerRef = useRef(null);
    const touchGestureRef = useRef(null);
    const touchTapContextRef = useRef(null);
    const swallowNextTouchClickRef = useRef(false);
    const activationPointerTypeRef = useRef(null);
    const allItems = navigationGroups.flatMap((group) => group.items);
    const visibleGroups = navigationGroups.map((group) => ({
        ...group,
        items: group.items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase())),
    })).filter((group) => group.items.length > 0);
    const activeItem = allItems.find((item) => currentPath === item.href || (item.href !== '/dashboard' && currentPath.startsWith(`${item.href}/`)));

    const clearFlyoutClose = () => {
        if (flyoutCloseTimerRef.current) window.clearTimeout(flyoutCloseTimerRef.current);
        flyoutCloseTimerRef.current = null;
    };

    const closeFlyoutSoon = () => {
        clearFlyoutClose();
        flyoutCloseTimerRef.current = window.setTimeout(() => setFlyout(null), 260);
    };

    const showFlyout = (item, anchor) => {
        if (open || !anchor) return;
        clearFlyoutClose();
        setFlyoutPositionStyle(flyoutPosition(anchor));
        setFlyout({ item, anchor });
    };

    const closeFlyout = (restoreFocus = false) => {
        clearFlyoutClose();
        const anchor = flyout?.anchor;
        setFlyout(null);
        if (restoreFocus) anchor?.focus();
    };

    const toggleSidebar = () => {
        closeFlyout();
        setOpen((wasOpen) => !wasOpen);
    };

    const openSearch = () => {
        closeFlyout();
        flushSync(() => setOpen(true));
        const input = searchRef.current;
        if (input) {
            try { input.focus({ preventScroll: true }); }
            catch { input.focus(); }
            if (document.activeElement !== input) input.focus();
        }
    };

    useEffect(() => {
        const handleShortcut = (event) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'b') {
                event.preventDefault();
                toggleSidebar();
            }
            if (event.key === 'Escape' && flyout) {
                if (touchGestureRef.current) cancelTouchGesture();
                else closeFlyout(true);
            }
        };
        window.addEventListener('keydown', handleShortcut);
        return () => window.removeEventListener('keydown', handleShortcut);
    }, [flyout, open]);

    useEffect(() => () => {
        if (flyoutCloseTimerRef.current) window.clearTimeout(flyoutCloseTimerRef.current);
        if (touchGestureRef.current?.timer) window.clearTimeout(touchGestureRef.current.timer);
    }, []);

    useLayoutEffect(() => {
        const main = mainRef.current;
        const highlight = highlightRef.current;
        if (!main || !highlight) return undefined;

        const updateHighlight = () => {
            const activeLink = activeItem ? main.querySelector(`[data-pfs-route="${activeItem.href}"], [data-pfs-sidebar-route="${activeItem.href}"]`) : null;
            if (!activeLink) {
                highlight.style.opacity = '0';
                return;
            }
            const sidebarRect = main.getBoundingClientRect();
            const itemRect = activeLink.getBoundingClientRect();
            highlight.style.top = `${itemRect.top - sidebarRect.top + main.scrollTop}px`;
            highlight.style.height = `${itemRect.height}px`;
            highlight.style.opacity = '1';
        };

        if (activeItem) {
            main.querySelector(`[data-pfs-route="${activeItem.href}"]`)?.scrollIntoView({ block: 'nearest' });
        }
        updateHighlight();
        main.addEventListener('scroll', updateHighlight, { passive: true });
        window.addEventListener('resize', updateHighlight);
        return () => {
            main.removeEventListener('scroll', updateHighlight);
            window.removeEventListener('resize', updateHighlight);
        };
    }, [activeItem?.href, open, query, user?.id]);

    const applyDockEffect = (centerY) => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            resetDock();
            return;
        }
        mainRef.current?.querySelectorAll('[data-pfs-sidebar-action="true"]').forEach((element) => {
            const distance = Math.abs(element.getBoundingClientRect().top + element.offsetHeight / 2 - centerY);
            const scale = distance < 108 ? 1 + 0.32 * Math.cos((distance / 108) * Math.PI / 2) ** 2 : 1;
            const offset = Math.sign(centerY - (element.getBoundingClientRect().top + element.offsetHeight / 2)) * Math.min(distance / 54, 1) * 5 * Math.max(0, 1 - distance / 220);
            element.style.setProperty('--dock-scale', scale.toFixed(3));
            element.style.setProperty('--dock-offset', `${offset.toFixed(2)}px`);
        });
    };

    const handleDockMove = (event) => {
        if (event.pointerType !== 'mouse' || open) return;
        applyDockEffect(event.clientY);
    };

    const resetDock = () => {
        mainRef.current?.querySelectorAll('[data-pfs-sidebar-action="true"]').forEach((element) => {
            element.style.removeProperty('--dock-scale');
            element.style.removeProperty('--dock-offset');
        });
    };

    useEffect(() => {
        if (!flyout) return undefined;
        const handleOutsidePointerDown = (event) => {
            if (flyoutRef.current?.contains(event.target) || flyout.anchor?.contains(event.target)) return;
            closeFlyout();
        };
        const handleScroll = () => {
            closeFlyout();
            resetDock();
        };
        document.addEventListener('pointerdown', handleOutsidePointerDown, true);
        window.addEventListener('scroll', handleScroll, true);
        return () => {
            document.removeEventListener('pointerdown', handleOutsidePointerDown, true);
            window.removeEventListener('scroll', handleScroll, true);
        };
    }, [flyout]);

    useEffect(() => {
        const handleTouchMove = (event) => {
            const gesture = touchGestureRef.current;
            if (gesture?.mode === 'select') event.preventDefault();
        };
        document.addEventListener('touchmove', handleTouchMove, { passive: false });
        return () => document.removeEventListener('touchmove', handleTouchMove);
    }, []);

    const nearestAction = (clientY) => {
        const elements = [...(mainRef.current?.querySelectorAll('[data-pfs-sidebar-action="true"]') || [])];
        if (!elements.length) return null;
        return elements.reduce((nearest, element) => {
            const distance = Math.abs(element.getBoundingClientRect().top + element.offsetHeight / 2 - clientY);
            return distance < nearest.distance ? { element, distance } : nearest;
        }, { element: elements[0], distance: Infinity }).element;
    };

    const startTouchGesture = (event) => {
        swallowNextTouchClickRef.current = false;
        activationPointerTypeRef.current = event.pointerType;
        if (open || !event.isPrimary) return;
        if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
        const main = mainRef.current;
        if (!main) return;
        const gesture = {
            pointerId: event.pointerId,
            startY: event.clientY,
            lastY: event.clientY,
            mode: 'pending',
            timer: null,
            captureTarget: event.currentTarget,
            initialFlyoutId: flyout?.item.id ?? null,
            selectedItemId: null,
        };
        touchGestureRef.current = gesture;
        gesture.timer = window.setTimeout(() => {
            if (touchGestureRef.current !== gesture) return;
            gesture.mode = 'select';
            setTouchArmed(true);
            try { gesture.captureTarget.setPointerCapture(gesture.pointerId); } catch { /* The pointer may already have been canceled. */ }
            navigator.vibrate?.(8);
            const element = nearestAction(gesture.lastY);
            if (element) {
                const item = JSON.parse(element.dataset.pfsItem || '{}');
                gesture.selectedItemId = item.id;
                applyDockEffect(gesture.lastY);
                showFlyout(item, element);
            }
        }, 200);
    };

    const moveTouchGesture = (event) => {
        const gesture = touchGestureRef.current;
        if (!gesture || event.pointerId !== gesture.pointerId) return;
        const delta = event.clientY - gesture.startY;
        if (gesture.mode === 'pending' && Math.abs(delta) > 8) {
            if (gesture.timer) window.clearTimeout(gesture.timer);
            gesture.mode = 'scroll';
        }
        gesture.lastY = event.clientY;
        if (gesture.mode === 'select') {
            applyDockEffect(event.clientY);
            const element = nearestAction(event.clientY);
            if (element) {
                const item = JSON.parse(element.dataset.pfsItem || '{}');
                if (flyout?.item.id !== item.id) {
                    gesture.selectedItemId = item.id;
                    navigator.vibrate?.(8);
                    showFlyout(item, element);
                }
            }
        }
    };

    const endTouchGesture = (event) => {
        const gesture = touchGestureRef.current;
        if (!gesture || event.pointerId !== gesture.pointerId) {
            if (event.pointerType === 'touch' || event.pointerType === 'pen') window.setTimeout(() => { activationPointerTypeRef.current = null; }, 1000);
            return;
        }
        if (gesture.timer) window.clearTimeout(gesture.timer);
        if (gesture.mode === 'select' || gesture.mode === 'scroll') {
            swallowNextTouchClickRef.current = true;
        }
        if (gesture.mode === 'select') {
            setTouchArmed(false);
            resetDock();
            if (flyout?.anchor) setFlyoutPositionStyle(flyoutPosition(flyout.anchor));
        }
        touchTapContextRef.current = gesture.mode === 'select'
            ? { itemId: gesture.selectedItemId, gestureMode: gesture.mode }
            : gesture.mode === 'scroll' ? null : { itemId: gesture.initialFlyoutId, gestureMode: gesture.mode };
        touchGestureRef.current = null;
        window.setTimeout(() => { activationPointerTypeRef.current = null; }, 1000);
    };

    const cancelTouchGesture = () => {
        if (touchGestureRef.current?.timer) window.clearTimeout(touchGestureRef.current.timer);
        touchGestureRef.current = null;
        touchTapContextRef.current = null;
        setTouchArmed(false);
        swallowNextTouchClickRef.current = false;
        activationPointerTypeRef.current = null;
        closeFlyout();
        resetDock();
    };

    const onTouchActionClick = (event, item) => {
        if (item.id === 'search') openSearch();
        else showFlyout(item, event.currentTarget);
    };

    const suppressSlideClick = (event) => {
        if (!swallowNextTouchClickRef.current || event.nativeEvent.detail === 0) return;
        swallowNextTouchClickRef.current = false;
        activationPointerTypeRef.current = null;
        event.preventDefault();
        event.stopPropagation();
    };

    const handleFlyoutAction = (item, event) => {
        if (item.id === 'search') {
            openSearch();
        } else if (item.id === 'logout') {
            closeFlyout();
            router.post('/logout');
        } else if (item.id === 'theme') {
            const pointerType = event?.nativeEvent?.pointerType;
            if (pointerType !== 'touch' && pointerType !== 'pen') closeFlyout();
            toggleResolvedTheme();
        }
    };

    const renderClosedAction = (item) => {
        if (item.id === 'theme') item = { ...item, label: `Theme: ${resolvedTheme === 'dark' ? 'Dark' : 'Light'}` };
        const active = activeItem?.id === item.id;
        const className = `pfs-sidebar-action ${item.id === 'theme' ? 'is-theme-action' : ''} ${flyout?.item.id === item.id ? 'is-flyout-open' : ''} ${active ? 'is-active' : ''}`;
        const contents = <><span className="pfs-sidebar-icon">{item.id === 'theme' ? <ThemeIcon theme={resolvedTheme} /> : <Icon name={item.icon} />}</span>{active && <span className="pfs-sidebar-current-dot" aria-hidden="true" />}</>;
        const sharedProps = {
            key: item.id,
            className,
            'data-pfs-sidebar-action': 'true',
            'data-pfs-sidebar-route': item.href,
            'data-pfs-item': JSON.stringify(item),
            'aria-label': item.label,
            'aria-pressed': item.id === 'theme' ? resolvedTheme === 'dark' : undefined,
            'aria-expanded': flyout?.item.id === item.id,
            'aria-controls': flyout?.item.id === item.id ? 'pfs-sidebar-flyout' : undefined,
            onPointerEnter: (event) => { if (event.pointerType === 'mouse') showFlyout(item, event.currentTarget); },
            onPointerLeave: (event) => { if (event.pointerType === 'mouse') closeFlyoutSoon(); },
            onFocus: (event) => showFlyout(item, event.currentTarget),
            onBlur: (event) => { if (!flyoutRef.current?.contains(event.relatedTarget)) closeFlyoutSoon(); },
        };

        if (item.href) {
            return <Link
                {...sharedProps}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                onKeyDown={(event) => {
                    if (event.key === ' ') {
                        event.preventDefault();
                        closeFlyout();
                        router.visit(item.href);
                    } else if (event.key === 'Escape') closeFlyout(true);
                }}
                onClick={(event) => {
                    const pointerType = event.nativeEvent.detail === 0 ? 'keyboard' : event.nativeEvent.pointerType || activationPointerTypeRef.current;
                    activationPointerTypeRef.current = null;
                    if (pointerType === 'touch' || pointerType === 'pen') {
                        const tapContext = touchTapContextRef.current;
                        touchTapContextRef.current = null;
                        if (tapContext?.itemId === item.id) {
                            closeFlyout();
                            return;
                        }
                        event.preventDefault();
                        showFlyout(item, event.currentTarget);
                        return;
                    }
                    touchTapContextRef.current = null;
                    closeFlyout();
                }}
            >{contents}</Link>;
        }

        return <button
            {...sharedProps}
            type="button"
            className={`pfs-sidebar-action ${item.id === 'theme' ? 'is-theme-action' : ''} ${flyout?.item.id === item.id ? 'is-flyout-open' : ''} ${activeItem?.id === item.id ? 'is-active' : ''}`}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    if (item.id === 'search') {
                        openSearch();
                        return;
                    }
                    if (item.id === 'theme') {
                        toggleResolvedTheme();
                        return;
                    }
                    showFlyout(item, event.currentTarget);
                    window.requestAnimationFrame(() => flyoutRef.current?.querySelector('a, button')?.focus());
                }
            }}
            onClick={(event) => {
                if (item.id === 'theme') {
                    const isTouchActivation = event.nativeEvent.pointerType === 'touch'
                        || event.nativeEvent.pointerType === 'pen'
                        || activationPointerTypeRef.current === 'touch'
                        || activationPointerTypeRef.current === 'pen';
                    const touchContext = touchTapContextRef.current;
                    touchTapContextRef.current = null;
                    if (isTouchActivation && touchContext?.gestureMode === 'select') {
                        showFlyout(item, event.currentTarget);
                        activationPointerTypeRef.current = null;
                        return;
                    }
                    activationPointerTypeRef.current = null;
                    toggleResolvedTheme();
                    return;
                }
                onTouchActionClick(event, item);
            }}
        >
            {contents}
        </button>;
    };

    const renderRouteLink = (item) => {
        const active = activeItem?.href === item.href;
        return <Link
            key={item.id}
            href={item.href}
            className={`pfs-sidebar-link ${active ? 'is-active' : ''}`}
            data-pfs-route={item.href}
            aria-current={active ? 'page' : undefined}
            onClick={() => closeFlyout()}
        >
            <span className="pfs-sidebar-icon"><Icon name={item.icon} /></span>
            <span className="pfs-sidebar-link-label">{item.label}</span>
            {active && <span className="pfs-sidebar-current-dot" aria-hidden="true" />}
        </Link>;
    };

    const flyoutLabel = flyout?.item.id === 'theme'
        ? `Theme: ${resolvedTheme === 'dark' ? 'Dark' : 'Light'}`
        : flyout?.item.label;

    return <>
        <aside
            ref={railRef}
            className={`pfs-sidebar ${open ? 'is-open' : ''} ${touchArmed ? 'is-touch-armed' : ''}`}
            aria-label="Personal Finance System navigation"
            onClickCapture={suppressSlideClick}
            onPointerMove={(event) => { if (event.pointerType === 'mouse') handleDockMove(event); else moveTouchGesture(event); }}
            onPointerLeave={(event) => { if (event.pointerType === 'mouse') resetDock(); }}
            onPointerDown={startTouchGesture}
            onPointerUp={endTouchGesture}
            onPointerCancel={cancelTouchGesture}
        >
            <div className="pfs-sidebar-main" ref={mainRef}>
                <header className="pfs-sidebar-header">
                    <button type="button" className="pfs-sidebar-toggle" onClick={toggleSidebar} aria-label={open ? 'Close sidebar' : 'Open sidebar'} aria-expanded={open}>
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
                        <input ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search navigation" aria-label="Search navigation" />
                        {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
                    </label> : renderClosedAction(searchItem)}
                </div>

                <nav className={`pfs-sidebar-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
                    {open ? (visibleGroups.length ? visibleGroups.map((group) => <section className="pfs-sidebar-group" key={group.label}>
                        <h2>{group.label}</h2>
                        {group.items.map(renderRouteLink)}
                    </section>) : <p className="pfs-sidebar-empty">No matching pages</p>) : navigationGroups.flatMap((group) => group.items).map(renderClosedAction)}
                </nav>

                <div className="pfs-sidebar-footer">
                    {open ? <ThemeToggle className="pfs-theme-toggle" /> : renderClosedAction(themeItem)}
                    {open ? <button type="button" className="pfs-sidebar-link pfs-sidebar-logout" onClick={() => router.post('/logout')}>
                        <span className="pfs-sidebar-icon"><Icon name="logout" /></span><span className="pfs-sidebar-link-label">Log out</span>
                    </button> : renderClosedAction(logoutItem)}
                    <Link href="/account" className="pfs-sidebar-profile" aria-label={`Open ${user?.name || 'account'} account`}>
                        <span className="pfs-sidebar-avatar">
                            {user?.profile_photo_url ? <img src={user.profile_photo_url} alt="" /> : initials}
                        </span>
                        {open && <span className="pfs-sidebar-profile-copy"><strong>{user?.name || 'Account'}</strong><small>Personal account</small></span>}
                    </Link>
                </div>

                <span ref={highlightRef} className={`pfs-sidebar-highlight ${open ? 'is-open' : ''}`} aria-hidden="true" />
            </div>
            {open && <div className="pfs-sidebar-strip" aria-hidden="true">
                {activeItem && <span className="pfs-sidebar-strip-name">{activeItem.label}</span>}
            </div>}
        </aside>

        {flyout && !open && typeof document !== 'undefined' && createPortal(
            <div
                id="pfs-sidebar-flyout"
                ref={flyoutRef}
                className="pfs-sidebar-flyout"
                style={{ top: `${flyoutPositionStyle.top}px`, left: `${flyoutPositionStyle.left}px` }}
                onPointerEnter={clearFlyoutClose}
                onPointerLeave={closeFlyoutSoon}
                onFocus={clearFlyoutClose}
                onBlur={(event) => { if (!flyoutRef.current?.contains(event.relatedTarget)) closeFlyoutSoon(); }}
            >
                {flyout.item.id === 'search' ? <button type="button" onClick={(event) => handleFlyoutAction(flyout.item, event)}>{flyoutLabel}</button>
                    : flyout.item.id === 'logout' || flyout.item.id === 'theme' ? <button type="button" onClick={(event) => handleFlyoutAction(flyout.item, event)}>{flyoutLabel}</button>
                        : <Link href={flyout.item.href} onClick={() => closeFlyout()}>{flyoutLabel}</Link>}
            </div>,
            document.body,
        )}
    </>;
}

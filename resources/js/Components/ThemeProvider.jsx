import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export const THEME_STORAGE_KEY = 'pfs-theme';
export const THEME_REVEAL_DURATION_MS = 1100;
export const THEME_REVEAL_ORIGIN = '50% 50%';
const THEME_REVEAL_MARGIN_PX = 24;
const THEME_REVEAL_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const ThemeContext = createContext(null);
const allowedThemes = new Set(['light', 'dark', 'system']);

function applyResolvedTheme(resolvedTheme) {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolvedTheme === 'dark' ? '#151d23' : '#f5f7fb');
}

function readPreference() {
    try {
        const value = window.localStorage.getItem(THEME_STORAGE_KEY);
        return allowedThemes.has(value) ? value : 'system';
    } catch {
        return 'system';
    }
}

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState(readPreference);
    const [systemDark, setSystemDark] = useState(() =>
        typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
    );
    const isAnimatingRef = useRef(false);
    const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

    useEffect(() => {
        const query = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = (event) => {
            if (theme === 'system') applyResolvedTheme(event.matches ? 'dark' : 'light');
            setSystemDark(event.matches);
        };
        if (theme === 'system') applyResolvedTheme(query.matches ? 'dark' : 'light');
        setSystemDark(query.matches);
        query.addEventListener?.('change', onChange);
        return () => query.removeEventListener?.('change', onChange);
    }, [theme]);

    useLayoutEffect(() => {
        applyResolvedTheme(resolvedTheme);
    }, [resolvedTheme]);

    const setTheme = useCallback((nextTheme) => {
        if (!allowedThemes.has(nextTheme)) return;
        if (isAnimatingRef.current) return;

        const nextResolvedTheme = nextTheme === 'system' ? (systemDark ? 'dark' : 'light') : nextTheme;
        const savePreference = () => {
            try {
                window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
            } catch {
                // Theme selection still applies for this visit when storage is unavailable.
            }
        };

        const commitTheme = (isTransitioning = false) => {
            if (isTransitioning) document.documentElement.classList.add('theme-transitioning');
            applyResolvedTheme(nextResolvedTheme);
            flushSync(() => setThemeState(nextTheme));
        };

        if (nextResolvedTheme === resolvedTheme) {
            savePreference();
            flushSync(() => setThemeState(nextTheme));
            return;
        }

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || typeof document.startViewTransition !== 'function') {
            savePreference();
            commitTheme();
            return;
        }

        // Lock before calling startViewTransition: its update callback may run immediately.
        isAnimatingRef.current = true;
        let transition;
        try {
            transition = document.startViewTransition(() => commitTheme(true));
        } catch {
            isAnimatingRef.current = false;
            savePreference();
            commitTheme();
            return;
        }

        const revealFinished = transition.ready.then(() => {
            savePreference();
            const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + THEME_REVEAL_MARGIN_PX;
            const reveal = document.documentElement.animate(
                [
                    { clipPath: `circle(0px at ${THEME_REVEAL_ORIGIN})` },
                    { clipPath: `circle(${radius}px at ${THEME_REVEAL_ORIGIN})` },
                ],
                {
                    duration: THEME_REVEAL_DURATION_MS,
                    easing: THEME_REVEAL_EASING,
                    fill: 'both',
                    pseudoElement: '::view-transition-new(root)',
                },
            );
            return reveal.finished;
        }).catch(() => {
            // The browser may cancel a transition before its snapshot is ready.
        });

        Promise.all([transition.finished.catch(() => {}), revealFinished]).then(() => {
            document.documentElement.classList.remove('theme-transitioning');
            isAnimatingRef.current = false;
        });
    }, [resolvedTheme, systemDark]);

    const toggleResolvedTheme = useCallback(() => {
        setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
    }, [resolvedTheme, setTheme]);

    const value = useMemo(() => ({ theme, resolvedTheme, setTheme, toggleResolvedTheme }), [theme, resolvedTheme, setTheme, toggleResolvedTheme]);
    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const value = useContext(ThemeContext);
    if (!value) throw new Error('useTheme must be used inside ThemeProvider');
    return value;
}

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';

export const THEME_STORAGE_KEY = 'pfs-theme';
const ThemeContext = createContext(null);
const allowedThemes = new Set(['light', 'dark', 'system']);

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
    const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

    useEffect(() => {
        const query = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = (event) => setSystemDark(event.matches);
        setSystemDark(query.matches);
        query.addEventListener?.('change', onChange);
        return () => query.removeEventListener?.('change', onChange);
    }, []);

    useLayoutEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('dark', resolvedTheme === 'dark');
        root.style.colorScheme = resolvedTheme;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', resolvedTheme === 'dark' ? '#151d23' : '#f5f7fb');
    }, [resolvedTheme]);

    const setTheme = useCallback((nextTheme) => {
        if (!allowedThemes.has(nextTheme)) return;
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch {
            // Theme selection still applies for this visit when storage is unavailable.
        }
        setThemeState(nextTheme);
    }, []);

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

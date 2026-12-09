import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

export const THEME_STORAGE_KEY = 'pfs-theme';
export const THEME_REVEAL_DURATION_MS = 1100;
export const THEME_REVEAL_ORIGIN = '50% 50%';
const THEME_REVEAL_MARGIN_PX = 24;
const THEME_REVEAL_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const ThemeContext = createContext(null);
const allowedThemes = new Set(['light', 'dark', 'system']);

function applyResolvedTheme(resolvedTheme) {
    applyThemeClassAndScheme(resolvedTheme);
    applyThemeColorMeta(resolvedTheme);
}

function applyThemeClassAndScheme(resolvedTheme) {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
}

function applyThemeColorMeta(resolvedTheme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolvedTheme === 'dark' ? '#151d23' : '#f5f7fb');
}

function getVisibleViewportGeometry() {
    const viewport = window.visualViewport;
    const width = viewport?.width || document.documentElement.clientWidth || window.innerWidth;
    const height = viewport?.height || document.documentElement.clientHeight || window.innerHeight;
    return {
        width,
        height,
        radius: Math.hypot(width, height) / 2 + THEME_REVEAL_MARGIN_PX,
    };
}

function animateFallbackReveal(resolvedTheme, timingLabel) {
    const overlay = document.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.dataset.themeRevealFallback = 'true';
    Object.assign(overlay.style, {
        position: 'fixed',
        inset: '0',
        zIndex: '2147483647',
        pointerEvents: 'none',
        contain: 'strict',
        willChange: 'clip-path, opacity',
        backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--color-background').trim()
            || (resolvedTheme === 'dark' ? '#151d23' : '#f5f7fb'),
    });
    document.body.appendChild(overlay);

    const { radius } = getVisibleViewportGeometry();
    const supportsClipPath = typeof CSS !== 'undefined'
        && CSS.supports('clip-path', `circle(0px at ${THEME_REVEAL_ORIGIN})`);
    const keyframes = supportsClipPath
        ? [
            { clipPath: `circle(0px at ${THEME_REVEAL_ORIGIN})`, opacity: 0.76 },
            { clipPath: `circle(${radius}px at ${THEME_REVEAL_ORIGIN})`, opacity: 0 },
        ]
        : [{ opacity: 0.5 }, { opacity: 0 }];

    if (timingLabel) console.time(`${timingLabel}: fallback-reveal`);
    try {
        const animation = overlay.animate(keyframes, {
            duration: THEME_REVEAL_DURATION_MS,
            easing: THEME_REVEAL_EASING,
            fill: 'forwards',
        });
        return animation.finished.then(() => {
            if (timingLabel) console.timeEnd(`${timingLabel}: fallback-reveal`);
            overlay.remove();
        }, () => {
            if (timingLabel) console.timeEnd(`${timingLabel}: fallback-reveal`);
            overlay.remove();
        });
    } catch {
        if (timingLabel) console.timeEnd(`${timingLabel}: fallback-reveal`);
        overlay.remove();
        return Promise.resolve();
    }
}

function readPreference() {
    try {
        const value = window.localStorage.getItem(THEME_STORAGE_KEY);
        return allowedThemes.has(value) ? value : 'system';
    } catch {
        return 'system';
    }
}

function readSystemPreference() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return false;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function prefersReducedMotion() {
    return typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState(readPreference);
    const [systemDark, setSystemDark] = useState(readSystemPreference);
    const isAnimatingRef = useRef(false);
    const transitionSequenceRef = useRef(0);
    const pendingCommitRef = useRef(null);
    const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
    const resolvedThemeRef = useRef(resolvedTheme);
    const systemDarkRef = useRef(systemDark);
    resolvedThemeRef.current = resolvedTheme;
    systemDarkRef.current = systemDark;

    useEffect(() => {
        if (typeof window.matchMedia !== 'function') {
            return undefined;
        }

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
        if (pendingCommitRef.current) {
            const resolveCommit = pendingCommitRef.current;
            pendingCommitRef.current = null;
            resolveCommit();
        }
    }, [resolvedTheme]);

    const setTheme = useCallback((nextTheme) => {
        if (!allowedThemes.has(nextTheme)) return;
        if (isAnimatingRef.current) return;

        const nextResolvedTheme = nextTheme === 'system' ? (systemDarkRef.current ? 'dark' : 'light') : nextTheme;
        const savePreference = () => {
            try {
                window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
            } catch {
                // Theme selection still applies for this visit when storage is unavailable.
            }
        };

        const commitThemeInstantly = () => {
            applyResolvedTheme(nextResolvedTheme);
            setThemeState(nextTheme);
        };

        if (nextResolvedTheme === resolvedThemeRef.current) {
            savePreference();
            setThemeState(nextTheme);
            return;
        }

        if (prefersReducedMotion()) {
            if (import.meta.env.DEV) console.info('[PFS theme] Instant switch: prefers-reduced-motion is enabled.');
            savePreference();
            commitThemeInstantly();
            return;
        }

        const supportsViewTransition = typeof document.startViewTransition === 'function';
        const useAnimatedOverlayFallback = () => {
            const root = document.documentElement;
            isAnimatingRef.current = true;
            root.classList.add('theme-transitioning');
            savePreference();
            // The overlay supplies a centered reveal when the browser lacks View Transitions.
            // Apply the new theme beneath it so the page and charts are correct at completion.
            const stateCommitted = new Promise((resolve) => {
                pendingCommitRef.current = resolve;
                commitThemeInstantly();
            });
            const timingLabel = import.meta.env.DEV
                ? `theme-reveal-${++transitionSequenceRef.current}`
                : null;
            if (timingLabel) console.info('[PFS theme] Using animated overlay fallback: View Transitions are unavailable.');
            if (timingLabel) console.time(`${timingLabel}: total`);
            Promise.all([stateCommitted, animateFallbackReveal(nextResolvedTheme, timingLabel)]).then(() => {
                root.classList.remove('theme-transitioning');
                isAnimatingRef.current = false;
                if (timingLabel) console.timeEnd(`${timingLabel}: total`);
            });
        };

        if (!supportsViewTransition) {
            if (import.meta.env.DEV) console.info('[PFS theme] document.startViewTransition is unavailable; using the animated overlay fallback.');
            useAnimatedOverlayFallback();
            return;
        }
        if (import.meta.env.DEV) console.info('[PFS theme] Using native View Transition reveal.');

        // Reduce expensive live effects before either snapshot is captured.
        isAnimatingRef.current = true;
        const root = document.documentElement;
        root.classList.add('theme-transitioning');
        const timingLabel = import.meta.env.DEV
            ? `theme-reveal-${++transitionSequenceRef.current}`
            : null;
        if (timingLabel) console.time(`${timingLabel}: total`);
        if (timingLabel) console.time(`${timingLabel}: view-transition`);

        let transition;
        try {
            transition = document.startViewTransition(() => {
                if (timingLabel) console.time(`${timingLabel}: callback`);
                applyThemeClassAndScheme(nextResolvedTheme);
                if (timingLabel) console.timeEnd(`${timingLabel}: callback`);
            });
        } catch {
            if (timingLabel) {
                console.timeEnd(`${timingLabel}: view-transition`);
                console.timeEnd(`${timingLabel}: total`);
            }
            root.classList.remove('theme-transitioning');
            isAnimatingRef.current = false;
            if (import.meta.env.DEV) console.info('[PFS theme] View Transition could not start; using the animated overlay fallback.');
            useAnimatedOverlayFallback();
            return;
        }

        const revealFinished = transition.ready.then(() => {
            // Update React consumers, storage and charts after the new snapshot is ready.
            savePreference();
            applyThemeColorMeta(nextResolvedTheme);
            const stateCommitted = new Promise((resolve) => {
                pendingCommitRef.current = resolve;
                setThemeState(nextTheme);
            });
            const { radius } = getVisibleViewportGeometry();
            if (timingLabel) console.time(`${timingLabel}: reveal`);
            let animationFinished = Promise.resolve();
            try {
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
                animationFinished = reveal.finished.then(() => {
                    if (timingLabel) console.timeEnd(`${timingLabel}: reveal`);
                }, () => {
                    if (timingLabel) console.timeEnd(`${timingLabel}: reveal`);
                });
            } catch {
                if (timingLabel) console.timeEnd(`${timingLabel}: reveal`);
            }
            return Promise.all([animationFinished, stateCommitted]);
        }, () => {
            // The browser may cancel a transition before its snapshot is ready.
            savePreference();
            applyThemeColorMeta(nextResolvedTheme);
            return new Promise((resolve) => {
                pendingCommitRef.current = resolve;
                setThemeState(nextTheme);
            });
        });

        const transitionFinished = transition.finished.then(() => {
            if (timingLabel) console.timeEnd(`${timingLabel}: view-transition`);
        }, () => {
            if (timingLabel) console.timeEnd(`${timingLabel}: view-transition`);
        });

        Promise.all([transitionFinished, revealFinished]).then(() => {
            root.classList.remove('theme-transitioning');
            isAnimatingRef.current = false;
            if (timingLabel) console.timeEnd(`${timingLabel}: total`);
        });
    }, []);

    const toggleResolvedTheme = useCallback(() => {
        setTheme(resolvedThemeRef.current === 'dark' ? 'light' : 'dark');
    }, [setTheme]);

    const value = useMemo(() => ({ theme, resolvedTheme, setTheme, toggleResolvedTheme }), [theme, resolvedTheme, setTheme, toggleResolvedTheme]);
    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const value = useContext(ThemeContext);
    if (!value) throw new Error('useTheme must be used inside ThemeProvider');
    return value;
}

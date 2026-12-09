import { useRef } from 'react';
import { useTheme } from './ThemeProvider';

export function ThemeIcon({ theme, size = 18 }) {
    if (theme === 'dark') {
        return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.2 15.4A8.4 8.4 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    }
    if (theme === 'system') {
        return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8"/><path d="M8 21h8m-4-4v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
    }
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
}

export default function ThemeToggle({ variant = 'options', className = '' }) {
    const { theme, resolvedTheme, setTheme, toggleResolvedTheme } = useTheme();
    const radioRefs = useRef([]);
    const resolvedLabel = resolvedTheme === 'dark' ? 'Dark' : 'Light';
    const choices = ['light', 'dark', 'system'];

    const handleRadioKeyDown = (event, currentIndex) => {
        let nextIndex;

        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            nextIndex = (currentIndex + 1) % choices.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            nextIndex = (currentIndex - 1 + choices.length) % choices.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = choices.length - 1;
        } else {
            return;
        }

        event.preventDefault();
        radioRefs.current[nextIndex]?.focus();
        setTheme(choices[nextIndex]);
    };

    if (variant === 'icon') {
        return (
            <button
                type="button"
                className={className}
                aria-label={`Theme: ${resolvedLabel}`}
                aria-pressed={resolvedTheme === 'dark'}
                title={`Theme: ${resolvedLabel}`}
                onClick={toggleResolvedTheme}
            >
                <ThemeIcon theme={resolvedTheme} />
            </button>
        );
    }

    return (
        <div className={`theme-choice-control ${className}`.trim()} role="radiogroup" aria-label="Color theme">
            {choices.map((choice, index) => (
                <button
                    key={choice}
                    ref={(element) => { radioRefs.current[index] = element; }}
                    type="button"
                    role="radio"
                    aria-checked={theme === choice}
                    aria-label={`${choice[0].toUpperCase()}${choice.slice(1)} theme`}
                    className={theme === choice ? 'is-selected' : ''}
                    tabIndex={theme === choice ? 0 : -1}
                    onKeyDown={(event) => handleRadioKeyDown(event, index)}
                    onClick={() => setTheme(choice)}
                >
                    <ThemeIcon theme={choice} size={16} />
                    <span>{choice[0].toUpperCase()}{choice.slice(1)}</span>
                </button>
            ))}
        </div>
    );
}

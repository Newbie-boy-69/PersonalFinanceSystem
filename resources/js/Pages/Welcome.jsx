import * as React from 'react';
import { Link } from '@inertiajs/react';
import { useState, useEffect, useRef, useCallback } from 'react';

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

function useReducedMotion() {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReduced(mediaQuery.matches);
        const handler = () => setReduced(mediaQuery.matches);
        mediaQuery.addEventListener('change', handler);
        return () => mediaQuery.removeEventListener('change', handler);
    }, []);
    return reduced;
}

function useIntersectionObserver(options = {}) {
    const [isVisible, setIsVisible] = useState(false);
    const elementRef = useRef(null);

    const setRef = useCallback((node) => {
        elementRef.current = node;
    }, []);

    useEffect(() => {
        const element = elementRef.current;
        if (!element) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(element);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px', ...options });

        observer.observe(element);
        return () => observer.disconnect();
    }, [options]);

    return [setRef, isVisible];
}

function useCountUp(end, duration = 1500, start = 0) {
    const [count, setCount] = useState(start);
    const [isVisible, setIsVisible] = useState(false);
    const elementRef = useRef(null);

    const setRef = useCallback((node) => {
        elementRef.current = node;
    }, []);

    useEffect(() => {
        const element = elementRef.current;
        if (!element) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(element);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isVisible) return;
        let startTime;
        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(start + (end - start) * eased));
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [isVisible, end, duration, start]);

    return [setRef, count];
}

function WordReveal({ children, delay = 0, reduced, color }) {
    const [isVisible, setIsVisible] = useState(false);
    const wordRef = useRef(null);

    useEffect(() => {
        const element = wordRef.current;
        if (!element) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(element);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const style = reduced ? { color } : {
        color,
        display: 'inline-block',
        whiteSpace: 'pre',
        opacity: isVisible ? 1 : 0,
        filter: isVisible ? 'blur(0)' : 'blur(8px)',
        transform: isVisible ? 'translateY(0)' : 'translateY(1.25rem)',
        transition: `opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, filter 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s`,
    };

    return <span ref={wordRef} style={style}>{children}</span>;
}

function FadeInUp({ children, delay = 0, reduced, className = '' }) {
    const [ref, isVisible] = useIntersectionObserver();
    const style = reduced ? {} : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(1.5rem)',
        transition: `opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s`,
    };
    return <div ref={ref} style={style} className={className}>{children}</div>;
}

function StaggeredFadeInUp({ children, delay = 0, stagger = 0.1, reduced, className = '' }) {
    const [ref, isVisible] = useIntersectionObserver();
    const childArray = Array.isArray(children) ? children : [children];
    const items = childArray.map((child, i) => {
        const itemStyle = reduced ? {} : {
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : 'translateY(1.5rem)',
            transition: `opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${delay + i * stagger}s, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${delay + i * stagger}s`,
        };
        return React.cloneElement(child, { style: { ...child.props.style, ...itemStyle }, key: child.key || i });
    });
    return <div ref={ref} className={className}>{items}</div>;
}

function formatPeso(value) {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
}

const sampleMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const cashFlowData = [
    { month: 'Jan', income: 45000, expenses: 32000 },
    { month: 'Feb', income: 48000, expenses: 29000 },
    { month: 'Mar', income: 52000, expenses: 35000 },
    { month: 'Apr', income: 47000, expenses: 31000 },
    { month: 'May', income: 55000, expenses: 38000 },
    { month: 'Jun', income: 50000, expenses: 33000 },
    { month: 'Jul', income: 53000, expenses: 36000 },
    { month: 'Aug', income: 56000, expenses: 34000 },
    { month: 'Sep', income: 51000, expenses: 37000 },
    { month: 'Oct', income: 58000, expenses: 39000 },
    { month: 'Nov', income: 54000, expenses: 35000 },
    { month: 'Dec', income: 60000, expenses: 42000 },
];

function CashFlowChart({ reduced }) {
    const [ref, isVisible] = useIntersectionObserver();
    const [hoverIndex, setHoverIndex] = useState(null);
    const svgRef = useRef(null);

    const width = 320;
    const height = 160;
    const padding = { top: 20, right: 20, bottom: 30, left: 50 };
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;

    const maxValue = Math.max(...cashFlowData.flatMap(d => [d.income, d.expenses]));
    const minValue = Math.min(...cashFlowData.flatMap(d => [d.income, d.expenses]));
    const valueRange = maxValue - minValue;
    const yScale = (val) => padding.top + innerHeight - ((val - minValue) / valueRange) * innerHeight;
    const xScale = (i) => padding.left + (i / (cashFlowData.length - 1)) * innerWidth;

    const incomePath = cashFlowData.map((d, i) => `${xScale(i)},${yScale(d.income)}`).join(' ');
    const expensePath = cashFlowData.map((d, i) => `${xScale(i)},${yScale(d.expenses)}`).join(' ');

    const incomePathRef = useRef(null);
    const expensePathRef = useRef(null);

    useEffect(() => {
        if (!isVisible || reduced) return;
        const incomePathEl = incomePathRef.current;
        const expensePathEl = expensePathRef.current;
        if (!incomePathEl || !expensePathEl) return;

        const length1 = incomePathEl.getTotalLength();
        const length2 = expensePathEl.getTotalLength();

        incomePathEl.style.strokeDasharray = length1;
        incomePathEl.style.strokeDashoffset = length1;
        expensePathEl.style.strokeDasharray = length2;
        expensePathEl.style.strokeDashoffset = length2;

        incomePathEl.getBoundingClientRect();
        expensePathEl.getBoundingClientRect();

        incomePathEl.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.2s';
        expensePathEl.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.5s';

        incomePathEl.style.strokeDashoffset = '0';
        expensePathEl.style.strokeDashoffset = '0';
    }, [isVisible, reduced]);

    const handleMouseMove = (e) => {
        const rect = svgRef.current.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const x = ((clientX - rect.left) / rect.width) * width;
        const index = Math.round((x - padding.left) / innerWidth * (cashFlowData.length - 1));
        const clamped = Math.max(0, Math.min(cashFlowData.length - 1, index));
        setHoverIndex(clamped);
    };

    const handleLeave = () => setHoverIndex(null);

    return (
        <div ref={ref} className="w-full max-w-xs mx-auto" onMouseMove={handleMouseMove} onMouseLeave={handleLeave} onTouchStart={handleMouseMove} onTouchEnd={handleLeave}>
            <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Monthly cash flow chart showing income and expenses over 12 months">
                <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ef4444" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                    </linearGradient>
                </defs>
                <rect x={padding.left} y={padding.top} width={innerWidth} height={innerHeight} fill="transparent" />
                <g className="grid-lines" stroke="#e2e8f0" strokeWidth="0.5">
                    {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
                        <line key={i} x1={padding.left} y1={padding.top + innerHeight * t} x2={padding.left + innerWidth} y2={padding.top + innerHeight * t} />
                    ))}
                </g>
                <path
                    ref={incomePathRef}
                    d={`M${incomePath}`}
                    stroke="#10b981"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={reduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 'var(--path-length, 0)' }}
                />
                <path
                    d={`M${incomePath}L${xScale(cashFlowData.length - 1)},${padding.top + innerHeight}L${padding.left},${padding.top + innerHeight}Z`}
                    fill="url(#incomeGradient)"
                />
                <path
                    ref={expensePathRef}
                    d={`M${expensePath}`}
                    stroke="#ef4444"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={reduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 'var(--path-length, 0)' }}
                />
                <path
                    d={`M${expensePath}L${xScale(cashFlowData.length - 1)},${padding.top + innerHeight}L${padding.left},${padding.top + innerHeight}Z`}
                    fill="url(#expenseGradient)"
                />
                {cashFlowData.map((d, i) => (
                    <g key={d.month}>
                        <circle cx={xScale(i)} cy={yScale(d.income)} r={hoverIndex === i ? 5 : 0} fill="#10b981" stroke="white" strokeWidth="2" />
                        <circle cx={xScale(i)} cy={yScale(d.expenses)} r={hoverIndex === i ? 5 : 0} fill="#ef4444" stroke="white" strokeWidth="2" />
                    </g>
                ))}
                {hoverIndex !== null && (
                    <g>
                        <rect
                            x={xScale(hoverIndex) - 55}
                            y={Math.min(yScale(cashFlowData[hoverIndex].income), yScale(cashFlowData[hoverIndex].expenses)) - 50}
                            width={110}
                            height={44}
                            rx={6}
                            fill="#1e293b"
                            stroke="#334155"
                            strokeWidth="1"
                        />
                        <text x={xScale(hoverIndex)} y={Math.min(yScale(cashFlowData[hoverIndex].income), yScale(cashFlowData[hoverIndex].expenses)) - 30} fill="white" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="system-ui, sans-serif">
                            {sampleMonths[hoverIndex]}
                        </text>
                        <text x={xScale(hoverIndex)} y={Math.min(yScale(cashFlowData[hoverIndex].income), yScale(cashFlowData[hoverIndex].expenses)) - 16} fill="#10b981" textAnchor="middle" fontSize="10" fontWeight="500" fontFamily="system-ui, sans-serif">
                            +{formatPeso(cashFlowData[hoverIndex].income)}
                        </text>
                        <text x={xScale(hoverIndex)} y={Math.min(yScale(cashFlowData[hoverIndex].income), yScale(cashFlowData[hoverIndex].expenses)) - 4} fill="#ef4444" textAnchor="middle" fontSize="10" fontWeight="500" fontFamily="system-ui, sans-serif">
                            -{formatPeso(cashFlowData[hoverIndex].expenses)}
                        </text>
                    </g>
                )}
            </svg>
            <div className="flex items-center justify-center gap-4 mt-3 text-xs text-slate-500">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Income</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-rose-500" /> Expenses</span>
            </div>
        </div>
    );
}

function StatCard({ label, value, prefix = '₱', reduced, style }) {
    const [ref, count] = useCountUp(value, 1500, 0);
    const displayValue = reduced ? value : count;
    return (
        <div style={style} className="rounded-2xl bg-white p-5 min-h-[44px] transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 border border-slate-100">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#10243a] tabular-nums" ref={ref}>{prefix}{displayValue.toLocaleString()}</p>
        </div>
    );
}

// Moves one section per wheel gesture, swipe or key press, like CoinFused.
function useSectionPager(count) {
    const viewportRef = useRef(null);
    const [index, setIndex] = useState(0);
    const indexRef = useRef(0);

    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;
        const sections = [...viewport.querySelectorAll('[data-page]')];
        let lockedUntil = 0;
        let lastWheel = 0;
        let gestureUsed = false;
        let touch = null;

        const showOnly = (current) => sections.forEach((section, i) => { section.inert = i !== current; });

        // A section taller than the screen scrolls inside itself first.
        const canScroll = (direction) => {
            const section = sections[indexRef.current];
            return direction > 0
                ? section.scrollTop + section.clientHeight < section.scrollHeight - 2
                : section.scrollTop > 2;
        };

        const go = (direction) => {
            const next = Math.max(0, Math.min(count - 1, indexRef.current + direction));
            if (next === indexRef.current || Date.now() < lockedUntil) return;
            lockedUntil = Date.now() + 950;
            indexRef.current = next;
            sections[next].scrollTop = 0;
            showOnly(next);
            setIndex(next);
        };

        const onWheel = (event) => {
            if (event.ctrlKey || event.deltaY === 0) return;
            const now = Date.now();
            if (now - lastWheel > 120) gestureUsed = false;
            lastWheel = now;
            const direction = Math.sign(event.deltaY);
            if (now >= lockedUntil && canScroll(direction)) {
                gestureUsed = true;
                return;
            }
            event.preventDefault();
            if (gestureUsed || Math.abs(event.deltaY) < 6) return;
            gestureUsed = true;
            go(direction);
        };

        const onTouchStart = (event) => {
            touch = { y: event.touches[0].clientY, up: canScroll(-1), down: canScroll(1) };
        };

        const onTouchEnd = (event) => {
            if (!touch) return;
            const distance = touch.y - event.changedTouches[0].clientY;
            if (distance > 50 && !touch.down) go(1);
            if (distance < -50 && !touch.up) go(-1);
            touch = null;
        };

        const onKeyDown = (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key === ' ' && event.target.closest('a, button')) return;
            const direction = ['ArrowDown', 'PageDown', ' '].includes(event.key) ? 1
                : ['ArrowUp', 'PageUp'].includes(event.key) ? -1 : 0;
            if (!direction || canScroll(direction)) return;
            event.preventDefault();
            go(direction);
        };

        showOnly(indexRef.current);
        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('keydown', onKeyDown);
        viewport.addEventListener('touchstart', onTouchStart, { passive: true });
        viewport.addEventListener('touchend', onTouchEnd, { passive: true });
        return () => {
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('keydown', onKeyDown);
            viewport.removeEventListener('touchstart', onTouchStart);
            viewport.removeEventListener('touchend', onTouchEnd);
        };
    }, [count]);

    return [viewportRef, index];
}

export default function Welcome() {
    const reduced = useReducedMotion();
    const [viewportRef, page] = useSectionPager(4);
    const [heroRef, heroVisible] = useIntersectionObserver({ threshold: 0.3 });

    const headlineWords = [
        { text: 'Your ', color: '#10243a' },
        { text: 'money ', color: '#10243a' },
        { text: 'matters. ', color: '#10243a' },
        { text: 'Make ', color: '#0f9f76' },
        { text: 'every ', color: '#0f9f76' },
        { text: 'peso ', color: '#0f9f76' },
        { text: 'count.', color: '#0f9f76' },
    ];

    return (
        <div className="relative h-[100dvh] overflow-hidden bg-[#f5f8fc] text-slate-900">

            <header className="fixed top-0 left-0 right-0 z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 sm:px-10 bg-[#f5f8fc]/80 backdrop-blur-sm border-b border-slate-200/50">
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

            <main ref={viewportRef} className="relative z-10 h-[100dvh] overflow-hidden overscroll-none">
                <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />
                <div aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

                <div
                    className="h-full transition-transform duration-[800ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
                    style={{ transform: `translate3d(0, -${page * 100}%, 0)` }}
                >
                <section ref={heroRef} data-page className={`relative h-full pt-28 pb-10 w-full max-w-7xl mx-auto px-6 sm:px-10 flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain transition-[opacity,scale] duration-[800ms] motion-reduce:transition-none ${page === 0 ? 'opacity-100 scale-100' : 'opacity-40 scale-[0.98]'}`}>
                    <div className="relative max-w-3xl mx-auto my-auto text-center w-full">
                        <FadeInUp delay={0.1} reduced={reduced}>
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" /> A clearer way to manage your money
                            </div>
                        </FadeInUp>
                        <FadeInUp delay={0.2} reduced={reduced}>
                            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                                {headlineWords.map((word, i) => (
                                    <WordReveal key={i} delay={i * 0.08} reduced={reduced} color={word.color}>
                                        {word.text}
                                    </WordReveal>
                                ))}
                            </h1>
                        </FadeInUp>
                        <FadeInUp delay={0.4} reduced={reduced}>
                            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg mx-auto">
                                Welcome to your Personal Finance Management System. Keep your income and expenses organized, monitor your spending, and stay focused on your savings goals—all in one simple place.
                            </p>
                        </FadeInUp>
                        <FadeInUp delay={0.5} reduced={reduced}>
                            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base mx-auto">
                                Whether you are planning your monthly budget or checking where your money goes, this system helps you understand your finances and make more confident everyday decisions.
                            </p>
                        </FadeInUp>
                        <FadeInUp delay={0.6} reduced={reduced}>
                            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center justify-center">
                                <Link href="/login" className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#10243a] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-slate-900/15 transition hover:-translate-y-0.5 hover:bg-[#183451] min-h-[44px]">
                                    Get started <ArrowRightIcon className="h-5 w-5" />
                                </Link>
                                <span className="text-xs leading-5 text-slate-600">Sign in to access your personal finance dashboard.</span>
                            </div>
                        </FadeInUp>
                        <FadeInUp delay={0.7} reduced={reduced}>
                            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-slate-200 pt-6 text-xs font-medium text-slate-600 justify-center">
                                <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /> Track income and expenses</span>
                                <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /> Plan your budget</span>
                                <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /> Follow savings goals</span>
                            </div>
                        </FadeInUp>
                    </div>
                </section>

                <section data-page className={`relative h-full pt-28 pb-10 w-full max-w-7xl mx-auto px-6 sm:px-10 flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain transition-[opacity,scale] duration-[800ms] motion-reduce:transition-none ${page === 1 ? 'opacity-100 scale-100' : 'opacity-40 scale-[0.98]'}`} aria-label="Statistics preview">
                    <div className="relative max-w-4xl mx-auto my-auto w-full">
                        <FadeInUp delay={0.2} reduced={reduced}>
                            <div className="mb-6 text-center">
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Sample data</p>
                                <p className="mt-1 text-lg font-bold text-[#10243a]">Statistics Preview</p>
                            </div>
                        </FadeInUp>
                        <StaggeredFadeInUp delay={0.3} stagger={0.1} reduced={reduced} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                            <StatCard label="Balance" value={125000} reduced={reduced} />
                            <StatCard label="Income (Monthly)" value={58000} reduced={reduced} />
                            <StatCard label="Expenses (Monthly)" value={42000} reduced={reduced} />
                        </StaggeredFadeInUp>
                        <FadeInUp delay={0.5} reduced={reduced}>
                            <div className="rounded-2xl bg-white p-6 border border-slate-100 shadow-sm">
                                <div className="mb-4 text-center">
                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Monthly Cash Flow</p>
                                    <p className="mt-1 text-lg font-bold text-[#10243a]">Income vs Expenses</p>
                                </div>
                                <CashFlowChart reduced={reduced} />
                            </div>
                        </FadeInUp>
                    </div>
                </section>

                <section data-page className={`relative h-full pt-28 pb-10 w-full max-w-7xl mx-auto px-6 sm:px-10 flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain transition-[opacity,scale] duration-[800ms] motion-reduce:transition-none ${page === 2 ? 'opacity-100 scale-100' : 'opacity-40 scale-[0.98]'}`} aria-label="Personal finance features">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-5 rounded-[2.5rem] bg-gradient-to-br from-emerald-200/60 to-sky-200/60 blur-2xl" />
                    <div className="relative w-full max-w-lg mx-auto my-auto z-10">
                        <FadeInUp delay={0.2} reduced={reduced} className="relative rounded-[2rem] border border-white bg-white p-6 shadow-[0_30px_90px_-35px_rgba(15,23,42,0.28)] sm:p-8">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Your financial overview</p>
                                    <p className="mt-1 text-lg font-bold text-[#10243a]">Stay informed. Plan ahead.</p>
                                </div>
                                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                                    <ArrowRightIcon className="h-5 w-5" />
                                </div>
                            </div>
                            <StaggeredFadeInUp stagger={0.08} reduced={reduced} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                            </StaggeredFadeInUp>
                            <FadeInUp delay={0.4} reduced={reduced}>
                                <div className="mt-5 rounded-2xl bg-[#10243a] p-5 text-white">
                                    <p className="text-sm font-semibold">Small steps make a difference.</p>
                                    <p className="mt-1 text-xs leading-5 text-slate-300">Build better money habits one day at a time.</p>
                                </div>
                            </FadeInUp>
                        </FadeInUp>
                        <FadeInUp delay={0.5} reduced={reduced}>
                            <footer className="mt-10 text-center text-xs text-slate-400">
                                © {new Date().getFullYear()} Personal Finance Management System
                            </footer>
                        </FadeInUp>
                    </div>
                </section>
                </div>
            </main>
        </div>
    );
}
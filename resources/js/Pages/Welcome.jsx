import * as React from 'react';
import { useForm, Link, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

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

function EyeIcon({ className = "h-5 w-5" }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10z" clipRule="evenodd" />
        </svg>
    );
}

function EyeSlashIcon({ className = "h-5 w-5" }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
            <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0010 3c-3.08 0-5.95 1.47-7.765 3.69l-1.532-1.532zM8 10a2 2 0 114 0 2 2 0 01-4 0zm-2.47 3.24c.25.56.56 1.1 1.17 1.61C8.41 15.28 9.66 16 11 16c3.08 0 5.95-1.47 7.766-3.69l-1.47-1.47a8.002 8.002 0 01-2.167 2.72 8.005 8.005 0 01-11.133 0z" clipRule="evenodd" />
        </svg>
    );
}

const EASE_OUT_EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
const EASE_OUT_CUBIC = 'cubic-bezier(0.33, 1, 0.68, 1)';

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
        }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px', ...options });

        observer.observe(element);
        return () => observer.disconnect();
    }, [options]);

    return [setRef, isVisible];
}

function RevealOnScroll({ children, delay = 0, y = 30, duration = 0.8, reduced, className = '', style, tag = 'div' }) {
    const [isVisible, setIsVisible] = useState(false);
    const elementRef = useRef(null);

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
        }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const computedStyle = reduced ? {} : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : `translateY(${y}px)`,
        transition: `opacity ${duration}s ${EASE_OUT_EXPO} ${delay}s, transform ${duration}s ${EASE_OUT_EXPO} ${delay}s`,
        ...style,
    };

    const Tag = tag;
    return <Tag ref={elementRef} style={computedStyle} className={className}>{children}</Tag>;
}

function StaggeredReveal({ children, delay = 0, stagger = 0.08, y = 30, duration = 0.7, reduced, className = '', containerTag = 'div' }) {
    const [ref, isVisible] = useIntersectionObserver({ threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    const childArray = React.Children.toArray(children);

    const items = childArray.map((child, i) => {
        const itemStyle = reduced ? {} : {
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : `translateY(${y}px)`,
            transition: `opacity ${duration}s ${EASE_OUT_EXPO} ${delay + i * stagger}s, transform ${duration}s ${EASE_OUT_EXPO} ${delay + i * stagger}s`,
        };
        return React.cloneElement(child, { style: { ...child.props.style, ...itemStyle }, key: child.key || i });
    });

    const Container = containerTag;
    return <Container ref={ref} className={className}>{items}</Container>;
}

function MagneticButton({ children, href, className = '', primary = true, reduced, onClick, type = 'button', disabled }) {
    const ref = useRef(null);
    const [pos, setPos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        if (reduced) return;
        const el = ref.current;
        if (!el) return;

        const handleMove = (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            setPos({ x: x * 0.15, y: y * 0.15 });
        };
        const handleLeave = () => setPos({ x: 0, y: 0 });

        el.addEventListener('mousemove', handleMove);
        el.addEventListener('mouseleave', handleLeave);
        return () => {
            el.removeEventListener('mousemove', handleMove);
            el.removeEventListener('mouseleave', handleLeave);
        };
    }, [reduced]);

    const transform = reduced ? '' : `translate(${pos.x}px, ${pos.y}px)`;

    const baseStyles = `
        inline-flex items-center justify-center gap-3 rounded-xl px-8 py-4 text-sm font-bold
        min-h-[44px] min-w-[180px] transition-all duration-200 ${EASE_OUT_CUBIC}
        hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
        disabled:cursor-not-allowed disabled:opacity-60
    `;
    const primaryStyles = `
        bg-[#10243a] text-white shadow-xl shadow-slate-900/15
        hover:bg-[#183451] focus-visible:ring-emerald-500
    `;
    const secondaryStyles = `
        border-2 border-[#10243a] bg-white text-[#10243a]
        hover:bg-[#10243a] hover:text-white hover:border-transparent focus-visible:ring-[#10243a]
    `;

    if (href) {
        return (
            <Link
                ref={ref}
                href={href}
                className={`${baseStyles} ${primary ? primaryStyles : secondaryStyles} ${className}`}
                style={{ transform }}
            >
                {children}
            </Link>
        );
    }

    return (
        <button
            ref={ref}
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${baseStyles} ${primary ? primaryStyles : secondaryStyles} ${className}`}
            style={{ transform }}
        >
            {children}
        </button>
    );
}

const SAMPLE_MONTHS = ['July', 'August', 'September', 'October', 'November', 'December'];
const SAMPLE_INCOME = [48000, 52000, 49000, 57000, 61000, 68000];
const SAMPLE_EXPENSES = [31000, 35000, 33000, 38000, 41000, 46000];
const SAMPLE_TOTAL_INCOME = SAMPLE_INCOME.reduce((total, amount) => total + amount, 0);
const SAMPLE_TOTAL_EXPENSES = SAMPLE_EXPENSES.reduce((total, amount) => total + amount, 0);
const SAMPLE_REMAINING = SAMPLE_TOTAL_INCOME - SAMPLE_TOTAL_EXPENSES;

const formatSampleCurrency = (amount) => `₱${Number(amount).toLocaleString('en-PH')}`;

function SampleIncomeExpenseChart({ reduced }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!canvasRef.current) return undefined;

        const mobileQuery = window.matchMedia('(max-width: 639px)');
        let chart;

        const createChart = () => {
            const isMobile = mobileQuery.matches;
            const datasets = [
                {
                    label: 'Income',
                    data: SAMPLE_INCOME,
                    borderColor: '#3b82f6',
                    backgroundColor: '#3b82f6',
                    borderWidth: 3,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBorderWidth: 2,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: '#3b82f6',
                    tension: 0.38,
                    cubicInterpolationMode: 'monotone',
                },
                {
                    label: 'Expenses',
                    data: SAMPLE_EXPENSES,
                    borderColor: '#8b5cf6',
                    backgroundColor: '#8b5cf6',
                    borderWidth: 3,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBorderWidth: 2,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: '#8b5cf6',
                    tension: 0.38,
                    cubicInterpolationMode: 'monotone',
                },
            ].map((dataset) => isMobile ? {
                ...dataset,
                categoryPercentage: 0.78,
                barPercentage: 0.82,
                maxBarThickness: 24,
                borderRadius: 4,
            } : dataset);

            chart = new Chart(canvasRef.current, {
                type: isMobile ? 'bar' : 'line',
                data: {
                    labels: SAMPLE_MONTHS,
                    datasets,
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    ...(isMobile ? {} : { events: ['click'] }),
                    animation: reduced ? false : { duration: 650, easing: 'easeOutQuart' },
                    interaction: isMobile
                        ? { intersect: false, mode: 'index' }
                        : { intersect: true, mode: 'nearest' },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: (context) => `${context.dataset.label}: ${formatSampleCurrency(context.parsed.y)}`,
                            },
                        },
                    },
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: {
                                color: '#64748b',
                                maxRotation: 0,
                                autoSkip: false,
                                font: { family: 'Instrument Sans, sans-serif', size: 11 },
                                callback: (value, index) => canvasRef.current?.clientWidth <= 400
                                    ? SAMPLE_MONTHS[index]?.slice(0, 3)
                                    : SAMPLE_MONTHS[index],
                            },
                            border: { display: false },
                        },
                        y: {
                            beginAtZero: true,
                            min: 0,
                            max: 70000,
                            ticks: {
                                stepSize: 10000,
                                color: '#64748b',
                                padding: 8,
                                font: { family: 'Instrument Sans, sans-serif', size: 11 },
                                callback: (value) => value === 0 ? '₱0' : `₱${value / 1000}k`,
                            },
                            grid: { color: 'rgba(148, 163, 184, 0.18)' },
                            border: { display: false },
                        },
                    },
                },
            });
        };

        const handleBreakpointChange = () => {
            chart?.destroy();
            createChart();
        };

        createChart();
        mobileQuery.addEventListener('change', handleBreakpointChange);

        return () => {
            mobileQuery.removeEventListener('change', handleBreakpointChange);
            chart?.destroy();
        };
    }, [reduced]);

    return <canvas ref={canvasRef} role="img" aria-label="Chart comparing sample income and expenses from July through December" />;
}

function SampleMetricIcon({ type }) {
    const paths = {
        income: 'M4 16l5-5 3 3 7-8M14 6h5v5',
        expenses: 'M4 8l5 5 3-3 7 8M14 18h5v-5',
        remaining: 'M4 7h16v12H4zM4 10h16M8 15h3',
    };

    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            <path d={paths[type]} />
        </svg>
    );
}

function SampleSummaryCard({ label, value, icon, tone }) {
    const tones = {
        blue: 'bg-blue-50 text-blue-600',
        purple: 'bg-violet-50 text-violet-600',
        emerald: 'bg-emerald-50 text-emerald-700',
    };

    return (
        <article className="flex min-h-[84px] items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:min-h-[118px] sm:gap-4 sm:p-6">
            <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl sm:h-12 sm:w-12 ${tones[tone]}`}>
                <SampleMetricIcon type={icon} />
            </div>
            <div className="min-w-0">
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-1 whitespace-nowrap text-xl font-bold tracking-tight text-[#10243a] tabular-nums sm:text-[1.7rem]">{formatSampleCurrency(value)}</p>
                <p className="mt-1 hidden text-xs text-slate-400 sm:block">July – December sample</p>
            </div>
        </article>
    );
}

function FeatureIllustration({ type }) {
    const shared = {
        viewBox: '0 0 180 140',
        fill: 'none',
        xmlns: 'http://www.w3.org/2000/svg',
        className: 'h-[78px] w-[88px] shrink-0 sm:h-24 sm:w-28 lg:h-28 lg:w-32',
        'aria-hidden': true,
    };

    if (type === 'income') {
        return (
            <svg {...shared}>
                <ellipse cx="92" cy="119" rx="60" ry="9" fill="#b7e6d4" />
                <rect x="37" y="25" width="93" height="52" rx="9" transform="rotate(-8 37 25)" fill="#bbf7d0" stroke="#15966b" strokeWidth="3" />
                <rect x="47" y="34" width="84" height="51" rx="8" transform="rotate(5 47 34)" fill="#34b981" stroke="#12835f" strokeWidth="3" />
                <rect x="58" y="46" width="65" height="48" rx="9" fill="#178761" stroke="#116b50" strokeWidth="3" />
                <path d="M58 60h65v19H58a7 7 0 0 1 0-19Z" fill="#20a879" />
                <circle cx="111" cy="70" r="4" fill="#c7f9df" />
                <rect x="45" y="12" width="41" height="24" rx="4" transform="rotate(-8 45 12)" fill="#f0fff5" stroke="#42a879" strokeWidth="2" />
                <path d="m57 19 17-2M58 25l11-1" stroke="#51ad80" strokeWidth="2" strokeLinecap="round" />
                <text x="61" y="28" fill="#18845d" fontSize="10" fontWeight="700">₱</text>
                <circle cx="137" cy="99" r="12" fill="#f9d66b" stroke="#d49b32" strokeWidth="3" />
                <circle cx="151" cy="115" r="8" fill="#f7c653" stroke="#d49b32" strokeWidth="2.5" />
                <text x="133" y="104" fill="#a76d19" fontSize="13" fontWeight="700">₱</text>
            </svg>
        );
    }

    if (type === 'expenses') {
        return (
            <svg {...shared}>
                <ellipse cx="89" cy="120" rx="57" ry="8" fill="#f6c8c4" />
                <path d="M49 42h73l-6 68a9 9 0 0 1-9 8H64a9 9 0 0 1-9-8l-6-68Z" fill="#ff887c" stroke="#d95d57" strokeWidth="3" />
                <path d="m66 45 8-17h22l8 17" stroke="#b94f4d" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M84 60v42" stroke="#ffe4df" strokeWidth="3" strokeLinecap="round" />
                <path d="M104 19h36v49h-36z" fill="#fffaf8" stroke="#de7770" strokeWidth="2.5" />
                <path d="m112 30 19 2m-19 7 17 2m-17 7 12 1" stroke="#eea09a" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="41" cy="105" r="12" fill="#f9d66b" stroke="#d49b32" strokeWidth="3" />
                <circle cx="150" cy="105" r="9" fill="#f7c653" stroke="#d49b32" strokeWidth="2.5" />
                <text x="37" y="110" fill="#a76d19" fontSize="13" fontWeight="700">₱</text>
            </svg>
        );
    }

    if (type === 'budget') {
        return (
            <svg {...shared}>
                <ellipse cx="87" cy="120" rx="59" ry="8" fill="#c9ddfa" />
                <rect x="34" y="30" width="82" height="78" rx="10" fill="#74a9f5" stroke="#427ed0" strokeWidth="3" />
                <path d="M34 48h82M47 22h56" stroke="#427ed0" strokeWidth="4" strokeLinecap="round" />
                <rect x="47" y="59" width="56" height="36" rx="5" fill="#eff6ff" />
                <path d="M56 69h36m-36 9h27m-27 9h17" stroke="#78a4e5" strokeWidth="3" strokeLinecap="round" />
                <rect x="117" y="47" width="36" height="59" rx="7" fill="#344c70" stroke="#233752" strokeWidth="3" />
                <rect x="123" y="54" width="24" height="14" rx="3" fill="#d9f1ff" />
                <circle cx="128" cy="78" r="2.5" fill="#c3d5ed" /><circle cx="140" cy="78" r="2.5" fill="#c3d5ed" />
                <circle cx="128" cy="88" r="2.5" fill="#c3d5ed" /><circle cx="140" cy="88" r="2.5" fill="#c3d5ed" />
                <circle cx="129" cy="111" r="8" fill="#f9d66b" stroke="#d49b32" strokeWidth="2" />
                <circle cx="141" cy="111" r="10" fill="#f9d66b" stroke="#d49b32" strokeWidth="2.5" />
                <text x="137" y="116" fill="#a76d19" fontSize="11" fontWeight="700">₱</text>
            </svg>
        );
    }

    return (
        <svg {...shared}>
            <ellipse cx="86" cy="120" rx="57" ry="8" fill="#f5e2a6" />
            <path d="M55 39h63l-5 64a12 12 0 0 1-12 11H72a12 12 0 0 1-12-11l-5-64Z" fill="#d9f4e6" fillOpacity=".9" stroke="#69ac8b" strokeWidth="3" />
            <path d="M61 72h51l-2 29a9 9 0 0 1-9 8H72a9 9 0 0 1-9-8l-2-29Z" fill="#91d5b0" />
            <path d="M71 39v-7a16 16 0 0 1 32 0v7" stroke="#438f70" strokeWidth="5" strokeLinecap="round" />
            <circle cx="77" cy="95" r="9" fill="#f9d66b" stroke="#d49b32" strokeWidth="2.5" />
            <circle cx="98" cy="91" r="9" fill="#f7c653" stroke="#d49b32" strokeWidth="2.5" />
            <circle cx="90" cy="75" r="8" fill="#ffdf7e" stroke="#d49b32" strokeWidth="2.5" />
            <text x="72" y="100" fill="#a76d19" fontSize="12" fontWeight="700">₱</text>
            <text x="93" y="96" fill="#a76d19" fontSize="12" fontWeight="700">₱</text>
            <text x="86" y="79" fill="#a76d19" fontSize="11" fontWeight="700">₱</text>
            <circle cx="136" cy="48" r="20" fill="#fff3c3" stroke="#e3b649" strokeWidth="3" />
            <path d="m136 36 3.8 7.5 8.2 1.2-6 5.8 1.4 8.2-7.4-3.9-7.4 3.9 1.4-8.2-6-5.8 8.2-1.2 3.8-7.5Z" fill="#f1bd46" />
        </svg>
    );
}

function FeatureCard({ type, title, description, index, reduced }) {
    const accents = {
        income: 'bg-emerald-50/90',
        expenses: 'bg-rose-50/90',
        budget: 'bg-blue-50/90',
        savings: 'bg-amber-50/90',
    };

    return (
        <RevealOnScroll
            delay={0.15 + index * 0.06}
            y={reduced ? 0 : 18}
            duration={0.55}
            reduced={reduced}
            className={`group flex min-h-[112px] items-center gap-3 rounded-2xl border border-slate-100 p-3 shadow-[0_10px_30px_-22px_rgba(15,36,58,0.3)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:min-h-[132px] sm:gap-4 sm:p-4 lg:min-h-[166px] lg:gap-4 lg:p-4 ${accents[type]}`}
        >
            <div className="grid h-[88px] w-[88px] shrink-0 place-items-center rounded-xl bg-white/70 shadow-sm sm:h-[104px] sm:w-[112px] lg:h-[126px] lg:w-[136px]">
                <FeatureIllustration type={type} />
            </div>
            <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#10243a] sm:text-base lg:text-lg">{title}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-5">{description}</p>
            </div>
        </RevealOnScroll>
    );
}

function LoginForm() {
    const [showPassword, setShowPassword] = useState(false);
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="w-full max-w-[430px] mx-auto">
            <div className="mb-8 text-center">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">Welcome back</p>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Sign in to your account</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">Enter your details below to continue to your dashboard.</p>
            </div>

            {flash?.status && (
                <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
                    {flash.status}
                </div>
            )}
            {Object.keys(errors).length > 0 && (
                <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {Object.values(errors).map((error, index) => <p key={index}>{error}</p>)}
                </div>
            )}

            <form onSubmit={submit} className="space-y-5" noValidate>
                <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="you@example.com"
                        required
                        autoComplete="email"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                        aria-describedby={errors.email ? 'email-error' : undefined}
                    />
                    {errors.email && <p id="email-error" className="mt-1.5 text-sm text-red-600">{errors.email}</p>}
                </div>

                <div>
                    <div className="mb-2 flex items-center justify-between">
                        <label htmlFor="password" className="block text-sm font-semibold text-slate-700">Password</label>
                        <Link href="/forgot-password" className="text-xs font-semibold text-emerald-700 transition hover:text-emerald-800 hover:underline">Forgot password?</Link>
                    </div>
                    <div className="relative">
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Enter your password"
                            required
                            autoComplete="current-password"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-14 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                            aria-describedby={errors.password ? 'password-error' : undefined}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute inset-y-0 right-4 flex items-center text-slate-500 transition hover:text-emerald-700"
                        >
                            {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                        </button>
                    </div>
                    {errors.password && <p id="password-error" className="mt-1.5 text-sm text-red-600">{errors.password}</p>}
                </div>

                <MagneticButton
                    type="submit"
                    primary={true}
                    reduced={false}
                    disabled={processing}
                >
                    {processing ? 'Signing in...' : 'Sign in'}
                    {!processing && <ArrowRightIcon className="h-5 w-5" />}
                </MagneticButton>
            </form>

            <div className="my-7 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-100" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">New here?</span>
                <div className="h-px flex-1 bg-slate-100" />
            </div>
            <p className="text-center text-sm text-slate-500">Don't have an account?{' '}
                <Link href="/register" className="font-bold text-emerald-700 transition hover:text-emerald-800 hover:underline">Create an account</Link>
            </p>
        </div>
    );
}

export default function Welcome({ loginOpen = false }) {
    const reduced = useReducedMotion();
    const [showLogin, setShowLogin] = useState(loginOpen);
    const showLoginRef = useRef(showLogin);
    const [mounted, setMounted] = useState(false);
    showLoginRef.current = showLogin;

    useEffect(() => {
        const id = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(id);
    }, []);

    const headlineWords = [
        { text: 'Your ', color: '#10243a' },
        { text: 'money ', color: '#10243a' },
        { text: 'matters. ', color: '#10243a' },
        { text: 'Make ', color: '#0f9f76' },
        { text: 'every ', color: '#0f9f76' },
        { text: 'peso ', color: '#0f9f76' },
        { text: 'count.', color: '#0f9f76' },
    ];

    // Browser Back changes the same visibility state as the panel controls.
    useEffect(() => {
        const handlePopState = () => {
            if (window.location.pathname === '/') setShowLogin(false);
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    // Update URL when login panel opens/closes
    useEffect(() => {
        if (showLogin) {
            window.history.pushState({ loginOpen: true }, '', '/login');
        } else {
            window.history.replaceState({ loginOpen: false }, '', '/');
        }
    }, [showLogin]);

    const handleGetStarted = () => {
        setShowLogin(true);
    };

    const handleBackToWelcome = () => {
        setShowLogin(false);
    };

    useEffect(() => {
        const stages = Array.from(document.querySelectorAll('[data-landing-stage]'));
        if (stages.length !== 3) return undefined;

        const closestStageIndex = () => stages.reduce((closestIndex, stage, index) => {
            const closestDistance = Math.abs(stages[closestIndex].offsetTop - window.scrollY);
            const distance = Math.abs(stage.offsetTop - window.scrollY);
            return distance < closestDistance ? index : closestIndex;
        }, 0);

        let activeStage = closestStageIndex();
        let targetStage = activeStage;
        let isNavigating = false;
        let animationFrame = null;
        let wheelIdleTimer = null;
        let wheelDelta = 0;
        let wheelGestureConsumed = false;
        let touchGesture = null;
        const heldKeys = new Set();

        const isInsideLoginPanel = (target) => target instanceof Element
            && target.closest('.login-panel-mobile, .login-panel-desktop');
        const isTextEntry = (target) => target instanceof Element
            && target.closest('input, textarea, select, [contenteditable="true"]');
        const canScrollInsideStage = (stage, direction) => {
            if (!stage) return false;
            const maxScrollTop = stage.scrollHeight - stage.clientHeight;
            if (maxScrollTop <= 1) return false;
            return direction > 0
                ? stage.scrollTop < maxScrollTop - 1
                : stage.scrollTop > 1;
        };

        const navigate = (direction) => {
            if (isNavigating || showLoginRef.current) return;

            const nextStage = Math.max(0, Math.min(stages.length - 1, activeStage + direction));
            if (nextStage === activeStage) return;

            activeStage = nextStage;
            targetStage = nextStage;
            isNavigating = true;
            const targetElement = stages[targetStage];
            window.scrollTo({
                top: targetElement.offsetTop,
                behavior: reduced ? 'auto' : 'smooth',
            });

            let settledFrames = 0;
            const finishWhenSettled = () => {
                if (!isNavigating) return;
                const currentTarget = targetElement.offsetTop;
                if (Math.abs(window.scrollY - currentTarget) < 1) {
                    settledFrames += 1;
                } else {
                    settledFrames = 0;
                }

                if (settledFrames >= 2) {
                    isNavigating = false;
                    animationFrame = null;
                    return;
                }

                animationFrame = requestAnimationFrame(finishWhenSettled);
            };

            animationFrame = requestAnimationFrame(finishWhenSettled);
        };

        const handleWheel = (event) => {
            if (isInsideLoginPanel(event.target)) return;
            let deltaY = event.deltaY;
            if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) deltaY *= 16;
            if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) deltaY *= window.innerHeight;
            if (Math.abs(deltaY) < 1 || Math.abs(event.deltaX) > Math.abs(deltaY)) return;
            if (showLoginRef.current) {
                if (event.cancelable) event.preventDefault();
                return;
            }

            window.clearTimeout(wheelIdleTimer);
            wheelIdleTimer = window.setTimeout(() => {
                wheelDelta = 0;
                wheelGestureConsumed = false;
            }, 180);

            if (isNavigating || wheelGestureConsumed) {
                if (event.cancelable) event.preventDefault();
                return;
            }

            const direction = Math.sign(deltaY);
            const eventStage = event.target instanceof Element
                ? event.target.closest('[data-landing-stage]')
                : null;
            if (eventStage === stages[activeStage] && canScrollInsideStage(eventStage, direction)) return;
            if (event.cancelable) event.preventDefault();
            wheelDelta += deltaY;
            if (Math.abs(wheelDelta) < 32) return;

            const navigationDirection = Math.sign(wheelDelta);
            wheelDelta = 0;
            wheelGestureConsumed = true;
            navigate(navigationDirection);
        };

        const handleKeyDown = (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || isInsideLoginPanel(event.target) || isTextEntry(event.target)) return;

            const directionByKey = {
                ArrowDown: 1,
                PageDown: 1,
                ArrowUp: -1,
                PageUp: -1,
                ' ': event.shiftKey ? -1 : 1,
            };

            if (event.key === 'Home' || event.key === 'End') {
                event.preventDefault();
                return;
            }

            const direction = directionByKey[event.key];
            if (direction === undefined) return;
            if (event.key === ' ' && event.target instanceof Element && event.target.closest('button, a')) return;

            event.preventDefault();
            if (showLoginRef.current || isNavigating) return;
            if (event.repeat || heldKeys.has(event.key)) return;
            heldKeys.add(event.key);
            const currentStageElement = stages[activeStage];
            if (canScrollInsideStage(currentStageElement, direction)) {
                currentStageElement.scrollBy({
                    top: direction * Math.max(80, Math.round(window.innerHeight * 0.8)),
                    behavior: reduced ? 'auto' : 'smooth',
                });
                return;
            }
            navigate(direction);
        };

        const handleKeyUp = (event) => heldKeys.delete(event.key);

        const handleTouchStart = (event) => {
            if (isInsideLoginPanel(event.target)) {
                touchGesture = null;
                return;
            }
            if (event.touches.length !== 1) {
                touchGesture = null;
                return;
            }

            const touch = event.touches[0];
            const interactiveTarget = event.target instanceof Element
                && event.target.closest('button, a, input, textarea, select, [contenteditable="true"]');
            const stage = event.target instanceof Element
                ? event.target.closest('[data-landing-stage]') || stages[activeStage]
                : stages[activeStage];
            touchGesture = {
                startX: touch.clientX,
                startY: touch.clientY,
                stage,
                blocked: isNavigating || showLoginRef.current || Boolean(interactiveTarget),
            };
        };

        const handleTouchMove = (event) => {
            if (!touchGesture || event.touches.length !== 1) return;
            const touch = event.touches[0];
            const deltaX = touch.clientX - touchGesture.startX;
            const deltaY = touch.clientY - touchGesture.startY;
            if (Math.abs(deltaY) <= 8 || Math.abs(deltaY) <= Math.abs(deltaX)) return;

            if (event.cancelable) {
                event.preventDefault();
            }
        };

        const handleTouchEnd = (event) => {
            if (!touchGesture) return;
            const gesture = touchGesture;
            touchGesture = null;
            if (gesture.blocked || event.changedTouches.length !== 1) return;

            const touch = event.changedTouches[0];
            const deltaX = touch.clientX - gesture.startX;
            const deltaY = gesture.startY - touch.clientY;
            if (Math.abs(deltaY) < 48 || Math.abs(deltaY) <= Math.abs(deltaX)) return;

            const direction = Math.sign(deltaY);
            if (canScrollInsideStage(gesture.stage, direction)) {
                gesture.stage.scrollBy({
                    top: direction * Math.max(80, Math.round(window.innerHeight * 0.8)),
                    behavior: reduced ? 'auto' : 'smooth',
                });
                return;
            }

            navigate(direction);
        };

        const handleTouchCancel = () => { touchGesture = null; };

        window.addEventListener('wheel', handleWheel, { passive: false });
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('touchstart', handleTouchStart, { passive: true });
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('touchend', handleTouchEnd, { passive: true });
        window.addEventListener('touchcancel', handleTouchCancel, { passive: true });

        return () => {
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            window.removeEventListener('touchstart', handleTouchStart);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
            window.removeEventListener('touchcancel', handleTouchCancel);
            window.clearTimeout(wheelIdleTimer);
            if (animationFrame !== null) cancelAnimationFrame(animationFrame);
        };
    }, [reduced]);

    return (
        <div className="min-h-screen overflow-x-hidden bg-[#f5f8fc] text-slate-900">
            <style jsx global>{`
                html, body, [data-landing-stage] {
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                    overscroll-behavior-y: contain;
                }
                html::-webkit-scrollbar, body::-webkit-scrollbar, [data-landing-stage]::-webkit-scrollbar {
                    display: none;
                    width: 0;
                    height: 0;
                    background: transparent;
                }
                [data-landing-stage] {
                    touch-action: pan-y;
                }
                @media (prefers-reduced-motion: reduce) {
                    *, *::before, *::after {
                        animation-duration: 0.01ms !important;
                        animation-iteration-count: 1 !important;
                        transition-duration: 0.01ms !important;
                    }
                }
                @keyframes heroFloat {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
                /* Mobile: login panel as fixed full-screen overlay */
                @media (max-width: 1023px) {
                    .login-panel-mobile {
                        position: fixed !important;
                        top: 0 !important;
                        right: 0 !important;
                        bottom: 0 !important;
                        left: 0 !important;
                        width: 100vw !important;
                        height: 100vh !important;
                        max-width: none !important;
                        z-index: 50 !important;
                        border-radius: 0 !important;
                        border: none !important;
                        overflow-y: auto !important;
                        box-shadow: 0 0 0 1px rgba(15,23,42,0.08), 0 25px 50px -12px rgba(15,23,42,0.25) !important;
                    }
                }
                /* Desktop: login panel fixed on the right, visible on every section */
                @media (min-width: 1024px) {
                    .login-panel-desktop {
                        position: fixed !important;
                        top: 0 !important;
                        right: 0 !important;
                        bottom: 0 !important;
                        left: auto !important;
                        width: 45vw !important;
                        height: 100vh !important;
                        min-height: 0 !important;
                        overflow-y: auto !important;
                        z-index: 50 !important;
                        border-radius: 0 !important;
                        border-left: 1px solid rgb(226 232 240 / 0.8) !important;
                        box-shadow: -24px 0 70px -35px rgba(15,23,42,0.25) !important;
                    }
                }
            `}</style>

            {/* Hero Section */}
            <section data-landing-stage className="relative h-screen min-h-screen overflow-x-hidden overflow-y-auto">
                <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#f5f8fc] px-6 py-6 sm:px-10 lg:px-16 xl:px-20">
                    {/* Decorative background blobs */}
                    <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />
                    <div aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

                    <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center text-center">
                        <div className="relative flex w-full flex-col items-center">
                            {/* Logo & Branding */}
                            <RevealOnScroll delay={0.1} y={20} duration={0.7} reduced={reduced}>
                                <div className="flex items-center justify-center gap-4">
                                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#10243a] text-2xl font-black text-emerald-300 shadow-lg">₱</div>
                                    <div>
                                        <p className="text-xl font-bold tracking-tight text-[#10243a]">Personal Finance</p>
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">Management System</p>
                                    </div>
                                </div>
                            </RevealOnScroll>

                            {/* Badge */}
                            <RevealOnScroll delay={0.2} y={15} duration={0.6} reduced={reduced} className="mt-8 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Track · Plan · Save
                            </RevealOnScroll>

                            {/* Headline */}
                            <h1 className="mt-5 w-full text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight">
                                {headlineWords.map((word, i) => {
                                    const on = reduced || mounted;
                                    return (
                                        <span
                                            key={i}
                                            style={{
                                                color: word.color,
                                                display: 'inline-block',
                                                whiteSpace: 'pre',
                                                opacity: on ? 1 : 0,
                                                filter: on ? 'none' : 'blur(12px)',
                                                transform: on ? 'none' : 'translateY(2rem)',
                                                transition: reduced ? 'none' : `opacity 0.6s ${EASE_OUT_EXPO} ${0.25 + i * 0.07}s, filter 0.6s ${EASE_OUT_EXPO} ${0.25 + i * 0.07}s, transform 0.6s ${EASE_OUT_EXPO} ${0.25 + i * 0.07}s`,
                                            }}
                                        >
                                            {word.text}
                                        </span>
                                    );
                                })}
                            </h1>

                            {/* Description - Paragraph 1 */}
                            <RevealOnScroll delay={0.55} y={20} duration={0.7} reduced={reduced} className="mt-6 w-full max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                                Welcome to your Personal Finance Management System. Keep your income and expenses organized, monitor your spending, and stay focused on your savings goals—all in one simple place.
                            </RevealOnScroll>

                            {/* Description - Paragraph 2 */}
                            <RevealOnScroll delay={0.65} y={20} duration={0.7} reduced={reduced} className="mt-3 w-full max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                                Whether you are planning your monthly budget or checking where your money goes, this system helps you understand your finances and make more confident everyday decisions.
                            </RevealOnScroll>

                            {/* Feature chips */}
                            <RevealOnScroll delay={0.75} y={15} duration={0.6} reduced={reduced} className="mt-8 flex w-full flex-wrap justify-center gap-3 text-xs font-semibold text-slate-700">
                                <span className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm"><CheckIcon className="h-4 w-4 text-emerald-600" /> Track income and expenses</span>
                                <span className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm"><CheckIcon className="h-4 w-4 text-emerald-600" /> Plan your budget</span>
                                <span className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm"><CheckIcon className="h-4 w-4 text-emerald-600" /> Follow savings goals</span>
                            </RevealOnScroll>
</div>
                    </div>
                </div>
            </section>

            {/* Stage 2: Sample data */}
            <section data-landing-stage className="relative flex h-screen min-h-screen items-start overflow-x-hidden overflow-y-auto px-4 pt-6 pb-24 sm:items-center sm:px-8 sm:py-16 lg:px-10 lg:py-8" aria-label="Sample data">
                <div className="mx-auto w-full max-w-6xl">
                    <RevealOnScroll delay={0.1} y={15} duration={0.6} reduced={reduced} className="mb-6 text-center sm:mb-10 lg:mb-8">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Sample data</p>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#10243a] sm:text-4xl">See Your Money in Action</h2>
                        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                            Get a clear view of your income and expenses with beautiful charts and helpful insights.
                        </p>
                    </RevealOnScroll>

                    <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(250px,0.9fr)] lg:gap-6">
                        <article className="min-w-0 rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_20px_60px_-35px_rgba(15,23,42,0.28)] sm:p-6 lg:p-7">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
                                <h3 className="text-lg font-bold text-[#10243a] sm:text-xl">Monthly Overview</h3>
                                <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 sm:gap-5 sm:text-sm" aria-label="Chart legend">
                                    <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-blue-500" />Income</span>
                                    <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-violet-500" />Expenses</span>
                                </div>
                            </div>
                            <div className="relative h-[180px] min-w-0 w-full sm:h-[300px] lg:h-[290px]">
                                <SampleIncomeExpenseChart reduced={reduced} />
                            </div>
                            <p className="mt-3 hidden text-center text-xs text-slate-400 sm:block">Sample monthly totals in Philippine pesos</p>
                        </article>

                        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 lg:gap-4">
                            <SampleSummaryCard label="Total Income" value={SAMPLE_TOTAL_INCOME} icon="income" tone="blue" />
                            <SampleSummaryCard label="Total Expenses" value={SAMPLE_TOTAL_EXPENSES} icon="expenses" tone="purple" />
                            <SampleSummaryCard label="Remaining" value={SAMPLE_REMAINING} icon="remaining" tone="emerald" />
                        </div>
                    </div>
                </div>
            </section>
            {/* Stage 3: Overview */}
            <div data-landing-stage className="h-screen min-h-screen overflow-x-hidden overflow-y-auto">
            <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-5 sm:px-8 sm:py-6 lg:px-10 lg:py-5" aria-label="Personal finance features">
                <div className="w-full max-w-5xl rounded-[2rem] border border-white bg-white/85 p-4 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.3)] sm:p-6 lg:p-7">
                    <RevealOnScroll delay={0.1} y={reduced ? 0 : 12} duration={0.55} reduced={reduced}>
                        <header className="text-center">
                            <h2 className="text-2xl font-bold leading-tight tracking-tight text-[#10243a] sm:text-3xl lg:text-[2.15rem]">Everything in One Place</h2>
                            <p className="mx-auto mt-2 max-w-2xl text-sm leading-5 text-slate-600 sm:text-base">
                                Manage your income, expenses, budgets, and savings goals with confidence.
                            </p>
                        </header>
                        <StaggeredReveal stagger={0.07} delay={0.15} y={reduced ? 0 : 18} duration={0.55} reduced={reduced} className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 lg:mt-7 lg:grid-cols-2 lg:gap-4" containerTag="div">
                            <FeatureCard
                                type="income"
                                title="Income"
                                description="Keep track of the money you receive."
                                index={0}
                                reduced={reduced}
                            />
                            <FeatureCard
                                type="expenses"
                                title="Expenses"
                                description="See what you spend and where it goes."
                                index={1}
                                reduced={reduced}
                            />
                            <FeatureCard
                                type="budget"
                                title="Budget"
                                description="Set spending limits that work for you."
                                index={2}
                                reduced={reduced}
                            />
                            <FeatureCard
                                type="savings"
                                title="Savings Goals"
                                description="Keep your goals visible and on track."
                                index={3}
                                reduced={reduced}
                            />
                        </StaggeredReveal>
                    </RevealOnScroll>
                </div>
            </section>
            {/* Footer */}
            <footer className="border-t border-slate-200/80 px-6 py-5 text-center text-xs text-slate-400">
                © {new Date().getFullYear()} Personal Finance Management System
            </footer>
            </div>

            {/* Floating Get Started button - stays on screen through every section */}
            {!showLogin && (
                <div className="fixed left-6 bottom-6 z-40">
                    <MagneticButton onClick={handleGetStarted} primary={true} reduced={reduced}>
                        Get Started <ArrowRightIcon className="h-5 w-5" />
                    </MagneticButton>
                </div>
            )}

            {/* Floating Back button when login is open */}
            {showLogin && (
                <div className="fixed left-6 bottom-6 z-[60]">
                    <MagneticButton onClick={handleBackToWelcome} primary={false} reduced={reduced}>
                        <ArrowRightIcon className="h-5 w-5 -rotate-180" /> Back
                    </MagneticButton>
                </div>
            )}

            {/* Login panel - fixed on the right, visible on every section */}
            <div
                className={`flex items-center justify-center bg-white px-6 py-10 sm:px-8 lg:px-10 login-panel-mobile login-panel-desktop ${showLogin ? 'pointer-events-auto' : 'pointer-events-none'}`}
                style={{
                    transform: showLogin ? 'translateX(0)' : 'translateX(100%)',
                    opacity: showLogin ? 1 : 0,
                    transition: `transform 0.6s ${EASE_OUT_EXPO}, opacity 0.6s ${EASE_OUT_EXPO}`,
                }}
                aria-hidden={!showLogin}
            >
                <div className="w-full max-w-[430px]">
                    {/* Mobile branding - only on mobile when login is open */}
                    <div className="mb-8 text-center lg:hidden">
                        <Link href="/" className="inline-flex flex-col items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 rounded-lg" aria-label="Personal Finance Management System - Home">
                            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-[#10243a] text-2xl font-black text-emerald-300 shadow-lg transition-transform duration-200 hover:scale-105">₱</div>
                            <p className="text-xl font-bold tracking-tight text-slate-900 transition-colors duration-200 hover:text-emerald-700">Personal Finance System</p>
                            <p className="mt-1 text-sm text-slate-500">Manage your money with confidence.</p>
                        </Link>
                    </div>

                    <div className="rounded-[28px] border border-slate-200/80 bg-white p-7 shadow-[0_24px_70px_-35px_rgba(15,23,42,0.25)] sm:p-10 lg:shadow-none lg:border-0 lg:p-0 lg:rounded-none">
                        <LoginForm />
                    </div>
                </div>
            </div>
        </div>
    );
}

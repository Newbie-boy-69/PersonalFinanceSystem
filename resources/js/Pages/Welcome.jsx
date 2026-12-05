import * as React from 'react';
import { useForm, Link, usePage } from '@inertiajs/react';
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
        border-2 border-[#10243a] bg-transparent text-[#10243a]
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

function useCountUp(end, duration = 1600, start = 0) {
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
        }, { threshold: 0.4 });

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isVisible) return;
        let startTime;
        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(start + (end - start) * eased));
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [isVisible, end, duration, start]);

    return [setRef, count];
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
    const [ref, isVisible] = useIntersectionObserver({ threshold: 0.3 });
    const [hoverIndex, setHoverIndex] = useState(null);
    const svgRef = useRef(null);
    const [pathLengths, setPathLengths] = useState({ income: 0, expense: 0 });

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
        setPathLengths({ income: length1, expense: length2 });

        incomePathEl.style.strokeDasharray = length1;
        incomePathEl.style.strokeDashoffset = length1;
        expensePathEl.style.strokeDasharray = length2;
        expensePathEl.style.strokeDashoffset = length2;

        incomePathEl.getBoundingClientRect();
        expensePathEl.getBoundingClientRect();

        incomePathEl.style.transition = `stroke-dashoffset 1.4s ${EASE_OUT_EXPO} 0.2s`;
        expensePathEl.style.transition = `stroke-dashoffset 1.4s ${EASE_OUT_EXPO} 0.5s`;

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

    const incomeStrokeStyle = reduced ? { strokeDashoffset: 0 } : { strokeDashoffset: pathLengths.income || 0 };
    const expenseStrokeStyle = reduced ? { strokeDashoffset: 0 } : { strokeDashoffset: pathLengths.expense || 0 };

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
                    style={incomeStrokeStyle}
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
                    style={expenseStrokeStyle}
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

function StatCard({ label, value, prefix = '₱', reduced }) {
    const [ref, count] = useCountUp(value, 1600, 0);
    const displayValue = reduced ? value : count;
    return (
        <RevealOnScroll delay={0.1} y={20} duration={0.6} reduced={reduced} className="rounded-2xl bg-white p-5 min-h-[44px] transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border border-slate-100">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#10243a] tabular-nums" ref={ref}>{prefix}{displayValue.toLocaleString()}</p>
        </RevealOnScroll>
    );
}

function FeatureCard({ icon, iconBg, iconColor, title, description, index, reduced }) {
    return (
        <RevealOnScroll
            delay={0.2 + index * 0.08}
            y={25}
            duration={0.7}
            reduced={reduced}
            className="rounded-2xl bg-slate-50 p-5 min-h-[44px] transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:bg-white border border-slate-100"
        >
            <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl" style={{ backgroundColor: iconBg, color: iconColor }}>
                {icon}
            </div>
            <p className="text-sm font-bold text-slate-800">{title}</p>
            <p className="mt-1 text-xs leading-5 text-slate-600">{description}</p>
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
    const [heroRef, heroVisible] = useIntersectionObserver({ threshold: 0.1, rootMargin: '0px 0px -10% 0px' });
    const [showLogin, setShowLogin] = useState(loginOpen);
    const [loginAnimating, setLoginAnimating] = useState(false);
    const loginPanelRef = useRef(null);
    const isInitialMount = useRef(true);

    const headlineWords = [
        { text: 'Your ', color: '#10243a' },
        { text: 'money ', color: '#10243a' },
        { text: 'matters. ', color: '#10243a' },
        { text: 'Make ', color: '#0f9f76' },
        { text: 'every ', color: '#0f9f76' },
        { text: 'peso ', color: '#0f9f76' },
        { text: 'count.', color: '#0f9f76' },
    ];

    // Handle browser history - push state when login opens, listen for popstate
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const handlePopState = () => {
            // When user clicks Back, check if we're at the root with login open
            // If so, close the login panel
            if (showLogin && window.location.pathname === '/') {
                setLoginAnimating(true);
                setShowLogin(false);
                setTimeout(() => setLoginAnimating(false), 600);
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [showLogin]);

    // Update URL when login panel opens/closes
    useEffect(() => {
        if (showLogin) {
            // Push state so Back button works
            window.history.pushState({ loginOpen: true }, '', '/login');
        } else {
            // Replace state to clean up
            window.history.replaceState({ loginOpen: false }, '', '/');
        }
    }, [showLogin]);

    const handleGetStarted = () => {
        setLoginAnimating(true);
        setShowLogin(true);
        setTimeout(() => setLoginAnimating(false), 600);
    };

    const handleBackToWelcome = () => {
        setLoginAnimating(true);
        setShowLogin(false);
        setTimeout(() => setLoginAnimating(false), 600);
    };

    return (
        <div className="min-h-screen bg-[#f5f8fc] text-slate-900">
            <style jsx global>{`
                @media (prefers-reduced-motion: reduce) {
                    *, *::before, *::after {
                        animation-duration: 0.01ms !important;
                        animation-iteration-count: 1 !important;
                        transition-duration: 0.01ms !important;
                    }
                }
                .login-panel-enter {
                    animation: slideInRight 0.5s ${EASE_OUT_EXPO} forwards;
                }
                .login-panel-exit {
                    animation: slideOutRight 0.5s ${EASE_OUT_EXPO} forwards;
                }
                @keyframes slideInRight {
                    from { opacity: 0; transform: translateX(100%); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes slideOutRight {
                    from { opacity: 1; transform: translateX(0); }
                    to { opacity: 0; transform: translateX(100%); }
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
                        box-shadow: 0 0 0 1px rgba(15,23,42,0.08), 0 25px 50px -12px rgba(15,23,42,0.25) !important;
                    }
                }
                /* Desktop: login panel as grid column */
                @media (min-width: 1024px) {
                    .login-panel-desktop {
                        position: relative !important;
                        top: auto !important;
                        right: auto !important;
                        bottom: auto !important;
                        left: auto !important;
                        width: auto !important;
                        height: auto !important;
                        min-height: 100vh !important;
                        z-index: auto !important;
                        border-radius: 1.75rem !important;
                        border-width: 1px !important;
                        border-color: rgb(226 232 240 / 0.5) !important;
                        box-shadow: 0 24px 70px -35px rgba(15,23,42,0.25) !important;
                    }
                }
            `}</style>

            {/* Hero Section - True Split Screen Layout */}
            <section className="relative min-h-screen overflow-hidden">
                {/* Grid container - handles desktop split, mobile stack */}
                <div className={`grid min-h-screen transition-all duration-600 ease-[${EASE_OUT_EXPO}] ${
                    showLogin 
                        ? 'lg:grid-cols-[0.55fr_0.45fr]' 
                        : 'lg:grid-cols-[1fr]'
                }`}>
                    {/* Left Side - Brand & Content (always visible, first grid column) */}
                    <div ref={heroRef} className="relative flex flex-col justify-center px-6 py-8 sm:px-10 lg:px-16 xl:px-20 bg-[#f5f8fc] overflow-hidden lg:col-span-1 min-h-screen">
                        {/* Decorative background blobs */}
                        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />
                        <div aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

                        <div className="relative max-w-2xl mx-auto w-full flex-1 flex flex-col justify-center">
                            {/* Logo & Branding */}
                            <RevealOnScroll delay={0.1} y={20} duration={0.7} reduced={reduced}>
                                <div className="flex items-center gap-4">
                                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#10243a] text-2xl font-black text-emerald-300 shadow-lg">₱</div>
                                    <div>
                                        <p className="text-xl font-bold tracking-tight text-[#10243a]">Personal Finance</p>
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">Management System</p>
                                    </div>
                                </div>
                            </RevealOnScroll>

                            {/* Headline */}
                            <RevealOnScroll delay={0.25} y={0} duration={0} reduced={reduced} tag="h1" className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
                                {headlineWords.map((word, i) => (
                                    <span
                                        key={i}
                                        style={{
                                            color: word.color,
                                            display: 'inline-block',
                                            whiteSpace: 'pre',
                                            opacity: reduced || showLogin ? (showLogin ? 0 : 1) : 0,
                                            filter: reduced ? 'none' : (showLogin ? 'blur(12px)' : 'blur(12px)'),
                                            transform: reduced ? 'none' : (showLogin ? 'translateY(-1rem)' : 'translateY(2rem)'),
                                            transition: reduced ? 'none' : `opacity 0.4s ${EASE_OUT_EXPO} ${showLogin ? 0 : (0.25 + i * 0.07)}s, filter 0.4s ${EASE_OUT_EXPO} ${showLogin ? 0 : (0.25 + i * 0.07)}s, transform 0.4s ${EASE_OUT_EXPO} ${showLogin ? 0 : (0.25 + i * 0.07)}s`,
                                        }}
                                    >
                                        {word.text}
                                    </span>
                                ))}
                            </RevealOnScroll>

                            {/* Description - Paragraph 1 */}
                            <RevealOnScroll delay={0.55} y={20} duration={0.7} reduced={reduced} className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                                Welcome to your Personal Finance Management System. Keep your income and expenses organized, monitor your spending, and stay focused on your savings goals—all in one simple place.
                            </RevealOnScroll>

                            {/* Description - Paragraph 2 */}
                            <RevealOnScroll delay={0.65} y={20} duration={0.7} reduced={reduced} className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                                Whether you are planning your monthly budget or checking where your money goes, this system helps you understand your finances and make more confident everyday decisions.
                            </RevealOnScroll>

                            {/* Features list */}
                            <RevealOnScroll delay={0.75} y={15} duration={0.6} reduced={reduced} className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-slate-200 pt-6 text-xs font-medium text-slate-600">
                                <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /> Track income and expenses</span>
                                <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /> Plan your budget</span>
                                <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-emerald-600" /> Follow savings goals</span>
                            </RevealOnScroll>

                            {/* Get Started Button / CTA */}
                            {!showLogin && (
                                <RevealOnScroll delay={0.85} y={20} duration={0.7} reduced={reduced} className="mt-8">
                                    <MagneticButton onClick={handleGetStarted} primary={true} reduced={reduced}>
                                        Get Started <ArrowRightIcon className="h-5 w-5" />
                                    </MagneticButton>
                                </RevealOnScroll>
                            )}

                            {/* Back to Welcome button when login is shown */}
                            {showLogin && (
                                <RevealOnScroll delay={0.1} y={20} duration={0.5} reduced={reduced} className="mt-8">
                                    <MagneticButton onClick={handleBackToWelcome} primary={false} reduced={reduced}>
                                        <ArrowRightIcon className="h-5 w-5 -rotate-180" /> Back
                                    </MagneticButton>
                                </RevealOnScroll>
                            )}
                        </div>
                    </div>

                    {/* Right Side - Login Form */}
                    <div
                        ref={loginPanelRef}
                        className={`relative flex min-h-screen items-center justify-center px-6 py-10 sm:px-8 lg:px-10 bg-white lg:col-span-1 transition-all duration-600 ease-[${EASE_OUT_EXPO}] login-panel-mobile login-panel-desktop ${
                            showLogin 
                                ? 'opacity-100 translate-x-0 pointer-events-auto' 
                                : 'opacity-0 translate-x-full pointer-events-none'
                        } ${loginAnimating ? 'login-panel-enter' : ''}`}
                        style={{ 
                            transform: showLogin ? 'translateX(0)' : 'translateX(100%)',
                            opacity: showLogin ? 1 : 0,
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
            </section>

            {/* Statistics Preview Section */}
            <section className="relative py-16 lg:py-24 px-6 sm:px-10" aria-label="Statistics preview">
                <div className="max-w-4xl mx-auto">
                    <RevealOnScroll delay={0.1} y={15} duration={0.6} reduced={reduced} className="mb-10 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Sample data</p>
                        <p className="mt-1 text-lg font-bold text-[#10243a]">Statistics Preview</p>
                    </RevealOnScroll>
                    <StaggeredReveal delay={0.2} stagger={0.08} y={25} duration={0.7} reduced={reduced} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
                        <StatCard label="Balance" value={125000} reduced={reduced} />
                        <StatCard label="Income (Monthly)" value={58000} reduced={reduced} />
                        <StatCard label="Expenses (Monthly)" value={42000} reduced={reduced} />
                    </StaggeredReveal>
                    <RevealOnScroll delay={0.4} y={25} duration={0.7} reduced={reduced} className="rounded-2xl bg-white p-6 lg:p-8 border border-slate-100 shadow-sm">
                        <div className="mb-6 text-center">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Monthly Cash Flow</p>
                            <p className="mt-1 text-lg font-bold text-[#10243a]">Income vs Expenses</p>
                        </div>
                        <CashFlowChart reduced={reduced} />
                    </RevealOnScroll>
                </div>
            </section>

            {/* Features Section */}
            <section className="relative py-16 lg:py-24 px-6 sm:px-10" aria-label="Personal finance features">
                <div className="max-w-2xl mx-auto">
                    <div aria-hidden="true" className="absolute inset-0 -m-10 rounded-[2.5rem] bg-gradient-to-br from-emerald-200/60 to-sky-200/60 blur-2xl" />
                    <RevealOnScroll delay={0.1} y={15} duration={0.6} reduced={reduced} className="relative rounded-[2rem] border border-white bg-white p-6 lg:p-8 shadow-[0_30px_90px_-35px_rgba(15,23,42,0.28)] z-10">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-6">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Your financial overview</p>
                                <p className="mt-1 text-lg font-bold text-[#10243a]">Stay informed. Plan ahead.</p>
                            </div>
                            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                                <ArrowRightIcon className="h-5 w-5" />
                            </div>
                        </div>
                        <StaggeredReveal stagger={0.08} delay={0.2} y={25} duration={0.7} reduced={reduced} className="grid grid-cols-1 sm:grid-cols-2 gap-4" containerTag="div">
                            <FeatureCard
                                icon={<PlusIcon />}
                                iconBg="#dcfce7"
                                iconColor="#16a34a"
                                title="Income"
                                description="Keep track of the money you receive."
                                index={0}
                                reduced={reduced}
                            />
                            <FeatureCard
                                icon={<MinusIcon />}
                                iconBg="#ffe4e6"
                                iconColor="#dc2626"
                                title="Expenses"
                                description="See what you spend and where it goes."
                                index={1}
                                reduced={reduced}
                            />
                            <FeatureCard
                                icon={<GridIcon />}
                                iconBg="#dbeafe"
                                iconColor="#2563eb"
                                title="Budgets"
                                description="Set spending limits that work for you."
                                index={2}
                                reduced={reduced}
                            />
                            <FeatureCard
                                icon={<TargetIcon />}
                                iconBg="#fef3c7"
                                iconColor="#d97706"
                                title="Savings goals"
                                description="Keep your goals visible and on track."
                                index={3}
                                reduced={reduced}
                            />
                        </StaggeredReveal>
                        <RevealOnScroll delay={0.45} y={20} duration={0.7} reduced={reduced}>
                            <div className="mt-8 rounded-2xl bg-[#10243a] p-5 text-white text-center">
                                <p className="text-sm font-semibold">Small steps make a difference.</p>
                                <p className="mt-1 text-xs leading-5 text-slate-300">Build better money habits one day at a time.</p>
                            </div>
                        </RevealOnScroll>
                    </RevealOnScroll>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-200/80 px-6 py-5 text-center text-xs text-slate-400">
                © {new Date().getFullYear()} Personal Finance Management System
            </footer>
        </div>
    );
}
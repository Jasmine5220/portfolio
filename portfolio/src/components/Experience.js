import React, { useEffect, useRef, useState } from 'react';
import './Experience.css';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faArrowUpRightFromSquare,
    faBriefcase,
    faChevronLeft,
    faChevronRight,
} from '@fortawesome/free-solid-svg-icons';

const PARTICLES = Array.from({ length: 14 }, (_, i) => i);
const SPARKLES = [
    { top: '14%', left: '10%', size: '1.2rem' },
    { top: '22%', right: '14%', size: '1rem' },
    { top: '58%', left: '6%', size: '1.1rem' },
    { top: '68%', right: '9%', size: '1.3rem' },
    { top: '85%', left: '46%', size: '1rem' },
];

const experienceData = [
    {
        role: 'SWE Intern',
        company: 'Microsoft',
        logoImg: '/microsoft_icon.png',
        location: 'Hyderabad, India',
        meta: 'Team Azure BCDR-Resiliency',
        duration: 'May 2025 - July 2025',
    },
    {
        role: 'SDE Intern',
        company: 'Mindtickle',
        logoImg: '/mindtickle_icon.png',
        location: 'Pune, India',
        meta: 'Team RevLMS & Mobile',
        duration: 'Jan 2026 - Present',
        current: true,
    },
];

// Real posts only — add more entries here (with their own category/date/
// excerpt/href) as they're written; the filter tabs derive from whatever
// categories are present, so a new one shows up automatically.
const BLOG_POSTS = [
    {
        category: 'Mindtickle',
        date: '8mo ago',
        title: 'Joining the Mindtickle team',
        excerpt: "Thrilled to be part of this intern cohort at Mindtickle — looking forward to a great learning journey alongside a great group of engineers.",
        logoImg: '/mindtickle_icon.png',
        href: 'https://www.linkedin.com/feed/update/urn:li:activity:7419403198576148482/',
    },
    {
        category: 'Microsoft',
        date: 'Jul 20, 2025',
        title: 'My internship experience at Microsoft',
        excerpt: 'Learnings, challenges and memorable moments from my time on the Azure BCDR-Resiliency team.',
        logoImg: '/microsoft_icon.png',
        href: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7353838122285068289/',
    },
    {
        category: 'Projects',
        date: '12mo ago',
        title: 'Myntra WeForShe HackerRamp — Grand Finale',
        excerpt: "Our team 'InnoCode' (with Neyati and Richa Sawatkar) made it to the top 6 out of 56.2K+ registrations at Myntra's WeForShe HackerRamp 2025.",
        logoImg: '/myntra-logo.png',
        href: 'https://www.linkedin.com/feed/update/urn:li:activity:7385012161619668992/',
    },
    {
        category: 'Achievements',
        date: '2y ago',
        title: 'Selected for Amazon ML Summer School 2024',
        excerpt: "Selected for the Amazon ML Summer School 2024 — learning from top experts and diving deeper into the world of machine learning.",
        logoImg: '/amazon.png',
        href: 'https://www.linkedin.com/posts/jasmine-jayaswal-3b3181251_amazonmlsummerschool-machinelearning-ai-share-7213717636906455040-Xe_v/',
    },
];

// Zig-zag flight route: straight legs between the vertices, with each
// corner softened into a small curve so the plane can bank smoothly
// instead of snapping direction.
const ROUTE_POINTS = [
    [0, 30], [58, 7], [128, 53], [200, 7], [272, 53], [342, 7], [400, 30],
];
const ROUTE_RADIUS = 16;

const buildRoute = (pts, r) => {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
        const [px, py] = pts[i - 1];
        const [cx, cy] = pts[i];
        const [nx, ny] = pts[i + 1];
        const l1 = Math.hypot(cx - px, cy - py);
        const l2 = Math.hypot(nx - cx, ny - cy);
        const ax = cx + ((px - cx) / l1) * r;
        const ay = cy + ((py - cy) / l1) * r;
        const bx = cx + ((nx - cx) / l2) * r;
        const by = cy + ((ny - cy) / l2) * r;
        d += ` L${ax.toFixed(2)} ${ay.toFixed(2)} Q${cx} ${cy} ${bx.toFixed(2)} ${by.toFixed(2)}`;
    }
    const [lx, ly] = pts[pts.length - 1];
    return `${d} L${lx} ${ly}`;
};

const ROUTE_PATH = buildRoute(ROUTE_POINTS, ROUTE_RADIUS);
const FLIGHT_SECONDS = 1.4;
const INTRO_MS = 1000; // ripples around Microsoft's circle before the plane takes off

// 1 Microsoft's ripples play, 3 plane in flight, 4 plane landed ->
// Mindtickle becomes fully visible (until then it sits faded in the
// background). Microsoft's circle and card stay put on the left throughout.
const nodeState = (i, stage) => {
    if (i === 0) return 'placed';
    return stage >= 4 ? 'placed' : 'dim';
};
const introOn = (i, stage) => (i === 0 && stage === 1) || (i === 1 && stage === 4);

// A paper plane that zig-zags once from one role to the next, drawing a
// glowing trail behind it. It is mounted only when the flight should start,
// so its animations begin fresh every time.
const ZigZagFlight = () => {
    const motionRef = useRef(null);

    useEffect(() => {
        const m = motionRef.current;
        if (m && typeof m.beginElement === 'function') m.beginElement();
    }, []);

    return (
        <div className="timeline-rail__flight" aria-hidden="true">
            <svg
                viewBox="-6 -4 412 68"
                className="timeline-rail__flight-svg"
                overflow="visible"
                style={{ '--flight': `${FLIGHT_SECONDS}s` }}
            >
                <defs>
                    <linearGradient id="routeTrailGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="0">
                        <stop offset="0" className="route-stop route-stop--a" />
                        <stop offset="1" className="route-stop route-stop--b" />
                    </linearGradient>
                </defs>

                <path id="flightRoute" d={ROUTE_PATH} className="route-base" />
                <path d={ROUTE_PATH} className="route-trail" pathLength="1" stroke="url(#routeTrailGrad)" />

                <g className="route-plane">
                    <g>
                        <animateMotion
                            ref={motionRef}
                            begin="indefinite"
                            dur={`${FLIGHT_SECONDS}s`}
                            repeatCount="1"
                            fill="freeze"
                            rotate="auto"
                            calcMode="spline"
                            keyPoints="0;1"
                            keyTimes="0;1"
                            keySplines="0.45 0 0.55 1"
                        >
                            <mpath href="#flightRoute" />
                        </animateMotion>
                        <g transform="translate(-12 -12) scale(1.05)" className="route-plane__body">
                            <path d="M23 12 2 3.5 7.5 12Z" />
                            <path d="M23 12H7.5L11 21Z" className="route-plane__fold" />
                        </g>
                    </g>
                </g>
            </svg>
        </div>
    );
};

const TimelineCard = ({ item }) => (
    <div className="timeline-card">
        <div className="timeline-card__head">
            <span className="timeline-logo">
                <img src={item.logoImg} alt={`${item.company} logo`} />
            </span>
            <div>
                <span className="timeline-duration">{item.duration}</span>
                <h3>{item.role}</h3>
            </div>
        </div>
        <p className="timeline-company">
            {item.company}{item.location ? ` · ${item.location}` : ''}
        </p>
        {item.meta && <p className="timeline-team">{item.meta}</p>}
    </div>
);

const SLIDES = [
    { key: 'timeline', label: 'places i\'ve worked in' },
    { key: 'posts', label: 'sharing the past experiences' },
];

const SWIPE_THRESHOLD = 40;
const WHEEL_THRESHOLD = 20;
const WHEEL_LOCK_MS = 700;

const Experience = ({ isDark }) => {
    const sectionRef = useRef(null);
    const [slide, setSlide] = useState(0);
    const wheelLockRef = useRef(false);
    const touchStartRef = useRef(null);
    const [stage, setStage] = useState(0);
    const timersRef = useRef([]);
    const playedRef = useRef(false);

    // Play the intro sequence each time the section scrolls into view.
    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return undefined;

        if (typeof IntersectionObserver === 'undefined') {
            setStage(4);
            return undefined;
        }

        const clear = () => {
            timersRef.current.forEach(clearTimeout);
            timersRef.current = [];
        };
        const at = (ms, st) => timersRef.current.push(setTimeout(() => setStage(st), ms));

        const play = () => {
            clear();
            const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (reduced) {
                setStage(4);
                return;
            }
            setStage(1);
            at(INTRO_MS, 3);
            at(INTRO_MS + FLIGHT_SECONDS * 1000, 4);
        };

        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                if (!playedRef.current) {
                    playedRef.current = true;
                    play();
                }
            } else {
                playedRef.current = false;
                clear();
                setStage(0);
            }
        }, { threshold: 0.4 });

        io.observe(el);
        return () => {
            io.disconnect();
            clear();
        };
    }, []);

    useEffect(() => {
        AOS.init({
            duration: 1000, // Duration of the animation
            once: false, // Whether animation should happen only once - while scrolling down
        });
    }, []);

    // Circular: stepping past the last slide wraps to the first, and back
    // past the first wraps to the last.
    const goTo = (i) => setSlide((i + SLIDES.length) % SLIDES.length);
    const step = (delta) => setSlide((s) => (s + delta + SLIDES.length) % SLIDES.length);

    // Trackpad/mouse horizontal swipe: only treat it as a slide gesture
    // when the motion is mostly horizontal, so normal vertical page
    // scrolling over this section is left completely untouched.
    const handleSlidesWheel = (e) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        if (Math.abs(e.deltaX) < WHEEL_THRESHOLD || wheelLockRef.current) return;
        e.preventDefault();
        wheelLockRef.current = true;
        step(e.deltaX > 0 ? 1 : -1);
        setTimeout(() => { wheelLockRef.current = false; }, WHEEL_LOCK_MS);
    };

    const handleTouchStart = (e) => {
        touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = (e) => {
        const start = touchStartRef.current;
        touchStartRef.current = null;
        if (!start) return;
        const dx = e.changedTouches[0].clientX - start.x;
        const dy = e.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
            step(dx < 0 ? 1 : -1);
        }
    };

    return (
        <div
            id="experience"
            className="experience-section"
            data-theme={isDark ? 'dark' : 'light'}
            ref={sectionRef}
        >
            <div className="experience-grid" aria-hidden="true" />
            <div className="experience-particles" aria-hidden="true">
                {PARTICLES.map((i) => (
                    <span key={i} className="particle" style={{
                        left: `${(i * 43) % 100}%`,
                        animationDelay: `${(i % 9) * 0.9}s`,
                        animationDuration: `${8 + (i % 5) * 2}s`,
                    }} />
                ))}
                {SPARKLES.map((s, i) => (
                    <span
                        key={i}
                        className="sparkle"
                        style={{ top: s.top, left: s.left, right: s.right, fontSize: s.size, animationDelay: `${i * 0.7}s` }}
                    >
                        ✦
                    </span>
                ))}
            </div>
            <button
                type="button"
                className="experience-arrow experience-arrow--prev"
                onClick={() => step(-1)}
                aria-label="Previous slide"
            >
                <FontAwesomeIcon icon={faChevronLeft} />
            </button>
            <button
                type="button"
                className="experience-arrow experience-arrow--next"
                onClick={() => step(1)}
                aria-label="Next slide"
            >
                <FontAwesomeIcon icon={faChevronRight} />
            </button>
            <div className="section-heading" data-aos="fade-up">
                <h2 className="section-title">{SLIDES[slide].label}</h2>
                <div className="section-rule" />
            </div>

            <div
                className="experience-slides"
                onWheel={handleSlidesWheel}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                <div
                    className="experience-slides__track"
                    style={{ transform: `translateX(-${slide * 100}%)` }}
                >
                    <div className={`experience-slide ${slide === 0 ? 'is-active' : ''}`}>
                        <div className="timeline-slider">
                            <div className="timeline-rail">
                                {stage >= 3 && <ZigZagFlight />}
                                {experienceData.map((item, i) => (
                                    <div
                                        key={item.company}
                                        className={`timeline-rail__node is-${nodeState(i, stage)} ${i === 0 ? 'is-first' : 'is-second'}`}
                                        style={{ '--row': i + 1 }}
                                    >
                                        <span className="timeline-rail__dot">
                                            <FontAwesomeIcon icon={faBriefcase} />
                                            {item.current && <span className="timeline-rail__pulse" />}
                                            {introOn(i, stage) && (
                                                <>
                                                    <span className="timeline-rail__orbit" />
                                                    <span className="timeline-rail__ripple" />
                                                    <span className="timeline-rail__ripple timeline-rail__ripple--late" />
                                                </>
                                            )}
                                        </span>
                                        <span className="timeline-rail__label">{item.company}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="timeline-track">
                                {experienceData.map((item, i) => (
                                    <div
                                        className={`timeline-slide-item is-${nodeState(i, stage)} ${i === 0 ? 'is-first' : 'is-second'}`}
                                        key={item.company}
                                        style={{ '--row': i + 1 }}
                                    >
                                        <TimelineCard item={item} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className={`experience-slide ${slide === 1 ? 'is-active' : ''}`}>
                        <div className="posts-panel">
                            <p className="posts-panel__subtitle">thoughts, learnings and random notes from this journey.</p>
                            <div className="posts-panel__grid">
                                {BLOG_POSTS.map((p) => (
                                    <a
                                        className="post-card"
                                        key={p.title}
                                        href={p.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <div className="post-card__thumb">
                                            {p.logoImg ? <img src={p.logoImg} alt="" /> : <FontAwesomeIcon icon={p.icon} className="post-card__thumb-icon" />}
                                        </div>
                                        <div className="post-card__body">
                                            <div className="post-card__meta">
                                                <span className="post-card__tag">{p.category}</span>
                                                <span className="post-card__date">{p.date}</span>
                                                <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="post-card__open" />
                                            </div>
                                            <h4 className="post-card__title">{p.title}</h4>
                                            <p className="post-card__excerpt">{p.excerpt}</p>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="experience-slide-nav">
                <div className="experience-slide-nav__dots">
                    {SLIDES.map((s, i) => (
                        <button
                            key={s.key}
                            className={`experience-slide-nav__dot ${i === slide ? 'is-active' : ''}`}
                            onClick={() => goTo(i)}
                            aria-label={`Go to ${s.label}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Experience;

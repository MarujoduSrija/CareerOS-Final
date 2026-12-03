import {useEffect, useRef, useState} from 'react';
import {ArrowRight, ChevronDown} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {ResilientImage} from './ResilientImage';

interface MultiversePortalHeroProps {
  onEnterMultiverse: () => void;
  onExploreRealities: () => void;
}

const CENTERED_PORTAL_IMAGE = '/src/assets/images/centered_multiverse_portal_1796206238930.webp';

function LensMicroGlyph({type}: {type: 'blue' | 'purple' | 'cyan'}) {
  if (type === 'blue') {
    return (
      <svg viewBox="0 0 14 14" className="h-3.5 w-3.5 shrink-0 text-blue-400" fill="none" aria-hidden="true">
        <rect x="1.5" y="2" width="3.5" height="3.5" rx="0.75" stroke="currentColor" strokeWidth="1.2" />
        <rect x="9" y="2" width="3.5" height="3.5" rx="0.75" stroke="currentColor" strokeWidth="1.2" />
        <rect x="9" y="8.5" width="3.5" height="3.5" rx="0.75" stroke="currentColor" strokeWidth="1.2" />
        <path d="M5 3.75H9M6.5 3.75V10.25H9" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'purple') {
    return (
      <svg viewBox="0 0 14 14" className="h-3.5 w-3.5 shrink-0 text-violet-400" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="7" cy="7" r="2" stroke="currentColor" strokeWidth="1.15" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 14 14" className="h-3.5 w-3.5 shrink-0 text-cyan-400" fill="none" aria-hidden="true">
      <path
        d="M2.5 11.5V7.5M7 11.5V3.5M11.5 11.5V5.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

const PERSPECTIVE_LENSES = [
  {
    id: 'systems-engineer',
    label: 'Systems Engineer',
    doorway: 'blue' as const,
    textClass: 'text-slate-200 group-hover:text-blue-200',
    underlineClass: 'after:bg-blue-400/80',
  },
  {
    id: 'product-designer',
    label: 'Product Designer',
    doorway: 'purple' as const,
    textClass: 'text-slate-200 group-hover:text-violet-200',
    underlineClass: 'after:bg-violet-400/80',
  },
  {
    id: 'data-analyst',
    label: 'Data Analyst',
    doorway: 'cyan' as const,
    textClass: 'text-slate-200 group-hover:text-cyan-200',
    underlineClass: 'after:bg-cyan-400/80',
  },
];

const HUD_STATISTICS = [
  {
    value: '3',
    label: 'POSSIBLE FUTURES',
    accentLine: 'from-transparent via-blue-400 to-transparent',
    labelClass: 'text-blue-300/90',
  },
  {
    value: '1',
    label: 'STUDENT PROFILE',
    accentLine: 'from-transparent via-violet-400 to-transparent',
    labelClass: 'text-violet-300/90',
  },
  {
    value: 'AI',
    label: 'POWERED SIMULATION',
    accentLine: 'from-transparent via-cyan-400 to-transparent',
    labelClass: 'text-cyan-300/90',
  },
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: string;
  streak: number;
}

function MultiverseAtmosphereCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const palette = [
      'rgba(56, 189, 248,',
      'rgba(34, 211, 238,',
      'rgba(167, 139, 250,',
      'rgba(192, 132, 252,',
    ];

    let width = 0;
    let height = 0;
    let animationFrameId = 0;
    let particles: Particle[] = [];

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(82, Math.max(36, Math.floor((width * height) / 17000)));
      particles = Array.from({length: count}, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.1 - Math.random() * 0.34,
        radius: 0.7 + Math.random() * 1.9,
        alpha: 0.22 + Math.random() * 0.62,
        color: palette[index % palette.length],
        streak: index % 6 === 0 ? 10 + Math.random() * 18 : 0,
      }));
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -20) p.y = height + 20;
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
        }

        if (p.streak > 0) {
          const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.streak);
          grad.addColorStop(0, `${p.color}${p.alpha})`);
          grad.addColorStop(1, `${p.color}0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.radius * 0.9;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x, p.y + p.streak);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${p.alpha})`;
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    setup();
    drawFrame();

    const handleResize = () => {
      setup();
      if (prefersReducedMotion) drawFrame();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
    />
  );
}

export function MultiversePortalHero({
  onEnterMultiverse,
  onExploreRealities,
}: MultiversePortalHeroProps) {
  const [isEntering, setIsEntering] = useState(false);
  const [hoveredLens, setHoveredLens] = useState<'blue' | 'purple' | 'cyan' | null>(null);
  const [pointerOffset, setPointerOffset] = useState({x: 0, y: 0});

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerOffset({x: nx * 16, y: ny * 12});
  };

  const handleEnterClick = () => {
    if (isEntering) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onEnterMultiverse();
      return;
    }

    setIsEntering(true);
    window.setTimeout(() => {
      onEnterMultiverse();
    }, 560);
  };

  return (
    <section
      id="opening"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointerOffset({x: 0, y: 0})}
      className="relative flex min-h-[100svh] flex-col items-center justify-between overflow-hidden bg-[#02040d] pt-16 pb-5 sm:pt-20 sm:pb-6"
    >
      {/* Full-Screen 3D Multiverse Environment */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Deep Volumetric Radial Energy Field */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_46%,rgba(34,211,238,0.18),rgba(59,130,246,0.14)_34%,rgba(124,58,237,0.16)_58%,rgba(2,4,13,0.98)_88%)]" />

        {/* Centered 3D Portal & Three Parallel Doorways Artwork with Subtle Depth Parallax */}
        <motion.div
          animate={{
            scale: isEntering ? 1.28 : 1.03,
            x: isEntering ? 0 : -pointerOffset.x,
            y: isEntering ? 0 : -pointerOffset.y,
          }}
          transition={{
            scale: {duration: isEntering ? 0.58 : 0.9, ease: [0.16, 1, 0.3, 1]},
            x: {type: 'spring', stiffness: 70, damping: 24},
            y: {type: 'spring', stiffness: 70, damping: 24},
          }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <ResilientImage
            src={CENTERED_PORTAL_IMAGE}
            alt="Colossal glowing dimensional multiverse portal centered in dark space with three luminous parallel doorways emerging from atmospheric fog"
            fallbackTitle="The Multiverse Portal"
            accent="cyan"
            priority
            className="h-full w-full object-cover object-[50%_44%] opacity-90"
          />
        </motion.div>

        {/* Slowly Rotating Concentric Portal Energy Rings */}
        <motion.div
          animate={{
            scale: isEntering ? 1.48 : 1,
            opacity: isEntering ? 0.95 : 0.78,
            x: isEntering ? 0 : -pointerOffset.x * 0.55,
            y: isEntering ? 0 : -pointerOffset.y * 0.55,
          }}
          transition={{
            scale: {duration: 0.58, ease: [0.16, 1, 0.3, 1]},
            x: {type: 'spring', stiffness: 70, damping: 24},
            y: {type: 'spring', stiffness: 70, damping: 24},
          }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <svg
            viewBox="0 0 900 900"
            className="h-[580px] w-[580px] -translate-y-[4%] sm:h-[760px] sm:w-[760px] lg:h-[880px] lg:w-[880px]"
            fill="none"
          >
            <defs>
              <linearGradient id="mv-ring-outer" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="mv-ring-inner" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.75" />
                <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.8" />
              </linearGradient>
            </defs>

            {/* Outer Dimensional Orbit */}
            <g className="origin-center animate-[spin_64s_linear_infinite]">
              <circle
                cx="450"
                cy="450"
                r="402"
                stroke="url(#mv-ring-outer)"
                strokeWidth="1.15"
                strokeDasharray="24 14 4 14"
              />
              <circle
                cx="450"
                cy="450"
                r="374"
                stroke="rgba(56, 189, 248, 0.22)"
                strokeWidth="0.75"
                strokeDasharray="2 14"
              />
            </g>

            {/* Counter-Rotating Inner Vortex Ring */}
            <g className="origin-center animate-[spin_44s_linear_infinite_reverse]">
              <circle
                cx="450"
                cy="450"
                r="332"
                stroke="url(#mv-ring-inner)"
                strokeWidth="1.4"
                strokeDasharray="56 26 10 26"
              />
              <circle
                cx="450"
                cy="450"
                r="292"
                stroke="rgba(167, 139, 250, 0.24)"
                strokeWidth="0.8"
                strokeDasharray="88 44"
              />
            </g>

            {/* Sweeping Energy Waves & Crosshair Filaments */}
            <g className="origin-center animate-[spin_90s_linear_infinite]">
              <line
                x1="48"
                y1="450"
                x2="852"
                y2="450"
                stroke="rgba(34, 211, 238, 0.1)"
                strokeWidth="0.75"
              />
              <line
                x1="450"
                y1="48"
                x2="450"
                y2="852"
                stroke="rgba(167, 139, 250, 0.1)"
                strokeWidth="0.75"
              />
            </g>
          </svg>
        </motion.div>

        {/* Animated Glowing Energy Aura Behind the Three Parallel Doorways */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative flex -translate-y-[8%] items-center justify-center gap-12 sm:gap-20">
            <motion.div
              animate={{
                opacity: hoveredLens === 'blue' ? 0.72 : [0.18, 0.42, 0.18],
                scaleY: hoveredLens === 'blue' ? 1.12 : [0.96, 1.05, 0.96],
              }}
              transition={{
                duration: hoveredLens === 'blue' ? 0.25 : 5.2,
                repeat: hoveredLens === 'blue' ? 0 : Infinity,
                ease: 'easeInOut',
              }}
              className="h-44 w-14 rounded-full bg-blue-500/35 blur-2xl sm:h-56 sm:w-20"
            />
            <motion.div
              animate={{
                opacity: hoveredLens === 'purple' ? 0.76 : [0.22, 0.48, 0.22],
                scaleY: hoveredLens === 'purple' ? 1.14 : [0.98, 1.06, 0.98],
              }}
              transition={{
                duration: hoveredLens === 'purple' ? 0.25 : 4.6,
                delay: hoveredLens === 'purple' ? 0 : 0.7,
                repeat: hoveredLens === 'purple' ? 0 : Infinity,
                ease: 'easeInOut',
              }}
              className="h-48 w-16 rounded-full bg-violet-500/35 blur-2xl sm:h-60 sm:w-22"
            />
            <motion.div
              animate={{
                opacity: hoveredLens === 'cyan' ? 0.72 : [0.18, 0.42, 0.18],
                scaleY: hoveredLens === 'cyan' ? 1.12 : [0.96, 1.05, 0.96],
              }}
              transition={{
                duration: hoveredLens === 'cyan' ? 0.25 : 5.5,
                delay: hoveredLens === 'cyan' ? 0 : 1.4,
                repeat: hoveredLens === 'cyan' ? 0 : Infinity,
                ease: 'easeInOut',
              }}
              className="h-44 w-14 rounded-full bg-cyan-400/35 blur-2xl sm:h-56 sm:w-20"
            />
          </div>
        </div>

        {/* Atmospheric Floating Particles & Light Streaks */}
        <MultiverseAtmosphereCanvas />

        {/* Atmospheric Fog & Measured Central Optical Scrim for Crisp Typography Legibility */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_54%_46%_at_50%_49%,rgba(2,4,13,0.62)_0%,rgba(2,4,13,0.34)_62%,rgba(2,4,13,0.84)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#050814] via-[#050814]/82 to-transparent" />
      </div>

      {/* Centered Cinematic Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-3 text-center sm:px-6 lg:px-8 lg:py-4">
        <motion.div
          initial={{opacity: 0, y: 20}}
          animate={{
            opacity: isEntering ? 0.15 : 1,
            y: isEntering ? -14 : 0,
            scale: isEntering ? 1.04 : 1,
          }}
          transition={{duration: 0.6, ease: [0.16, 1, 0.3, 1]}}
          className="flex flex-col items-center"
        >
          {/* Small Top Label */}
          <div className="flex items-center justify-center gap-3.5 sm:gap-4">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-r from-transparent to-cyan-400/85 sm:w-12"
            />
            <p className="font-mono text-[11px] font-medium tracking-[0.26em] text-cyan-300 sm:text-xs">
              AI-POWERED CAREER OS · PARALLEL CAREER REALITY SIMULATOR
            </p>
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-l from-transparent to-violet-400/85 sm:w-12"
            />
          </div>

          {/* Enormous Futuristic Title */}
          <h1
            tabIndex={-1}
            className="mt-2.5 font-display font-bold tracking-tight text-white drop-shadow-[0_6px_42px_rgba(2,6,23,0.98)] focus:outline-none"
            style={{
              fontSize: 'clamp(3.25rem, 7.6vw, 6.25rem)',
              lineHeight: 0.94,
              textWrap: 'balance',
            }}
          >
            CareerOS
          </h1>

          {/* Official Tagline */}
          <p
            className="mt-3.5 font-display text-lg font-semibold tracking-[0.16em] sm:text-xl lg:text-[1.55rem]"
            style={{lineHeight: 1.28}}
          >
            <span className="block text-slate-100 drop-shadow-[0_2px_14px_rgba(2,6,23,0.9)]">
              FROM CAREER CONFUSION
            </span>
            <span className="block bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent drop-shadow-[0_2px_18px_rgba(34,211,238,0.28)]">
              TO CAREER CLARITY.
            </span>
          </p>

          {/* Description & Supporting Copy */}
          <div className="mt-5 max-w-xl space-y-2.5">
            <p className="font-display text-base font-medium leading-snug text-white/95 drop-shadow-[0_2px_12px_rgba(2,6,23,0.95)] sm:text-lg">
              Parallel Career Reality Simulator — explore career futures before choosing one.
            </p>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-slate-300/85 drop-shadow-[0_2px_10px_rgba(2,6,23,0.95)]">
              An AI-powered platform that helps students discover career paths, explore parallel career futures, develop skills, find opportunities, and build personalized career roadmaps.
            </p>
          </div>

          {/* Subtle AI Simulation Cue + Three Distinct Single-Line Career Futures */}
          <div className="mt-6 flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-cyan-300/85">
              <svg
                viewBox="0 0 20 14"
                className="h-3.5 w-5 text-cyan-300/90"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="2.5" cy="7" r="1.5" fill="currentColor" />
                <path
                  d="M4 7H8.5M8.5 7L14.5 2.5H17.5M8.5 7H17.5M8.5 7L14.5 11.5H17.5"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="17.5" cy="2.5" r="1.25" fill="#60a5fa" />
                <circle cx="17.5" cy="7" r="1.25" fill="#a78bfa" />
                <circle cx="17.5" cy="11.5" r="1.25" fill="#22d3ee" />
              </svg>
              <span>CAREEROS AI SIMULATION · MULTIPLE FUTURES</span>
            </div>

            <div
              aria-label="Three simulated career futures"
              className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-4 sm:gap-x-5 gap-y-1.5 text-xs sm:text-[13px]"
            >
              {PERSPECTIVE_LENSES.map((lens, idx) => (
                <div key={lens.id} className="flex items-center gap-4 sm:gap-5">
                  <button
                    type="button"
                    onClick={onExploreRealities}
                    onMouseEnter={() => setHoveredLens(lens.doorway)}
                    onMouseLeave={() => setHoveredLens(null)}
                    onFocus={() => setHoveredLens(lens.doorway)}
                    onBlur={() => setHoveredLens(null)}
                    className={`group relative inline-flex items-center gap-2 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm cursor-pointer whitespace-nowrap after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:transition-transform after:duration-200 hover:after:scale-x-100 ${lens.underlineClass}`}
                  >
                    <LensMicroGlyph type={lens.doorway} />
                    <span className={`transition-colors duration-200 ${lens.textClass}`}>
                      {lens.label}
                    </span>
                  </button>
                  {idx < PERSPECTIVE_LENSES.length - 1 && (
                    <span aria-hidden="true" className="text-slate-600/90">
                      ·
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Centered Main CTAs */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleEnterClick}
              disabled={isEntering}
              className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 px-8 py-3.5 text-xs font-bold tracking-[0.14em] text-slate-950 shadow-[0_0_44px_-4px_rgba(34,211,238,0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_64px_0px_rgba(56,189,248,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-500 group-hover:translate-x-full"
              />
              <span className="relative">EXPLORE YOUR FUTURE</span>
              <ArrowRight
                className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onExploreRealities}
              className="group inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-300/20 bg-[#040818]/35 px-6 py-3.5 text-xs font-medium tracking-[0.12em] text-slate-200 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/50 hover:bg-[#091230]/60 hover:text-white hover:shadow-[0_0_28px_-6px_rgba(139,92,246,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
            >
              <span>EXPLORE THE THREE FUTURES</span>
              <ChevronDown
                className="h-4 w-4 text-cyan-300/90 transition-transform duration-200 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Sleek Futuristic HUD-Style Statistics Integrated Cleanly Inside Initial Viewport */}
      <motion.div
        initial={{opacity: 0, y: 14}}
        animate={{opacity: isEntering ? 0 : 1, y: 0}}
        transition={{duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1]}}
        className="relative z-10 mx-auto mt-2 w-full max-w-4xl px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-slate-700/45">
          {HUD_STATISTICS.map((stat) => (
            <div
              key={stat.label}
              className="relative flex flex-col items-center px-6 py-1 text-center"
            >
              {/* Thin Glowing HUD Horizon Line */}
              <div
                aria-hidden="true"
                className={`mb-2 h-px w-20 bg-gradient-to-r ${stat.accentLine}`}
              />
              <span className="font-display text-2xl font-bold tracking-tight text-white tabular-nums drop-shadow-[0_2px_14px_rgba(34,211,238,0.22)] sm:text-3xl">
                {stat.value}
              </span>
              <span
                className={`mt-1 font-mono text-[11px] font-medium tracking-[0.2em] ${stat.labelClass}`}
              >
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-3.5 flex items-center justify-center gap-3 text-center">
          <span
            aria-hidden="true"
            className="hidden h-px w-10 bg-gradient-to-r from-transparent to-cyan-400/45 sm:block"
          />
          <p className="font-mono text-[11px] tracking-[0.22em] text-slate-400">
            FROM CAREER CONFUSION TO CAREER CLARITY · BUILD YOUR ROADMAP.
          </p>
          <span
            aria-hidden="true"
            className="hidden h-px w-10 bg-gradient-to-l from-transparent to-violet-400/45 sm:block"
          />
        </div>
      </motion.div>

      {/* Portal-Opening Transition Overlay on Enter the Multiverse */}
      <AnimatePresence>
        {isEntering && (
          <motion.div
            aria-hidden="true"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.48, ease: [0.16, 1, 0.3, 1]}}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.44)_0%,rgba(59,130,246,0.32)_28%,rgba(124,58,237,0.38)_54%,#03050f_88%)] backdrop-blur-sm"
          >
            <motion.div
              initial={{scale: 0.35, opacity: 0.95}}
              animate={{scale: 2.6, opacity: 0}}
              transition={{duration: 0.56, ease: [0.16, 1, 0.3, 1]}}
              className="h-64 w-64 rounded-full border-2 border-cyan-300/85 shadow-[0_0_110px_28px_rgba(34,211,238,0.5)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

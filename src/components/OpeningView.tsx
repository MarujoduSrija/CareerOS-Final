import {useRef, useState} from 'react';
import {ArrowRight, Compass, Layers, Route, Sparkles} from 'lucide-react';
import {CAREER_FUTURES} from '../data/careerFutures';
import {ACCENT_STYLES, type PerspectiveId} from '../data/perspectives';
import {getAccessibleScrollBehavior, handleTabListKeyDown} from '../utils/a11y';
import {MultiversePortalHero} from './MultiversePortalHero';
import {ResilientImage} from './ResilientImage';

interface OpeningViewProps {
  onChoosePerspective: (perspectiveId?: PerspectiveId) => void;
}

const CLARITY_STAGES = [
  {
    id: 'confusion',
    step: '01 · Uncertainty',
    label: 'Career Confusion',
    progressPct: 33,
    clarityStatus: 'Uncharted Options',
    summary:
      'Students see broad job titles without knowing how their current skills, interests, and weekly hours translate into a realistic starting path.',
  },
  {
    id: 'simulation',
    step: '02 · Simulation',
    label: 'AI Parallel Career Simulation',
    progressPct: 68,
    clarityStatus: 'Comparing Futures',
    summary:
      'Instead of guessing, CareerOS simulates multiple possible career pathways from one student profile—surfacing skill gaps, projects, and trade-offs side by side.',
  },
  {
    id: 'clarity',
    step: '03 · Roadmap',
    label: 'Choice & Next Best Action',
    progressPct: 100,
    clarityStatus: 'Actionable Clarity',
    summary:
      'You compare simulated pathways, choose the direction that fits you best, and move forward with a 30/60/90-day roadmap and an immediate next step.',
  },
];

const CAREER_FRICTION_POINTS = [
  {
    index: '01',
    title: 'Generic career advice',
    detail:
      'Static descriptions talk about roles in the abstract instead of adapting to your current skills, interests, and weekly time budget.',
  },
  {
    index: '02',
    title: 'Invisible skill gaps',
    detail:
      'Students rarely see which concrete skills actually bridge where they are today to entry-level project and internship readiness.',
  },
  {
    index: '03',
    title: 'Unclear first projects',
    detail:
      'Without a realistic starter project to build, it is hard to test whether you enjoy the day-to-day craft of a career.',
  },
  {
    index: '04',
    title: 'Single-path tunnel vision',
    detail:
      'Committing blindly to one direction hides stronger-fitting parallel careers you never got to evaluate side by side.',
  },
  {
    index: '05',
    title: 'Overwhelming checklists',
    detail:
      'Massive multi-year learning lists create paralysis instead of a focused 30, 60, and 90-day sequence tailored to your pace.',
  },
  {
    index: '06',
    title: 'Guessing instead of testing',
    detail:
      'CareerOS replaces guesswork with AI-generated career scenarios—helping you explore and compare possibilities before you choose.',
  },
];

const HOW_IT_WORKS_CAREER_OS = [
  {
    index: '01',
    title: 'Share One Student Profile',
    description:
      'Enter your current level, skills, interests, career goal, and weekly study time once—reused seamlessly across every future you test.',
  },
  {
    index: '02',
    title: 'Simulate & Compare Futures',
    description:
      'Run AI-generated career scenarios for Systems Engineer, Product Designer, and Data Analyst to inspect fit reasoning, skill gaps, and trade-offs.',
  },
  {
    index: '03',
    title: 'Choose & Build Your Roadmap',
    description:
      'Pick the pathway that fits best and move ahead with starter projects, targeted opportunities, a 30/60/90-day roadmap, and your next best action.',
  },
];

const PORTAL_DOORWAYS_IMAGE = '/src/assets/images/centered_multiverse_portal_1796206238930.webp';

export function OpeningView({onChoosePerspective}: OpeningViewProps) {
  const [activeStageId, setActiveStageId] = useState<string>('simulation');
  const stageTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const stageIds = CLARITY_STAGES.map((stage) => stage.id);
  const activeStage =
    CLARITY_STAGES.find((stage) => stage.id === activeStageId) ?? CLARITY_STAGES[1];

  const scrollToThreeFutures = () => {
    const target = document.getElementById('three-futures');
    if (target) {
      target.scrollIntoView({behavior: getAccessibleScrollBehavior(), block: 'start'});
    }
  };

  return (
    <div className="relative overflow-x-clip">
      {/* 1. Opening Cover Section: The Multiverse Portal */}
      <MultiversePortalHero
        onEnterMultiverse={() => onChoosePerspective()}
        onExploreRealities={scrollToThreeFutures}
      />

      {/* 2. Three Futures Section */}
      <section
        id="three-futures"
        className="border-t border-slate-800/70 bg-[#070B1A]/70 py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-wider text-purple-300">
              Parallel Career Pathways · Compare Before You Choose
            </p>
            <h2
              className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
              style={{textWrap: 'balance'}}
            >
              Three Possible Futures
            </h2>
            <p className="text-base leading-relaxed text-slate-300">
              One student can grow in radically different directions. Preview three distinct career pathways below, or click any card to launch an AI-generated career simulation from your profile.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {CAREER_FUTURES.map((future) => {
              const accent = ACCENT_STYLES[future.accent];
              return (
                <button
                  key={future.id}
                  type="button"
                  onClick={() => onChoosePerspective(future.id)}
                  className={`group glass-surface flex h-full flex-col justify-between rounded-2xl border border-slate-800/90 p-6 text-left transition-all duration-200 hover:-translate-y-1 ${accent.hoverBorder} ${accent.glowShadow} focus-visible:outline-none focus-visible:ring-2 ${accent.ring} cursor-pointer`}
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs font-medium text-slate-400">
                        {future.indexLabel}. CAREER PATHWAY
                      </span>
                      <span className={`text-xs font-semibold ${accent.text}`}>
                        Simulate Future →
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-bold text-white transition-colors group-hover:text-white">
                        {future.role}
                      </h3>
                      <p className={`mt-2 text-sm font-medium ${accent.text}`}>
                        “{future.mainQuestion}”
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                        {future.focusStatement}
                      </p>
                    </div>

                    <div className="space-y-3.5 border-t border-slate-800/80 pt-5 text-sm">
                      {future.pillars.map((pillar) => (
                        <div key={pillar.index}>
                          <p className="text-xs font-semibold text-slate-400">
                            {pillar.index}. {pillar.label}
                          </p>
                          <p className="mt-0.5 leading-relaxed text-slate-200">
                            {pillar.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4 text-sm font-semibold text-slate-100">
                    <span>Simulate {future.role}</span>
                    <ArrowRight
                      className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 ${accent.text}`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. The Problem Section (Career Uncertainty -> Career Clarity) */}
      <section id="the-problem" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-wider text-blue-300">
                The CareerOS Problem · From Confusion to Clarity
              </p>
              <h2
                className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{textWrap: 'balance'}}
              >
                Your Career Doesn’t Have to Be a Guess
              </h2>
              <p className="text-base leading-relaxed text-slate-300">
                Most students are asked to pick a career before they ever see what that path demands from their actual starting point. Explore what your career could become before you choose.
              </p>
            </div>

            {/* Interactive Confusion-to-Clarity Flow Breakdown */}
            <div className="glass-surface rounded-2xl border border-slate-800 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Sparkles className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  <span>From Career Confusion to Actionable Clarity</span>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {activeStage.clarityStatus}
                </span>
              </div>

              {/* Segmented Stage Selector */}
              <div
                role="tablist"
                aria-label="Career clarity progression stages"
                className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-950/80 p-1.5"
              >
                {CLARITY_STAGES.map((stage) => {
                  const selected = stage.id === activeStageId;
                  return (
                    <button
                      key={stage.id}
                      ref={(el) => {
                        stageTabRefs.current[stage.id] = el;
                      }}
                      id={`clarity-tab-${stage.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`clarity-panel-${stage.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveStageId(stage.id)}
                      onKeyDown={(e) =>
                        handleTabListKeyDown(
                          e,
                          stageIds,
                          activeStage.id,
                          setActiveStageId,
                          stageTabRefs.current
                        )
                      }
                      className={`rounded-lg px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                        selected
                          ? 'bg-cyan-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                      }`}
                    >
                      {stage.step}
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                id={`clarity-panel-${activeStage.id}`}
                aria-labelledby={`clarity-tab-${activeStage.id}`}
                tabIndex={0}
                className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {/* Progress Bar Showing Shift Toward Clarity */}
                <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                    <span>Decision Readiness</span>
                    <span>{activeStage.progressPct}% Simulated Clarity</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Simulated career decision readiness"
                    aria-valuenow={activeStage.progressPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-900"
                  >
                    <div
                      className="bg-gradient-to-r from-purple-500 via-blue-400 to-cyan-400 transition-all duration-300"
                      style={{width: `${activeStage.progressPct}%`}}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>1 Student Profile</span>
                    <span>Simulated Path → Roadmap → Next Action</span>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-800/80 pt-4">
                  <p className="text-sm font-semibold text-white">{activeStage.label}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {activeStage.summary}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
              <ResilientImage
                src={PORTAL_DOORWAYS_IMAGE}
                alt="Three luminous dimensional career doorways inside a dark futuristic portal representing parallel career possibilities"
                fallbackTitle="Three Parallel Career Futures"
                accent="purple"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#050814]/90 via-[#050814]/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-200">
                  <span>1 Student Profile</span>
                  <span aria-hidden="true">·</span>
                  <span>3 Possible Career Futures</span>
                  <span aria-hidden="true">·</span>
                  <span>Compare Before Choosing</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Six Career Decision Friction Points Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAREER_FRICTION_POINTS.map((point) => (
            <div
              key={point.index}
              className="glass-surface rounded-2xl border border-slate-800/85 p-6"
            >
              <p className="font-mono text-xs text-cyan-400 tabular-nums">{point.index}.</p>
              <h3 className="mt-2 font-display text-lg font-semibold text-white">
                {point.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{point.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. How CareerOS Works */}
      <section
        id="how-it-works"
        className="border-t border-slate-800/70 bg-[#070B1A]/70 py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium tracking-wider text-cyan-300">
                AI-Powered Career OS · From Confusion to Clarity
              </p>
              <h2
                className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{textWrap: 'balance'}}
              >
                How CareerOS Works
              </h2>
              <p className="text-base leading-relaxed text-slate-300">
                Explore, compare, and choose with confidence—by simulating how each career path unfolds from your skills, interests, and goals.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onChoosePerspective()}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <span>Explore Your Future</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_CAREER_OS.map((card, index) => (
              <div
                key={card.index}
                className="glass-surface flex flex-col justify-between rounded-2xl border border-slate-800/90 p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-cyan-400 tabular-nums">
                      {card.index}.
                    </span>
                    {index === 0 ? (
                      <Compass className="h-5 w-5 text-blue-400" aria-hidden="true" />
                    ) : index === 1 ? (
                      <Layers className="h-5 w-5 text-purple-400" aria-hidden="true" />
                    ) : (
                      <Route className="h-5 w-5 text-cyan-400" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-white">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/70 bg-[#050814] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-sm text-slate-400 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-white">CareerOS</span>
            <span aria-hidden="true">·</span>
            <span>Parallel Career Reality Simulator</span>
          </div>
          <p className="text-xs text-slate-400">
            From career confusion to career clarity. Decision-support career simulation—not a deterministic prediction.
          </p>
        </div>
      </footer>
    </div>
  );
}

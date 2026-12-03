import {useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Compass,
  FolderGit2,
  GitBranch,
  Layers,
  RefreshCw,
  Route,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {handleTabListKeyDown} from '../utils/a11y';
import {
  buildTimelineSnapshot,
  computeScenarioDiff,
  DAY_30_OPTIONS,
  DAY_60_OPTIONS,
  DAY_90_OPTIONS,
  evaluateDay30Decision,
  evaluateDay60Decision,
  evaluateDay90Decision,
  getDecisionOptionTitle,
  isBranchComplete,
  suggestContrastSelection,
  SYSTEMS_SIMULATION_STAGES,
} from '../data/systemsEngineerBranches';
import {ACCENT_STYLES, type PerspectiveId} from '../data/perspectives';
import type {
  Day30ChoiceId,
  Day60ChoiceId,
  Day90ChoiceId,
  SimulatedCareerFuture,
  StudentCareerProfile,
  SystemsBranchSelection,
  SystemsSimulationStageId,
  SystemsTimelineSnapshot,
} from '../types/careerSimulation';

interface SystemsEngineerBranchingSimulationProps {
  profile: StudentCareerProfile;
  normalizedSkills: string[];
  normalizedInterests: string[];
  normalizedGoal: string;
  projection: SimulatedCareerFuture;
  onEditProfile: () => void;
  onExploreParallelFuture: (careerId: PerspectiveId) => void;
  otherFutures: {
    id: PerspectiveId;
    role: string;
    accent: 'blue' | 'purple' | 'cyan';
    alreadySimulated: boolean;
    exploreLabel: string;
  }[];
  isSimulating: boolean;
  onRetryLiveAi?: () => void;
}

function makeScenarioLabel(
  index: number,
  selection: {day30: Day30ChoiceId; day60: Day60ChoiceId; day90: Day90ChoiceId}
): string {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const tag = letters[index] ?? `#${index + 1}`;
  return `Timeline ${tag}: ${getDecisionOptionTitle(selection.day90)}`;
}

export function SystemsEngineerBranchingSimulation({
  profile,
  normalizedSkills,
  normalizedInterests,
  normalizedGoal,
  projection,
  onEditProfile,
  onExploreParallelFuture,
  otherFutures,
  isSimulating,
  onRetryLiveAi,
}: SystemsEngineerBranchingSimulationProps) {
  const accent = ACCENT_STYLES.blue;
  const shouldReduceMotion = useReducedMotion();

  const [activeStage, setActiveStage] =
    useState<SystemsSimulationStageId>('starting-reality');
  const [focusedDecisionDay, setFocusedDecisionDay] = useState<30 | 60 | 90>(30);
  const forkTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const forkDayIds = ['30', '60', '90'] as const;

  const [selection, setSelection] = useState<SystemsBranchSelection>({
    day30: null,
    day60: null,
    day90: null,
  });

  const [savedScenarios, setSavedScenarios] = useState<SystemsTimelineSnapshot[]>([]);
  const [compareScenarioAId, setCompareScenarioAId] = useState<string | null>(null);
  const [compareScenarioBId, setCompareScenarioBId] = useState<string | null>(null);

  // Reset branch selections cleanly if the underlying Gemini projection is regenerated for an edited profile
  useEffect(() => {
    setSelection({day30: null, day60: null, day90: null});
    setSavedScenarios([]);
    setCompareScenarioAId(null);
    setCompareScenarioBId(null);
    setFocusedDecisionDay(30);
  }, [projection]);

  const day30Outcome = useMemo(() => {
    if (!selection.day30) return null;
    return evaluateDay30Decision(selection.day30, profile, projection);
  }, [selection.day30, profile, projection]);

  const day60Outcome = useMemo(() => {
    if (!selection.day30 || !selection.day60) return null;
    return evaluateDay60Decision(selection.day60, selection.day30, profile, projection);
  }, [selection.day30, selection.day60, profile, projection]);

  const day90Outcome = useMemo(() => {
    if (!selection.day30 || !selection.day60 || !selection.day90) return null;
    return evaluateDay90Decision(
      selection.day90,
      selection.day30,
      selection.day60,
      profile,
      projection
    );
  }, [selection.day30, selection.day60, selection.day90, profile, projection]);

  // Persist completed branch snapshots cleanly while preserving all prior explored branches
  const recordCompletedBranch = (completed: {
    day30: Day30ChoiceId;
    day60: Day60ChoiceId;
    day90: Day90ChoiceId;
  }) => {
    const id = `${completed.day30}__${completed.day60}__${completed.day90}`;
    const existing = savedScenarios.find((s) => s.id === id);
    if (existing) {
      setCompareScenarioBId((currB) =>
        currB && currB !== compareScenarioAId ? currB : existing.id
      );
      return;
    }

    const nextSnapshot = buildTimelineSnapshot(
      completed,
      profile,
      projection,
      makeScenarioLabel(savedScenarios.length, completed)
    );
    const updated = [...savedScenarios, nextSnapshot].slice(-6);
    setSavedScenarios(updated);

    if (updated.length === 1) {
      setCompareScenarioAId(updated[0].id);
    } else if (updated.length >= 2) {
      setCompareScenarioAId((currA) => currA ?? updated[0].id);
      setCompareScenarioBId(nextSnapshot.id);
    }
  };

  const handleSelectDay30 = (choice: Day30ChoiceId) => {
    const next: SystemsBranchSelection = {
      day30: choice,
      day60: selection.day60,
      day90: selection.day90,
    };
    setSelection(next);
    if (isBranchComplete(next)) {
      recordCompletedBranch(next);
    }
    setFocusedDecisionDay(30);
  };

  const handleSelectDay60 = (choice: Day60ChoiceId) => {
    if (!selection.day30) return;
    const next: SystemsBranchSelection = {
      day30: selection.day30,
      day60: choice,
      day90: selection.day90,
    };
    setSelection(next);
    if (isBranchComplete(next)) {
      recordCompletedBranch(next);
    }
    setFocusedDecisionDay(60);
  };

  const handleSelectDay90 = (choice: Day90ChoiceId) => {
    if (!selection.day30 || !selection.day60) return;
    const completed = {
      day30: selection.day30,
      day60: selection.day60,
      day90: choice,
    };
    setSelection(completed);
    setFocusedDecisionDay(90);
    recordCompletedBranch(completed);
  };

  const activeCompleteSnapshot = useMemo(() => {
    if (!isBranchComplete(selection)) return null;
    const id = `${selection.day30}__${selection.day60}__${selection.day90}`;
    return (
      savedScenarios.find((s) => s.id === id) ??
      buildTimelineSnapshot(selection, profile, projection, 'Active Simulation Branch')
    );
  }, [selection, savedScenarios, profile, projection]);

  const handleSpawnContrastBranch = () => {
    const baseSelection = isBranchComplete(selection)
      ? selection
      : savedScenarios[0]?.selection ?? {
          day30: 'linux' as Day30ChoiceId,
          day60: 'deploy-app' as Day60ChoiceId,
          day90: 'infrastructure' as Day90ChoiceId,
        };
    const contrast = suggestContrastSelection(baseSelection);
    setSelection(contrast);
    recordCompletedBranch(contrast);
    setActiveStage('alternate-comparison');
  };

  const handleRevisitDecisionPoint = (day: 30 | 60 | 90) => {
    setFocusedDecisionDay(day);
    setActiveStage('decision-points');
  };

  const scenarioA =
    savedScenarios.find((s) => s.id === compareScenarioAId) ?? savedScenarios[0] ?? null;
  const scenarioB =
    savedScenarios.find((s) => s.id === compareScenarioBId && s.id !== scenarioA?.id) ??
    savedScenarios.find((s) => s.id !== scenarioA?.id) ??
    null;

  const scenarioDiff = useMemo(() => {
    if (!scenarioA || !scenarioB) return null;
    return computeScenarioDiff(scenarioA, scenarioB);
  }, [scenarioA, scenarioB]);

  const decisionsCompletedCount =
    (selection.day30 ? 1 : 0) + (selection.day60 ? 1 : 0) + (selection.day90 ? 1 : 0);

  const stageIndex = SYSTEMS_SIMULATION_STAGES.findIndex((s) => s.id === activeStage);

  const goNextStage = () => {
    const next = SYSTEMS_SIMULATION_STAGES[stageIndex + 1];
    if (next) setActiveStage(next.id);
  };

  return (
    <motion.section
      aria-label="Systems Engineer interactive branching simulation"
      initial={shouldReduceMotion ? false : {opacity: 0, y: 12}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: shouldReduceMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1]}}
      className="mt-8 glass-surface rounded-2xl border border-blue-500/40 p-6 sm:p-8"
    >
      {/* Top Simulation Identity Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.16em]">
            <span className={projection.isDemo ? 'text-amber-300' : 'text-blue-400'}>
              {projection.isDemo
                ? 'DEMO MODE · SAMPLE SIMULATION'
                : 'CAREEROS · PARALLEL CAREER REALITY SIMULATOR'}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-200">SYSTEMS ENGINEER</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-400 tabular-nums">
              STAGE {SYSTEMS_SIMULATION_STAGES[stageIndex]?.index ?? '01'} OF 07
            </span>
          </div>
          <h2
            className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            {projection.whatIfHeadline}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
            Explore how your real starting profile could branch across Day 30, Day 60, and Day 90 decisions—compare alternate paths, inspect trade-offs, and take away a concrete real-world roadmap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-blue-400/60 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit Starting Profile</span>
          </button>
        </div>
      </div>

      {projection.isDemo && (
        <div
          role="status"
          className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-3.5 text-xs text-amber-100"
        >
          <div className="flex items-start gap-2.5 max-w-3xl">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="font-mono text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                DEMO MODE · Sample Simulation (Not Live Gemini or Guaranteed Outcome)
              </p>
              <p className="leading-relaxed text-amber-100/90">
                Live Gemini AI generation is temporarily unavailable due to API quota limits. This interactive Day 30/60/90 simulation provides structured sample guidance tailored locally to your skills, interests, level, and weekly hours.
              </p>
            </div>
          </div>
          {onRetryLiveAi && (
            <button
              type="button"
              onClick={onRetryLiveAi}
              disabled={isSimulating}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/25 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry Live AI</span>
            </button>
          )}
        </div>
      )}

      {/* 7-Stage Interactive Pipeline Navigator */}
      <nav
        aria-label="Systems Engineer simulation stages"
        className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7"
      >
        {SYSTEMS_SIMULATION_STAGES.map((stage, idx) => {
          const isActive = stage.id === activeStage;
          const isCompleted =
            idx < 4
              ? idx < stageIndex
              : stage.id === 'decision-points'
                ? decisionsCompletedCount === 3
                : stage.id === 'alternate-comparison'
                  ? savedScenarios.length >= 2
                  : Boolean(activeCompleteSnapshot) && stageIndex === 6;

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveStage(stage.id)}
              aria-current={isActive ? 'step' : undefined}
              className={`group flex flex-col justify-between rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer ${
                isActive
                  ? 'border-blue-400/75 bg-blue-500/15 text-white'
                  : isCompleted
                    ? 'border-sky-500/35 bg-slate-950/65 text-slate-200 hover:border-blue-400/50'
                    : 'border-slate-800/85 bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`font-mono text-[10px] font-semibold tabular-nums ${
                    isActive
                      ? 'text-blue-300'
                      : isCompleted
                        ? 'text-cyan-300'
                        : 'text-slate-400'
                  }`}
                >
                  {stage.index}
                </span>
                {isCompleted && !isActive && (
                  <Check className="h-3 w-3 text-cyan-400" aria-hidden="true" />
                )}
              </div>
              <span className="mt-1.5 text-xs font-semibold leading-tight">
                {stage.shortTitle}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Persistent Compact Timeline Strip (Always Keeps Starting Profile + Active Branch Visible) */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/85 bg-slate-950/65 px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-slate-300">
          <span className="font-mono text-[11px] font-semibold text-cyan-300">
            REAL BASELINE:
          </span>
          <span className="font-medium text-white tabular-nums">
            {profile.level} · {profile.weeklyHours}/wk
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="text-slate-300">
            {normalizedSkills.length > 0
              ? normalizedSkills.slice(0, 3).join(', ')
              : 'Starting from scratch'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
          <button
            type="button"
            onClick={() => handleRevisitDecisionPoint(30)}
            className={`transition-colors cursor-pointer ${
              selection.day30 ? 'text-blue-300 hover:text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            D30: {selection.day30 ? getDecisionOptionTitle(selection.day30) : 'Unselected'}
          </button>
          <span className="text-slate-700" aria-hidden="true">→</span>
          <button
            type="button"
            onClick={() => handleRevisitDecisionPoint(60)}
            className={`transition-colors cursor-pointer ${
              selection.day60 ? 'text-sky-300 hover:text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            D60: {selection.day60 ? getDecisionOptionTitle(selection.day60) : 'Locked/Pending'}
          </button>
          <span className="text-slate-700" aria-hidden="true">→</span>
          <button
            type="button"
            onClick={() => handleRevisitDecisionPoint(90)}
            className={`transition-colors cursor-pointer ${
              selection.day90 ? 'text-cyan-300 hover:text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            D90: {selection.day90 ? getDecisionOptionTitle(selection.day90) : 'Locked/Pending'}
          </button>
        </div>
      </div>

      {/* Stage Content Body */}
      <div className="mt-7">
        <AnimatePresence mode="wait">
          {/* STAGE 01: YOUR STARTING REALITY */}
          {activeStage === 'starting-reality' && (
            <motion.div
              key="stage-starting-reality"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.2}}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-[0.16em] text-cyan-300">
                    STAGE 01 · YOUR STARTING REALITY (ACTUAL BASELINE)
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                    Where You Actually Stand Today
                  </h3>
                </div>
                <span className="text-xs text-slate-400">
                  Real inputs preserved across all simulated branches
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-5 lg:col-span-5">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.15em] text-blue-300">
                    CONFIRMED STUDENT PROFILE
                  </p>
                  <dl className="mt-4 space-y-3.5 text-sm">
                    <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/70 pb-2.5">
                      <dt className="text-xs text-slate-400">Experience Level</dt>
                      <dd className="font-semibold text-white">{profile.level}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/70 pb-2.5">
                      <dt className="text-xs text-slate-400">Weekly Capacity</dt>
                      <dd className="font-semibold text-white tabular-nums">
                        {profile.weeklyHours} / week
                      </dd>
                    </div>
                    <div className="border-b border-slate-800/70 pb-2.5">
                      <dt className="text-xs text-slate-400">Real Starting Skills</dt>
                      <dd className="mt-1 text-slate-100">
                        {normalizedSkills.length > 0
                          ? normalizedSkills.join(' · ')
                          : 'Starting from scratch (no prior technical skills listed)'}
                      </dd>
                    </div>
                    <div className="border-b border-slate-800/70 pb-2.5">
                      <dt className="text-xs text-slate-400">Interests</dt>
                      <dd className="mt-1 text-slate-200">
                        {normalizedInterests.length > 0
                          ? normalizedInterests.join(' · ')
                          : 'Exploring general systems problem-solving'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Stated Career Goal</dt>
                      <dd className="mt-1 text-slate-100">
                        {normalizedGoal || 'Explore whether Systems Engineering fits'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-5 lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[11px] font-semibold tracking-[0.15em] text-cyan-300">
                      CURRENT POSITION ASSESSMENT
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                      {projection.currentPosition.summary}
                    </p>

                    <div className="mt-5 border-t border-slate-800/75 pt-4">
                      <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-400">
                        ACTUAL TRANSFERABLE ASSETS YOU ALREADY HAVE
                      </p>
                      <ul className="mt-3 space-y-2.5 text-sm text-slate-200">
                        {projection.currentPosition.existingAssets.map((asset, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="font-mono text-xs text-cyan-400 tabular-nums">
                              0{idx + 1}.
                            </span>
                            <span>{asset}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="mt-5 border-t border-slate-800/75 pt-3.5 text-xs text-slate-400">
                    Nothing below this stage is claimed as completed work—the upcoming simulation lets you test hypothetical paths forward from this exact baseline.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={goNextStage}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 ${accent.button} whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <span>NEXT: WHY THIS FUTURE?</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STAGE 02: WHY THIS FUTURE? */}
          {activeStage === 'why-this-future' && (
            <motion.div
              key="stage-why-this-future"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.2}}
              className="space-y-6"
            >
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.16em] text-blue-300">
                  STAGE 02 · WHY THIS FUTURE?
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                  How Your Profile Connects to Systems Engineering
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:text-base">
                  {projection.personalizedFitSummary}
                </p>
              </div>

              {/* Preserved Why This Path reasoning links */}
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {projection.whyThisPath.map((reason, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-4 space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-blue-400 tabular-nums">
                        SIGNAL 0{idx + 1}
                      </span>
                      <span className="text-xs font-medium text-slate-400">
                        {reason.profileSignal}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">
                      <span className="font-semibold text-slate-100">Career alignment: </span>
                      {reason.careerAlignment}
                    </p>
                    <p className="border-t border-slate-800/70 pt-2 text-xs font-medium leading-relaxed text-cyan-200/95">
                      {reason.conclusion}
                    </p>
                  </div>
                ))}
              </div>

              {/* Preserved First Project & Opportunities */}
              <div className="grid grid-cols-1 gap-5 border-t border-slate-800/80 pt-6 lg:grid-cols-12">
                <div className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-5 lg:col-span-5">
                  <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] text-blue-300">
                    <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>RECOMMENDED ANCHOR PROJECT</span>
                  </p>
                  <p className="mt-2.5 font-display text-lg font-bold text-white">
                    {projection.firstProject.title}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {projection.firstProject.description}
                  </p>
                  <p className="mt-3 border-t border-slate-800/75 pt-3 text-xs text-cyan-300">
                    Proof Outcome: {projection.firstProject.proofOutcome}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-5 lg:col-span-7">
                  <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] text-cyan-300">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>RELEVANT EARLY OPPORTUNITIES</span>
                  </p>
                  <div className="mt-3 space-y-3">
                    {projection.opportunities.map((opp, idx) => (
                      <div
                        key={`${opp.title}-${idx}`}
                        className="rounded-lg border border-slate-800/75 bg-slate-900/45 p-3.5"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="font-display text-sm font-semibold text-white">
                            {opp.title}
                          </p>
                          <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                            {opp.category}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {opp.fitReason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStage('starting-reality')}
                  className="rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  Back: Starting Reality
                </button>
                <button
                  type="button"
                  onClick={goNextStage}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 ${accent.button} whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <span>NEXT: YOUR SKILL GAP MAP</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STAGE 03: YOUR SKILL GAP MAP */}
          {activeStage === 'skill-gap-map' && (
            <motion.div
              key="stage-skill-gap-map"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.2}}
              className="space-y-6"
            >
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.16em] text-blue-300">
                  STAGE 03 · YOUR SKILL GAP MAP
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                  Bridging Current Capabilities to Systems Readiness
                </h3>
                <p className="mt-1.5 text-sm text-slate-300">
                  These are the real-world gaps identified from your baseline profile, paired with the recommended learning sequence.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Skill Gaps */}
                <div className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-5 lg:col-span-7">
                  <p className="font-mono text-xs font-semibold tracking-[0.14em] text-blue-300">
                    IDENTIFIED REAL-WORLD SKILL GAPS
                  </p>
                  <div className="mt-3.5 space-y-3">
                    {projection.skillGaps.map((gap, idx) => (
                      <div
                        key={`${gap.skill}-${idx}`}
                        className="rounded-lg border border-slate-800/75 bg-slate-900/45 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-display text-sm font-semibold text-white">
                            <span className="mr-2 font-mono text-xs text-blue-400 tabular-nums">
                              0{idx + 1}.
                            </span>
                            {gap.skill}
                          </p>
                          <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                            {gap.priority} Priority
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          {gap.whyItMatters}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ordered Learning Path */}
                <div className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-5 lg:col-span-5">
                  <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] text-cyan-300">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>FOUNDATIONAL LEARNING SEQUENCE</span>
                  </p>
                  <ol className="mt-3.5 space-y-3">
                    {(
                      [
                        {label: '01 · LEARN FIRST', step: projection.learningPath.first},
                        {label: '02 · LEARN SECOND', step: projection.learningPath.second},
                        {label: '03 · LEARN THIRD', step: projection.learningPath.third},
                      ] as const
                    ).map((entry) => (
                      <li
                        key={entry.label}
                        className="rounded-lg border border-slate-800/75 bg-slate-900/45 p-3.5"
                      >
                        <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-blue-300">
                          {entry.label}
                        </p>
                        <p className="mt-1 font-display text-sm font-semibold text-white">
                          {entry.step.topic}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {entry.step.reason}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStage('why-this-future')}
                  className="rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  Back: Why This Future
                </button>
                <button
                  type="button"
                  onClick={goNextStage}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 ${accent.button} whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <span>NEXT: ENTER THE SIMULATION</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STAGE 04: ENTER THE SIMULATION */}
          {activeStage === 'enter-simulation' && (
            <motion.div
              key="stage-enter-simulation"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.2}}
              className="space-y-6"
            >
              <div className="rounded-2xl border border-blue-500/40 bg-blue-950/25 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-blue-300">
                    <GitBranch className="h-4 w-4" aria-hidden="true" />
                    <span>STAGE 04 · ENTER THE BRANCHING SIMULATION</span>
                  </p>
                  <span className="font-mono text-xs text-cyan-300">
                    3 FORKS · HYPOTHETICAL SCENARIO LAB
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                  Test Three Pivotal Choices Across a 90-Day Systems Trajectory
                </h3>
                <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
                  Instead of reading a single static plan, step inside three branching engineering forks starting from your {profile.level} baseline ({profile.weeklyHours}/wk). Each choice changes your simulated skills, trade-offs, and next challenge—and you can always branch backward to compare alternate career futures.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-slate-800/85 bg-slate-950/75 p-4">
                    <p className="font-mono text-xs font-semibold text-blue-300 tabular-nums">
                      FORK 01 · DAY 30
                    </p>
                    <p className="mt-1.5 font-display text-base font-bold text-white">
                      Core Technical Foundation
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Choose between Linux & Shell Automation, Networking Diagnostics, or Backend Development.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800/85 bg-slate-950/75 p-4">
                    <p className="font-mono text-xs font-semibold text-sky-300 tabular-nums">
                      FORK 02 · DAY 60
                    </p>
                    <p className="mt-1.5 font-display text-base font-bold text-white">
                      Execution & Proof Artifact
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Choose between Building a Resilient API, Deploying an App, or Contributing to Open Source.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800/85 bg-slate-950/75 p-4">
                    <p className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
                      FORK 03 · DAY 90
                    </p>
                    <p className="mt-1.5 font-display text-base font-bold text-white">
                      Specialization Trajectory
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Choose between Infrastructure, Backend Systems, or Cloud Specialization.
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-xs leading-relaxed text-amber-100/90">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                  <p>
                    <span className="font-semibold text-amber-200">Simulation Integrity Rule: </span>
                    Everything inside Day 30, Day 60, and Day 90 represents a hypothetical simulated scenario to help you explore trade-offs. Skills and milestones unlocked inside the simulation are projected outcomes—not real-world work completed yet.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveStage('skill-gap-map')}
                    className="rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
                  >
                    Back: Skill Gap Map
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFocusedDecisionDay(30);
                      setActiveStage('decision-points');
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 ${accent.button} whitespace-nowrap shrink-0 cursor-pointer`}
                  >
                    <span>BEGIN DAY 30 DECISION</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STAGE 05: INTERACTIVE DECISION POINTS */}
          {activeStage === 'decision-points' && (
            <motion.div
              key="stage-decision-points"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.2}}
              className="space-y-7"
            >
              {/* Header + Progress Indicator */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-[0.16em] text-blue-300">
                    STAGE 05 · INTERACTIVE DECISION POINTS (HYPOTHETICAL SCENARIO)
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                    Shape Your Simulated 90-Day Systems Path
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
                  {decisionsCompletedCount} / 3 FORKS SELECTED
                </span>
              </div>

              {/* Interactive Branching Timeline Node Selector */}
              <div
                role="tablist"
                aria-label="Simulation decision timeline nodes"
                className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {(
                  [
                    {
                      day: 30 as const,
                      title: 'Day 30 Fork',
                      subtitle: 'Foundation Focus',
                      chosen: selection.day30 ? getDecisionOptionTitle(selection.day30) : null,
                      unlocked: true,
                    },
                    {
                      day: 60 as const,
                      title: 'Day 60 Fork',
                      subtitle: 'Execution & Proof',
                      chosen: selection.day60 ? getDecisionOptionTitle(selection.day60) : null,
                      unlocked: Boolean(selection.day30),
                    },
                    {
                      day: 90 as const,
                      title: 'Day 90 Fork',
                      subtitle: 'Specialization',
                      chosen: selection.day90 ? getDecisionOptionTitle(selection.day90) : null,
                      unlocked: Boolean(selection.day30 && selection.day60),
                    },
                  ] as const
                ).map((node) => {
                  const isFocused = focusedDecisionDay === node.day;
                  const dayKey = String(node.day) as (typeof forkDayIds)[number];
                  return (
                    <button
                      key={node.day}
                      ref={(el) => {
                        forkTabRefs.current[dayKey] = el;
                      }}
                      id={`fork-tab-${node.day}`}
                      type="button"
                      role="tab"
                      aria-selected={isFocused}
                      aria-controls={`fork-panel-${node.day}`}
                      tabIndex={isFocused && node.unlocked ? 0 : -1}
                      disabled={!node.unlocked}
                      onClick={() => setFocusedDecisionDay(node.day)}
                      onKeyDown={(e) =>
                        handleTabListKeyDown(
                          e,
                          forkDayIds,
                          String(focusedDecisionDay) as (typeof forkDayIds)[number],
                          (nextDay) => setFocusedDecisionDay(Number(nextDay) as 30 | 60 | 90),
                          forkTabRefs.current,
                          (d) =>
                            (d === '60' && !selection.day30) ||
                            (d === '90' && (!selection.day30 || !selection.day60))
                        )
                      }
                      className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        isFocused
                          ? 'border-blue-400/80 bg-blue-500/15'
                          : node.chosen
                            ? 'border-cyan-500/40 bg-slate-950/70 hover:border-blue-400/50'
                            : 'border-slate-800/85 bg-slate-950/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-blue-300 tabular-nums">
                          {node.title.toUpperCase()}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {node.chosen ? 'SELECTED' : node.unlocked ? 'CHOOSE NOW' : 'LOCKED'}
                        </span>
                      </div>
                      <p className="mt-1.5 font-display text-sm font-bold text-white">
                        {node.chosen ?? node.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active Decision Cards & Dynamic Consequence Panel */}
              {focusedDecisionDay === 30 && (
                <div
                  role="tabpanel"
                  id="fork-panel-30"
                  aria-labelledby="fork-tab-30"
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {DAY_30_OPTIONS.map((option) => {
                      const active = selection.day30 === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectDay30(option.id)}
                          className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                            active
                              ? 'border-blue-400 bg-blue-500/15 ring-1 ring-blue-400/50'
                              : 'border-slate-800/90 bg-slate-950/65 hover:border-blue-500/50 hover:bg-slate-900/75'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                              <span className="font-semibold text-blue-300 tabular-nums">
                                {option.code}
                              </span>
                              <span className="text-slate-400">{option.focusLabel}</span>
                            </div>
                            <h4 className="mt-2.5 font-display text-lg font-bold text-white">
                              {option.title}
                            </h4>
                            <p className="mt-2 text-xs leading-relaxed text-slate-300">
                              {option.summary}
                            </p>
                          </div>
                          <p className="mt-4 border-t border-slate-800/75 pt-3 text-[11px] font-medium text-cyan-300/90">
                            {option.intensityNote}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {day30Outcome && (
                    <ConsequenceOutcomeCard
                      outcome={day30Outcome}
                      nextButtonLabel={
                        selection.day60
                          ? 'Inspect Day 60 Adaptation →'
                          : 'Continue to Day 60 Decision →'
                      }
                      onContinue={() => setFocusedDecisionDay(60)}
                    />
                  )}
                </div>
              )}

              {focusedDecisionDay === 60 && (
                <div
                  role="tabpanel"
                  id="fork-panel-60"
                  aria-labelledby="fork-tab-60"
                  className="space-y-5"
                >
                  {selection.day30 && (
                    <p className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs text-slate-300">
                      <span className="font-mono font-semibold text-blue-300">
                        PRIOR DECISION CONTEXT:{' '}
                      </span>
                      At Day 30 you chose <strong className="text-white">{getDecisionOptionTitle(selection.day30)}</strong>. Your Day 60 outcomes and friction points adapt to that foundation.
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {DAY_60_OPTIONS.map((option) => {
                      const active = selection.day60 === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectDay60(option.id)}
                          className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                            active
                              ? 'border-blue-400 bg-blue-500/15 ring-1 ring-blue-400/50'
                              : 'border-slate-800/90 bg-slate-950/65 hover:border-blue-500/50 hover:bg-slate-900/75'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                              <span className="font-semibold text-sky-300 tabular-nums">
                                {option.code}
                              </span>
                              <span className="text-slate-400">{option.focusLabel}</span>
                            </div>
                            <h4 className="mt-2.5 font-display text-lg font-bold text-white">
                              {option.title}
                            </h4>
                            <p className="mt-2 text-xs leading-relaxed text-slate-300">
                              {option.summary}
                            </p>
                          </div>
                          <p className="mt-4 border-t border-slate-800/75 pt-3 text-[11px] font-medium text-cyan-300/90">
                            {option.intensityNote}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {day60Outcome && (
                    <ConsequenceOutcomeCard
                      outcome={day60Outcome}
                      nextButtonLabel={
                        selection.day90
                          ? 'Inspect Day 90 Specialization →'
                          : 'Continue to Day 90 Decision →'
                      }
                      onContinue={() => setFocusedDecisionDay(90)}
                    />
                  )}
                </div>
              )}

              {focusedDecisionDay === 90 && (
                <div
                  role="tabpanel"
                  id="fork-panel-90"
                  aria-labelledby="fork-tab-90"
                  className="space-y-5"
                >
                  {selection.day30 && selection.day60 && (
                    <p className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs text-slate-300">
                      <span className="font-mono font-semibold text-cyan-300">
                        CUMULATIVE PATH:{' '}
                      </span>
                      <strong className="text-white">{getDecisionOptionTitle(selection.day30)}</strong>
                      {' → '}
                      <strong className="text-white">{getDecisionOptionTitle(selection.day60)}</strong>.
                      Select your Day 90 specialization to inspect final simulated outcomes.
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {DAY_90_OPTIONS.map((option) => {
                      const active = selection.day90 === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectDay90(option.id)}
                          className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                            active
                              ? 'border-cyan-400 bg-blue-500/15 ring-1 ring-cyan-400/50'
                              : 'border-slate-800/90 bg-slate-950/65 hover:border-blue-500/50 hover:bg-slate-900/75'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                              <span className="font-semibold text-cyan-300 tabular-nums">
                                {option.code}
                              </span>
                              <span className="text-slate-400">{option.focusLabel}</span>
                            </div>
                            <h4 className="mt-2.5 font-display text-lg font-bold text-white">
                              {option.title}
                            </h4>
                            <p className="mt-2 text-xs leading-relaxed text-slate-300">
                              {option.summary}
                            </p>
                          </div>
                          <p className="mt-4 border-t border-slate-800/75 pt-3 text-[11px] font-medium text-cyan-300/90">
                            {option.intensityNote}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {day90Outcome && (
                    <ConsequenceOutcomeCard
                      outcome={day90Outcome}
                      nextButtonLabel="Open Final Summary & Roadmap →"
                      onContinue={() => setActiveStage('final-roadmap')}
                      secondaryAction={{
                        label: 'Compare Alternate Branches',
                        onClick: () => setActiveStage('alternate-comparison'),
                      }}
                    />
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* STAGE 06: ALTERNATE FUTURE COMPARISON */}
          {activeStage === 'alternate-comparison' && (
            <motion.div
              key="stage-alternate-comparison"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.2}}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-[0.16em] text-cyan-300">
                    STAGE 06 · CAREEROS ALTERNATE FUTURE COMPARISON
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                    Compare Parallel Systems Engineer Branches
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    Your real starting profile ({profile.level} · {profile.weeklyHours}/wk) remains locked and identical across every alternate branch.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleRevisitDecisionPoint(30)}
                    className="rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-blue-400/60 hover:text-white cursor-pointer"
                  >
                    Revisit Day 30
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRevisitDecisionPoint(60)}
                    className="rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-blue-400/60 hover:text-white cursor-pointer"
                  >
                    Revisit Day 60
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRevisitDecisionPoint(90)}
                    className="rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-blue-400/60 hover:text-white cursor-pointer"
                  >
                    Revisit Day 90
                  </button>
                  <button
                    type="button"
                    onClick={handleSpawnContrastBranch}
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-100 transition-colors hover:bg-cyan-500/25 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Explore Contrasting Alternate Branch</span>
                  </button>
                </div>
              </div>

              {savedScenarios.length === 0 ? (
                <div className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-6 text-center space-y-4">
                  <p className="font-display text-lg font-bold text-white">
                    No Completed Systems Branches Recorded Yet
                  </p>
                  <p className="mx-auto max-w-xl text-sm text-slate-300">
                    Complete Day 30, Day 60, and Day 90 inside Interactive Decision Points, or spawn a contrasting scenario right now to inspect how choices diverge.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveStage('decision-points')}
                      className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold ${accent.button} cursor-pointer`}
                    >
                      <span>Choose Decisions Step-by-Step</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSpawnContrastBranch}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                    >
                      <span>Generate Sample Branch</span>
                    </button>
                  </div>
                </div>
              ) : savedScenarios.length === 1 ? (
                <div className="rounded-xl border border-blue-500/35 bg-slate-950/70 p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-semibold text-blue-300">
                        1 BRANCH RECORDED · {savedScenarios[0].label.toUpperCase()}
                      </p>
                      <p className="mt-1 text-sm text-slate-200">
                        Path: {savedScenarios[0].outcomes.day30.title} → {savedScenarios[0].outcomes.day60.title} → {savedScenarios[0].outcomes.day90.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSpawnContrastBranch}
                      className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold ${accent.button} cursor-pointer`}
                    >
                      <span>Generate Alternate Branch to Compare →</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">
                    Tip: You can also click any "Revisit Day 30 / 60 / 90" button above and pick a different option to create your own custom alternate career future.
                  </p>
                </div>
              ) : (
                scenarioA &&
                scenarioB &&
                scenarioDiff && (
                  <div className="space-y-6">
                    {/* Branch Pickers */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-blue-500/40 bg-slate-950/70 p-4">
                        <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-blue-300">
                          SCENARIO A
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {savedScenarios.map((sc) => (
                            <button
                              key={`pick-a-${sc.id}`}
                              type="button"
                              onClick={() => setCompareScenarioAId(sc.id)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                scenarioA.id === sc.id
                                  ? 'border-blue-400 bg-blue-500/20 text-white'
                                  : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                              }`}
                            >
                              {sc.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-cyan-500/40 bg-slate-950/70 p-4">
                        <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-cyan-300">
                          SCENARIO B (ALTERNATE FUTURE)
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {savedScenarios.map((sc) => (
                            <button
                              key={`pick-b-${sc.id}`}
                              type="button"
                              disabled={sc.id === scenarioA.id}
                              onClick={() => setCompareScenarioBId(sc.id)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                                scenarioB.id === sc.id
                                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                                  : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                              }`}
                            >
                              {sc.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Side-by-Side Matrix */}
                    <div className="overflow-x-auto rounded-xl border border-slate-800/85 bg-slate-950/65 p-5">
                      <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
                        <caption className="sr-only">Side-by-side comparison of Systems Engineer Scenario A and Scenario B</caption>
                        <thead>
                          <tr className="border-b border-slate-800/80">
                            <th scope="col" className="w-40 py-3 pr-4 font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                              Comparison Axis
                            </th>
                            <th scope="col" className="px-4 py-3 font-display text-base font-bold text-blue-300">
                              {scenarioA.label}
                            </th>
                            <th scope="col" className="px-4 py-3 font-display text-base font-bold text-cyan-300">
                              {scenarioB.label}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/75">
                          <tr className="align-top">
                            <th scope="row" className="py-3.5 pr-4 font-mono text-xs text-slate-400 text-left font-normal">
                              Day 30 / 60 / 90 Path
                            </th>
                            <td className="px-4 py-3.5 text-slate-200">
                              {scenarioA.outcomes.day30.title} → {scenarioA.outcomes.day60.title} → {scenarioA.outcomes.day90.title}
                            </td>
                            <td className="px-4 py-3.5 text-slate-200">
                              {scenarioB.outcomes.day30.title} → {scenarioB.outcomes.day60.title} → {scenarioB.outcomes.day90.title}
                            </td>
                          </tr>
                          <tr className="align-top">
                            <th scope="row" className="py-3.5 pr-4 font-mono text-xs text-slate-400 text-left font-normal">
                              Simulated Skills (Hypothetical)
                            </th>
                            <td className="px-4 py-3.5 text-slate-200">
                              {scenarioA.simulatedSkillsDeveloped.slice(0, 6).join(' · ')}
                            </td>
                            <td className="px-4 py-3.5 text-slate-200">
                              {scenarioB.simulatedSkillsDeveloped.slice(0, 6).join(' · ')}
                            </td>
                          </tr>
                          <tr className="align-top">
                            <th scope="row" className="py-3.5 pr-4 font-mono text-xs text-slate-400 text-left font-normal">
                              Simulated Milestones
                            </th>
                            <td className="px-4 py-3.5 text-slate-200">
                              {scenarioA.outcomes.day90.simulatedProjectMilestone}
                            </td>
                            <td className="px-4 py-3.5 text-slate-200">
                              {scenarioB.outcomes.day90.simulatedProjectMilestone}
                            </td>
                          </tr>
                          <tr className="align-top">
                            <th scope="row" className="py-3.5 pr-4 font-mono text-xs text-slate-400 text-left font-normal">
                              Primary Trade-off
                            </th>
                            <td className="px-4 py-3.5 text-slate-300">
                              {scenarioA.primaryTradeoffSummary}
                            </td>
                            <td className="px-4 py-3.5 text-slate-300">
                              {scenarioB.primaryTradeoffSummary}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* What Changed Between Scenarios */}
                    <div className="rounded-xl border border-blue-500/35 bg-blue-950/20 p-5 space-y-4">
                      <p className="font-mono text-xs font-semibold tracking-[0.16em] text-blue-300">
                        WHAT CHANGED BETWEEN SCENARIO A AND SCENARIO B
                      </p>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        {scenarioDiff.decisionDifferences.map((diff) => (
                          <div
                            key={diff.day}
                            className="rounded-lg border border-slate-800/80 bg-slate-950/75 p-3.5"
                          >
                            <p className="font-mono text-[11px] font-semibold text-cyan-300 tabular-nums">
                              DAY {diff.day} · {diff.changed ? 'BRANCH DIVERGED' : 'IDENTICAL CHOICE'}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                              {diff.impactSummary}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-4 text-xs md:grid-cols-2">
                        <div>
                          <p className="font-mono text-[11px] font-semibold text-blue-300">
                            UNIQUE TO SCENARIO A
                          </p>
                          <p className="mt-1 leading-relaxed text-slate-200">
                            {scenarioDiff.uniqueSkillsToA.length > 0
                              ? scenarioDiff.uniqueSkillsToA.join(' · ')
                              : 'Overlaps closely with Scenario B skills.'}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-[11px] font-semibold text-cyan-300">
                            UNIQUE TO SCENARIO B
                          </p>
                          <p className="mt-1 leading-relaxed text-slate-200">
                            {scenarioDiff.uniqueSkillsToB.length > 0
                              ? scenarioDiff.uniqueSkillsToB.join(' · ')
                              : 'Overlaps closely with Scenario A skills.'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5 border-t border-slate-800/80 pt-3.5 text-xs leading-relaxed text-slate-300">
                        <p>
                          <span className="font-semibold text-white">Capstone & Artifact Shift: </span>
                          {scenarioDiff.projectShift}
                        </p>
                        <p>
                          <span className="font-semibold text-white">Challenge Shift: </span>
                          {scenarioDiff.challengeShift}
                        </p>
                        <p>
                          <span className="font-semibold text-white">Trajectory Shift: </span>
                          {scenarioDiff.trajectoryShift}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStage('decision-points')}
                  className="rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  Back: Interactive Decisions
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStage('final-roadmap')}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 ${accent.button} whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <span>NEXT: YOUR FINAL ROADMAP</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STAGE 07: YOUR FINAL ROADMAP (HYPOTHETICAL SUMMARY + REAL 30/60/90 ROADMAP) */}
          {activeStage === 'final-roadmap' && (
            <motion.div
              key="stage-final-roadmap"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.2}}
              className="space-y-7"
            >
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.16em] text-blue-300">
                  STAGE 07 · FINAL SIMULATION SUMMARY & REAL-WORLD ROADMAP
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                  From Simulated Trajectory to Real Next Moves
                </h3>
              </div>

              {/* Zone A: Hypothetical Simulation Summary (Explicitly Distinguished From Real Completed Work) */}
              <div className="rounded-2xl border border-blue-500/40 bg-slate-950/75 p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
                  <div>
                    <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-amber-300">
                      HYPOTHETICAL SIMULATION OUTCOMES · NOT YET COMPLETED IN REAL LIFE
                    </p>
                    <p className="mt-1 text-sm text-slate-200">
                      {activeCompleteSnapshot
                        ? `Branch inspected: ${activeCompleteSnapshot.outcomes.day30.title} → ${activeCompleteSnapshot.outcomes.day60.title} → ${activeCompleteSnapshot.outcomes.day90.title}`
                        : 'Complete Day 30, Day 60, and Day 90 inside Stage 05 to view branch-specific simulated outcomes.'}
                    </p>
                  </div>
                  {!activeCompleteSnapshot && (
                    <button
                      type="button"
                      onClick={() => setActiveStage('decision-points')}
                      className={`rounded-xl px-4 py-2 text-xs font-bold ${accent.button} cursor-pointer`}
                    >
                      Complete Branch Decisions →
                    </button>
                  )}
                </div>

                {activeCompleteSnapshot && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-800/85 bg-slate-900/45 p-4 space-y-2.5">
                      <p className="font-mono text-[11px] font-semibold text-blue-300">
                        SIMULATED SKILLS DEVELOPED (HYPOTHETICAL)
                      </p>
                      <ul className="space-y-1.5 text-xs text-slate-200">
                        {activeCompleteSnapshot.simulatedSkillsDeveloped.map((skill, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono text-blue-400 tabular-nums">
                              0{idx + 1}.
                            </span>
                            <span>{skill}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-slate-800/85 bg-slate-900/45 p-4 space-y-2.5">
                      <p className="font-mono text-[11px] font-semibold text-cyan-300">
                        PROJECTS COMPLETED IN SCENARIO (SIMULATED MILESTONES)
                      </p>
                      <ul className="space-y-2 text-xs text-slate-200">
                        {activeCompleteSnapshot.projectsCompletedInScenario.map((proj, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono text-cyan-400 tabular-nums">
                              D{(idx + 1) * 30}.
                            </span>
                            <span>{proj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-slate-800/85 bg-slate-900/45 p-4 space-y-2.5">
                      <p className="font-mono text-[11px] font-semibold text-amber-300">
                        CHALLENGES ENCOUNTERED IN SCENARIO
                      </p>
                      <ul className="space-y-2 text-xs text-slate-300">
                        {activeCompleteSnapshot.challengesEncountered.map((ch, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono text-amber-400 tabular-nums">
                              0{idx + 1}.
                            </span>
                            <span>{ch}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-slate-800/85 bg-slate-900/45 p-4 space-y-3">
                      <div>
                        <p className="font-mono text-[11px] font-semibold text-emerald-300">
                          STRENGTHS REVEALED
                        </p>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
                          {activeCompleteSnapshot.strengthsRevealed.map((item, idx) => (
                            <li key={idx}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="border-t border-slate-800/75 pt-2.5">
                        <p className="font-mono text-[11px] font-semibold text-rose-300">
                          REMAINING REAL-WORLD GAPS (STILL TO BUILD)
                        </p>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                          {activeCompleteSnapshot.remainingRealWorldGaps.map((gap, idx) => (
                            <li key={idx}>• {gap}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Zone B: Real-World Personalized 30/60/90-Day Roadmap (Preserves Original Gemini Output) */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-cyan-300">
                      <Route className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>YOUR PERSONALIZED REAL-WORLD 30 / 60 / 90-DAY ROADMAP</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Calibrated for {profile.level} level · {profile.weeklyHours}/week
                      {activeCompleteSnapshot
                        ? ` · Aligned with ${activeCompleteSnapshot.trajectoryFocus}`
                        : ''}
                      {projection.isDemo
                        ? ' · DEMO MODE sample roadmap (not live AI output or guaranteed outcome)'
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {(
                    [
                      {
                        label: 'REAL DAYS 1–30',
                        horizon: projection.roadmap.next30Days,
                        branchOverlay: day30Outcome
                          ? `Branch Focus: ${day30Outcome.title} — ${day30Outcome.simulatedProjectMilestone.replace('Simulated Milestone: ', '')}`
                          : null,
                      },
                      {
                        label: 'REAL DAYS 31–60',
                        horizon: projection.roadmap.next60Days,
                        branchOverlay: day60Outcome
                          ? `Branch Focus: ${day60Outcome.title} — ${day60Outcome.simulatedProjectMilestone.replace('Simulated Milestone: ', '')}`
                          : null,
                      },
                      {
                        label: 'REAL DAYS 61–90',
                        horizon: projection.roadmap.next90Days,
                        branchOverlay: day90Outcome
                          ? `Branch Focus: ${day90Outcome.title} — ${day90Outcome.simulatedProjectMilestone.replace('Simulated Capstone: ', '')}`
                          : null,
                      },
                    ] as const
                  ).map((col) => (
                    <div
                      key={col.label}
                      className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-4 flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-300 tabular-nums">
                          {col.label}
                        </p>
                        <p className="mt-1.5 font-display text-sm font-semibold text-white">
                          {col.horizon.focus}
                        </p>
                        <ol className="mt-3 space-y-2 border-t border-slate-800/70 pt-3">
                          {col.horizon.concreteActions.map((act, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                            >
                              <span className="font-mono text-slate-400 tabular-nums">
                                0{idx + 1}.
                              </span>
                              <span>{act}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {col.branchOverlay && (
                        <p className="border-t border-slate-800/75 pt-2.5 text-[11px] leading-relaxed text-cyan-300/95">
                          {col.branchOverlay}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Next Best Action (Real Immediate Step Today) */}
              <div className="rounded-2xl border border-blue-500/45 bg-blue-500/10 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.18em] text-blue-300">
                    <Target className="h-4 w-4" aria-hidden="true" />
                    <span>REAL-WORLD NEXT BEST ACTION (START TODAY)</span>
                  </p>
                  <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                    EST. TIME: {projection.nextBestAction.estimatedTime}
                  </span>
                </div>
                <p className="mt-2.5 font-display text-lg font-bold text-white sm:text-xl">
                  {projection.nextBestAction.action}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {projection.nextBestAction.whyNow}
                </p>
              </div>

              {/* Explore Parallel Careers Switcher */}
              <div className="border-t border-slate-800/80 pt-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-[0.16em] text-slate-200">
                    EXPLORE OTHER CAREER FUTURES
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Compare Systems Engineering against Product Design or Data Analysis using the same profile.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {otherFutures.map((other) => {
                    const otherAccent = ACCENT_STYLES[other.accent];
                    return (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => onExploreParallelFuture(other.id)}
                        disabled={isSimulating}
                        className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold tracking-[0.1em] transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 whitespace-nowrap cursor-pointer ${otherAccent.border} ${otherAccent.surfaceTint} text-white hover:bg-slate-900`}
                      >
                        <span>{other.exploreLabel}</span>
                        <span className="font-mono text-[10px] font-medium text-slate-300">
                          {other.alreadySimulated ? '(VIEW)' : '(RUN)'}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Assumptions & Simulation Scope */}
              <div className="border-t border-slate-800/80 pt-5">
                <h4 className="font-mono text-xs font-semibold tracking-[0.16em] text-slate-400">
                  ASSUMPTIONS & SIMULATION SCOPE
                </h4>
                <p className="mt-2 text-sm font-medium text-slate-200">
                  {projection.assumptionsAndDisclaimer.disclaimer}
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {projection.assumptionsAndDisclaimer.assumptions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono tabular-nums text-blue-400">0{idx + 1}.</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

interface ConsequenceOutcomeCardProps {
  outcome: ReturnType<typeof evaluateDay30Decision>;
  nextButtonLabel: string;
  onContinue: () => void;
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

function ConsequenceOutcomeCard({
  outcome,
  nextButtonLabel,
  onContinue,
  secondaryAction,
}: ConsequenceOutcomeCardProps) {
  return (
    <motion.div
      key={`outcome-${outcome.day}-${outcome.choiceId}`}
      initial={{opacity: 0, y: 8}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.22}}
      className="rounded-2xl border border-blue-500/45 bg-slate-950/80 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-cyan-300">
            {outcome.tagline.toUpperCase()}
          </p>
          <h4 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
            Simulated Outcome: {outcome.title}
          </h4>
        </div>
        <span className="font-mono text-[11px] text-amber-300/90">
          HYPOTHETICAL SCENARIO · NOT COMPLETED WORK
        </span>
      </div>

      {/* Adaptation to profile + prior choices */}
      <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-xs leading-relaxed text-slate-100 sm:text-sm">
        <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-blue-300">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>ADAPTED TO YOUR PROFILE & PRIOR DECISIONS</span>
        </span>
        <p className="mt-1.5">{outcome.adaptationContext}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Possible Consequences */}
        <div className="rounded-xl border border-slate-800/85 bg-slate-900/45 p-4 lg:col-span-6">
          <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-blue-300">
            POSSIBLE CONSEQUENCES
          </p>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
            {outcome.consequences.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-blue-400 tabular-nums">0{idx + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-slate-800/75 pt-2.5 text-xs font-medium text-cyan-300">
            {outcome.simulatedProjectMilestone}
          </p>
        </div>

        {/* Skills Gained + Tradeoffs */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-xl border border-slate-800/85 bg-slate-900/45 p-4">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-cyan-300">
              SIMULATED SKILLS GAINED (HYPOTHETICAL)
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-100">
              {outcome.skillsGained.map((skill, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-cyan-400 tabular-nums">+</span>
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800/85 bg-slate-900/45 p-4 space-y-2 text-xs leading-relaxed">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-400">
              ENGINEERING TRADE-OFFS
            </p>
            <p className="text-slate-200">
              <span className="font-semibold text-emerald-300">Gained: </span>
              {outcome.tradeoffs.gained}
            </p>
            <p className="text-slate-300">
              <span className="font-semibold text-amber-300">Cost / Risk: </span>
              {outcome.tradeoffs.costOrRisk}
            </p>
          </div>
        </div>
      </div>

      {/* Next Relevant Challenge */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
        <div className="max-w-xl flex items-start gap-2.5 text-xs leading-relaxed text-slate-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <div>
            <p className="font-semibold text-white">
              Challenge Encountered: {outcome.challengeEncountered}
            </p>
            <p className="mt-0.5 text-slate-300">{outcome.nextChallengePrompt}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className="rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {secondaryAction.label}
            </button>
          )}
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-blue-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{nextButtonLabel}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

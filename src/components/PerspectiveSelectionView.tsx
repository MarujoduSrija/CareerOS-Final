import {type Dispatch, type SetStateAction, useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Compass,
  FolderGit2,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {CAREER_FUTURES} from '../data/careerFutures';
import {createEmptyStudentProfile} from '../data/careerOsArchitecture';
import {buildDemoCareerSimulation} from '../data/careerSimulatorDemo';
import {ACCENT_STYLES, type PerspectiveId} from '../data/perspectives';
import type {
  CareerAgentMemoryState,
  SimulatedCareerFuture,
  StudentCareerProfile,
} from '../types/careerSimulation';
import {ResilientImage} from './ResilientImage';
import {StudentProfileModal} from './StudentProfileModal';
import {SystemsEngineerBranchingSimulation} from './SystemsEngineerBranchingSimulation';
import {safeFetchJson} from '../utils/safeFetchJson';

interface PerspectiveSelectionViewProps {
  selectedId: PerspectiveId;
  onSelectPerspective: (id: PerspectiveId) => void;
  onCompareNext: () => void;
  onReturnOpening: () => void;
  onOpenDashboard?: () => void;
  sharedProfile?: StudentCareerProfile;
  onChangeSharedProfile?: Dispatch<SetStateAction<StudentCareerProfile>>;
  sharedHasConfirmedProfile?: boolean;
  onConfirmSharedProfile?: (confirmed: boolean) => void;
  sharedSimulationsByFuture?: Partial<Record<PerspectiveId, SimulatedCareerFuture>>;
  onUpdateSharedSimulations?: Dispatch<
    SetStateAction<Partial<Record<PerspectiveId, SimulatedCareerFuture>>>
  >;
}

const ACCENT_TOP_BAR: Record<'blue' | 'purple' | 'cyan', string> = {
  blue: 'from-blue-400/85 via-sky-400/75 to-blue-500/30',
  purple: 'from-purple-400/85 via-violet-400/75 to-purple-500/30',
  cyan: 'from-cyan-400/85 via-teal-300/75 to-cyan-500/30',
};

const SIMULATION_STAGES = [
  {
    code: '01',
    title: 'ANALYZING YOUR PROFILE',
    detail: 'Evaluating your current level, skills, interests, goals, and weekly hours...',
  },
  {
    code: '02',
    title: 'MAPPING SKILL GAPS',
    detail: 'Comparing your starting assets against core capabilities in this career...',
  },
  {
    code: '03',
    title: 'SIMULATING CAREER PATH',
    detail: 'Designing a starter project, learning sequence, and 30/60/90-day roadmap...',
  },
  {
    code: '04',
    title: 'GENERATING YOUR NEXT MOVES',
    detail: 'Selecting your immediate next action and cross-future comparison signals...',
  },
] as const;

const PARALLEL_EXPLORE_LABELS: Record<PerspectiveId, string> = {
  'systems-engineer': 'EXPLORE SYSTEMS ENGINEERING',
  'product-designer': 'EXPLORE PRODUCT DESIGN',
  'data-analyst': 'EXPLORE DATA ANALYSIS',
};

const SIMULATION_REQUEST_TIMEOUT_MS = 30_000;

function isQuotaError(status: number, code?: string, message?: string): boolean {
  if (status === 429) return true;
  const normalizedCode = (code || '').toUpperCase();
  if (normalizedCode === 'QUOTA_EXHAUSTED' || normalizedCode === 'RESOURCE_EXHAUSTED') {
    return true;
  }
  const normalizedMsg = (message || '').toUpperCase();
  return (
    normalizedMsg.includes('RESOURCE_EXHAUSTED') ||
    normalizedMsg.includes('QUOTA') ||
    normalizedMsg.includes('RATE LIMIT') ||
    normalizedMsg.includes('429')
  );
}

function parseCustomTokens(raw: string): string[] {
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function normalizeProfileForApi(profile: StudentCareerProfile) {
  const skills = Array.from(
    new Set([...profile.skills, ...parseCustomTokens(profile.customSkillsText)])
  );
  const interests = Array.from(
    new Set([...profile.interests, ...parseCustomTokens(profile.customInterestsText)])
  );
  return {
    level: profile.level,
    skills,
    interests,
    careerGoal: profile.careerGoal.trim(),
    weeklyHours: profile.weeklyHours,
  };
}

function areProfilesEqual(a: StudentCareerProfile, b: StudentCareerProfile): boolean {
  return (
    JSON.stringify(normalizeProfileForApi(a)) ===
    JSON.stringify(normalizeProfileForApi(b))
  );
}

function isValidSimulatedCareerFuture(value: unknown): value is SimulatedCareerFuture {
  if (!value || typeof value !== 'object') return false;
  const sim = value as Record<string, unknown>;
  return (
    typeof sim.careerTitle === 'string' &&
    typeof sim.whatIfHeadline === 'string' &&
    typeof sim.personalizedFitSummary === 'string' &&
    Array.isArray(sim.whyThisPath) &&
    sim.whyThisPath.length >= 2 &&
    typeof sim.currentPosition === 'object' &&
    sim.currentPosition !== null &&
    Array.isArray(sim.skillGaps) &&
    typeof sim.firstProject === 'object' &&
    sim.firstProject !== null &&
    typeof sim.learningPath === 'object' &&
    sim.learningPath !== null &&
    Array.isArray(sim.opportunities) &&
    typeof sim.roadmap === 'object' &&
    sim.roadmap !== null &&
    typeof sim.nextBestAction === 'object' &&
    sim.nextBestAction !== null &&
    typeof sim.comparisonSummary === 'object' &&
    sim.comparisonSummary !== null &&
    typeof sim.agentContext === 'object' &&
    sim.agentContext !== null &&
    typeof sim.assumptionsAndDisclaimer === 'object' &&
    sim.assumptionsAndDisclaimer !== null
  );
}

export function PerspectiveSelectionView({
  selectedId,
  onSelectPerspective,
  onReturnOpening,
  onOpenDashboard,
  sharedProfile,
  onChangeSharedProfile,
  sharedHasConfirmedProfile,
  onConfirmSharedProfile,
  sharedSimulationsByFuture,
  onUpdateSharedSimulations,
}: PerspectiveSelectionViewProps) {
  const activeFuture =
    CAREER_FUTURES.find((f) => f.id === selectedId) ?? CAREER_FUTURES[0];
  const accent = ACCENT_STYLES[activeFuture.accent];

  // Unified Student Profile state reused across all parallel futures & Dashboard
  const [localProfile, setLocalProfile] = useState<StudentCareerProfile>(() =>
    createEmptyStudentProfile()
  );
  const profile = sharedProfile ?? localProfile;
  const setProfile = onChangeSharedProfile ?? setLocalProfile;

  const [draftProfile, setDraftProfile] = useState<StudentCareerProfile>(() =>
    profile
  );
  const [localHasConfirmedProfile, setLocalHasConfirmedProfile] = useState(false);
  const hasConfirmedProfile = sharedHasConfirmedProfile ?? localHasConfirmedProfile;
  const setHasConfirmedProfile = onConfirmSharedProfile ?? setLocalHasConfirmedProfile;

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [pendingCareerId, setPendingCareerId] = useState<PerspectiveId | null>(null);

  const [isSimulating, setIsSimulating] = useState(false);
  const [modelingStageIndex, setModelingStageIndex] = useState(0);
  const [localSimulationsByFuture, setLocalSimulationsByFuture] = useState<
    Partial<Record<PerspectiveId, SimulatedCareerFuture>>
  >({});
  const simulationsByFuture = sharedSimulationsByFuture ?? localSimulationsByFuture;
  const setSimulationsByFuture = onUpdateSharedSimulations ?? setLocalSimulationsByFuture;

  const [simulationError, setSimulationError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() =>
    Object.values(sharedSimulationsByFuture ?? {}).some((sim) => Boolean(sim?.isDemo))
  );
  const [quotaNotice, setQuotaNotice] = useState<string | null>(null);

  // Structured AI Career Agent session memory
  const [agentMemory, setAgentMemory] = useState<CareerAgentMemoryState>(() => ({
    profile,
    activeCareerId: selectedId,
    simulatedFutures: simulationsByFuture,
  }));

  const simulationAnchorRef = useRef<HTMLDivElement | null>(null);
  const stageIntervalRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isSimulatingRef = useRef(false);

  useEffect(() => {
    setSimulationError(null);
    setAgentMemory((prev) => ({
      ...prev,
      activeCareerId: activeFuture.id,
    }));
  }, [activeFuture.id]);

  useEffect(() => {
    return () => {
      if (stageIntervalRef.current) window.clearInterval(stageIntervalRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  const currentProjection = simulationsByFuture[activeFuture.id] ?? null;

  const normalizedSummary = useMemo(() => normalizeProfileForApi(profile), [profile]);

  const simulatedFuturesList = useMemo(() => {
    return CAREER_FUTURES.map((future) => ({
      future,
      simulation: simulationsByFuture[future.id] ?? null,
    })).filter(
      (
        entry
      ): entry is {
        future: (typeof CAREER_FUTURES)[number];
        simulation: SimulatedCareerFuture;
      } => entry.simulation !== null
    );
  }, [simulationsByFuture]);

  const otherFutures = useMemo(
    () => CAREER_FUTURES.filter((future) => future.id !== activeFuture.id),
    [activeFuture.id]
  );

  const scrollToSimulationSection = () => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (simulationAnchorRef.current) {
      simulationAnchorRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const runSimulationForCareer = async (
    targetCareerId: PerspectiveId,
    activeProfile: StudentCareerProfile,
    options?: {forceLive?: boolean}
  ) => {
    if (isSimulatingRef.current || isSimulating) return;

    scrollToSimulationSection();
    isSimulatingRef.current = true;
    setSimulationError(null);

    if (isDemoMode && !options?.forceLive) {
      try {
        const demoSim = buildDemoCareerSimulation(targetCareerId, activeProfile);
        const nextMap = {
          ...simulationsByFuture,
          [targetCareerId]: demoSim,
        };
        setSimulationsByFuture((prev) => ({
          ...prev,
          [targetCareerId]: demoSim,
        }));
        setAgentMemory({
          profile: activeProfile,
          activeCareerId: targetCareerId,
          simulatedFutures: nextMap,
        });
      } finally {
        isSimulatingRef.current = false;
        setIsSimulating(false);
      }
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    let didTimeout = false;
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, SIMULATION_REQUEST_TIMEOUT_MS);

    setModelingStageIndex(0);
    setIsSimulating(true);

    if (stageIntervalRef.current) window.clearInterval(stageIntervalRef.current);
    stageIntervalRef.current = window.setInterval(() => {
      setModelingStageIndex((prev) =>
        prev < SIMULATION_STAGES.length - 1 ? prev + 1 : prev
      );
    }, 1500);

    try {
      const {ok, status, data: payload} = await safeFetchJson<{
        simulation?: unknown;
        error?: string;
        message?: string;
        code?: string;
      }>('/api/simulate-career-future', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          careerId: targetCareerId,
          profile: normalizeProfileForApi(activeProfile),
        }),
        signal: controller.signal,
      });

      if (!ok || !payload.simulation) {
        const apiError =
          payload.error ||
          payload.message ||
          'Unable to generate this simulated career future.';

        if (isQuotaError(status, payload.code, apiError)) {
          const demoSim = buildDemoCareerSimulation(targetCareerId, activeProfile);
          const nextMap = {
            ...simulationsByFuture,
            [targetCareerId]: demoSim,
          };
          setIsDemoMode(true);
          setQuotaNotice(
            'Live Gemini AI generation is temporarily unavailable due to quota limits (HTTP 429). Switched to DEMO MODE · Sample Simulation tailored to your profile.'
          );
          setSimulationError(null);
          setSimulationsByFuture((prev) => ({
            ...prev,
            [targetCareerId]: demoSim,
          }));
          setAgentMemory({
            profile: activeProfile,
            activeCareerId: targetCareerId,
            simulatedFutures: nextMap,
          });
          return;
        }

        throw new Error(apiError);
      }

      if (!isValidSimulatedCareerFuture(payload.simulation)) {
        throw new Error(
          'Received an incomplete AI career simulation response. Please retry.'
        );
      }

      const validSim: SimulatedCareerFuture = {
        ...payload.simulation,
        isDemo: false,
      };
      const nextMap = {
        ...simulationsByFuture,
        [targetCareerId]: validSim,
      };

      setIsDemoMode(false);
      setQuotaNotice(null);
      setSimulationsByFuture((prev) => ({
        ...prev,
        [targetCareerId]: validSim,
      }));
      setAgentMemory({
        profile: activeProfile,
        activeCareerId: targetCareerId,
        simulatedFutures: nextMap,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (didTimeout) {
          setSimulationError(
            'The live AI simulation request timed out after 30 seconds. Retry live AI or load a sample simulation.'
          );
        }
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to run the AI career simulation.';
      if (isQuotaError(0, undefined, message)) {
        const demoSim = buildDemoCareerSimulation(targetCareerId, activeProfile);
        const nextMap = {
          ...simulationsByFuture,
          [targetCareerId]: demoSim,
        };
        setIsDemoMode(true);
        setQuotaNotice(
          'Live Gemini AI generation is temporarily unavailable due to quota limits (HTTP 429). Switched to DEMO MODE · Sample Simulation tailored to your profile.'
        );
        setSimulationError(null);
        setSimulationsByFuture((prev) => ({
          ...prev,
          [targetCareerId]: demoSim,
        }));
        setAgentMemory({
          profile: activeProfile,
          activeCareerId: targetCareerId,
          simulatedFutures: nextMap,
        });
        return;
      }
      setSimulationError(message);
    } finally {
      window.clearTimeout(timeoutId);
      if (stageIntervalRef.current) {
        window.clearInterval(stageIntervalRef.current);
        stageIntervalRef.current = null;
      }
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      isSimulatingRef.current = false;
      setIsSimulating(false);
    }
  };

  const handleRetryLiveAi = () => {
    if (isSimulatingRef.current || isSimulating) return;
    setSimulationError(null);
    void runSimulationForCareer(activeFuture.id, profile, {forceLive: true});
  };

  const handleLoadSampleDemo = () => {
    if (isSimulatingRef.current || isSimulating) return;
    const demoSim = buildDemoCareerSimulation(activeFuture.id, profile);
    const nextMap = {
      ...simulationsByFuture,
      [activeFuture.id]: demoSim,
    };
    setIsDemoMode(true);
    setQuotaNotice(
      'Running in DEMO MODE · Sample Simulation tailored locally to your profile (not live Gemini output).'
    );
    setSimulationError(null);
    setSimulationsByFuture((prev) => ({
      ...prev,
      [activeFuture.id]: demoSim,
    }));
    setAgentMemory({
      profile,
      activeCareerId: activeFuture.id,
      simulatedFutures: nextMap,
    });
  };

  const openProfileModalFor = (careerId: PerspectiveId) => {
    setDraftProfile(profile);
    setPendingCareerId(careerId);
    setIsProfileModalOpen(true);
  };

  const handleSimulateButtonClick = () => {
    if (isSimulatingRef.current || isSimulating) return;
    if (!hasConfirmedProfile) {
      openProfileModalFor(activeFuture.id);
      return;
    }
    void runSimulationForCareer(activeFuture.id, profile);
  };

  const handleConfirmProfileAndLaunch = () => {
    const targetId = pendingCareerId ?? activeFuture.id;
    const profileChanged = hasConfirmedProfile && !areProfilesEqual(profile, draftProfile);

    setProfile(draftProfile);
    setHasConfirmedProfile(true);
    setIsProfileModalOpen(false);
    setPendingCareerId(null);

    if (profileChanged) {
      setSimulationsByFuture({});
      setAgentMemory({
        profile: draftProfile,
        activeCareerId: targetId,
        simulatedFutures: {},
      });
    } else {
      setAgentMemory((prev) => ({
        ...prev,
        profile: draftProfile,
        activeCareerId: targetId,
      }));
    }

    if (targetId !== activeFuture.id) {
      onSelectPerspective(targetId);
    }

    void runSimulationForCareer(targetId, draftProfile);
  };

  const handleExploreParallelFuture = (targetId: PerspectiveId) => {
    if (isSimulatingRef.current || isSimulating) return;
    onSelectPerspective(targetId);

    if (!hasConfirmedProfile) {
      openProfileModalFor(targetId);
      return;
    }

    if (simulationsByFuture[targetId]) {
      scrollToSimulationSection();
      return;
    }

    void runSimulationForCareer(targetId, profile);
  };

  const pendingCareerOption =
    CAREER_FUTURES.find((f) => f.id === (pendingCareerId ?? activeFuture.id)) ??
    activeFuture;

  return (
    <div className="relative min-h-screen overflow-x-clip pt-24 pb-20 lg:pt-28 lg:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(59,130,246,0.16),rgba(168,85,247,0.1)_48%,transparent_80%)]"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Back to Opening / Student Dashboard Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onReturnOpening}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Opening</span>
            </button>

            {onOpenDashboard && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-500/40 bg-blue-600/15 px-4 py-2 text-sm font-medium text-blue-100 transition-colors hover:border-blue-400/70 hover:bg-blue-600/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="h-4 w-4 text-blue-300" aria-hidden="true" />
                <span>Student Dashboard</span>
              </button>
            )}
          </div>

          <p className="font-mono text-xs font-medium tracking-[0.14em] text-slate-300/90">
            YOUR SKILLS · YOUR GOALS · YOUR NEXT MOVE
          </p>
        </div>

        {/* Title & Concise CareerOS Simulation Framing */}
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs font-medium tracking-[0.18em] text-cyan-300/90">
            CAREEROS · PARALLEL CAREER REALITY SIMULATOR · 3 POSSIBLE FUTURES
          </p>
          <h1
            className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl"
            style={{textWrap: 'balance'}}
          >
            Step into a possible future
          </h1>
          <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
            Choose a career direction. The AI will simulate how your journey could unfold based on your current skills, goals, and gaps.
          </p>
        </div>

        {/* Three Horizontal Selectable Career Future Branches */}
        <div
          role="radiogroup"
          aria-label="Choose a possible career future to simulate"
          className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {CAREER_FUTURES.map((future) => {
            const isSelected = future.id === activeFuture.id;
            const cachedSim = simulationsByFuture[future.id];
            const isSimulated = Boolean(cachedSim);
            const isDemoSim = Boolean(cachedSim?.isDemo);
            const cardAccent = ACCENT_STYLES[future.accent];

            return (
              <button
                key={future.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectPerspective(future.id)}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 ${cardAccent.ring} cursor-pointer ${
                  isSelected
                    ? `${cardAccent.border} ${cardAccent.surfaceTint} ring-1 ring-white/10`
                    : 'glass-surface border-slate-800/90 hover:border-slate-600/80 hover:bg-slate-900/75'
                }`}
              >
                {/* Clean Top Accent Horizon Bar */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r transition-opacity duration-200 ${
                    ACCENT_TOP_BAR[future.accent]
                  } ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-55'}`}
                />

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-medium text-slate-400">
                      {future.indexLabel}. {future.role.toUpperCase()}
                    </span>
                    <span
                      className={`font-mono text-[11px] font-semibold tracking-wider whitespace-nowrap ${
                        isDemoSim
                          ? 'text-amber-300'
                          : isSelected
                            ? cardAccent.text
                            : isSimulated
                              ? 'text-emerald-300'
                              : 'text-slate-400 transition-colors group-hover:text-slate-200'
                      }`}
                    >
                      {isSimulated
                        ? isDemoSim
                          ? 'DEMO SAMPLE'
                          : 'SIMULATED'
                        : isSelected
                          ? 'ACTIVE FUTURE'
                          : 'EXPLORE FUTURE'}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                      {future.role}
                    </h2>
                    <p className="text-xs font-medium text-slate-400">
                      {future.focusStatement}
                    </p>
                    <p className="pt-1 text-sm text-slate-200 line-clamp-2">
                      {future.mainQuestion}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/70 pt-3.5 text-xs">
                  <span
                    className={
                      isSelected
                        ? `font-medium ${cardAccent.text}`
                        : 'text-slate-400 transition-colors group-hover:text-slate-200'
                    }
                  >
                    {isSelected
                      ? isSimulated
                        ? 'Viewing simulated pathway'
                        : 'Ready to simulate this future'
                      : isSimulated
                        ? 'Switch to view simulation'
                        : 'Select future to simulate'}
                  </span>
                  <ArrowRight
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isSelected
                        ? `${cardAccent.text} rotate-90`
                        : 'text-slate-500 group-hover:translate-x-0.5 group-hover:text-slate-200'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Lower Simulated Career Future Launch Bar */}
        <div
          id="simulated-future"
          ref={simulationAnchorRef}
          className="mt-10 scroll-mt-24 flex flex-col justify-between gap-4 border-y border-slate-800/80 py-5 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <p
              className={`font-mono text-[11px] font-semibold tracking-[0.18em] ${
                currentProjection?.isDemo ? 'text-amber-300' : accent.text
              }`}
            >
              {isSimulating
                ? `SIMULATING CAREER FUTURE · ${activeFuture.role.toUpperCase()}...`
                : currentProjection?.isDemo
                  ? `DEMO MODE · SAMPLE SIMULATION · ${activeFuture.role.toUpperCase()}`
                  : `SIMULATED CAREER FUTURE · ${activeFuture.role.toUpperCase()}`}
            </p>
            <p className="text-sm text-slate-300">
              {currentProjection
                ? currentProjection.isDemo
                  ? `Sample guidance simulation ready for ${activeFuture.role} (not live Gemini output). Switch careers, edit your profile, or retry live AI anytime.`
                  : `AI-generated projection ready for ${activeFuture.role}. Switch careers or update your profile anytime.`
                : hasConfirmedProfile
                  ? `Profile calibrated (${profile.level} · ${profile.weeklyHours}/wk). Ready to simulate ${activeFuture.role}.`
                  : 'Explore how this career path could unfold from where you are today.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            {(isDemoMode || currentProjection?.isDemo) && (
              <button
                type="button"
                onClick={handleRetryLiveAi}
                disabled={isSimulating}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/25 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry Live AI</span>
              </button>
            )}

            {hasConfirmedProfile && (
              <button
                type="button"
                onClick={() => openProfileModalFor(activeFuture.id)}
                disabled={isSimulating}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700/90 bg-slate-900/70 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit Profile</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSimulateButtonClick}
              disabled={isSimulating}
              className={`inline-flex items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 ${accent.button} ${accent.ring} whitespace-nowrap shrink-0 cursor-pointer`}
            >
              {isSimulating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              )}
              <span>
                {isSimulating
                  ? 'SIMULATING FUTURE...'
                  : currentProjection
                    ? 'RE-SIMULATE THIS FUTURE'
                    : 'SIMULATE THIS FUTURE'}
              </span>
            </button>
          </div>
        </div>

        {/* AI-Generated Career Scenario Output (4-Stage Loading / Error / Simulated Career Future) */}
        <AnimatePresence mode="wait">
          {isSimulating && (
            <motion.div
              key="career-sim-loading"
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.22}}
              className={`mt-8 glass-surface rounded-2xl border p-6 sm:p-8 ${accent.border}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Loader2 className={`h-5 w-5 animate-spin ${accent.text}`} aria-hidden="true" />
                  <div>
                    <p className={`font-mono text-[11px] font-semibold tracking-[0.18em] ${accent.text}`}>
                      AI SIMULATION ENGINE · {activeFuture.role.toUpperCase()}
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-white">
                      {SIMULATION_STAGES[modelingStageIndex].title}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-300">
                      {SIMULATION_STAGES[modelingStageIndex].detail}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  STAGE {SIMULATION_STAGES[modelingStageIndex].code} / 04
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-4">
                {SIMULATION_STAGES.map((stage, idx) => {
                  const isActive = idx === modelingStageIndex;
                  const isDone = idx < modelingStageIndex;
                  return (
                    <div
                      key={stage.code}
                      className={`rounded-xl border px-3.5 py-3 transition-colors ${
                        isActive
                          ? `${accent.border} ${accent.surfaceTint}`
                          : isDone
                            ? 'border-emerald-500/35 bg-emerald-950/20'
                            : 'border-slate-800/80 bg-slate-950/50 opacity-60'
                      }`}
                    >
                      <p
                        className={`font-mono text-[10px] font-semibold tracking-[0.14em] tabular-nums ${
                          isActive
                            ? accent.text
                            : isDone
                              ? 'text-emerald-300'
                              : 'text-slate-500'
                        }`}
                      >
                        {stage.code} · {isDone ? 'COMPLETE' : isActive ? 'ACTIVE' : 'QUEUED'}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-white">{stage.title}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                <motion.div
                  initial={{x: '-60%'}}
                  animate={{x: '100%'}}
                  transition={{duration: 1.35, repeat: Infinity, ease: 'easeInOut'}}
                  className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-cyan-400 to-violet-400"
                />
              </div>
            </motion.div>
          )}

          {!isSimulating && simulationError && (
            <motion.div
              key="career-sim-error"
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0}}
              className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-rose-500/40 bg-rose-950/25 p-6 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
                <div>
                  <p className="font-display text-base font-semibold text-white">
                    Career simulation could not complete
                  </p>
                  <p className="mt-1 text-sm text-rose-200/90">{simulationError}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={handleRetryLiveAi}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/15 px-4 py-2.5 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-500/25 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry Live AI</span>
                </button>
                <button
                  type="button"
                  onClick={handleLoadSampleDemo}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/25 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Use Sample Demo</span>
                </button>
              </div>
            </motion.div>
          )}

          {!isSimulating && currentProjection && activeFuture.id === 'systems-engineer' && (
            <SystemsEngineerBranchingSimulation
              key="career-projection-systems-branching"
              profile={profile}
              normalizedSkills={normalizedSummary.skills}
              normalizedInterests={normalizedSummary.interests}
              normalizedGoal={normalizedSummary.careerGoal}
              projection={currentProjection}
              onEditProfile={() => openProfileModalFor('systems-engineer')}
              onExploreParallelFuture={handleExploreParallelFuture}
              otherFutures={otherFutures.map((other) => ({
                id: other.id,
                role: other.role,
                accent: other.accent,
                alreadySimulated: Boolean(simulationsByFuture[other.id]),
                exploreLabel: PARALLEL_EXPLORE_LABELS[other.id],
              }))}
              isSimulating={isSimulating}
              onRetryLiveAi={handleRetryLiveAi}
            />
          )}

          {!isSimulating && currentProjection && activeFuture.id !== 'systems-engineer' && (
            <motion.section
              key={`career-projection-${activeFuture.id}`}
              aria-label={`Simulated career future for ${activeFuture.role}`}
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0}}
              transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
              className={`mt-8 glass-surface rounded-2xl border p-6 sm:p-8 ${accent.border}`}
            >
              {/* 1. Simulated Career Future Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-6">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.18em]">
                    <span className={currentProjection.isDemo ? 'text-amber-300' : accent.text}>
                      {currentProjection.isDemo
                        ? 'DEMO MODE · SAMPLE SIMULATION'
                        : 'SIMULATED CAREER FUTURE'}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-200">
                      {currentProjection.careerTitle.toUpperCase()}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400">
                      {profile.level.toUpperCase()} · {profile.weeklyHours.toUpperCase()}/WK
                    </span>
                  </div>

                  <h2
                    className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                    style={{textWrap: 'balance'}}
                  >
                    {currentProjection.whatIfHeadline}
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                    {currentProjection.personalizedFitSummary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openProfileModalFor(activeFuture.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit Profile</span>
                  </button>
                </div>
              </div>

              {currentProjection.isDemo && (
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
                        {quotaNotice ||
                          'Live Gemini AI generation is temporarily unavailable due to quota limits. This sample simulation is tailored locally to your profile as exploratory guidance.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetryLiveAi}
                    disabled={isSimulating}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/25 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry Live AI</span>
                  </button>
                </div>
              )}

              {/* 2. WHY THIS PATH? (Visible Reasoning) */}
              <div className="mt-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-slate-200">
                    <Sparkles className={`h-3.5 w-3.5 ${accent.text}`} aria-hidden="true" />
                    <span>WHY THIS PATH?</span>
                  </h3>
                  <span className="text-xs text-slate-400">
                    Connected directly from your profile inputs
                  </span>
                </div>

                <div className="mt-3.5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {currentProjection.whyThisPath.map((reason, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-4 space-y-2"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className={`font-mono text-[11px] font-semibold ${accent.text} tabular-nums`}>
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
              </div>

              {/* 3. CURRENT POSITION & SKILL GAPS */}
              <div className="mt-7 grid grid-cols-1 gap-5 border-t border-slate-800/80 pt-7 lg:grid-cols-12">
                <div className="rounded-xl border border-slate-800/85 bg-slate-950/60 p-5 lg:col-span-5">
                  <h3 className="font-mono text-xs font-semibold tracking-[0.16em] text-cyan-300">
                    CURRENT POSITION
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                    {currentProjection.currentPosition.summary}
                  </p>
                  <div className="mt-4 border-t border-slate-800/70 pt-3.5">
                    <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-400">
                      STARTING ASSETS & TRANSFERABLE STRENGTHS
                    </p>
                    <ul className="mt-2.5 space-y-2 text-sm text-slate-200">
                      {currentProjection.currentPosition.existingAssets.map((asset, idx) => (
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

                <div className="rounded-xl border border-slate-800/85 bg-slate-950/60 p-5 lg:col-span-7">
                  <h3 className="font-mono text-xs font-semibold tracking-[0.16em] text-purple-300">
                    SKILL GAPS TO CLOSE
                  </h3>
                  <div className="mt-3 space-y-3">
                    {currentProjection.skillGaps.map((gap, idx) => (
                      <div
                        key={`${gap.skill}-${idx}`}
                        className="rounded-lg border border-slate-800/75 bg-slate-900/45 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-display text-sm font-semibold text-white">
                            <span className="mr-2 font-mono text-xs text-purple-400 tabular-nums">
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
              </div>

              {/* 4. FIRST PROJECT & LEARNING PATH (1st / 2nd / 3rd) */}
              <div className="mt-7 grid grid-cols-1 gap-5 border-t border-slate-800/80 pt-7 lg:grid-cols-12">
                <div className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-5 lg:col-span-6">
                  <h3 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-blue-300">
                    <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>FIRST PROJECT TO BUILD</span>
                  </h3>
                  <p className="mt-3 font-display text-lg font-bold text-white">
                    {currentProjection.firstProject.title}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {currentProjection.firstProject.description}
                  </p>
                  <div className="mt-4 space-y-2 border-t border-slate-800/75 pt-3.5 text-xs">
                    <p className="text-slate-300">
                      <span className="font-mono font-semibold text-slate-400">
                        TARGET SKILLS:{' '}
                      </span>
                      {currentProjection.firstProject.targetSkills.join(' · ')}
                    </p>
                    <p className="text-cyan-300">
                      <span className="font-mono font-semibold text-slate-400">
                        PORTFOLIO PROOF:{' '}
                      </span>
                      {currentProjection.firstProject.proofOutcome}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-5 lg:col-span-6">
                  <h3 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-slate-200">
                    <Layers className={`h-3.5 w-3.5 ${accent.text}`} aria-hidden="true" />
                    <span>LEARNING PATH · ORDERED SEQUENCE</span>
                  </h3>
                  <ol className="mt-3.5 space-y-3">
                    {(
                      [
                        {label: '01 · LEARN FIRST', step: currentProjection.learningPath.first},
                        {label: '02 · LEARN SECOND', step: currentProjection.learningPath.second},
                        {label: '03 · LEARN THIRD', step: currentProjection.learningPath.third},
                      ] as const
                    ).map((entry) => (
                      <li
                        key={entry.label}
                        className="rounded-lg border border-slate-800/75 bg-slate-900/45 p-3.5"
                      >
                        <p className={`font-mono text-[10px] font-semibold tracking-[0.14em] ${accent.text}`}>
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

              {/* 5. OPPORTUNITIES */}
              <div className="mt-7 border-t border-slate-800/80 pt-7">
                <h3 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-slate-200">
                  <Compass className={`h-3.5 w-3.5 ${accent.text}`} aria-hidden="true" />
                  <span>OPPORTUNITIES TO TARGET</span>
                </h3>
                <div className="mt-3.5 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {currentProjection.opportunities.map((opp, idx) => (
                    <div
                      key={`${opp.title}-${idx}`}
                      className="rounded-xl border border-slate-800/85 bg-slate-950/60 p-4 space-y-2"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                          {opp.category}
                        </span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          0{idx + 1}
                        </span>
                      </div>
                      <p className="font-display text-sm font-semibold text-white">
                        {opp.title}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-300">
                        {opp.fitReason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. ESTIMATED 30 / 60 / 90-DAY ROADMAP */}
              <div className="mt-7 border-t border-slate-800/80 pt-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-mono text-xs font-semibold tracking-[0.16em] text-slate-200">
                    ESTIMATED ROADMAP · {profile.weeklyHours.toUpperCase()} PER WEEK
                  </h3>
                  <span className="text-xs text-slate-400">
                    Estimated skill progression (not a deterministic timeline)
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {(
                    [
                      {
                        label: 'NEXT 30 DAYS',
                        horizon: currentProjection.roadmap.next30Days,
                      },
                      {
                        label: 'NEXT 60 DAYS',
                        horizon: currentProjection.roadmap.next60Days,
                      },
                      {
                        label: 'NEXT 90 DAYS',
                        horizon: currentProjection.roadmap.next90Days,
                      },
                    ] as const
                  ).map((col) => (
                    <div
                      key={col.label}
                      className="rounded-xl border border-slate-800/85 bg-slate-950/65 p-4 flex flex-col justify-between"
                    >
                      <div>
                        <p className={`font-mono text-[11px] font-semibold tracking-[0.16em] tabular-nums ${accent.text}`}>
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
                              <span className="font-mono text-slate-500 tabular-nums">
                                0{idx + 1}.
                              </span>
                              <span>{act}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7. NEXT BEST ACTION */}
              <div
                className={`mt-7 rounded-2xl border p-5 sm:p-6 ${accent.border} ${accent.surfaceTint}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={`flex items-center gap-2 font-mono text-xs font-bold tracking-[0.18em] ${accent.text}`}>
                    <Target className="h-4 w-4" aria-hidden="true" />
                    <span>NEXT BEST ACTION</span>
                  </p>
                  <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                    EST. TIME: {currentProjection.nextBestAction.estimatedTime}
                  </span>
                </div>
                <p className="mt-2.5 font-display text-lg font-bold text-white sm:text-xl">
                  {currentProjection.nextBestAction.action}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {currentProjection.nextBestAction.whyNow}
                </p>
              </div>

              {/* 8. Explore Parallel Realities Switcher */}
              <div className="mt-7 border-t border-slate-800/80 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-semibold tracking-[0.16em] text-slate-200">
                      EXPLORE PARALLEL FUTURES
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Test the same profile in another CareerOS future to compare side by side.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {otherFutures.map((other) => {
                      const otherAccent = ACCENT_STYLES[other.accent];
                      const alreadySimulated = Boolean(simulationsByFuture[other.id]);
                      return (
                        <button
                          key={other.id}
                          type="button"
                          onClick={() => handleExploreParallelFuture(other.id)}
                          disabled={isSimulating}
                          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold tracking-[0.1em] transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 whitespace-nowrap cursor-pointer ${otherAccent.border} ${otherAccent.surfaceTint} text-white hover:bg-slate-900`}
                        >
                          <span>{PARALLEL_EXPLORE_LABELS[other.id]}</span>
                          <span className="font-mono text-[10px] font-medium text-slate-300">
                            {alreadySimulated ? '(VIEW)' : '(RUN)'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 9. Assumptions & Simulation Scope */}
              <div className="mt-6 border-t border-slate-800/80 pt-5">
                <h3 className="font-mono text-xs font-semibold tracking-[0.16em] text-slate-400">
                  ASSUMPTIONS & SIMULATION SCOPE
                </h3>
                <p className="mt-2 text-sm font-medium text-slate-200">
                  {currentProjection.assumptionsAndDisclaimer.disclaimer}
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {currentProjection.assumptionsAndDisclaimer.assumptions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className={`font-mono tabular-nums ${accent.text}`}>
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Side-by-Side Comparison Matrix (Shown Automatically When 2+ Futures Are Simulated) */}
        {simulatedFuturesList.length >= 2 && (
          <section
            aria-label="Side-by-side career future comparison"
            className="mt-10 glass-surface rounded-2xl border border-slate-800/90 p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-cyan-300">
                  CAREEROS · PARALLEL CAREER REALITY COMPARISON · {simulatedFuturesList.length} OF 3 SIMULATED
                  {simulatedFuturesList.some((entry) => entry.simulation.isDemo)
                    ? ' · INCLUDES DEMO MODE SAMPLE'
                    : ''}
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
                  Compare Your Simulated Futures
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Structured trade-offs generated for your exact profile ({profile.level} · {profile.weeklyHours}/wk).
                </p>
              </div>

              {simulatedFuturesList.length < 3 && (
                <div className="flex flex-wrap gap-2">
                  {CAREER_FUTURES.filter((f) => !simulationsByFuture[f.id]).map((missing) => (
                    <button
                      key={missing.id}
                      type="button"
                      disabled={isSimulating}
                      onClick={() => handleExploreParallelFuture(missing.id)}
                      className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20 disabled:opacity-50 cursor-pointer"
                    >
                      <span>+ Simulate {missing.role}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800/80">
                    <th className="w-44 py-3 pr-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                      Dimension
                    </th>
                    {simulatedFuturesList.map(({future}) => {
                      const colAccent = ACCENT_STYLES[future.accent];
                      const isCurrent = future.id === activeFuture.id;
                      return (
                        <th key={future.id} className="px-4 py-3 align-top">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`font-display text-base font-bold ${colAccent.text}`}>
                              {future.role}
                            </span>
                            {!isCurrent && (
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectPerspective(future.id);
                                  scrollToSimulationSection();
                                }}
                                className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 underline-offset-4 hover:text-white hover:underline cursor-pointer"
                              >
                                FOCUS
                              </button>
                            )}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {(
                    [
                      {label: 'Career fit', key: 'careerFit'},
                      {label: 'Skill gap', key: 'skillGap'},
                      {label: 'Learning effort', key: 'learningEffort'},
                      {label: 'Project direction', key: 'projectDirection'},
                      {label: 'Opportunity types', key: 'opportunityTypes'},
                      {label: 'Short-term action', key: 'shortTermAction'},
                      {label: 'Long-term direction', key: 'longTermDirection'},
                    ] as const
                  ).map((row) => (
                    <tr key={row.key} className="align-top">
                      <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-slate-300">
                        {row.label}
                      </td>
                      {simulatedFuturesList.map(({future, simulation}) => (
                        <td
                          key={`${future.id}-${row.key}`}
                          className="px-4 py-3.5 text-xs leading-relaxed text-slate-200 sm:text-sm"
                        >
                          {simulation.comparisonSummary[row.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Lower 2-Column Career Pathway Workspace */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFuture.id}
            initial={{opacity: 0, y: 12}}
            animate={{opacity: isSimulating ? 0.55 : 1, y: 0}}
            exit={{opacity: 0, y: -8}}
            transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
            className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12"
          >
            {/* Left Column: Career Threshold Doorway + Unified Profile Summary */}
            <div className="flex flex-col gap-6 lg:col-span-6">
              <div
                className={`relative overflow-hidden rounded-2xl border bg-slate-950 ${accent.border}`}
              >
                <ResilientImage
                  src={activeFuture.image}
                  alt={activeFuture.imageAlt}
                  fallbackTitle={`${activeFuture.role} Pathway`}
                  accent={activeFuture.accent}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#050814]/85 via-transparent to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className={`text-xs font-semibold ${accent.text}`}>
                    Possible Career Future · {activeFuture.indexLabel}
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-white">
                    {activeFuture.role}
                  </p>
                </div>
              </div>

              {/* Unified Student Profile Card (Single Source of Truth Across Futures) */}
              <div className="glass-surface rounded-2xl border border-slate-800/90 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Your CareerOS Profile
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {hasConfirmedProfile
                        ? 'Your CareerOS starting profile — reused automatically across every career future you explore.'
                        : 'Set once for CareerOS when you click Simulate This Future, then reused across parallel futures.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openProfileModalFor(activeFuture.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{hasConfirmedProfile ? 'Edit Profile' : 'Set Profile'}</span>
                  </button>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                      Level & Weekly Time
                    </dt>
                    <dd className="mt-1 font-medium text-slate-100 tabular-nums">
                      {profile.level} · {profile.weeklyHours}/week
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                      Career Goal
                    </dt>
                    <dd className="mt-1 font-medium text-slate-100">
                      {normalizedSummary.careerGoal || 'Not specified yet'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                      Current Skills
                    </dt>
                    <dd className="mt-1 text-slate-200">
                      {normalizedSummary.skills.length > 0
                        ? normalizedSummary.skills.join(' · ')
                        : 'Starting fresh / none selected'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                      Interests
                    </dt>
                    <dd className="mt-1 text-slate-200">
                      {normalizedSummary.interests.length > 0
                        ? normalizedSummary.interests.join(' · ')
                        : 'Open to exploring'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Right Column: Career Pathway Framing + Selection Actions */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-6">
              <div className="glass-surface rounded-2xl border border-slate-800/90 p-7 sm:p-8 space-y-7">
                <div className="space-y-3">
                  <p className={`text-xs font-semibold ${accent.text}`}>
                    Possible Career Future · {activeFuture.role}
                  </p>
                  <h2
                    className="font-display text-2xl font-bold text-white sm:text-3xl"
                    style={{textWrap: 'balance'}}
                  >
                    {activeFuture.mainQuestion}
                  </h2>
                  <p className="text-base leading-relaxed text-slate-300">
                    {activeFuture.description}
                  </p>
                </div>

                <div className="border-t border-slate-800/80 pt-6">
                  <h3 className="text-sm font-semibold text-slate-100">
                    What this simulated pathway explores:
                  </h3>

                  <ol className="mt-4 space-y-4">
                    {activeFuture.pathwayExplorations.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-3.5">
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums ${accent.text}`}
                        >
                          0{idx + 1}.
                        </span>
                        <span className="text-sm leading-relaxed text-slate-200 sm:text-base">
                          {point}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* CareerOS Selection & Exploration Panel */}
              <div
                className={`rounded-2xl border p-7 sm:p-8 ${accent.border} ${accent.surfaceTint}`}
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className={`mt-0.5 h-6 w-6 shrink-0 ${accent.text}`}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">
                      {activeFuture.selectionTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
                      {activeFuture.selectionDescription}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSimulateButtonClick}
                    disabled={isSimulating}
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 ${accent.button} ${accent.ring} whitespace-nowrap shrink-0 cursor-pointer`}
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>
                      {currentProjection ? 'Re-Simulate This Future' : 'Simulate This Future'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onReturnOpening}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/70 px-5 py-3 text-sm font-medium text-slate-100 transition-colors hover:border-slate-500 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Return to Opening Screen</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Compact Student Profile Calibration Modal */}
      <StudentProfileModal
        isOpen={isProfileModalOpen}
        targetCareerRole={pendingCareerOption.role}
        targetCareerAccent={pendingCareerOption.accent}
        profile={draftProfile}
        isFirstConfirmation={!hasConfirmedProfile}
        onChangeProfile={setDraftProfile}
        onClose={() => {
          setIsProfileModalOpen(false);
          setPendingCareerId(null);
        }}
        onConfirmAndLaunch={handleConfirmProfileAndLaunch}
      />

      {/* Hidden semantic anchor preserving agentMemory session context for future Q&A extension */}
      <span className="sr-only" data-agent-active-career={agentMemory.activeCareerId} />
    </div>
  );
}

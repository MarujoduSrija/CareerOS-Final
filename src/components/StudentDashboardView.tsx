import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarCheck,
  Compass,
  GitBranch,
  Hammer,
  LayoutDashboard,
  Loader2,
  MessageSquare,
  RefreshCw,
  Route,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  BUILD_SHOWCASE_PROJECTS,
  getDefaultProjectForCareer,
} from '../data/buildShowcaseData';
import type {DashboardInsightResult} from '../data/careerDashboardData';
import {CAREER_FUTURES} from '../data/careerFutures';
import type {PerspectiveId} from '../data/perspectives';
import type {
  ProfessionalIdentityState,
  SimulatedCareerFuture,
  StudentCareerProfile,
} from '../types/careerSimulation';
import {StudentProfileModal} from './StudentProfileModal';
import {getAccessibleScrollBehavior} from '../utils/a11y';
import {
  buildProfileComparisonKey,
  getNormalizedProfileTokens,
  toApiProfilePayload,
} from '../utils/profileUtils';
import {safeFetchJson} from '../utils/safeFetchJson';
import {DashboardAiMentor} from './dashboard/DashboardAiMentor';
import {DashboardBuildShowcase} from './dashboard/DashboardBuildShowcase';
import {DashboardCareerCompass} from './dashboard/DashboardCareerCompass';
import {
  DashboardLearningHub,
  DashboardOpportunityHub,
} from './dashboard/DashboardLearningAndOpportunity';
import {DashboardProfessionalIdentity} from './dashboard/DashboardProfessionalIdentity';
import {DashboardRoadmapSection} from './dashboard/DashboardRoadmapSection';
import {DashboardSimulatorSection} from './dashboard/DashboardSimulatorSection';
import {DashboardWeeklyActionPlan} from './dashboard/DashboardWeeklyActionPlan';

interface StudentDashboardViewProps {
  profile: StudentCareerProfile;
  hasConfirmedProfile: boolean;
  activeCareerId: PerspectiveId;
  simulationsByFuture: Partial<Record<PerspectiveId, SimulatedCareerFuture>>;
  completedMilestones: Record<string, boolean>;
  completedLearningIds: Record<string, boolean>;
  selectedProjectIdByCareer: Partial<Record<PerspectiveId, string>>;
  completedProjectSteps: Record<string, boolean>;
  completedProjectDocs: Record<string, boolean>;
  savedOpportunityIds: Record<string, boolean>;
  completedOpportunityPrepIds: Record<string, boolean>;
  completedWeeklyTaskIds: Record<string, boolean>;
  professionalIdentity: ProfessionalIdentityState;
  savedInsight: DashboardInsightResult | null;
  savedInsightProfileKey: string | null;
  onInsightGenerated: (insight: DashboardInsightResult, profileKey: string) => void;
  onUpdateProfile: (updater: (prev: StudentCareerProfile) => StudentCareerProfile) => void;
  onConfirmProfile: () => void;
  onSelectFocusCareer: (id: PerspectiveId) => void;
  onLaunchSimulator: (id: PerspectiveId) => void;
  onToggleMilestone: (id: string) => void;
  onToggleLearningComplete: (id: string) => void;
  onSelectProject: (careerId: PerspectiveId, projectId: string) => void;
  onToggleProjectStep: (stepId: string) => void;
  onToggleProjectDoc: (docId: string) => void;
  onToggleOpportunitySave: (id: string) => void;
  onToggleOpportunityPrepStep: (stepId: string) => void;
  onToggleWeeklyTask: (taskId: string) => void;
  onUpdateProfessionalIdentity: (
    updater: (prev: ProfessionalIdentityState) => ProfessionalIdentityState
  ) => void;
}

const DASHBOARD_NAV = [
  {id: 'dashboard-welcome', label: 'Overview', icon: LayoutDashboard},
  {id: 'career-compass', label: 'Career Compass', icon: Compass},
  {id: 'parallel-simulator', label: 'Reality Simulator', icon: GitBranch},
  {id: 'career-roadmap', label: 'Career Roadmap', icon: Route},
  {id: 'learning-hub', label: 'Learning Hub', icon: BookOpen},
  {id: 'build-showcase', label: 'Build & Showcase', icon: Hammer},
  {id: 'opportunity-hub', label: 'Opportunity Hub', icon: Briefcase},
  {id: 'professional-identity', label: 'Professional Identity', icon: UserCheck},
  {id: 'weekly-action-plan', label: 'Weekly Action Plan', icon: CalendarCheck},
  {id: 'ai-mentor', label: 'AI Career Mentor', icon: MessageSquare},
] as const;

const JOURNEY_STEPS = [
  {id: 'career-compass', step: '01', label: 'Career Compass'},
  {id: 'parallel-simulator', step: '02', label: 'Reality Simulator'},
  {id: 'career-roadmap', step: '03', label: 'Roadmap'},
  {id: 'learning-hub', step: '04', label: 'Learning Hub'},
  {id: 'build-showcase', step: '05', label: 'Build & Showcase'},
  {id: 'opportunity-hub', step: '06', label: 'Opportunity Hub'},
  {id: 'professional-identity', step: '07', label: 'Identity'},
  {id: 'ai-mentor', step: '08', label: 'AI Mentor'},
] as const;

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function StudentDashboardView({
  profile,
  hasConfirmedProfile,
  activeCareerId,
  simulationsByFuture,
  completedMilestones,
  completedLearningIds,
  selectedProjectIdByCareer,
  completedProjectSteps,
  completedProjectDocs,
  savedOpportunityIds,
  completedOpportunityPrepIds,
  completedWeeklyTaskIds,
  professionalIdentity,
  savedInsight,
  savedInsightProfileKey,
  onInsightGenerated,
  onUpdateProfile,
  onConfirmProfile,
  onSelectFocusCareer,
  onLaunchSimulator,
  onToggleMilestone,
  onToggleLearningComplete,
  onSelectProject,
  onToggleProjectStep,
  onToggleProjectDoc,
  onToggleOpportunitySave,
  onToggleOpportunityPrepStep,
  onToggleWeeklyTask,
  onUpdateProfessionalIdentity,
}: StudentDashboardViewProps) {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [draftProfile, setDraftProfile] = useState<StudentCareerProfile>(profile);
  const [activeNavId, setActiveNavId] = useState<string>('dashboard-welcome');
  const [mentorPrefill, setMentorPrefill] = useState<string | null>(null);

  const [insightLoading, setInsightLoading] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);
  const aiInsight = savedInsight;

  const normalizedInterests = useMemo(
    () => getNormalizedProfileTokens(profile.interests, profile.customInterestsText),
    [profile.interests, profile.customInterestsText]
  );

  const currentProfileKey = useMemo(() => buildProfileComparisonKey(profile), [profile]);

  const activeFuture =
    CAREER_FUTURES.find((f) => f.id === activeCareerId) ?? CAREER_FUTURES[0];

  const activeBuildProject = useMemo(() => {
    const chosenId =
      selectedProjectIdByCareer[activeCareerId] ?? getDefaultProjectForCareer(activeCareerId).id;
    return (
      BUILD_SHOWCASE_PROJECTS.find((p) => p.id === chosenId) ??
      getDefaultProjectForCareer(activeCareerId)
    );
  }, [activeCareerId, selectedProjectIdByCareer]);

  const insightAbortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      insightAbortControllerRef.current?.abort();
    };
  }, []);

  const fetchDashboardInsight = useCallback(async () => {
    insightAbortControllerRef.current?.abort();
    const controller = new AbortController();
    insightAbortControllerRef.current = controller;

    setInsightLoading(true);
    setInsightError(null);

    try {
      const {ok, data} = await safeFetchJson<DashboardInsightResult>(
        '/api/dashboard-insight',
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          signal: controller.signal,
          body: JSON.stringify({
            profile: toApiProfilePayload(profile, {includeStudentName: true}),
            activeCareerId,
            simulatedCareerIds: Object.keys(simulationsByFuture),
          }),
        }
      );

      if (controller.signal.aborted) return;

      if (!ok) {
        throw new Error(data.error || 'Could not generate AI insight.');
      }

      onInsightGenerated(data, currentProfileKey);
    } catch (err) {
      if (
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === 'AbortError')
      ) {
        return;
      }
      setInsightError(
        err instanceof Error ? err.message : 'Unable to generate AI insight right now.'
      );
    } finally {
      if (insightAbortControllerRef.current === controller) {
        insightAbortControllerRef.current = null;
        setInsightLoading(false);
      }
    }
  }, [
    activeCareerId,
    currentProfileKey,
    onInsightGenerated,
    profile,
    simulationsByFuture,
  ]);

  const attemptedKeyRef = useRef<string | null>(savedInsightProfileKey);

  useEffect(() => {
    if (
      savedInsightProfileKey !== currentProfileKey &&
      attemptedKeyRef.current !== currentProfileKey
    ) {
      attemptedKeyRef.current = currentProfileKey;
      void fetchDashboardInsight();
    }
  }, [currentProfileKey, fetchDashboardInsight, savedInsightProfileKey]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveNavId(visible[0].target.id);
        }
      },
      {rootMargin: '-20% 0px -60% 0px', threshold: [0.1, 0.35]}
    );

    for (const item of DASHBOARD_NAV) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const jumpToSection = (sectionId: string) => {
    setActiveNavId(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: getAccessibleScrollBehavior(), block: 'start'});
    }
  };

  const handleAskMentor = (question: string) => {
    setMentorPrefill(question);
    jumpToSection('ai-mentor');
  };

  const openProfileEditor = () => {
    setDraftProfile(profile);
    setIsProfileModalOpen(true);
  };

  const handleSaveProfileFromModal = () => {
    onUpdateProfile(() => draftProfile);
    onConfirmProfile();
    setIsProfileModalOpen(false);
  };

  const displayName = profile.studentName?.trim() || 'Student Explorer';
  const greeting = getTimeGreeting();
  const simulatedCount = Object.keys(simulationsByFuture).length;

  return (
    <div className="relative min-h-screen bg-[#050814] pt-20 pb-20">
      {/* Subtle Cobalt-Navy Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.16),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Mobile Horizontal Section Jump Bar */}
        <nav
          aria-label="Dashboard sections"
          className="mb-6 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-800/80 bg-[#070B1A]/90 p-1.5 lg:hidden"
        >
          {DASHBOARD_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToSection(item.id)}
                aria-current={active ? 'location' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Desktop OS Navigation Sidebar */}
          <aside
            aria-label="CareerOS workspace navigation"
            className="hidden w-60 shrink-0 lg:sticky lg:top-24 lg:block"
          >
            <div className="glass-surface rounded-2xl border border-slate-800/90 p-4">
              <div className="border-b border-slate-800/80 pb-4">
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-blue-400 uppercase">
                  AI-Powered Career OS
                </p>
                <p className="mt-1 font-display text-lg font-bold text-white">CareerOS</p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                  From career confusion to career clarity.
                </p>
              </div>

              <nav aria-label="Dashboard modules" className="mt-4 flex flex-col gap-1">
                {DASHBOARD_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = activeNavId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpToSection(item.id)}
                      aria-current={active ? 'location' : undefined}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-600/20 text-white border border-blue-500/40'
                          : 'text-slate-300 border border-transparent hover:bg-slate-900/70 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-blue-400' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-5 border-t border-slate-800/80 pt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => onLaunchSimulator(activeCareerId)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_-6px_rgba(37,99,235,0.85)] transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap cursor-pointer"
                >
                  <span>Full Reality Simulator</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={openProfileEditor}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/60 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-blue-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Student Profile</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Dashboard Workspace */}
          <div className="min-w-0 flex-1 space-y-16">
            {/* 01. DASHBOARD WELCOME SECTION */}
            <section
              id="dashboard-welcome"
              aria-labelledby="heading-dashboard-welcome"
              className="scroll-mt-24 space-y-5"
            >
              <div className="glass-surface relative overflow-hidden rounded-2xl border border-blue-500/35 p-6 sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl"
                />

                <div className="relative grid grid-cols-1 gap-8 xl:grid-cols-12">
                  {/* Left: Branding + Greeting + Student Context */}
                  <div className="space-y-5 xl:col-span-7">
                    <div>
                      <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-cyan-300">
                        CAREEROS · AI-POWERED CAREER OS · STUDENT WORKSPACE
                      </p>
                      <h1
                        id="heading-dashboard-welcome"
                        tabIndex={-1}
                        className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl focus:outline-none"
                        style={{textWrap: 'balance'}}
                      >
                        {greeting}, {displayName}
                      </h1>
                      <p className="mt-1.5 text-sm font-medium text-blue-200">
                        From career confusion to career clarity.
                      </p>
                    </div>

                    {/* Student Profile Snapshot Grid */}
                    <dl className="grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 sm:grid-cols-3">
                      <div>
                        <dt className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                          Education Level
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-white">
                          {profile.educationStage ?? 'Undergraduate'} · {profile.level}
                        </dd>
                      </div>

                      <div>
                        <dt className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                          Weekly Study Pace
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-white tabular-nums">
                          {profile.weeklyHours} / week · {simulatedCount} simulated
                        </dd>
                      </div>

                      <div>
                        <dt className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                          Active Career Focus
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-cyan-300">
                          {activeFuture.role}
                        </dd>
                      </div>
                    </dl>

                    {/* Selected Career Interests + Edit Trigger */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                          Selected Career Interests & Active Build
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-200">
                          {normalizedInterests.length > 0
                            ? normalizedInterests.join(' · ')
                            : 'Open to exploring Systems Engineering, Product Design, and Data Analysis'}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Active Project: <span className="text-blue-200">{activeBuildProject.title}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={openProfileEditor}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-blue-400/60 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{hasConfirmedProfile ? 'Update Profile' : 'Personalize Profile'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Personalized AI-Generated Career Insight */}
                  <div
                    aria-live="polite"
                    className="flex flex-col justify-between rounded-xl border border-blue-500/30 bg-[#040713]/80 p-5 xl:col-span-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-blue-300 uppercase">
                          <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                          <span>Personalized AI Insight</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => void fetchDashboardInsight()}
                          disabled={insightLoading}
                          aria-label="Refresh personalized AI career insight"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-white disabled:opacity-50 cursor-pointer"
                        >
                          <RefreshCw
                            className={`h-3 w-3 ${insightLoading ? 'animate-spin' : ''}`}
                            aria-hidden="true"
                          />
                          <span>Refresh</span>
                        </button>
                      </div>

                      {insightLoading && !aiInsight ? (
                        <div className="mt-4 flex items-center gap-2.5 text-xs text-cyan-300">
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Synthesizing personalized insight from your profile...</span>
                        </div>
                      ) : insightError ? (
                        <div className="mt-4 space-y-2.5 text-xs text-amber-200">
                          <div className="flex items-start gap-2">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                            <span>{insightError}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => void fetchDashboardInsight()}
                            className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/20 cursor-pointer"
                          >
                            Retry Insight
                          </button>
                        </div>
                      ) : aiInsight ? (
                        <div className="mt-3 space-y-2.5">
                          <h2 className="font-display text-base font-bold leading-snug text-white">
                            {aiInsight.headline}
                          </h2>
                          <p className="text-xs leading-relaxed text-slate-300">
                            {aiInsight.insight}
                          </p>
                        </div>
                      ) : null}
                    </div>

                    {aiInsight && (
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3.5">
                        <button
                          type="button"
                          onClick={() => onLaunchSimulator(aiInsight.recommendedFocusRole)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                        >
                          <span>Simulate Recommended Path</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAskMentor(aiInsight.nextSuggestedPrompt)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-300 hover:text-white cursor-pointer"
                        >
                          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Ask Mentor</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Connected CareerOS Journey Strip */}
              <div className="glass-surface rounded-2xl border border-slate-800/90 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                    Connected CareerOS Workflow · Jump to Any Stage
                  </p>
                  <button
                    type="button"
                    onClick={() => jumpToSection('weekly-action-plan')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-white cursor-pointer"
                  >
                    <span>Jump to Weekly Action Plan</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
                  {JOURNEY_STEPS.map((item) => {
                    const isCurrent = activeNavId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => jumpToSection(item.id)}
                        className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                          isCurrent
                            ? 'border-blue-400/60 bg-blue-600/15 text-white'
                            : 'border-slate-800/80 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        <p className="font-mono text-[10px] text-cyan-300">{item.step}</p>
                        <p className="mt-0.5 truncate text-xs font-semibold">{item.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 02. CAREER COMPASS */}
            <DashboardCareerCompass
              activeCareerId={activeCareerId}
              simulationsByFuture={simulationsByFuture}
              onSelectFocusCareer={onSelectFocusCareer}
              onLaunchSimulator={onLaunchSimulator}
              onAskMentor={handleAskMentor}
            />

            {/* 03. PARALLEL REALITY SIMULATOR */}
            <DashboardSimulatorSection
              activeCareerId={activeCareerId}
              simulationsByFuture={simulationsByFuture}
              onSelectFocusCareer={onSelectFocusCareer}
              onLaunchFullSimulator={onLaunchSimulator}
            />

            {/* 04. CAREER ROADMAP */}
            <DashboardRoadmapSection
              activeCareerId={activeCareerId}
              profile={profile}
              simulation={simulationsByFuture[activeCareerId]}
              completedMilestones={completedMilestones}
              onToggleMilestone={onToggleMilestone}
              onUpdateGoal={(newGoal) =>
                onUpdateProfile((prev) => ({...prev, careerGoal: newGoal}))
              }
              onLaunchSimulator={onLaunchSimulator}
            />

            {/* 05. LEARNING HUB */}
            <DashboardLearningHub
              activeCareerId={activeCareerId}
              completedLearningIds={completedLearningIds}
              onToggleLearningComplete={onToggleLearningComplete}
            />

            {/* 06. BUILD & SHOWCASE */}
            <DashboardBuildShowcase
              activeCareerId={activeCareerId}
              profile={profile}
              selectedProjectIdByCareer={selectedProjectIdByCareer}
              completedProjectSteps={completedProjectSteps}
              completedProjectDocs={completedProjectDocs}
              onSelectProject={onSelectProject}
              onToggleProjectStep={onToggleProjectStep}
              onToggleProjectDoc={onToggleProjectDoc}
              onAskMentor={handleAskMentor}
            />

            {/* 07. OPPORTUNITY HUB */}
            <DashboardOpportunityHub
              activeCareerId={activeCareerId}
              profile={profile}
              activeSimulation={simulationsByFuture[activeCareerId]}
              savedOpportunityIds={savedOpportunityIds}
              completedOpportunityPrepIds={completedOpportunityPrepIds}
              onToggleOpportunitySave={onToggleOpportunitySave}
              onToggleOpportunityPrepStep={onToggleOpportunityPrepStep}
              onAskMentor={handleAskMentor}
            />

            {/* 08. PROFESSIONAL IDENTITY */}
            <DashboardProfessionalIdentity
              activeCareerId={activeCareerId}
              profile={profile}
              identity={professionalIdentity}
              selectedProjectIdByCareer={selectedProjectIdByCareer}
              onUpdateIdentity={onUpdateProfessionalIdentity}
              onAskMentor={handleAskMentor}
            />

            {/* 09. WEEKLY ACTION PLAN */}
            <DashboardWeeklyActionPlan
              activeCareerId={activeCareerId}
              profile={profile}
              completedLearningIds={completedLearningIds}
              selectedProjectIdByCareer={selectedProjectIdByCareer}
              completedProjectSteps={completedProjectSteps}
              savedOpportunityIds={savedOpportunityIds}
              completedOpportunityPrepIds={completedOpportunityPrepIds}
              professionalIdentity={professionalIdentity}
              completedWeeklyTaskIds={completedWeeklyTaskIds}
              onToggleWeeklyTask={onToggleWeeklyTask}
              onJumpToSection={jumpToSection}
              onAskMentor={handleAskMentor}
            />

            {/* 10. AI CAREER MENTOR */}
            <DashboardAiMentor
              profile={profile}
              activeCareerId={activeCareerId}
              activeProjectTitle={activeBuildProject.title}
              professionalHeadline={professionalIdentity.headline}
              simulationsByFuture={simulationsByFuture}
              prefilledQuestion={mentorPrefill}
              onClearPrefilledQuestion={() => setMentorPrefill(null)}
            />
          </div>
        </div>
      </div>

      {/* Shared Student Profile Modal */}
      <StudentProfileModal
        isOpen={isProfileModalOpen}
        targetCareerRole={activeFuture.role}
        targetCareerAccent={activeFuture.accent}
        profile={draftProfile}
        isFirstConfirmation={!hasConfirmedProfile}
        onChangeProfile={setDraftProfile}
        onClose={() => setIsProfileModalOpen(false)}
        onConfirmAndLaunch={handleSaveProfileFromModal}
      />
    </div>
  );
}

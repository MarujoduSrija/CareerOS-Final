import {useMemo, useRef, useState} from 'react';
import {Check, CheckSquare, FolderGit2, Pencil, Route, Square, Sparkles} from 'lucide-react';
import {BASELINE_ROADMAP_TRACKS} from '../../data/careerDashboardData';
import type {PerspectiveId} from '../../data/perspectives';
import type {
  SimulatedCareerFuture,
  StudentCareerProfile,
} from '../../types/careerSimulation';

interface DashboardRoadmapSectionProps {
  activeCareerId: PerspectiveId;
  profile: StudentCareerProfile;
  simulation?: SimulatedCareerFuture;
  completedMilestones: Record<string, boolean>;
  onToggleMilestone: (milestoneId: string) => void;
  onUpdateGoal: (newGoal: string) => void;
  onLaunchSimulator: (id: PerspectiveId) => void;
}

export function DashboardRoadmapSection({
  activeCareerId,
  profile,
  simulation,
  completedMilestones,
  onToggleMilestone,
  onUpdateGoal,
  onLaunchSimulator,
}: DashboardRoadmapSectionProps) {
  const baseline = BASELINE_ROADMAP_TRACKS[activeCareerId];
  const [phaseFilter, setPhaseFilter] = useState<'all' | '30' | '60' | '90'>('all');
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(profile.careerGoal);
  const [goalError, setGoalError] = useState<string | null>(null);
  const goalInputRef = useRef<HTMLInputElement | null>(null);

  const displayGoal = profile.careerGoal.trim() || baseline.defaultGoal;
  const recommendedSkills = simulation?.skillGaps ?? baseline.recommendedSkills;
  const suggestedProject = simulation?.firstProject ?? baseline.suggestedProject;

  // Build unified 30/60/90-day milestones (upgraded dynamically from AI simulation when present)
  const milestones = useMemo(() => {
    if (!simulation) {
      return baseline.milestones;
    }
    const phases: Array<{phase: '30' | '60' | '90'; focus: string; actions: string[]}> = [
      {
        phase: '30',
        focus: simulation.roadmap.next30Days.focus,
        actions: simulation.roadmap.next30Days.concreteActions,
      },
      {
        phase: '60',
        focus: simulation.roadmap.next60Days.focus,
        actions: simulation.roadmap.next60Days.concreteActions,
      },
      {
        phase: '90',
        focus: simulation.roadmap.next90Days.focus,
        actions: simulation.roadmap.next90Days.concreteActions,
      },
    ];

    return phases.flatMap((block) =>
      block.actions.map((action, idx) => ({
        id: `ai-${activeCareerId}-${block.phase}-${idx}`,
        phase: block.phase,
        title: action,
        detail: `${block.phase}-Day Focus: ${block.focus}`,
      }))
    );
  }, [activeCareerId, baseline.milestones, simulation]);

  const phaseCounts = useMemo(() => {
    const compute = (phase: '30' | '60' | '90') => {
      const items = milestones.filter((m) => m.phase === phase);
      const done = items.filter((m) => Boolean(completedMilestones[m.id])).length;
      const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
      return {total: items.length, done, pct};
    };
    const allDone = milestones.filter((m) => Boolean(completedMilestones[m.id])).length;
    const allPct = milestones.length > 0 ? Math.round((allDone / milestones.length) * 100) : 0;
    return {
      day30: compute('30'),
      day60: compute('60'),
      day90: compute('90'),
      overall: {total: milestones.length, done: allDone, pct: allPct},
    };
  }, [completedMilestones, milestones]);

  const visibleMilestones =
    phaseFilter === 'all'
      ? milestones
      : milestones.filter((m) => m.phase === phaseFilter);

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = goalDraft.trim();
    if (!trimmed) {
      setGoalError('Please enter a career goal before saving.');
      goalInputRef.current?.focus();
      return;
    }
    if (trimmed.length > 260) {
      setGoalError('Career goal must be 260 characters or fewer.');
      goalInputRef.current?.focus();
      return;
    }
    setGoalError(null);
    onUpdateGoal(trimmed);
    setIsEditingGoal(false);
  };

  return (
    <section
      id="career-roadmap"
      aria-labelledby="heading-career-roadmap"
      className="scroll-mt-24 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-400">
            04. MY CAREER ROADMAP
          </p>
          <h2
            id="heading-career-roadmap"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            30 / 60 / 90-Day Execution Plan · {baseline.roleTitle}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            {simulation
              ? simulation.isDemo
                ? 'Personalized using DEMO MODE · Sample Simulation (not live AI output). Check off milestones as you progress.'
                : 'Personalized directly from your AI Career Simulation. Check off milestones as you progress.'
              : 'Starter baseline roadmap for your selected direction. Run an AI simulation to tailor every milestone to your profile.'}
          </p>
        </div>

        {!simulation && (
          <button
            type="button"
            onClick={() => onLaunchSimulator(activeCareerId)}
            className="inline-flex items-center gap-2 rounded-xl border border-blue-400/50 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-100 transition-colors hover:bg-blue-500/25 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>Personalize with AI</span>
          </button>
        )}
      </div>

      {/* Goal + 30/60/90 Day Progress Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Current Career Goal & Progress Bar */}
        <div className="glass-surface flex flex-col justify-between rounded-2xl border border-slate-800/90 p-6 lg:col-span-7">
          <div>
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                Current Career Goal
              </p>
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(profile.careerGoal);
                  setGoalError(null);
                  setIsEditingGoal((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-300 hover:text-blue-200 cursor-pointer"
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
                <span>{isEditingGoal ? 'Cancel' : 'Edit Goal'}</span>
              </button>
            </div>

            {isEditingGoal ? (
              <form onSubmit={handleSaveGoal} noValidate className="mt-3 space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    ref={goalInputRef}
                    type="text"
                    maxLength={280}
                    value={goalDraft}
                    onChange={(e) => {
                      setGoalError(null);
                      setGoalDraft(e.target.value);
                    }}
                    placeholder="Enter your target career goal..."
                    aria-label="Current career goal"
                    aria-invalid={Boolean(goalError)}
                    aria-describedby={goalError ? 'roadmap-goal-error' : undefined}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save</span>
                  </button>
                </div>
                {goalError && (
                  <p id="roadmap-goal-error" role="alert" className="text-xs text-rose-300">
                    {goalError}
                  </p>
                )}
              </form>
            ) : (
              <p className="mt-2 font-display text-lg font-semibold leading-snug text-white">
                {displayGoal}
              </p>
            )}
          </div>

          {/* 30 / 60 / 90 Progress Bars */}
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 sm:grid-cols-4">
            {[
              {label: 'Overall', stats: phaseCounts.overall, accent: 'bg-cyan-400'},
              {label: 'Day 30', stats: phaseCounts.day30, accent: 'bg-blue-500'},
              {label: 'Day 60', stats: phaseCounts.day60, accent: 'bg-indigo-400'},
              {label: 'Day 90', stats: phaseCounts.day90, accent: 'bg-violet-400'},
            ].map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-slate-300">{item.label}</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {item.stats.done}/{item.stats.total} ({item.stats.pct}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${item.label} roadmap progress`}
                  aria-valuenow={item.stats.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 w-full overflow-hidden rounded-full bg-slate-900"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${item.accent}`}
                    style={{width: `${item.stats.pct}%`}}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Suggested First Project */}
        <div className="glass-surface flex flex-col justify-between rounded-2xl border border-slate-800/90 p-6 lg:col-span-5">
          <div>
            <p className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-cyan-300 uppercase">
              <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Suggested Portfolio Project</span>
            </p>
            <h3 className="mt-2 font-display text-lg font-bold text-white">
              {suggestedProject.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {suggestedProject.description}
            </p>
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-4">
            <p className="text-[11px] text-slate-400">
              <span className="font-semibold text-slate-200">Target Skills: </span>
              {suggestedProject.targetSkills.join(' · ')}
            </p>
            <p className="text-[11px] text-slate-400">
              <span className="font-semibold text-slate-200">Proof Outcome: </span>
              {suggestedProject.proofOutcome}
            </p>
          </div>
        </div>
      </div>

      {/* Recommended Skills + Interactive Learning Milestones */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recommended Skills */}
        <div className="glass-surface rounded-2xl border border-slate-800/90 p-6 lg:col-span-5">
          <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-blue-300 uppercase">
            Recommended Skills to Build
          </p>
          <ul className="mt-4 divide-y divide-slate-800/75">
            {recommendedSkills.map((item) => (
              <li key={item.skill} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{item.skill}</span>
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-cyan-300 uppercase">
                    {item.priority}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {item.whyItMatters}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive Milestones Checklist */}
        <div className="glass-surface rounded-2xl border border-slate-800/90 p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2">
              <Route className="h-4 w-4 text-blue-400" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-white">
                Learning Milestones
              </h3>
            </div>

            <div
              role="group"
              aria-label="Filter milestones by phase"
              className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-1"
            >
              {(
                [
                  {id: 'all', label: 'All Phases'},
                  {id: '30', label: 'Day 30'},
                  {id: '60', label: 'Day 60'},
                  {id: '90', label: 'Day 90'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={phaseFilter === tab.id}
                  onClick={() => setPhaseFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                    phaseFilter === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-4 divide-y divide-slate-800/75">
            {visibleMilestones.map((milestone) => {
              const checked = Boolean(completedMilestones[milestone.id]);
              return (
                <li key={milestone.id} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => onToggleMilestone(milestone.id)}
                    className="group flex w-full items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-lg p-1 -m-1 cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare
                        className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-400"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className={`text-sm font-medium transition-colors ${
                            checked ? 'text-slate-400 line-through' : 'text-slate-100'
                          }`}
                        >
                          {milestone.title}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-blue-300 tabular-nums">
                          DAY {milestone.phase}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">{milestone.detail}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

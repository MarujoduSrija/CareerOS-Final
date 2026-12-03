import {useMemo, useRef, useState} from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Compass,
  MessageSquare,
  Square,
} from 'lucide-react';
import {
  LEARNING_HUB_ITEMS,
  OPPORTUNITY_HUB_TRACKS,
  type LearningResourceType,
  type OpportunityCategory,
} from '../../data/careerDashboardData';
import type {PerspectiveId} from '../../data/perspectives';
import type {
  SimulatedCareerFuture,
  StudentCareerProfile,
} from '../../types/careerSimulation';
import {handleTabListKeyDown} from '../../utils/a11y';

export interface DashboardLearningHubProps {
  activeCareerId: PerspectiveId;
  completedLearningIds: Record<string, boolean>;
  onToggleLearningComplete: (id: string) => void;
}

export interface DashboardOpportunityHubProps {
  activeCareerId: PerspectiveId;
  profile: StudentCareerProfile;
  activeSimulation?: SimulatedCareerFuture;
  savedOpportunityIds: Record<string, boolean>;
  completedOpportunityPrepIds: Record<string, boolean>;
  onToggleOpportunitySave: (id: string) => void;
  onToggleOpportunityPrepStep: (stepId: string) => void;
  onAskMentor: (question: string) => void;
}

const LEARNING_TYPES: Array<'All' | LearningResourceType> = [
  'All',
  'Recommended Course',
  'Learning Resource',
  'Technical Tutorial',
  'Practical Project',
];

const OPPORTUNITY_CATEGORIES: Array<'All' | OpportunityCategory> = [
  'All',
  'Hackathons & Buildathons',
  'Internships & Apprenticeships',
  'Competitions & Ideathons',
  'Scholarships & Programmes',
  'Workshops & Learning Events',
  'Entry-Level Job Prep',
];

function toFilterDomId(prefix: string, value: string): string {
  return `${prefix}-${value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

function parseStudentSkills(profile: StudentCareerProfile): string[] {
  return Array.from(
    new Set([
      ...profile.skills,
      ...profile.customSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ])
  );
}

function getMatchedSkills(studentSkills: string[], trackSkills: string[]): string[] {
  if (studentSkills.length === 0) return [];
  const lowerStudent = studentSkills.map((s) => s.toLowerCase());
  return trackSkills.filter((ts) => {
    const tLow = ts.toLowerCase();
    return lowerStudent.some(
      (ss) => ss.includes(tLow) || tLow.includes(ss)
    );
  });
}

export function DashboardLearningHub({
  activeCareerId,
  completedLearningIds,
  onToggleLearningComplete,
}: DashboardLearningHubProps) {
  const [learningTypeFilter, setLearningTypeFilter] = useState<'All' | LearningResourceType>('All');
  const [learningRoleFilter, setLearningRoleFilter] = useState<'all' | PerspectiveId>('all');
  const [expandedStudyId, setExpandedStudyId] = useState<string | null>(LEARNING_HUB_ITEMS[0].id);
  const learningTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const filteredLearning = useMemo(() => {
    return LEARNING_HUB_ITEMS.filter((item) => {
      const matchType = learningTypeFilter === 'All' || item.type === learningTypeFilter;
      const matchRole = learningRoleFilter === 'all' || item.careerId === learningRoleFilter;
      return matchType && matchRole;
    });
  }, [learningRoleFilter, learningTypeFilter]);

  const completedLearningCount = LEARNING_HUB_ITEMS.filter((i) =>
    Boolean(completedLearningIds[i.id])
  ).length;

  return (
    <section
      id="learning-hub"
      aria-labelledby="heading-learning-hub"
      className="scroll-mt-24 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-400">
            05. LEARNING HUB
          </p>
          <h2
            id="heading-learning-hub"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            Courses, Resources, Tutorials & Practical Modules
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Follow focused study modules mapped to real skill gaps. Expand any module to inspect its step-by-step curriculum and mark items complete as you learn.
          </p>
        </div>

        <p className="font-mono text-xs text-slate-300 tabular-nums">
          {completedLearningCount} of {LEARNING_HUB_ITEMS.length} modules completed
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter learning items by category"
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-1"
        >
          {LEARNING_TYPES.map((type) => {
            const active = learningTypeFilter === type;
            return (
              <button
                key={type}
                ref={(el) => {
                  learningTabRefs.current[type] = el;
                }}
                id={toFilterDomId('learning-tab', type)}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="learning-hub-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => setLearningTypeFilter(type)}
                onKeyDown={(e) =>
                  handleTabListKeyDown(
                    e,
                    LEARNING_TYPES,
                    learningTypeFilter,
                    setLearningTypeFilter,
                    learningTabRefs.current
                  )
                }
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600/90 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Filter learning modules by career role"
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-1 self-start"
        >
          {(
            [
              {id: 'all', label: 'All Roles'},
              {id: 'systems-engineer', label: 'Systems Engineer'},
              {id: 'product-designer', label: 'Product Designer'},
              {id: 'data-analyst', label: 'Data Analyst'},
            ] as const
          ).map((role) => (
            <button
              key={role.id}
              type="button"
              aria-pressed={learningRoleFilter === role.id}
              onClick={() => setLearningRoleFilter(role.id)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                learningRoleFilter === role.id
                  ? 'bg-slate-800 text-cyan-300'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>
      </div>

      {/* Learning Cards Grid */}
      <div
        role="tabpanel"
        id="learning-hub-panel"
        aria-labelledby={toFilterDomId('learning-tab', learningTypeFilter)}
      >
        {filteredLearning.length === 0 ? (
          <div className="glass-surface rounded-2xl border border-slate-800/90 p-8 text-center">
            <p className="text-sm font-medium text-slate-200">
              No learning modules matched this category and role filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setLearningTypeFilter('All');
                setLearningRoleFilter('all');
              }}
              className="mt-3 rounded-xl border border-blue-400/40 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
            >
              Reset Learning Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredLearning.map((item) => {
              const isCompleted = Boolean(completedLearningIds[item.id]);
              const isExpanded = expandedStudyId === item.id;
              const isActiveRole = item.careerId === activeCareerId;
              const guideId = `study-guide-${item.id}`;

              return (
                <article
                  key={item.id}
                  className={`glass-surface flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                    isCompleted
                      ? 'border-cyan-500/45 bg-cyan-950/10'
                      : isActiveRole
                        ? 'border-blue-500/35'
                        : 'border-slate-800/90'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                      <span className="text-blue-300 font-semibold">
                        {item.type} · {item.roleLabel}
                      </span>
                      <span className="tabular-nums">
                        {item.level} · {item.estimatedHours}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {item.summary}
                    </p>

                    <p className="mt-3 text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-200">Skills: </span>
                      {item.skillsCovered.join(' · ')}
                    </p>

                    {isExpanded && (
                      <div id={guideId} className="mt-4 border-t border-slate-800/80 pt-3">
                        <p className="font-mono text-[10px] font-semibold tracking-wider text-cyan-300 uppercase">
                          Study Plan & Action Steps
                        </p>
                        <ol className="mt-2 space-y-1.5 text-xs text-slate-200">
                          {item.studySteps.map((step, idx) => (
                            <li key={step} className="flex gap-2">
                              <span className="font-mono text-blue-400 tabular-nums">
                                0{idx + 1}.
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3.5">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={guideId}
                      onClick={() =>
                        setExpandedStudyId((prev) => (prev === item.id ? null : item.id))
                      }
                      className="inline-flex items-center gap-1.5 rounded text-xs font-semibold text-blue-300 hover:text-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isExpanded ? 'Hide Study Guide' : 'Open Study Guide'}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleLearningComplete(item.id)}
                      aria-pressed={isCompleted}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                        isCompleted
                          ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-blue-400/50 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function DashboardOpportunityHub({
  activeCareerId,
  profile,
  activeSimulation,
  savedOpportunityIds,
  completedOpportunityPrepIds,
  onToggleOpportunitySave,
  onToggleOpportunityPrepStep,
  onAskMentor,
}: DashboardOpportunityHubProps) {
  const [oppCategoryFilter, setOppCategoryFilter] = useState<'All' | OpportunityCategory>('All');
  const [oppRoleFilter, setOppRoleFilter] = useState<'all' | PerspectiveId>(activeCareerId);
  const [onlySaved, setOnlySaved] = useState(false);
  const oppTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const studentSkills = useMemo(() => parseStudentSkills(profile), [profile]);

  const filteredOpportunities = useMemo(() => {
    return OPPORTUNITY_HUB_TRACKS.filter((item) => {
      const matchCat = oppCategoryFilter === 'All' || item.category === oppCategoryFilter;
      const matchRole = oppRoleFilter === 'all' || item.careerId === oppRoleFilter;
      const matchSaved = !onlySaved || Boolean(savedOpportunityIds[item.id]);
      return matchCat && matchRole && matchSaved;
    });
  }, [onlySaved, oppCategoryFilter, oppRoleFilter, savedOpportunityIds]);

  const savedCount = OPPORTUNITY_HUB_TRACKS.filter((o) =>
    Boolean(savedOpportunityIds[o.id])
  ).length;

  return (
    <section
      id="opportunity-hub"
      aria-labelledby="heading-opportunity-hub"
      className="scroll-mt-24 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-400">
            07. OPPORTUNITY HUB
          </p>
          <h2
            id="heading-opportunity-hub"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            Hackathons, Internships, Scholarships, Workshops & Entry Prep
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Explore sample opportunity pathways aligned with your selected career and current skills, complete interactive preparation checklists, and use honest external discovery tips.
          </p>
        </div>

        <p className="font-mono text-xs text-slate-300 tabular-nums">
          {savedCount} saved · Sample Opportunity Tracks
        </p>
      </div>

      {/* Live AI-Simulated Opportunity Highlights (shown when user has simulated active career) */}
      {activeSimulation && activeSimulation.opportunities.length > 0 && (
        <div className="glass-surface rounded-2xl border border-blue-500/35 p-5">
          <p
            className={`font-mono text-[11px] font-semibold tracking-[0.14em] uppercase ${
              activeSimulation.isDemo ? 'text-amber-300' : 'text-cyan-300'
            }`}
          >
            From Your {activeSimulation.careerTitle}{' '}
            {activeSimulation.isDemo
              ? 'Sample Simulation (DEMO MODE · Not Live Gemini)'
              : 'AI Simulation'}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
            {activeSimulation.opportunities.map((opp) => (
              <div
                key={opp.title}
                className="border-t border-slate-800/80 pt-3 md:border-t-0 md:pt-0"
              >
                <p className="font-mono text-[10px] font-semibold text-blue-300 uppercase">
                  {opp.category}
                </p>
                <p className="mt-1 text-sm font-bold text-white">{opp.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {opp.fitReason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Filter opportunities by category"
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-1"
        >
          {OPPORTUNITY_CATEGORIES.map((category) => {
            const active = oppCategoryFilter === category;
            return (
              <button
                key={category}
                ref={(el) => {
                  oppTabRefs.current[category] = el;
                }}
                id={toFilterDomId('opportunity-tab', category)}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="opportunity-hub-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => setOppCategoryFilter(category)}
                onKeyDown={(e) =>
                  handleTabListKeyDown(
                    e,
                    OPPORTUNITY_CATEGORIES,
                    oppCategoryFilter,
                    setOppCategoryFilter,
                    oppTabRefs.current
                  )
                }
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600/90 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter opportunities by career role"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-1"
          >
            {(
              [
                {id: 'all', label: 'All Roles'},
                {id: 'systems-engineer', label: 'Systems Engineer'},
                {id: 'product-designer', label: 'Product Designer'},
                {id: 'data-analyst', label: 'Data Analyst'},
              ] as const
            ).map((role) => (
              <button
                key={role.id}
                type="button"
                aria-pressed={oppRoleFilter === role.id}
                onClick={() => setOppRoleFilter(role.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                  oppRoleFilter === role.id
                    ? 'bg-slate-800 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlySaved((prev) => !prev)}
            aria-pressed={onlySaved}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
              onlySaved
                ? 'border-blue-400/60 bg-blue-500/20 text-blue-100'
                : 'border-slate-800/90 bg-slate-950/60 text-slate-300 hover:text-white'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Saved Prep List ({savedCount})</span>
          </button>
        </div>
      </div>

      {/* Opportunity Track Cards */}
      <div
        role="tabpanel"
        id="opportunity-hub-panel"
        aria-labelledby={toFilterDomId('opportunity-tab', oppCategoryFilter)}
      >
      {filteredOpportunities.length === 0 ? (
        <div className="glass-surface rounded-2xl border border-slate-800/90 p-8 text-center">
          <p className="text-sm font-medium text-slate-200">
            No sample opportunity tracks matched your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setOppCategoryFilter('All');
              setOppRoleFilter('all');
              setOnlySaved(false);
            }}
            className="mt-3 rounded-xl border border-blue-400/40 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
          >
            Reset Opportunity Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredOpportunities.map((track) => {
            const isSaved = Boolean(savedOpportunityIds[track.id]);
            const matchedSkills = getMatchedSkills(studentSkills, track.relevantSkills);
            const prepDoneCount = track.applicationChecklist.filter((step) =>
              Boolean(completedOpportunityPrepIds[step.id])
            ).length;

            return (
              <article
                key={track.id}
                className={`glass-surface flex flex-col justify-between rounded-2xl border p-5 ${
                  isSaved ? 'border-blue-400/60' : 'border-slate-800/90'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-semibold text-cyan-300">
                      {track.category} · {track.roleLabel}
                    </span>
                    <span className="text-amber-300/90">Sample Opportunity Track</span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {track.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {track.description}
                    </p>
                  </div>

                  {/* Eligibility & Skills */}
                  <div className="space-y-2 border-t border-slate-800/80 pt-3 text-xs">
                    <p className="text-slate-200">
                      <span className="font-semibold text-blue-300">Eligibility: </span>
                      {track.eligibility}
                    </p>
                    <p className="text-slate-200">
                      <span className="font-semibold text-slate-100">Relevant Skills: </span>
                      {track.relevantSkills.join(' · ')}
                    </p>
                    {matchedSkills.length > 0 && (
                      <p className="text-[11px] font-medium text-cyan-300">
                        Profile Overlap: Matches your skills in {matchedSkills.join(', ')}
                      </p>
                    )}
                  </div>

                  {/* Interactive Application Preparation Checklist */}
                  <div className="space-y-2 border-t border-slate-800/80 pt-3">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[10px] font-semibold tracking-wider text-blue-300 uppercase">
                        Application Preparation Checklist
                      </p>
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {prepDoneCount}/{track.applicationChecklist.length}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {track.applicationChecklist.map((step) => {
                        const checked = Boolean(completedOpportunityPrepIds[step.id]);
                        return (
                          <button
                            key={step.id}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => onToggleOpportunityPrepStep(step.id)}
                            className="flex w-full items-start gap-2 rounded-lg border border-slate-800/70 bg-slate-950/50 px-2.5 py-2 text-left text-xs transition-colors hover:border-blue-500/40 cursor-pointer"
                          >
                            {checked ? (
                              <CheckSquare
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300"
                                aria-hidden="true"
                              />
                            ) : (
                              <Square
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={
                                checked
                                  ? 'text-cyan-100 line-through decoration-cyan-400/50'
                                  : 'text-slate-200'
                              }
                            >
                              {step.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Suggested Next Action & Honest Discovery Guidance */}
                  <div className="space-y-1.5 border-t border-slate-800/80 pt-3 text-xs">
                    <p className="text-slate-200">
                      <span className="font-semibold text-cyan-300">Suggested Next Action: </span>
                      {track.suggestedNextAction}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-300">Where to discover real openings: </span>
                      {track.discoveryGuidance} ({track.typicalTimeline})
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      onAskMentor(
                        `Help me prepare for "${track.title}" (${track.category}) based on my ${profile.level} profile and ${profile.weeklyHours}/week schedule.`
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-blue-200 cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ask Mentor Prep Plan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleOpportunitySave(track.id)}
                    aria-pressed={isSaved}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSaved
                        ? 'border-blue-400/60 bg-blue-500/20 text-blue-100'
                        : 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-blue-400/50 hover:text-white'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isSaved ? 'Saved to Prep List' : 'Save Opportunity'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      </div>

      {/* Honest External Discovery Guidance Box */}
      <div className="flex items-start gap-3 rounded-2xl border border-slate-800/90 bg-slate-950/60 p-4 text-xs text-slate-300">
        <Compass className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-white">
            Honest External Discovery Guidance (No Fabricated Live Listings)
          </p>
          <p className="leading-relaxed text-slate-400">
            All cards above are labelled <strong className="text-slate-200">Sample Opportunity Tracks</strong> designed to structure your skills and preparation. To find real open deadlines and verified applications, check your university career center, official department/club boards, recognized open-source fellowship portals, and employer early-career pages directly.
          </p>
        </div>
      </div>
    </section>
  );
}

export function DashboardLearningAndOpportunity(
  props: DashboardLearningHubProps & DashboardOpportunityHubProps
) {
  return (
    <div className="space-y-16">
      <DashboardLearningHub
        activeCareerId={props.activeCareerId}
        completedLearningIds={props.completedLearningIds}
        onToggleLearningComplete={props.onToggleLearningComplete}
      />
      <DashboardOpportunityHub
        activeCareerId={props.activeCareerId}
        profile={props.profile}
        activeSimulation={props.activeSimulation}
        savedOpportunityIds={props.savedOpportunityIds}
        completedOpportunityPrepIds={props.completedOpportunityPrepIds}
        onToggleOpportunitySave={props.onToggleOpportunitySave}
        onToggleOpportunityPrepStep={props.onToggleOpportunityPrepStep}
        onAskMentor={props.onAskMentor}
      />
    </div>
  );
}

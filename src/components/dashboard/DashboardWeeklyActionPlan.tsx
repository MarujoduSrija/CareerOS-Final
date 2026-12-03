import {useMemo} from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CheckSquare,
  MessageSquare,
  Square,
} from 'lucide-react';
import {
  BUILD_SHOWCASE_PROJECTS,
  getDefaultProjectForCareer,
} from '../../data/buildShowcaseData';
import {
  LEARNING_HUB_ITEMS,
  OPPORTUNITY_HUB_TRACKS,
} from '../../data/careerDashboardData';
import type {PerspectiveId} from '../../data/perspectives';
import type {
  ProfessionalIdentityState,
  StudentCareerProfile,
  WeeklyActionTask,
} from '../../types/careerSimulation';

interface DashboardWeeklyActionPlanProps {
  activeCareerId: PerspectiveId;
  profile: StudentCareerProfile;
  completedLearningIds: Record<string, boolean>;
  selectedProjectIdByCareer: Partial<Record<PerspectiveId, string>>;
  completedProjectSteps: Record<string, boolean>;
  savedOpportunityIds: Record<string, boolean>;
  completedOpportunityPrepIds: Record<string, boolean>;
  professionalIdentity: ProfessionalIdentityState;
  completedWeeklyTaskIds: Record<string, boolean>;
  onToggleWeeklyTask: (taskId: string) => void;
  onJumpToSection: (sectionId: string) => void;
  onAskMentor: (question: string) => void;
}

export function DashboardWeeklyActionPlan({
  activeCareerId,
  profile,
  completedLearningIds,
  selectedProjectIdByCareer,
  completedProjectSteps,
  savedOpportunityIds,
  completedOpportunityPrepIds,
  professionalIdentity,
  completedWeeklyTaskIds,
  onToggleWeeklyTask,
  onJumpToSection,
  onAskMentor,
}: DashboardWeeklyActionPlanProps) {
  const roleTitle =
    activeCareerId === 'product-designer'
      ? 'Product Designer'
      : activeCareerId === 'data-analyst'
        ? 'Data Analyst'
        : 'Systems Engineer';

  const weeklyTasks = useMemo<WeeklyActionTask[]>(() => {
    // 1. Learning Task: next incomplete Learning Hub module for active career
    const roleLearning = LEARNING_HUB_ITEMS.filter((i) => i.careerId === activeCareerId);
    const nextLearning =
      roleLearning.find((i) => !completedLearningIds[i.id]) ?? roleLearning[0];

    // 2. Project Task: next incomplete milestone in active Build & Showcase project
    const selectedProjectId =
      selectedProjectIdByCareer[activeCareerId] ?? getDefaultProjectForCareer(activeCareerId).id;
    const activeProject =
      BUILD_SHOWCASE_PROJECTS.find((p) => p.id === selectedProjectId) ??
      getDefaultProjectForCareer(activeCareerId);
    const nextMilestone =
      activeProject.milestones.find((m) => !completedProjectSteps[m.id]) ??
      activeProject.milestones[0];

    // 3. Opportunity Prep Task: saved opportunity first, otherwise first opportunity matching active career
    const savedTracks = OPPORTUNITY_HUB_TRACKS.filter((o) => savedOpportunityIds[o.id]);
    const focusOpp =
      savedTracks.find((o) => o.careerId === activeCareerId) ??
      savedTracks[0] ??
      OPPORTUNITY_HUB_TRACKS.find((o) => o.careerId === activeCareerId) ??
      OPPORTUNITY_HUB_TRACKS[0];
    const nextOppStep =
      focusOpp.applicationChecklist.find((c) => !completedOpportunityPrepIds[c.id]) ??
      focusOpp.applicationChecklist[0];

    // 4. Career Readiness Task: headline/about or interview prep
    const needsHeadlineOrAbout =
      !professionalIdentity.headline.trim() || !professionalIdentity.aboutSummary.trim();

    const readinessTask: WeeklyActionTask = needsHeadlineOrAbout
      ? {
          id: `weekly-readiness-profile-${activeCareerId}`,
          category: 'Career Readiness',
          title: 'Draft your Professional Headline & About-Me Summary',
          detail:
            'Turn your confirmed skills and current goal into a crisp introduction inside Professional Identity.',
          estimatedMinutes: '25 mins',
          linkedSectionId: 'professional-identity',
        }
      : {
          id: `weekly-readiness-interview-${activeCareerId}`,
          category: 'Career Readiness',
          title: `Rehearse 1 ${roleTitle} Interview Walkthrough`,
          detail:
            'Pick one system/case question in Professional Identity -> Interview Prep and outline your answer aloud.',
          estimatedMinutes: '30 mins',
          linkedSectionId: 'professional-identity',
        };

    return [
      {
        id: `weekly-learn-${nextLearning.id}`,
        category: 'Learning',
        title: `Study: ${nextLearning.title}`,
        detail: nextLearning.studySteps[0] ?? nextLearning.summary,
        estimatedMinutes: profile.weeklyHours === '3–5 hrs' ? '45 mins' : '75 mins',
        linkedSectionId: 'learning-hub',
      },
      {
        id: `weekly-proj-${nextMilestone.id}`,
        category: 'Project',
        title: `Build (${activeProject.title}): ${nextMilestone.title}`,
        detail: `Deliverable: ${nextMilestone.deliverable}`,
        estimatedMinutes: profile.weeklyHours === '3–5 hrs' ? '90 mins' : '2–3 hrs',
        linkedSectionId: 'build-showcase',
      },
      {
        id: `weekly-opp-${focusOpp.id}-${nextOppStep.id}`,
        category: 'Opportunity Prep',
        title: `Prepare for ${focusOpp.title}`,
        detail: nextOppStep.label,
        estimatedMinutes: '35 mins',
        linkedSectionId: 'opportunity-hub',
      },
      readinessTask,
    ];
  }, [
    activeCareerId,
    completedLearningIds,
    completedOpportunityPrepIds,
    completedProjectSteps,
    professionalIdentity.aboutSummary,
    professionalIdentity.headline,
    profile.weeklyHours,
    roleTitle,
    savedOpportunityIds,
    selectedProjectIdByCareer,
  ]);

  const completedCount = weeklyTasks.filter((t) =>
    Boolean(completedWeeklyTaskIds[t.id])
  ).length;

  return (
    <section
      id="weekly-action-plan"
      aria-labelledby="heading-weekly-action-plan"
      className="scroll-mt-24 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-cyan-300">
            09. WEEKLY ACTION PLAN
          </p>
          <h2
            id="heading-weekly-action-plan"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            Your Balanced Weekly Execution Plan ({profile.weeklyHours}/Week)
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Connects one concrete Learning step, one Build milestone, one Opportunity preparation move, and one Career Readiness check for {roleTitle}. Check off tasks only when you complete them.
          </p>
        </div>

        <p className="flex items-center gap-2 font-mono text-xs text-slate-300 tabular-nums">
          <CalendarCheck className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <span>
            {completedCount}/{weeklyTasks.length} completed this week
          </span>
        </p>
      </div>

      {/* Weekly Tasks Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {weeklyTasks.map((task) => {
          const checked = Boolean(completedWeeklyTaskIds[task.id]);
          return (
            <div
              key={task.id}
              className={`glass-surface flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                checked
                  ? 'border-cyan-500/45 bg-cyan-950/10'
                  : 'border-slate-800/90'
              }`}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggleWeeklyTask(task.id)}
                className="flex items-start gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="font-semibold text-blue-300 uppercase">
                      {task.category}
                    </span>
                    <span className="text-slate-400 tabular-nums">{task.estimatedMinutes}</span>
                  </div>
                  <h3
                    className={`mt-1.5 font-display text-base font-bold ${
                      checked ? 'text-cyan-100 line-through decoration-cyan-400/50' : 'text-white'
                    }`}
                  >
                    {task.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {task.detail}
                  </p>
                </div>
              </button>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                <button
                  type="button"
                  onClick={() => onJumpToSection(task.linkedSectionId)}
                  className="inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-xs font-semibold text-cyan-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
                >
                  <span>Open Module</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="font-mono text-[10px] text-slate-400">
                  {checked ? 'Done' : 'Pending'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mentor Calibration Link */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-950/60 px-5 py-4">
        <p className="text-xs leading-relaxed text-slate-300">
          Need to adjust this week around exams, deadlines, or a slower schedule?
        </p>
        <button
          type="button"
          onClick={() =>
            onAskMentor(
              `Help me prioritize my ${profile.weeklyHours}/week plan for ${roleTitle} across these 4 weekly tasks: ${weeklyTasks.map((t) => t.title).join('; ')}.`
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-blue-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ask Mentor to Calibrate This Week</span>
        </button>
      </div>
    </section>
  );
}

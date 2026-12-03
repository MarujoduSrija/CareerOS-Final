import {useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  Check,
  CheckSquare,
  ClipboardCheck,
  Copy,
  FileText,
  FolderGit2,
  Hammer,
  MessageSquare,
  Presentation,
  Square,
} from 'lucide-react';
import {
  BUILD_SHOWCASE_PROJECTS,
  getDefaultProjectForCareer,
} from '../../data/buildShowcaseData';
import type {PerspectiveId} from '../../data/perspectives';
import type {
  BuildProject,
  StudentCareerProfile,
  WeeklyTimeBudget,
} from '../../types/careerSimulation';
import {handleTabListKeyDown} from '../../utils/a11y';

interface DashboardBuildShowcaseProps {
  activeCareerId: PerspectiveId;
  profile: StudentCareerProfile;
  selectedProjectIdByCareer: Partial<Record<PerspectiveId, string>>;
  completedProjectSteps: Record<string, boolean>;
  completedProjectDocs: Record<string, boolean>;
  onSelectProject: (careerId: PerspectiveId, projectId: string) => void;
  onToggleProjectStep: (stepId: string) => void;
  onToggleProjectDoc: (docId: string) => void;
  onAskMentor: (question: string) => void;
}

type GuideTab = 'weekly' | 'docs' | 'readme' | 'portfolio';

function getPaceHint(weeklyHours: WeeklyTimeBudget): string {
  if (weeklyHours === '3–5 hrs') {
    return 'At 3–5 hrs/week, stretch each weekly block across 10–14 days so milestones stay stress-free.';
  }
  if (weeklyHours === '10+ hrs') {
    return 'At 10+ hrs/week, you can complete each weekly block in 5–7 days with extra time for benchmarking or critique.';
  }
  return 'At 5–10 hrs/week, aim for two 2-hour build sessions plus a 1-hour documentation review each week.';
}

export function DashboardBuildShowcase({
  activeCareerId,
  profile,
  selectedProjectIdByCareer,
  completedProjectSteps,
  completedProjectDocs,
  onSelectProject,
  onToggleProjectStep,
  onToggleProjectDoc,
  onAskMentor,
}: DashboardBuildShowcaseProps) {
  const [careerTab, setCareerTab] = useState<PerspectiveId>(activeCareerId);
  const [activeGuideTab, setActiveGuideTab] = useState<GuideTab>('weekly');
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const careerTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const guideTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const careerTabIds: readonly PerspectiveId[] = [
    'systems-engineer',
    'product-designer',
    'data-analyst',
  ];
  const guideTabIds: readonly GuideTab[] = ['weekly', 'docs', 'readme', 'portfolio'];

  useEffect(() => {
    setCareerTab(activeCareerId);
  }, [activeCareerId]);

  const roleProjects = useMemo(
    () => BUILD_SHOWCASE_PROJECTS.filter((p) => p.careerId === careerTab),
    [careerTab]
  );

  const selectedProjectId =
    selectedProjectIdByCareer[careerTab] ?? getDefaultProjectForCareer(careerTab).id;

  const selectedProject: BuildProject =
    roleProjects.find((p) => p.id === selectedProjectId) ?? roleProjects[0];

  const completedMilestoneCount = selectedProject.milestones.filter((m) =>
    Boolean(completedProjectSteps[m.id])
  ).length;
  const totalMilestoneCount = selectedProject.milestones.length;
  const milestonePct =
    totalMilestoneCount > 0
      ? Math.round((completedMilestoneCount / totalMilestoneCount) * 100)
      : 0;

  const completedDocCount = selectedProject.documentationChecklist.filter((d) =>
    Boolean(completedProjectDocs[d.id])
  ).length;
  const totalDocCount = selectedProject.documentationChecklist.length;

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(selectedProject.githubReadmeGuide.starterTemplate);
      setCopiedTemplate(true);
      window.setTimeout(() => setCopiedTemplate(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts; ignore silently
    }
  };

  return (
    <section
      id="build-showcase"
      aria-labelledby="heading-build-showcase"
      className="scroll-mt-24 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-400">
            06. BUILD & SHOWCASE
          </p>
          <h2
            id="heading-build-showcase"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            Portfolio Projects, Weekly Build Plans & Showcase Guides
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Pick one concrete project for your target role, check off step-by-step milestones as you build, and finish with documentation recruiters actually read.
          </p>
        </div>

        <p className="font-mono text-xs text-slate-300 tabular-nums">
          {completedMilestoneCount}/{totalMilestoneCount} milestones · {completedDocCount}/{totalDocCount} doc checks
        </p>
      </div>

      {/* Career Role Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter projects by career path"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-1"
        >
          {(
            [
              {id: 'systems-engineer', label: 'Systems Engineer'},
              {id: 'product-designer', label: 'Product Designer'},
              {id: 'data-analyst', label: 'Data Analyst'},
            ] as const
          ).map((role) => {
            const active = careerTab === role.id;
            return (
              <button
                key={role.id}
                ref={(el) => {
                  careerTabRefs.current[role.id] = el;
                }}
                id={`showcase-career-tab-${role.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="showcase-career-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => setCareerTab(role.id)}
                onKeyDown={(e) =>
                  handleTabListKeyDown(
                    e,
                    careerTabIds,
                    careerTab,
                    setCareerTab,
                    careerTabRefs.current
                  )
                }
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600/90 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                {role.label}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-[11px] text-slate-400">
          Study Pace: <span className="text-cyan-300">{profile.weeklyHours}/week</span>
        </p>
      </div>

      {/* Career Projects & Active Workspace Panel */}
      <div
        role="tabpanel"
        id="showcase-career-panel"
        aria-labelledby={`showcase-career-tab-${careerTab}`}
        className="space-y-6"
      >
      {/* Project Recommendations Selector Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {roleProjects.map((project) => {
          const isSelected = project.id === selectedProject.id;
          const done = project.milestones.filter((m) => Boolean(completedProjectSteps[m.id])).length;
          return (
            <button
              key={project.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectProject(careerTab, project.id)}
              className={`glass-surface flex flex-col justify-between rounded-2xl border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                isSelected
                  ? 'border-blue-400/70 bg-blue-950/20'
                  : 'border-slate-800/90 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="font-semibold text-cyan-300">
                    {project.difficulty} · {project.estimatedDuration}
                  </span>
                  <span className="text-slate-400 tabular-nums">
                    {done}/{project.milestones.length} steps done
                  </span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-white">
                  {project.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {project.summary}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                <p className="text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200">Stack: </span>
                  {project.technologies.slice(0, 3).join(' · ')}
                </p>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    isSelected ? 'text-blue-300' : 'text-slate-400'
                  }`}
                >
                  {isSelected ? 'Active Workspace' : 'Select Project'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Project Workspace */}
      <div className="glass-surface rounded-2xl border border-blue-500/35 p-6 sm:p-7 space-y-6">
        {/* Top Overview + Progress */}
        <div className="flex flex-col gap-5 border-b border-slate-800/80 pb-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-semibold tracking-wider text-cyan-300 uppercase">
              Active Build Workspace · {selectedProject.roleLabel} · {selectedProject.difficulty}
            </p>
            <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
              {selectedProject.title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              {selectedProject.summary}
            </p>
          </div>

          <div className="min-w-[230px] rounded-xl border border-slate-800/90 bg-slate-950/70 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Build Progress
              </span>
              <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                {milestonePct}% ({completedMilestoneCount}/{totalMilestoneCount})
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Build milestone progress"
              aria-valuenow={milestonePct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2 h-2 overflow-hidden rounded-full bg-slate-900"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
                style={{width: `${milestonePct}%`}}
              />
            </div>
            <button
              type="button"
              onClick={() =>
                onAskMentor(
                  `I am building "${selectedProject.title}" (${selectedProject.difficulty}) for ${selectedProject.roleLabel}. Give me practical advice to finish milestone ${Math.min(completedMilestoneCount + 1, totalMilestoneCount)} cleanly within ${profile.weeklyHours}/week.`
                )
              }
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-white cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ask Mentor About Project</span>
            </button>
          </div>
        </div>

        {/* Objectives, Required Skills & Technologies */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-blue-300 uppercase">
              <Hammer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Project Objectives</span>
            </p>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-200">
              {selectedProject.objectives.map((obj) => (
                <li key={obj} className="flex gap-2">
                  <span className="text-cyan-400">·</span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 border-t border-slate-800/80 pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Skills Practiced
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {selectedProject.requiredSkills.join(' · ')}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Recommended Technologies & Tools
              </p>
              <p className="mt-1 text-xs leading-relaxed text-cyan-200">
                {selectedProject.technologies.join(' · ')}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Step-by-Step Project Milestones */}
        <div className="space-y-3 border-t border-slate-800/80 pt-5">
          <p className="font-mono text-[11px] font-semibold tracking-wider text-cyan-300 uppercase">
            Step-by-Step Build Milestones (Click to Track Progress)
          </p>
          <div className="space-y-2.5">
            {selectedProject.milestones.map((milestone) => {
              const checked = Boolean(completedProjectSteps[milestone.id]);
              return (
                <button
                  key={milestone.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggleProjectStep(milestone.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                    checked
                      ? 'border-cyan-500/45 bg-cyan-950/15'
                      : 'border-slate-800/90 bg-slate-950/60 hover:border-blue-500/40'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          checked ? 'text-cyan-100 line-through decoration-cyan-400/50' : 'text-white'
                        }`}
                      >
                        {milestone.title}
                      </span>
                      <span className="font-mono text-[10px] font-semibold text-blue-300 uppercase">
                        {milestone.weekLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {milestone.detail}
                    </p>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-200">Deliverable: </span>
                      {milestone.deliverable}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Implementation, Documentation, README & Portfolio Guides */}
        <div className="border-t border-slate-800/80 pt-5 space-y-4">
          <div
            role="tablist"
            aria-label="Project execution and showcase guides"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-1"
          >
            {(
              [
                {id: 'weekly', label: 'Weekly Build Plan', icon: BookOpen},
                {id: 'docs', label: `Docs Checklist (${completedDocCount}/${totalDocCount})`, icon: ClipboardCheck},
                {id: 'readme', label: 'GitHub README Guide', icon: FolderGit2},
                {id: 'portfolio', label: 'Portfolio Pitch Guide', icon: Presentation},
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeGuideTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    guideTabRefs.current[tab.id] = el;
                  }}
                  id={`showcase-guide-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`showcase-guide-panel-${tab.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveGuideTab(tab.id)}
                  onKeyDown={(e) =>
                    handleTabListKeyDown(
                      e,
                      guideTabIds,
                      activeGuideTab,
                      setActiveGuideTab,
                      guideTabRefs.current
                    )
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-blue-600/90 text-white'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: Suggested Weekly Implementation Plan */}
          {activeGuideTab === 'weekly' && (
            <div
              role="tabpanel"
              id="showcase-guide-panel-weekly"
              aria-labelledby="showcase-guide-tab-weekly"
              tabIndex={0}
              className="space-y-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <p className="text-xs leading-relaxed text-cyan-200">
                {getPaceHint(profile.weeklyHours)}
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {selectedProject.weeklyPlan.map((week) => (
                  <div
                    key={week.week}
                    className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 space-y-2"
                  >
                    <p className="font-mono text-[11px] font-semibold text-blue-300 uppercase">
                      {week.week}
                    </p>
                    <p className="text-xs font-semibold text-white">{week.focus}</p>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {week.tasks.map((task) => (
                        <li key={task} className="flex gap-2">
                          <span className="text-cyan-400" aria-hidden="true">·</span>
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Final Project Documentation Checklist */}
          {activeGuideTab === 'docs' && (
            <div
              role="tabpanel"
              id="showcase-guide-panel-docs"
              aria-labelledby="showcase-guide-tab-docs"
              tabIndex={0}
              className="space-y-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {selectedProject.documentationChecklist.map((doc) => {
                const checked = Boolean(completedProjectDocs[doc.id]);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => onToggleProjectDoc(doc.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                      checked
                        ? 'border-cyan-500/45 bg-cyan-950/15'
                        : 'border-slate-800/90 bg-slate-950/60 hover:border-blue-500/40'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white">{doc.label}</p>
                      <p className="mt-0.5 text-xs text-slate-300">{doc.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Tab 3: GitHub README Guidance */}
          {activeGuideTab === 'readme' && (
            <div
              role="tabpanel"
              id="showcase-guide-panel-readme"
              aria-labelledby="showcase-guide-tab-readme"
              tabIndex={0}
              className="grid grid-cols-1 gap-5 lg:grid-cols-12 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <div className="space-y-3 lg:col-span-5">
                <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-blue-300 uppercase">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Essential README Sections</span>
                </p>
                <div className="space-y-2.5">
                  {selectedProject.githubReadmeGuide.sections.map((sec) => (
                    <div
                      key={sec.heading}
                      className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3"
                    >
                      <p className="text-xs font-semibold text-white">{sec.heading}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {sec.guidance}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 lg:col-span-7">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[11px] font-semibold text-cyan-300 uppercase">
                    Copyable Markdown README Starter
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleCopyTemplate()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-400/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
                  >
                    {copiedTemplate ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Template</span>
                      </>
                    )}
                  </button>
                  <span className="sr-only" role="status" aria-live="polite">
                    {copiedTemplate ? 'Markdown README starter copied to clipboard.' : ''}
                  </span>
                </div>
                <pre className="max-h-72 overflow-auto rounded-xl border border-slate-800 bg-[#040713] p-4 font-mono text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap">
                  {selectedProject.githubReadmeGuide.starterTemplate}
                </pre>
              </div>
            </div>
          )}

          {/* Tab 4: Portfolio Presentation Guidance */}
          {activeGuideTab === 'portfolio' && (
            <div
              role="tabpanel"
              id="showcase-guide-panel-portfolio"
              aria-labelledby="showcase-guide-tab-portfolio"
              tabIndex={0}
              className="space-y-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4">
                <p className="font-mono text-[10px] font-semibold tracking-wider text-cyan-300 uppercase">
                  90-Second Portfolio Pitch Structure
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {selectedProject.portfolioPresentationGuide.pitchStructure}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 space-y-2">
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-blue-300 uppercase">
                    What Reviewers Look For
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {selectedProject.portfolioPresentationGuide.whatReviewersLookFor.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-cyan-400" aria-hidden="true">·</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 space-y-2">
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                    Common Pitfalls to Avoid
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {selectedProject.portfolioPresentationGuide.commonPitfalls.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-amber-400" aria-hidden="true">·</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
    </section>
  );
}

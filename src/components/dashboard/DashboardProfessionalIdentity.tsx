import {useState} from 'react';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileCheck2,
  Linkedin,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {getDefaultProjectForCareer, BUILD_SHOWCASE_PROJECTS} from '../../data/buildShowcaseData';
import type {PerspectiveId} from '../../data/perspectives';
import {
  generateGroundedAboutSummary,
  INTERVIEW_PREP_QUESTIONS,
  LINKEDIN_SUGGESTIONS_BY_CAREER,
  SAMPLE_IDENTITY_PRESETS,
} from '../../data/professionalIdentityData';
import type {
  ProfessionalIdentityState,
  StudentCareerProfile,
} from '../../types/careerSimulation';

interface DashboardProfessionalIdentityProps {
  activeCareerId: PerspectiveId;
  profile: StudentCareerProfile;
  identity: ProfessionalIdentityState;
  selectedProjectIdByCareer: Partial<Record<PerspectiveId, string>>;
  onUpdateIdentity: (
    updater: (prev: ProfessionalIdentityState) => ProfessionalIdentityState
  ) => void;
  onAskMentor: (question: string) => void;
}

type IdentityTab = 'profile' | 'resume' | 'linkedin' | 'interview';

function parseProfileSkills(profile: StudentCareerProfile): string[] {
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

export function DashboardProfessionalIdentity({
  activeCareerId,
  profile,
  identity,
  selectedProjectIdByCareer,
  onUpdateIdentity,
  onAskMentor,
}: DashboardProfessionalIdentityProps) {
  const [activeTab, setActiveTab] = useState<IdentityTab>('profile');
  const [strengthDraft, setStrengthDraft] = useState('');
  const [achievementDraft, setAchievementDraft] = useState('');

  // Project composer
  const [projTitle, setProjTitle] = useState('');
  const [projScope, setProjScope] = useState('');
  const [projOutcome, setProjOutcome] = useState('');
  const [projTech, setProjTech] = useState('');

  // Experience composer (real coursework/club/part-time/volunteer roles entered by student)
  const [expTitle, setExpTitle] = useState('');
  const [expOrg, setExpOrg] = useState('');
  const [expTime, setExpTime] = useState('');
  const [expBullet, setExpBullet] = useState('');

  // Interview prep expandable state
  const [openQuestionId, setOpenQuestionId] = useState<string | null>(null);
  const [copiedResume, setCopiedResume] = useState(false);

  const samplePreset = SAMPLE_IDENTITY_PRESETS[activeCareerId];
  const linkedInSuggestions = LINKEDIN_SUGGESTIONS_BY_CAREER[activeCareerId];
  const interviewQuestions = INTERVIEW_PREP_QUESTIONS.filter(
    (q) => q.careerId === activeCareerId
  );
  const profileSkills = parseProfileSkills(profile);

  const selectedBuildProjectId =
    selectedProjectIdByCareer[activeCareerId] ?? getDefaultProjectForCareer(activeCareerId).id;
  const activeBuildProject =
    BUILD_SHOWCASE_PROJECTS.find((p) => p.id === selectedBuildProjectId) ??
    getDefaultProjectForCareer(activeCareerId);

  const handleGenerateAbout = () => {
    const generated = generateGroundedAboutSummary({
      profile,
      activeCareerId,
      headline: identity.headline,
      strengths: identity.strengths,
      projectTitles: identity.projects.map((p) => p.title),
    });
    onUpdateIdentity((prev) => ({...prev, aboutSummary: generated}));
  };

  const handleLoadSampleHeadlineAndStrengths = () => {
    onUpdateIdentity((prev) => ({
      ...prev,
      headline: prev.headline.trim() ? prev.headline : samplePreset.headline,
      strengths:
        prev.strengths.length > 0 ? prev.strengths : [...samplePreset.strengths],
    }));
  };

  const handleLoadSampleProjectAndAchievement = () => {
    onUpdateIdentity((prev) => ({
      ...prev,
      educationDetails: prev.educationDetails.trim()
        ? prev.educationDetails
        : samplePreset.educationExample,
      projects:
        prev.projects.length > 0
          ? prev.projects
          : [
              {
                id: `sample-proj-${activeCareerId}`,
                title: samplePreset.sampleProject.title,
                roleOrScope: samplePreset.sampleProject.roleOrScope,
                outcome: samplePreset.sampleProject.outcome,
                technologies: samplePreset.sampleProject.technologies,
                isSample: true,
              },
            ],
      achievements:
        prev.achievements.length > 0
          ? prev.achievements
          : [samplePreset.sampleAchievement],
    }));
  };

  const handleImportBuildProject = () => {
    onUpdateIdentity((prev) => {
      const alreadyExists = prev.projects.some(
        (p) => p.title.toLowerCase() === activeBuildProject.title.toLowerCase()
      );
      if (alreadyExists) return prev;
      return {
        ...prev,
        projects: [
          ...prev.projects,
          {
            id: `build-${activeBuildProject.id}-${Date.now()}`,
            title: activeBuildProject.title,
            roleOrScope: `${activeBuildProject.roleLabel} · ${activeBuildProject.difficulty} Portfolio Build`,
            outcome: activeBuildProject.summary,
            technologies: activeBuildProject.technologies.join(', '),
            isSample: false,
          },
        ],
      };
    });
  };

  const handleAddStrength = () => {
    const clean = strengthDraft.trim();
    if (!clean) return;
    onUpdateIdentity((prev) => ({
      ...prev,
      strengths: prev.strengths.includes(clean)
        ? prev.strengths
        : [...prev.strengths, clean],
    }));
    setStrengthDraft('');
  };

  const handleAddAchievement = () => {
    const clean = achievementDraft.trim();
    if (!clean) return;
    onUpdateIdentity((prev) => ({
      ...prev,
      achievements: [...prev.achievements, clean],
    }));
    setAchievementDraft('');
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    onUpdateIdentity((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: `proj-${Date.now()}`,
          title: projTitle.trim(),
          roleOrScope: projScope.trim() || 'Student Project',
          outcome: projOutcome.trim() || 'Describe measurable outcome or learning here.',
          technologies: projTech.trim(),
          isSample: false,
        },
      ],
    }));
    setProjTitle('');
    setProjScope('');
    setProjOutcome('');
    setProjTech('');
  };

  const handleAddExperience = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim()) return;
    onUpdateIdentity((prev) => ({
      ...prev,
      experienceEntries: [
        ...prev.experienceEntries,
        {
          id: `exp-${Date.now()}`,
          title: expTitle.trim(),
          organization: expOrg.trim() || 'Organization / Campus Team',
          timeframe: expTime.trim() || 'Dates',
          bullets: expBullet.trim() ? [expBullet.trim()] : [],
          isSample: false,
        },
      ],
    }));
    setExpTitle('');
    setExpOrg('');
    setExpTime('');
    setExpBullet('');
  };

  const handleCopyResumeDraft = async () => {
    const lines = [
      profile.studentName?.trim() || '[Your Name]',
      identity.headline.trim() || `${samplePreset.roleTitle} Track Student`,
      '',
      'EDUCATION',
      identity.educationDetails.trim() ||
        `${profile.educationStage ?? 'Undergraduate'} · [Add school, major, expected graduation]`,
      '',
      'SKILLS & STRENGTHS',
      profileSkills.length > 0
        ? `Technical / Domain: ${profileSkills.join(', ')}`
        : 'Technical / Domain: [Add verified tools & skills from your profile]',
      ...(identity.strengths.length > 0
        ? [`Strengths: ${identity.strengths.join(', ')}`]
        : []),
      '',
      'PROJECTS',
      ...(identity.projects.length > 0
        ? identity.projects.flatMap((p) => [
            `${p.title} (${p.roleOrScope})${p.isSample ? ' [SAMPLE — EDIT WITH YOUR WORK]' : ''}`,
            `- ${p.outcome}`,
            ...(p.technologies ? [`- Tools: ${p.technologies}`] : []),
          ])
        : ['[Add 1–2 real coursework or Build & Showcase projects]']),
      '',
      'EXPERIENCE & LEADERSHIP',
      ...(identity.experienceEntries.length > 0
        ? identity.experienceEntries.flatMap((exp) => [
            `${exp.title} — ${exp.organization} (${exp.timeframe})`,
            ...exp.bullets.map((b) => `- ${b}`),
          ])
        : ['[Optional: add real internships, labs, tutoring, campus clubs, or part-time roles]']),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedResume(true);
      window.setTimeout(() => setCopiedResume(false), 2000);
    } catch {
      // Ignore clipboard failure silently
    }
  };

  return (
    <section
      id="professional-identity"
      aria-labelledby="heading-professional-identity"
      className="scroll-mt-24 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-purple-300">
            08. PROFESSIONAL IDENTITY
          </p>
          <h2
            id="heading-professional-identity"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            Student Profile, Resume Builder, LinkedIn & Interview Prep
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Translate your CareerOS skills and Build & Showcase work into an authentic headline, resume draft, LinkedIn checklist, and interview practice—without inventing fake credentials.
          </p>
        </div>

        <p className="font-mono text-xs text-slate-400">
          Tailored for <span className="text-purple-200">{samplePreset.roleTitle}</span>
        </p>
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Professional identity workspace tabs"
        className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-1"
      >
        {(
          [
            {id: 'profile', label: 'Headline & About Me', icon: UserCheck},
            {id: 'resume', label: 'Resume & Projects Builder', icon: FileCheck2},
            {id: 'linkedin', label: 'LinkedIn Suggestions', icon: Linkedin},
            {id: 'interview', label: 'Interview Prep', icon: Award},
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

      {/* TAB 1: HEADLINE, ABOUT-ME GENERATOR & STRENGTHS */}
      {activeTab === 'profile' && (
        <div className="glass-surface rounded-2xl border border-purple-500/35 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <p className="text-xs text-slate-300">
              Synced with your student profile:{' '}
              <span className="font-semibold text-white">
                {profile.studentName?.trim() || 'Student Explorer'}
              </span>{' '}
              · {profile.educationStage ?? 'Undergraduate'} ({profile.level})
            </p>
            <button
              type="button"
              onClick={handleLoadSampleHeadlineAndStrengths}
              className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/20 cursor-pointer"
            >
              Load Sample Template (Editable)
            </button>
          </div>

          {/* Editable Professional Headline */}
          <div className="space-y-2">
            <label
              htmlFor="identity-headline"
              className="block font-mono text-[11px] font-semibold tracking-wider text-blue-300 uppercase"
            >
              Editable Professional Headline
            </label>
            <input
              id="identity-headline"
              type="text"
              value={identity.headline}
              onChange={(e) =>
                onUpdateIdentity((prev) => ({...prev, headline: e.target.value}))
              }
              placeholder={`Example (sample): ${samplePreset.headline}`}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
            />
          </div>

          {/* About-Me Summary Generator */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="identity-about"
                className="font-mono text-[11px] font-semibold tracking-wider text-cyan-300 uppercase"
              >
                About-Me Narrative (Grounded in Your Real Profile)
              </label>
              <button
                type="button"
                onClick={handleGenerateAbout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Generate About-Me Draft</span>
              </button>
            </div>
            <textarea
              id="identity-about"
              rows={5}
              value={identity.aboutSummary}
              onChange={(e) =>
                onUpdateIdentity((prev) => ({...prev, aboutSummary: e.target.value}))
              }
              placeholder="Click 'Generate About-Me Draft' to assemble a clean summary from your real skills, interests, career goal, and projects—or write your own."
              className="w-full rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
            />
          </div>

          {/* Skills & Strengths */}
          <div className="grid grid-cols-1 gap-6 border-t border-slate-800/80 pt-5 md:grid-cols-2">
            <div className="space-y-2">
              <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                Verified Profile Skills
              </p>
              <p className="text-xs leading-relaxed text-slate-200">
                {profileSkills.length > 0
                  ? profileSkills.join(' · ')
                  : 'No skills listed yet — add skills in Edit Student Profile.'}
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                Personal Strengths
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={strengthDraft}
                  onChange={(e) => setStrengthDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddStrength();
                    }
                  }}
                  placeholder="Add a strength (e.g., Calm debugging under pressure)"
                  className="flex-1 rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddStrength}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              {identity.strengths.length > 0 && (
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {identity.strengths.map((s) => (
                    <li
                      key={s}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-1.5"
                    >
                      <span>{s}</span>
                      <button
                        type="button"
                        aria-label={`Remove strength ${s}`}
                        onClick={() =>
                          onUpdateIdentity((prev) => ({
                            ...prev,
                            strengths: prev.strengths.filter((item) => item !== s),
                          }))
                        }
                        className="text-slate-400 hover:text-amber-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RESUME CONTENT BUILDER + PROJECTS & ACHIEVEMENTS */}
      {activeTab === 'resume' && (
        <div className="glass-surface rounded-2xl border border-blue-500/35 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <p className="text-xs leading-relaxed text-slate-300">
              Build authentic resume content across Education, Skills, Projects, and Experience. Sample items are clearly labelled and should be replaced with your real work.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSampleProjectAndAchievement}
                className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/20 cursor-pointer"
              >
                Load Sample Layout
              </button>
              <button
                type="button"
                onClick={() => void handleCopyResumeDraft()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/50 bg-blue-500/15 px-3 py-1.5 text-xs font-semibold text-blue-100 hover:bg-blue-500/25 cursor-pointer"
              >
                {copiedResume ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    <span>Copied Resume Text</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Resume Draft</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 1. Education + 2. Skills Summary */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="resume-education"
                className="block font-mono text-[11px] font-semibold tracking-wider text-blue-300 uppercase"
              >
                Education & Coursework
              </label>
              <textarea
                id="resume-education"
                rows={3}
                value={identity.educationDetails}
                onChange={(e) =>
                  onUpdateIdentity((prev) => ({...prev, educationDetails: e.target.value}))
                }
                placeholder={`Example (sample): ${samplePreset.educationExample}`}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs leading-relaxed text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
              />
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800/90 bg-slate-950/60 p-4">
              <p className="font-mono text-[11px] font-semibold tracking-wider text-cyan-300 uppercase">
                Resume Skills Block (Auto-Synced)
              </p>
              <p className="text-xs leading-relaxed text-slate-200">
                {profileSkills.length > 0
                  ? profileSkills.join(' · ')
                  : 'Add verified skills in Edit Student Profile so they appear here.'}
              </p>
              {identity.strengths.length > 0 && (
                <p className="text-xs text-slate-400">
                  <span className="font-semibold text-slate-200">Strengths: </span>
                  {identity.strengths.join(' · ')}
                </p>
              )}
            </div>
          </div>

          {/* 3. Projects & Achievements */}
          <div className="space-y-4 border-t border-slate-800/80 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-semibold tracking-wider text-blue-300 uppercase">
                Projects & Achievements
              </p>
              <button
                type="button"
                onClick={handleImportBuildProject}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/20 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Active Build Project ({activeBuildProject.title.slice(0, 26)}...)</span>
              </button>
            </div>

            {identity.projects.length > 0 && (
              <div className="space-y-2.5">
                {identity.projects.map((proj) => (
                  <div
                    key={proj.id}
                    className={`rounded-xl border p-4 ${
                      proj.isSample
                        ? 'border-amber-500/40 bg-amber-950/15'
                        : 'border-slate-800/90 bg-slate-950/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-white">
                          {proj.title}{' '}
                          {proj.isSample && (
                            <span className="font-mono text-[10px] font-semibold text-amber-300">
                              [SAMPLE CONTENT — REPLACE]
                            </span>
                          )}
                        </p>
                        <p className="font-mono text-[11px] text-cyan-300">{proj.roleOrScope}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                          {proj.outcome}
                        </p>
                        {proj.technologies && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            Stack: {proj.technologies}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove project ${proj.title}`}
                        onClick={() =>
                          onUpdateIdentity((prev) => ({
                            ...prev,
                            projects: prev.projects.filter((item) => item.id !== proj.id),
                          }))
                        }
                        className="text-slate-400 hover:text-amber-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Custom Project Form */}
            <form
              onSubmit={handleAddProject}
              className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-800/90 bg-slate-950/50 p-4 sm:grid-cols-2"
            >
              <input
                type="text"
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="Project title"
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
              />
              <input
                type="text"
                value={projScope}
                onChange={(e) => setProjScope(e.target.value)}
                placeholder="Scope (e.g., Course Project / 2-Person Hackathon)"
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
              />
              <input
                type="text"
                value={projOutcome}
                onChange={(e) => setProjOutcome(e.target.value)}
                placeholder="Outcome / what you built or discovered"
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none sm:col-span-2"
              />
              <input
                type="text"
                value={projTech}
                onChange={(e) => setProjTech(e.target.value)}
                placeholder="Tools / Technologies used"
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!projTitle.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Project Entry</span>
              </button>
            </form>

            {/* Achievements */}
            <div className="space-y-2">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Achievements, Hackathons & Coursework Highlights
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={achievementDraft}
                  onChange={(e) => setAchievementDraft(e.target.value)}
                  placeholder="Add an authentic achievement (e.g., Completed 48-hr Campus Civic Hackathon)"
                  className="flex-1 rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddAchievement}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white cursor-pointer"
                >
                  Add
                </button>
              </div>
              {identity.achievements.length > 0 && (
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {identity.achievements.map((ach) => (
                    <li
                      key={ach}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-1.5"
                    >
                      <span>{ach}</span>
                      <button
                        type="button"
                        aria-label={`Remove achievement ${ach}`}
                        onClick={() =>
                          onUpdateIdentity((prev) => ({
                            ...prev,
                            achievements: prev.achievements.filter((a) => a !== ach),
                          }))
                        }
                        className="text-slate-400 hover:text-amber-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* 4. Experience Section (Optional — Honest Student Framing) */}
          <div className="space-y-3 border-t border-slate-800/80 pt-5">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-purple-300 uppercase">
                Experience, Campus Labs, Clubs & Part-Time Roles
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Only add real experience (teaching assistantships, student clubs, volunteering, or jobs). Strong projects carry full weight if you do not have prior internships yet.
              </p>
            </div>

            {identity.experienceEntries.map((exp) => (
              <div
                key={exp.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-950/60 p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-white">
                    {exp.title} — {exp.organization}
                  </p>
                  <p className="font-mono text-[11px] text-slate-400">{exp.timeframe}</p>
                  {exp.bullets.map((b) => (
                    <p key={b} className="mt-1 text-xs text-slate-200">
                      · {b}
                    </p>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label={`Remove experience ${exp.title}`}
                  onClick={() =>
                    onUpdateIdentity((prev) => ({
                      ...prev,
                      experienceEntries: prev.experienceEntries.filter(
                        (item) => item.id !== exp.id
                      ),
                    }))
                  }
                  className="text-slate-400 hover:text-amber-300 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}

            <form
              onSubmit={handleAddExperience}
              className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-800/90 bg-slate-950/50 p-4 sm:grid-cols-3"
            >
              <input
                type="text"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Role (e.g., Peer Tutor)"
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
              />
              <input
                type="text"
                value={expOrg}
                onChange={(e) => setExpOrg(e.target.value)}
                placeholder="Club / Lab / Employer"
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
              />
              <input
                type="text"
                value={expTime}
                onChange={(e) => setExpTime(e.target.value)}
                placeholder="Timeframe (e.g., Fall 2025)"
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
              />
              <input
                type="text"
                value={expBullet}
                onChange={(e) => setExpBullet(e.target.value)}
                placeholder="Concrete contribution or responsibility"
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none sm:col-span-2"
              />
              <button
                type="submit"
                disabled={!expTitle.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:border-blue-400/50 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Experience</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: LINKEDIN PROFILE IMPROVEMENT SUGGESTIONS */}
      {activeTab === 'linkedin' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {linkedInSuggestions.map((item) => (
            <div
              key={item.section}
              className="glass-surface rounded-2xl border border-slate-800/90 p-5 space-y-2.5"
            >
              <p className="font-mono text-[11px] font-semibold tracking-wider text-blue-300 uppercase">
                {item.section}
              </p>
              <p className="text-sm font-semibold text-white">{item.suggestion}</p>
              <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
                <p className="font-mono text-[10px] font-semibold text-cyan-300 uppercase">
                  Sample Formula
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {item.exampleFormula}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: ROLE-SPECIFIC INTERVIEW PREPARATION */}
      {activeTab === 'interview' && (
        <div className="space-y-4">
          {interviewQuestions.map((q) => {
            const isOpen = openQuestionId === q.id;
            return (
              <div
                key={q.id}
                className="glass-surface rounded-2xl border border-slate-800/90 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-3xl">
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-cyan-300 uppercase">
                      {q.category} · {samplePreset.roleTitle}
                    </p>
                    <h3 className="font-display text-base font-bold leading-snug text-white">
                      {q.question}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpenQuestionId(isOpen ? null : q.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-blue-400/50 hover:text-white cursor-pointer"
                  >
                    <span>{isOpen ? 'Hide Feedback Guide' : 'View Feedback Guide'}</span>
                    {isOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {isOpen && (
                  <div className="grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] font-semibold text-cyan-300 uppercase">
                        What Strong Answers Demonstrate
                      </p>
                      <ul className="space-y-1.5 text-xs text-slate-200">
                        {q.whatStrongAnswersCover.map((point) => (
                          <li key={point} className="flex gap-2">
                            <span className="text-cyan-400">·</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] font-semibold text-amber-300 uppercase">
                        Pitfalls to Avoid
                      </p>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {q.pitfallsToAvoid.map((pitfall) => (
                          <li key={pitfall} className="flex gap-2">
                            <span className="text-amber-400">·</span>
                            <span>{pitfall}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div className="border-t border-slate-800/80 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      onAskMentor(
                        `Coach me on answering this ${samplePreset.roleTitle} interview question honestly using my current profile and projects: "${q.question}"`
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-white cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Practice This Question with AI Mentor</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

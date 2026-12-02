import {useEffect, useRef} from 'react';
import {ArrowRight, Clock, Sparkles, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {
  QUICK_INTEREST_OPTIONS,
  QUICK_SKILL_OPTIONS,
} from '../data/careerOsArchitecture';
import {ACCENT_STYLES} from '../data/perspectives';
import type {
  EducationStage,
  StudentCareerProfile,
  StudentLevel,
  WeeklyTimeBudget,
} from '../types/careerSimulation';

interface StudentProfileModalProps {
  isOpen: boolean;
  targetCareerRole: string;
  targetCareerAccent: 'blue' | 'purple' | 'cyan';
  profile: StudentCareerProfile;
  isFirstConfirmation: boolean;
  onChangeProfile: (updater: (prev: StudentCareerProfile) => StudentCareerProfile) => void;
  onClose: () => void;
  onConfirmAndLaunch: () => void;
}

const LEVELS: StudentLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const EDUCATION_STAGES: EducationStage[] = [
  'High School',
  'Undergraduate',
  'Graduate / Master’s',
  'Bootcamp / Self-Taught',
];
const WEEKLY_BUDGETS: WeeklyTimeBudget[] = ['3–5 hrs', '5–10 hrs', '10+ hrs'];

export function StudentProfileModal({
  isOpen,
  targetCareerRole,
  targetCareerAccent,
  profile,
  isFirstConfirmation,
  onChangeProfile,
  onClose,
  onConfirmAndLaunch,
}: StudentProfileModalProps) {
  const accent = ACCENT_STYLES[targetCareerAccent];
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && dialogRef.current) {
      dialogRef.current.focus();
    }
  }, [isOpen]);

  const toggleSkill = (skill: string) => {
    onChangeProfile((prev) => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists
          ? prev.skills.filter((item) => item !== skill)
          : [...prev.skills, skill],
      };
    });
  };

  const toggleInterest = (interest: string) => {
    onChangeProfile((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((item) => item !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onConfirmAndLaunch();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="student-profile-backdrop"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.18}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030612]/80 p-4 backdrop-blur-md"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-heading"
            initial={{opacity: 0, y: 16, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 10, scale: 0.98}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className={`glass-surface relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-6 shadow-2xl focus:outline-none sm:p-8 ${accent.border}`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
              <div>
                <p
                  className={`flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.18em] ${accent.text}`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>CAREEROS PROFILE · CALIBRATE SIMULATION · {targetCareerRole.toUpperCase()}</span>
                </p>
                <h2
                  id="profile-modal-heading"
                  className="mt-1.5 font-display text-2xl font-bold text-white"
                >
                  {isFirstConfirmation
                    ? 'Quick CareerOS Starting Profile'
                    : 'Update CareerOS Profile'}
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Share your starting point so CareerOS tailors fit reasoning, skill gaps, projects, and a 30/60/90-day roadmap. Saved across all parallel futures you explore.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile dialog"
                className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-slate-400 transition-colors hover:border-slate-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              {/* 0. Optional Name + Education Stage */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="modal-student-name"
                    className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300"
                  >
                    NAME OR HANDLE (OPTIONAL)
                  </label>
                  <input
                    id="modal-student-name"
                    type="text"
                    value={profile.studentName ?? ''}
                    onChange={(e) =>
                      onChangeProfile((prev) => ({
                        ...prev,
                        studentName: e.target.value,
                      }))
                    }
                    placeholder="e.g. Aarav, Maya, or Explorer"
                    className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300">
                    EDUCATION LEVEL
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {EDUCATION_STAGES.map((stage) => {
                      const active = (profile.educationStage ?? 'Undergraduate') === stage;
                      return (
                        <button
                          key={stage}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            onChangeProfile((prev) => ({...prev, educationStage: stage}))
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${accent.ring} truncate cursor-pointer ${
                            active
                              ? `${accent.border} ${accent.surfaceTint} text-white`
                              : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:text-white'
                          }`}
                        >
                          {stage}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 1. Level + Weekly Hours */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <span className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300">
                    CURRENT LEVEL
                  </span>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {LEVELS.map((level) => {
                      const active = profile.level === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            onChangeProfile((prev) => ({...prev, level}))
                          }
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${accent.ring} cursor-pointer ${
                            active
                              ? `${accent.border} ${accent.surfaceTint} text-white`
                              : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:text-white'
                          }`}
                        >
                          {level}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300">
                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>WEEKLY TIME BUDGET</span>
                  </span>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {WEEKLY_BUDGETS.map((hours) => {
                      const active = profile.weeklyHours === hours;
                      return (
                        <button
                          key={hours}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            onChangeProfile((prev) => ({...prev, weeklyHours: hours}))
                          }
                          className={`rounded-xl border px-2.5 py-2 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 ${accent.ring} cursor-pointer ${
                            active
                              ? `${accent.border} ${accent.surfaceTint} text-white`
                              : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:text-white'
                          }`}
                        >
                          {hours}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 2. Current Skills */}
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300">
                    CURRENT SKILLS
                  </span>
                  <span className="text-xs text-slate-400">
                    Pick any that apply, or type your own
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {QUICK_SKILL_OPTIONS.map((skill) => {
                    const active = profile.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleSkill(skill)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ${accent.ring} cursor-pointer ${
                          active
                            ? `${accent.border} ${accent.surfaceTint} text-white`
                            : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
                <input
                  id="modal-custom-skills"
                  type="text"
                  value={profile.customSkillsText}
                  onChange={(e) =>
                    onChangeProfile((prev) => ({
                      ...prev,
                      customSkillsText: e.target.value,
                    }))
                  }
                  placeholder="Other skills (comma-separated, e.g. React, Tableau, CAD)..."
                  aria-label="Additional skills"
                  className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                />
              </div>

              {/* 3. Interests */}
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300">
                    INTERESTS & CURIOSITIES
                  </span>
                  <span className="text-xs text-slate-400">
                    Used in WHY THIS PATH? reasoning
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {QUICK_INTEREST_OPTIONS.map((interest) => {
                    const active = profile.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleInterest(interest)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ${accent.ring} cursor-pointer ${
                          active
                            ? `${accent.border} ${accent.surfaceTint} text-white`
                            : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
                <input
                  id="modal-custom-interests"
                  type="text"
                  value={profile.customInterestsText}
                  onChange={(e) =>
                    onChangeProfile((prev) => ({
                      ...prev,
                      customInterestsText: e.target.value,
                    }))
                  }
                  placeholder="Other interests (e.g. robotics, fintech, accessibility)..."
                  aria-label="Additional interests"
                  className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                />
              </div>

              {/* 4. Career Goal */}
              <div>
                <label
                  htmlFor="modal-career-goal"
                  className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300"
                >
                  CAREER GOAL
                </label>
                <input
                  id="modal-career-goal"
                  type="text"
                  value={profile.careerGoal}
                  onChange={(e) =>
                    onChangeProfile((prev) => ({
                      ...prev,
                      careerGoal: e.target.value,
                    }))
                  }
                  placeholder="What kind of work do you want to do?"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                />
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
                <p className="text-xs text-slate-400">
                  No account or personal details required.
                </p>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${accent.button} ${accent.ring} whitespace-nowrap cursor-pointer`}
                  >
                    <span>LAUNCH AI SIMULATION</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import {useEffect, useRef, useState} from 'react';
import {AlertCircle, ArrowRight, Clock, Sparkles, X} from 'lucide-react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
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
import {getFocusableElements} from '../utils/a11y';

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
  const shouldReduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const careerGoalInputRef = useRef<HTMLInputElement | null>(null);
  const errorAlertRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setValidationError(null);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (dialogRef.current) {
      dialogRef.current.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          event.preventDefault();
          dialogRef.current.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (
            !active ||
            active === dialogRef.current ||
            active === first ||
            !dialogRef.current.contains(active)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          !active ||
          active === last ||
          !dialogRef.current.contains(active)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      const trigger = previousFocusRef.current;
      previousFocusRef.current = null;
      if (trigger && trigger.isConnected) {
        trigger.focus();
      }
    };
  }, [isOpen]);

  const toggleSkill = (skill: string) => {
    setValidationError(null);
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
    setValidationError(null);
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
    const hasSkills =
      profile.skills.length > 0 || profile.customSkillsText.trim().length > 0;
    const hasInterests =
      profile.interests.length > 0 || profile.customInterestsText.trim().length > 0;
    const hasGoal = profile.careerGoal.trim().length > 0;

    if (!hasSkills && !hasInterests && !hasGoal) {
      setValidationError(
        'Please select at least one skill or interest, or enter a brief career goal so CareerOS can personalize your simulation.'
      );
      window.requestAnimationFrame(() => {
        errorAlertRef.current?.focus();
      });
      return;
    }

    if (profile.careerGoal.trim().length > 260) {
      setValidationError('Career goal must be 260 characters or fewer.');
      careerGoalInputRef.current?.focus();
      return;
    }

    setValidationError(null);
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
          transition={{duration: shouldReduceMotion ? 0 : 0.18}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030612]/80 p-4 backdrop-blur-md"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-heading"
            aria-describedby="profile-modal-description"
            initial={shouldReduceMotion ? {opacity: 0} : {opacity: 0, y: 16, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={shouldReduceMotion ? {opacity: 0} : {opacity: 0, y: 10, scale: 0.98}}
            transition={{duration: shouldReduceMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1]}}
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
                <p id="profile-modal-description" className="mt-1 text-sm text-slate-300">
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
                    maxLength={80}
                    value={profile.studentName ?? ''}
                    onChange={(e) => {
                      setValidationError(null);
                      onChangeProfile((prev) => ({
                        ...prev,
                        studentName: e.target.value,
                      }));
                    }}
                    placeholder="e.g. Aarav, Maya, or Explorer"
                    className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                  />
                </div>

                <div role="group" aria-labelledby="modal-education-label">
                  <span
                    id="modal-education-label"
                    className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300"
                  >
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
                <div role="group" aria-labelledby="modal-level-label">
                  <span
                    id="modal-level-label"
                    className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300"
                  >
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

                <div role="group" aria-labelledby="modal-hours-label">
                  <span
                    id="modal-hours-label"
                    className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300"
                  >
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
              <div role="group" aria-labelledby="modal-skills-label">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    id="modal-skills-label"
                    className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300"
                  >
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
                  maxLength={240}
                  value={profile.customSkillsText}
                  onChange={(e) => {
                    setValidationError(null);
                    onChangeProfile((prev) => ({
                      ...prev,
                      customSkillsText: e.target.value,
                    }));
                  }}
                  placeholder="Other skills (comma-separated, e.g. React, Tableau, CAD)..."
                  aria-label="Additional skills"
                  className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                />
              </div>

              {/* 3. Interests */}
              <div role="group" aria-labelledby="modal-interests-label">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    id="modal-interests-label"
                    className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300"
                  >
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
                  maxLength={240}
                  value={profile.customInterestsText}
                  onChange={(e) => {
                    setValidationError(null);
                    onChangeProfile((prev) => ({
                      ...prev,
                      customInterestsText: e.target.value,
                    }));
                  }}
                  placeholder="Other interests (e.g. robotics, fintech, accessibility)..."
                  aria-label="Additional interests"
                  className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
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
                  ref={careerGoalInputRef}
                  id="modal-career-goal"
                  type="text"
                  maxLength={280}
                  value={profile.careerGoal}
                  onChange={(e) => {
                    setValidationError(null);
                    onChangeProfile((prev) => ({
                      ...prev,
                      careerGoal: e.target.value,
                    }));
                  }}
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={validationError ? 'profile-modal-error' : undefined}
                  placeholder="What kind of work do you want to do?"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                />
              </div>

              {validationError && (
                <div
                  ref={errorAlertRef}
                  tabIndex={-1}
                  id="profile-modal-error"
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-400"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
                <p className="text-xs text-slate-400">
                  No account or personal details required.
                </p>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${accent.button} ${accent.ring} whitespace-nowrap cursor-pointer`}
                  >
                    <span>{isFirstConfirmation ? 'LAUNCH AI SIMULATION' : 'SAVE & CONTINUE'}</span>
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

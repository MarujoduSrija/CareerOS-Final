import {useEffect, useRef, useState} from 'react';
import {AlertCircle, ArrowUpRight, Loader2, MessageSquare, RefreshCw, Send, Sparkles} from 'lucide-react';
import type {MentorMessage} from '../../data/careerDashboardData';
import {buildDemoMentorResponse} from '../../data/careerMentorDemo';
import type {PerspectiveId} from '../../data/perspectives';
import type {
  SimulatedCareerFuture,
  StudentCareerProfile,
} from '../../types/careerSimulation';
import {safeFetchJson} from '../../utils/safeFetchJson';

interface DashboardAiMentorProps {
  profile: StudentCareerProfile;
  activeCareerId: PerspectiveId;
  activeProjectTitle?: string;
  professionalHeadline?: string;
  simulationsByFuture: Partial<Record<PerspectiveId, SimulatedCareerFuture>>;
  prefilledQuestion: string | null;
  onClearPrefilledQuestion: () => void;
}

const STARTER_PROMPTS = [
  'Which career direction fits my current skills and interests best?',
  'What starter project should I build in the next 30 days?',
  'How do Systems Engineer, Product Designer, and Data Analyst differ day-to-day?',
  'How can I become internship-ready with my weekly study hours?',
];

const MENTOR_REQUEST_TIMEOUT_MS = 30_000;

interface NormalizedMentorPayload {
  reply: string;
  actionItems: string[];
  followUpQuestions: string[];
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim());
}

function extractMentorPayloadFromObject(
  input: unknown,
  depth = 0
): NormalizedMentorPayload | null {
  if (depth > 4 || input == null) return null;

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const nested = JSON.parse(trimmed) as unknown;
        const parsedNested = extractMentorPayloadFromObject(nested, depth + 1);
        if (parsedNested) return parsedNested;
      } catch {
        // Treat as plain text reply
      }
    }
    return {reply: trimmed, actionItems: [], followUpQuestions: []};
  }

  if (Array.isArray(input)) {
    return input.length > 0 ? extractMentorPayloadFromObject(input[0], depth + 1) : null;
  }

  if (typeof input !== 'object') return null;

  const obj = input as Record<string, unknown>;

  // Unwrap common envelope keys if present
  for (const wrapperKey of ['data', 'result', 'payload', 'mentor', 'output']) {
    if (obj[wrapperKey] && typeof obj[wrapperKey] === 'object') {
      const unwrapped = extractMentorPayloadFromObject(obj[wrapperKey], depth + 1);
      if (unwrapped) return unwrapped;
    }
  }

  // Handle Gemini raw candidate wrapper if returned directly
  if (Array.isArray(obj.candidates) && obj.candidates.length > 0) {
    const firstCandidate = obj.candidates[0] as {
      content?: {parts?: Array<{text?: string}>};
    };
    const candidateText = firstCandidate?.content?.parts
      ?.map((part) => (typeof part.text === 'string' ? part.text : ''))
      .join('')
      .trim();
    if (candidateText) {
      const parsedCandidate = extractMentorPayloadFromObject(candidateText, depth + 1);
      if (parsedCandidate) return parsedCandidate;
    }
  }

  const rawReply =
    obj.reply ??
    obj.answer ??
    obj.response ??
    obj.message ??
    obj.content ??
    obj.text;

  if (typeof rawReply === 'string' && rawReply.trim()) {
    const trimmedReply = rawReply.trim();
    if (trimmedReply.startsWith('{')) {
      try {
        const nested = JSON.parse(trimmedReply) as unknown;
        const parsedNested = extractMentorPayloadFromObject(nested, depth + 1);
        if (parsedNested) {
          return {
            reply: parsedNested.reply,
            actionItems:
              parsedNested.actionItems.length > 0
                ? parsedNested.actionItems
                : toStringArray(obj.actionItems ?? obj.actions),
            followUpQuestions:
              parsedNested.followUpQuestions.length > 0
                ? parsedNested.followUpQuestions
                : toStringArray(obj.followUpQuestions ?? obj.followUps),
          };
        }
      } catch {
        // Plain reply text starting with '{'
      }
    }

    return {
      reply: trimmedReply,
      actionItems: toStringArray(obj.actionItems ?? obj.actions),
      followUpQuestions: toStringArray(obj.followUpQuestions ?? obj.followUps),
    };
  }

  if (rawReply && typeof rawReply === 'object') {
    const nestedReply = extractMentorPayloadFromObject(rawReply, depth + 1);
    if (nestedReply) {
      return {
        reply: nestedReply.reply,
        actionItems:
          nestedReply.actionItems.length > 0
            ? nestedReply.actionItems
            : toStringArray(obj.actionItems ?? obj.actions),
        followUpQuestions:
          nestedReply.followUpQuestions.length > 0
            ? nestedReply.followUpQuestions
            : toStringArray(obj.followUpQuestions ?? obj.followUps),
      };
    }
  }

  return null;
}

export function DashboardAiMentor({
  profile,
  activeCareerId,
  activeProjectTitle,
  professionalHeadline,
  simulationsByFuture,
  prefilledQuestion,
  onClearPrefilledQuestion,
}: DashboardAiMentorProps) {
  const [messages, setMessages] = useState<MentorMessage[]>([
    {
      id: 'mentor-welcome',
      role: 'mentor',
      text: 'Ask me anything about choosing a career path, closing skill gaps, scoping your first portfolio project, or preparing for internships and hackathons.',
      actionItems: [
        'Compare your top two roles inside Career Compass or Parallel Reality Simulator.',
        'Ask a concrete question below using your current level and weekly hours.',
      ],
      followUpQuestions: STARTER_PROMPTS.slice(0, 2),
      timestamp: 'Ready',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [quotaNotice, setQuotaNotice] = useState<string | null>(null);
  const [lastUserQuestion, setLastUserQuestion] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isSubmittingRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (prefilledQuestion) {
      setInput(prefilledQuestion);
      onClearPrefilledQuestion();
      inputRef.current?.focus();
    }
  }, [prefilledQuestion, onClearPrefilledQuestion]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const normalizeTokens = (items: string[], custom: string) =>
    Array.from(
      new Set([
        ...items,
        ...custom
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      ])
    );

  const isQuotaError = (status: number, code?: string, message?: string): boolean => {
    if (status === 429 || code === 'QUOTA_EXHAUSTED') return true;
    const upper = (message ?? '').toUpperCase();
    return (
      upper.includes('RESOURCE_EXHAUSTED') ||
      upper.includes('QUOTA') ||
      upper.includes('RATE LIMIT') ||
      upper.includes('429')
    );
  };

  const askMentor = async (
    questionText: string,
    options?: {forceLive?: boolean}
  ) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSubmittingRef.current || isLoading) return;

    const forceLive = Boolean(options?.forceLive);
    const shouldUseDemo = isDemoMode && !forceLive;

    isSubmittingRef.current = true;
    const controller = new AbortController();
    abortControllerRef.current = controller;
    let didTimeout = false;
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, MENTOR_REQUEST_TIMEOUT_MS);

    const userMsg: MentorMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: 'Just now',
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLastUserQuestion(trimmed);
    setInput('');
    setError(null);
    setIsLoading(true);

    const skills = normalizeTokens(profile.skills, profile.customSkillsText);

    try {
      if (shouldUseDemo) {
        const demo = buildDemoMentorResponse({
          question: trimmed,
          activeCareerId,
          profile,
          skills,
          activeProjectTitle,
        });
        const demoMsg: MentorMessage = {
          id: `mentor-demo-${Date.now()}`,
          role: 'mentor',
          text: demo.reply,
          actionItems: demo.actionItems,
          followUpQuestions: demo.followUpQuestions,
          timestamp: 'DEMO MODE · Sample Guidance',
          isDemo: true,
        };
        setMessages((prev) => [...prev, demoMsg]);
        return;
      }

      const simulatedSummary = Object.values(simulationsByFuture)
        .filter((s): s is SimulatedCareerFuture => Boolean(s))
        .map((s) => ({
          careerTitle: s.careerTitle,
          topGap: s.skillGaps[0]?.skill,
          firstProject: s.firstProject.title,
          nextAction: s.nextBestAction.action,
        }));

      const {ok, status, data, rawText} = await safeFetchJson<{
        reply?: string;
        actionItems?: string[];
        followUpQuestions?: string[];
        message?: string;
        code?: string;
      }>('/api/career-mentor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
          body: JSON.stringify({
            question: trimmed,
            history: nextHistory.slice(-6).map((m) => ({role: m.role, text: m.text})),
            profile: {
              studentName: profile.studentName,
              educationStage: profile.educationStage ?? 'Undergraduate',
              level: profile.level,
              skills,
              interests: normalizeTokens(profile.interests, profile.customInterestsText),
              careerGoal: profile.careerGoal,
              weeklyHours: profile.weeklyHours,
            },
            activeCareerId,
            workspaceContext: {
              selectedProjectTitle: activeProjectTitle,
              headline: professionalHeadline,
            },
            simulatedSummary,
          }),
        });

        if (!ok) {
          const apiError =
            data.error ||
            data.message ||
            `AI Career Mentor request failed (HTTP ${status}).`;

          if (isQuotaError(status, data.code, apiError)) {
            setIsDemoMode(true);
            setQuotaNotice(
              'Live AI generation is temporarily unavailable because the Gemini API quota limit was reached. Switched to Demo Mode with sample guidance tailored to your profile.'
            );
            const demo = buildDemoMentorResponse({
              question: trimmed,
              activeCareerId,
              profile,
              skills,
              activeProjectTitle,
            });
          const demoMsg: MentorMessage = {
            id: `mentor-demo-${Date.now()}`,
            role: 'mentor',
            text: demo.reply,
            actionItems: demo.actionItems,
            followUpQuestions: demo.followUpQuestions,
            timestamp: 'DEMO MODE · Sample Guidance',
            isDemo: true,
          };
          setMessages((prev) => [...prev, demoMsg]);
          return;
        }

        throw new Error(apiError);
      }

      const normalized =
        extractMentorPayloadFromObject(data) ??
        extractMentorPayloadFromObject(rawText);

      if (!normalized || !normalized.reply) {
        throw new Error(
          'The AI Career Mentor returned a malformed response (missing reply text). Please retry.'
        );
      }

      // Live AI succeeded: clear any previous Demo Mode / quota notice
      setIsDemoMode(false);
      setQuotaNotice(null);

      const mentorMsg: MentorMessage = {
        id: `mentor-${Date.now()}`,
        role: 'mentor',
        text: normalized.reply,
        actionItems: normalized.actionItems,
        followUpQuestions: normalized.followUpQuestions,
        timestamp: 'AI Mentor',
        isDemo: false,
      };
      setMessages((prev) => [...prev, mentorMsg]);
    } catch (err) {
      const isAbort =
        (err instanceof DOMException || err instanceof Error) &&
        err.name === 'AbortError';
      if (isAbort) {
        if (didTimeout) {
          setError(
            'The AI Career Mentor request timed out after 30 seconds. Please try again.'
          );
        }
        return;
      }
      setError(
        err instanceof Error ? err.message : 'Could not reach the AI Career Mentor.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  const handleRetryLiveAi = () => {
    if (isSubmittingRef.current || isLoading) return;
    setIsDemoMode(false);
    setQuotaNotice(null);
    setError(null);
    if (lastUserQuestion) {
      void askMentor(lastUserQuestion, {forceLive: true});
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void askMentor(input);
  };

  return (
    <section
      id="ai-mentor"
      aria-labelledby="heading-ai-mentor"
      className="scroll-mt-24 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-cyan-300">
            10. AI CAREER MENTOR
          </p>
          <h2
            id="heading-ai-mentor"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            Ask CareerOS About Careers, Skills & Next Decisions
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Grounded in your education level, current skills, weekly budget, and any parallel futures you have simulated.
          </p>
        </div>

        <p className="font-mono text-xs text-slate-400">
          {profile.educationStage ?? 'Undergraduate'} · {profile.level} ·{' '}
          {Object.keys(simulationsByFuture).length} simulated futures
        </p>
      </div>

      {/* Interactive Mentor Workspace */}
      <div className="glass-surface overflow-hidden rounded-2xl border border-blue-500/35">
        {/* Quick Prompts Strip */}
        <div className="border-b border-slate-800/80 bg-slate-950/50 px-5 py-4">
          <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            Quick Career Questions
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => void askMentor(prompt)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-left text-xs font-medium text-slate-200 transition-colors hover:border-blue-400/60 hover:text-white disabled:opacity-50 cursor-pointer"
              >
                <ArrowUpRight className="h-3 w-3 shrink-0 text-blue-400" aria-hidden="true" />
                <span>{prompt}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Demo Mode / Quota Notice Banner */}
        {isDemoMode && quotaNotice && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/35 bg-amber-950/30 px-5 py-3 text-xs text-amber-100"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="font-mono text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                  DEMO MODE · Sample Guidance (Not Live Gemini)
                </p>
                <p className="text-amber-100/90">{quotaNotice}</p>
              </div>
            </div>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleRetryLiveAi}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-[11px] font-semibold text-amber-100 transition-colors hover:bg-amber-500/25 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>Retry Live AI</span>
            </button>
          </div>
        )}

        {/* Conversation Thread */}
        <div className="max-h-[460px] space-y-4 overflow-y-auto p-5 sm:p-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-3xl rounded-2xl border px-4 py-3.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'border-blue-500/50 bg-blue-600/20 text-white'
                    : msg.isDemo
                      ? 'border-amber-500/35 bg-slate-950/80 text-slate-200'
                      : 'border-slate-800/90 bg-slate-950/75 text-slate-200'
                }`}
              >
                <p className="mb-1 flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  {msg.role === 'mentor' ? (
                    <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                  ) : (
                    <MessageSquare className="h-3 w-3 text-blue-300" aria-hidden="true" />
                  )}
                  <span>{msg.role === 'mentor' ? 'CareerOS AI Mentor' : 'You'}</span>
                  {msg.isDemo && (
                    <span className="rounded border border-amber-400/40 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200">
                      DEMO MODE · Sample Guidance
                    </span>
                  )}
                </p>

                <p className="whitespace-pre-line">{msg.text}</p>

                {msg.actionItems && msg.actionItems.length > 0 && (
                  <div className="mt-3 border-t border-slate-800/80 pt-3">
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-blue-300 uppercase">
                      Recommended Actions
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
                      {msg.actionItems.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="text-cyan-400">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-800/80 pt-3">
                    {msg.followUpQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={isLoading}
                        onClick={() => void askMentor(q)}
                        className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-left text-[11px] font-medium text-cyan-200 transition-colors hover:border-cyan-400/50 hover:text-white disabled:opacity-50 cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2.5 text-xs text-cyan-300">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>CareerOS Mentor is tailoring guidance to your profile...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-950/25 p-3.5 text-xs text-amber-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Question Composer */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2.5 border-t border-slate-800/80 bg-slate-950/60 p-4 sm:flex-row sm:items-center"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about career fit, projects, skills to learn first, or decisions..."
            aria-label="Ask the AI Career Mentor a question"
            className="flex-1 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-400/70 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Ask Mentor</span>
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  );
}

import type {PerspectiveId} from './perspectives';
import type {
  StudentCareerProfile,
  StudentLevel,
  WeeklyTimeBudget,
} from '../types/careerSimulation';

export interface DemoMentorResponse {
  reply: string;
  actionItems: string[];
  followUpQuestions: string[];
}

interface CareerDemoTrack {
  title: string;
  dayToDay: string;
  coreFocus: string;
  beginnerProject: string;
  intermediateProject: string;
  advancedProject: string;
  firstSkillByLevel: Record<StudentLevel, string>;
  internshipSignal: string;
}

const CAREER_DEMO_TRACKS: Record<PerspectiveId, CareerDemoTrack> = {
  'systems-engineer': {
    title: 'Systems Engineer',
    dayToDay:
      'diagnosing latency/queue bottlenecks, designing resilient API and database boundaries, automating Linux/container workflows, and debugging failures under load',
    coreFocus: 'Linux CLI diagnostics, HTTP/network tracing, and reliable backend services',
    beginnerProject:
      'a lightweight rate-limited Task Queue API with SQLite/Postgres and a short README explaining how it handles request bursts',
    intermediateProject:
      'a containerized backend service with connection pooling, structured error logging, and measured p50/p95 load-test benchmarks',
    advancedProject:
      'a fault-tolerant worker-queue architecture with backpressure controls, circuit breaking, and an incident-style trade-off postmortem',
    firstSkillByLevel: {
      Beginner: 'Linux shell diagnostics (processes, ports, logs) paired with clean REST API error handling',
      Intermediate: 'database query profiling, caching trade-offs, and Dockerized service observability',
      Advanced: 'distributed backpressure, failure-mode isolation, and p95/p99 tail-latency tuning',
    },
    internshipSignal:
      '1 deployed backend/infrastructure repo showing measured throughput or reliability trade-offs rather than toy CRUD code',
  },
  'product-designer': {
    title: 'Product Designer',
    dayToDay:
      'interviewing users to isolate workflow friction, mapping information architecture, prototyping flows in Figma, and validating clarity through usability tests',
    coreFocus: 'user problem framing, interactive Figma prototyping, and usability iteration',
    beginnerProject:
      'a focused 1-flow redesign of a confusing student tool backed by 3 quick peer interviews and before/after Figma screens',
    intermediateProject:
      'an end-to-end problem-to-prototype Figma case study with reusable tokens, empty/error states, and 5 moderated usability test findings',
    advancedProject:
      'a multi-surface design system & accessibility audit with measurable task-completion improvements and engineering handoff specs',
    firstSkillByLevel: {
      Beginner: 'unbiased problem framing and Figma auto-layout components before high-visual polish',
      Intermediate: 'moderated usability testing scripts, edge-state design, and WCAG AA contrast discipline',
      Advanced: 'design token architecture, cross-functional trade-off framing, and outcome-driven case storytelling',
    },
    internshipSignal:
      '2 scannable case studies showing how real user feedback changed your layout or flow decisions',
  },
  'data-analyst': {
    title: 'Data Analyst',
    dayToDay:
      'writing SQL joins and window functions, auditing noisy datasets for bias or logging gaps, building cohort visuals, and presenting clear recommendations',
    coreFocus: 'SQL cohort/funnel analysis, data hygiene, and decision-focused storytelling',
    beginnerProject:
      'a cleaned public campus or transit CSV investigation using SQL/spreadsheets with 3 charts and 3 concrete takeaways',
    intermediateProject:
      'a multi-table SQL + Python (pandas) cohort retention and funnel drop-off brief with explicit data caveats',
    advancedProject:
      'an experiment/guardrail-metric evaluation memo diagnosing segmented shifts and quantifying decision uncertainty',
    firstSkillByLevel: {
      Beginner: 'SQL GROUP BY, joins, and sanity-checking medians vs. skewed averages on messy tables',
      Intermediate: 'SQL window functions, cohort segmentation, and Python pandas cleaning pipelines',
      Advanced: 'metric tree decomposition, Simpson’s paradox checks, and executive decision memos',
    },
    internshipSignal:
      '1–2 reproducible dataset investigations that lead with a sharp business/operational decision and honest caveats',
  },
};

function getPacePlan(weeklyHours: WeeklyTimeBudget): {
  rhythm: string;
  sessionTarget: string;
} {
  switch (weeklyHours) {
    case '3–5 hrs':
      return {
        rhythm: 'two focused 90-minute sessions plus a 45-minute weekend review',
        sessionTarget: 'Keep scope tight to one small deliverable every 2 weeks',
      };
    case '10+ hrs':
      return {
        rhythm: 'three deep 2.5-hour build blocks plus a 2-hour critique/benchmark session',
        sessionTarget: 'Aim to ship and document one complete milestone every 7–10 days',
      };
    case '5–10 hrs':
    default:
      return {
        rhythm: 'three 2-hour focused blocks across the week',
        sessionTarget: 'Ship one concrete artifact by the end of week 2 and iterate in weeks 3–4',
      };
  }
}

function getLevelPrefix(level: StudentLevel): string {
  switch (level) {
    case 'Beginner':
      return 'At a Beginner stage, prioritize clarity and small wins over trying to learn everything at once';
    case 'Intermediate':
      return 'At an Intermediate stage, shift from tutorials to measurable proof-of-work with real constraints';
    case 'Advanced':
      return 'At an Advanced stage, focus on architectural trade-offs, edge cases, and crisp storytelling';
  }
}

function getProjectForLevel(track: CareerDemoTrack, level: StudentLevel): string {
  if (level === 'Beginner') return track.beginnerProject;
  if (level === 'Advanced') return track.advancedProject;
  return track.intermediateProject;
}

export function buildDemoMentorResponse(params: {
  question: string;
  activeCareerId: PerspectiveId;
  profile: StudentCareerProfile;
  skills: string[];
  activeProjectTitle?: string;
}): DemoMentorResponse {
  const {question, activeCareerId, profile, skills, activeProjectTitle} = params;
  const q = question.toLowerCase();

  // Detect if user asked specifically about another career role by name
  let targetCareerId: PerspectiveId = activeCareerId;
  if (q.includes('product design') && !q.includes('systems engineer') && !q.includes('data analyst')) {
    targetCareerId = 'product-designer';
  } else if (q.includes('data analy') && !q.includes('systems engineer') && !q.includes('product design')) {
    targetCareerId = 'data-analyst';
  } else if (q.includes('systems engineer') && !q.includes('product design') && !q.includes('data analy')) {
    targetCareerId = 'systems-engineer';
  }

  const track = CAREER_DEMO_TRACKS[targetCareerId];
  const level: StudentLevel = profile.level ?? 'Beginner';
  const weeklyHours: WeeklyTimeBudget = profile.weeklyHours ?? '5–10 hrs';
  const pace = getPacePlan(weeklyHours);
  const levelAdvice = getLevelPrefix(level);
  const project = activeProjectTitle?.trim()
    ? activeProjectTitle.trim()
    : getProjectForLevel(track, level);
  const firstSkill = track.firstSkillByLevel[level];
  const skillSummary =
    skills.length > 0
      ? `your current skills (${skills.slice(0, 4).join(', ')})`
      : 'your starting foundation';
  const goalClause = profile.careerGoal?.trim()
    ? ` Aligned with your goal ("${profile.careerGoal.trim()}"),`
    : '';

  // Intent 1: Comparing the 3 roles / day-to-day differences
  if (
    q.includes('differ') ||
    q.includes('compare') ||
    (q.includes('systems engineer') && q.includes('product designer') && q.includes('data analyst'))
  ) {
    return {
      reply:
        `[DEMO MODE — Sample Guidance] Day-to-day, these three roles solve very different layers of a problem:\n` +
        `• Systems Engineer: ${CAREER_DEMO_TRACKS['systems-engineer'].dayToDay}.\n` +
        `• Product Designer: ${CAREER_DEMO_TRACKS['product-designer'].dayToDay}.\n` +
        `• Data Analyst: ${CAREER_DEMO_TRACKS['data-analyst'].dayToDay}.\n\n` +
        `With ${skillSummary} and ${weeklyHours}/week (${level} level), your current focus (${track.title}) suggests testing ${firstSkill}.${goalClause}`,
      actionItems: [
        `Try the 30-day starter experiment for ${track.title}: ${project}.`,
        `Use ${pace.rhythm} this week to compare how much you enjoy ${track.coreFocus}.`,
        `Open the Parallel Reality Simulator to contrast your top two paths side-by-side.`,
      ],
      followUpQuestions: [
        `What 30-day starter project fits a ${level} ${track.title}?`,
        `How do I structure ${weeklyHours}/week to get internship-ready?`,
      ],
    };
  }

  // Intent 2: Starter project / 30-day build / portfolio
  if (
    q.includes('project') ||
    q.includes('build') ||
    q.includes('portfolio') ||
    q.includes('30 day') ||
    q.includes('30-day')
  ) {
    return {
      reply:
        `[DEMO MODE — Sample Guidance] For ${track.title} at the ${level} level with ${weeklyHours}/week, ${levelAdvice.toLowerCase()}. ` +
        `A realistic 30-day starter project building on ${skillSummary} is ${project}. ` +
        `Structure your ${weeklyHours}/week as ${pace.rhythm}. ${pace.sessionTarget}.`,
      actionItems: [
        `Week 1: Define the exact problem scope and core metric/flow for ${track.title} before writing code or polished screens.`,
        `Weeks 2–3: Build the working core around ${firstSkill} during ${pace.rhythm}.`,
        `Week 4: Publish a concise README or 1-page case summary documenting one concrete trade-off you discovered.`,
      ],
      followUpQuestions: [
        `Which ${track.title} skill gap should I close first?`,
        `What makes a ${track.title} portfolio stand out for internships?`,
      ],
    };
  }

  // Intent 3: Internship readiness / resume / applications
  if (
    q.includes('intern') ||
    q.includes('ready') ||
    q.includes('job') ||
    q.includes('resume') ||
    q.includes('interview')
  ) {
    return {
      reply:
        `[DEMO MODE — Sample Guidance] To become internship-ready as a ${level} ${track.title} on ${weeklyHours}/week, focus on proof over certificates: reviewers look for ${track.internshipSignal}. ` +
        `Building from ${skillSummary}, pair ${firstSkill} with ${project} over the next 6–8 weeks.`,
      actionItems: [
        `Dedicate ${pace.rhythm} to finishing one flagship artifact (${project}).`,
        `Write down 3 concrete decisions and trade-offs from your project so you can explain them clearly in interviews.`,
        `Bookmark relevant internships or hackathons in the Opportunity Hub and set a target submission milestone.`,
      ],
      followUpQuestions: [
        `What starter project should I build in the next 30 days?`,
        `Which core ${track.title} skills matter most at ${level} level?`,
      ],
    };
  }

  // Intent 4: Career fit / skills to learn first
  if (
    q.includes('fit') ||
    q.includes('which career') ||
    q.includes('learn') ||
    q.includes('skill') ||
    q.includes('gap')
  ) {
    return {
      reply:
        `[DEMO MODE — Sample Guidance] Based on ${skillSummary}, your ${level} experience level, and ${weeklyHours}/week, ${track.title} centers on ${track.coreFocus}. ` +
        `${levelAdvice}: start directly with ${firstSkill}, then immediately apply it to ${project}.`,
      actionItems: [
        `Use your first block this week (${pace.rhythm}) to practice ${firstSkill}.`,
        `Avoid passive tutorial loops—test your understanding by scoping ${project}.`,
        `Compare ${track.title} against one alternate role in Career Compass if you are still deciding.`,
      ],
      followUpQuestions: [
        `What starter project should I build in the next 30 days?`,
        `How do Systems Engineer, Product Designer, and Data Analyst differ day-to-day?`,
      ],
    };
  }

  // Default tailored Demo Mode response for any custom question
  return {
    reply:
      `[DEMO MODE — Sample Guidance] Thinking as a ${track.title} mentor for your ${level} profile (${weeklyHours}/week, ${skillSummary}): ${levelAdvice.toLowerCase()}. ` +
      `To make measurable progress on "${question.slice(0, 90)}${question.length > 90 ? '...' : ''}", anchor this week on ${firstSkill} and work toward ${project}.`,
    actionItems: [
      `Schedule ${pace.rhythm} focused on ${track.coreFocus}.`,
      `Apply what you learn immediately to ${project}.`,
      `Save your top milestone in My Career Roadmap and retry Live AI once API quota resets.`,
    ],
    followUpQuestions: [
      `What starter project should I build in the next 30 days?`,
      `How can I become internship-ready with ${weeklyHours}/week?`,
    ],
  };
}

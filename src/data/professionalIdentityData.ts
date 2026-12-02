import type {PerspectiveId} from './perspectives';
import type {
  ProfessionalIdentityState,
  StudentCareerProfile,
} from '../types/careerSimulation';

export interface SampleIdentityPreset {
  careerId: PerspectiveId;
  roleTitle: string;
  sampleLabel: string;
  headline: string;
  strengths: string[];
  educationExample: string;
  sampleProject: {
    title: string;
    roleOrScope: string;
    outcome: string;
    technologies: string;
  };
  sampleAchievement: string;
  sampleExperience: {
    title: string;
    organization: string;
    timeframe: string;
    bullets: string[];
  };
}

export const SAMPLE_IDENTITY_PRESETS: Record<PerspectiveId, SampleIdentityPreset> = {
  'systems-engineer': {
    careerId: 'systems-engineer',
    roleTitle: 'Systems Engineer',
    sampleLabel: 'Sample Content · Replace with your real coursework & projects',
    headline:
      'Computer Science Student | Exploring Systems Engineering, Linux Diagnostics & Resilient Backend Services',
    strengths: [
      'Root-cause latency & bottleneck analysis',
      'Clean API boundary & retry design',
      'Structured technical documentation',
    ],
    educationExample:
      'Sample: B.S. in Computer Science (Expected 2027) · Relevant Coursework: Operating Systems, Computer Networks, Databases',
    sampleProject: {
      title: 'Sample: Resilient Rate-Limited Task Queue Service',
      roleOrScope: 'Solo Student Build (4-week sprint)',
      outcome:
        'Decoupled slow background exports from HTTP request handlers and documented p50/p95 latency behavior under simulated load.',
      technologies: 'Node.js / TypeScript, SQLite, Docker, Load Testing',
    },
    sampleAchievement:
      'Sample: Completed 6-milestone Systems Engineering roadmap sprint and published reproducible architecture README.',
    sampleExperience: {
      title: 'Sample: Peer Technical Lab Assistant (Campus / Student Org)',
      organization: 'Sample Student Computing Lab',
      timeframe: 'Semester Term (Sample)',
      bullets: [
        'Sample bullet: Helped fellow students debug Git workflows, Linux environment variables, and local server port conflicts.',
        'Sample bullet: Documented a 1-page environment setup guide reducing onboarding friction for new contributors.',
      ],
    },
  },
  'product-designer': {
    careerId: 'product-designer',
    roleTitle: 'Product Designer',
    sampleLabel: 'Sample Content · Replace with your real design studies & testing',
    headline:
      'Undergraduate Student | Product Design & UX Research · Turning Complex Workflows into Clear Interfaces',
    strengths: [
      'Qualitative user interviews & friction synthesis',
      'Accessible typography & WCAG AA hierarchy',
      'Rapid Figma prototyping & usability iteration',
    ],
    educationExample:
      'Sample: B.A./B.S. in Human-Computer Interaction or Design (Expected 2027) · Coursework: Interaction Design, Research Methods',
    sampleProject: {
      title: 'Sample: Student Course & Career Planner Friction Redesign',
      roleOrScope: 'End-to-End UX Research & Figma Prototype',
      outcome:
        'Interviewed 5 peers, simplified prerequisite filtering into a 3-step flow, and iterated navigation labels after moderated usability tests.',
      technologies: 'Figma Auto-Layout, FigJam, Usability Testing, WCAG Contrast Audit',
    },
    sampleAchievement:
      'Sample: Validated a 5-participant prototype study uncovering and resolving top onboarding confusion points.',
    sampleExperience: {
      title: 'Sample: Student Product Design Collaborator (Campus Team)',
      organization: 'Sample Student Design Collective',
      timeframe: 'Semester Project (Sample)',
      bullets: [
        'Sample bullet: Conducted structured peer interviews and synthesized findings into actionable screen-level recommendations.',
        'Sample bullet: Created reusable Figma button, form, and alert variants with accessible contrast tokens.',
      ],
    },
  },
  'data-analyst': {
    careerId: 'data-analyst',
    roleTitle: 'Data Analyst',
    sampleLabel: 'Sample Content · Replace with your real datasets & notebooks',
    headline:
      'Analytical Student | SQL, Python & Decision Storytelling · Turning Noisy Data into Clear Actions',
    strengths: [
      'SQL joins, CTEs & cohort segmentation',
      'Skeptical data hygiene & outlier verification',
      'Executive 1-page visual decision memos',
    ],
    educationExample:
      'Sample: B.S. in Data Science, Economics, or Statistics (Expected 2027) · Coursework: Relational Databases, Probability, Statistics',
    sampleProject: {
      title: 'Sample: Public Transit Bottleneck Investigation',
      roleOrScope: 'Independent SQL & Python Analysis',
      outcome:
        'Audited multi-month schedule records, separated peak-hour tail delays from overall averages, and summarized 3 operational recommendations.',
      technologies: 'SQL, Python (pandas), Data Visualization, Markdown Brief',
    },
    sampleAchievement:
      'Sample: Built a reproducible public dataset investigation with documented cleaning rules and explicit caveats.',
    sampleExperience: {
      title: 'Sample: Quantitative Research / Operations Support (Campus Club)',
      organization: 'Sample Campus Analytics Group',
      timeframe: 'Semester Term (Sample)',
      bullets: [
        'Sample bullet: Cleaned attendance and feedback spreadsheets to identify peak student drop-off windows across events.',
        'Sample bullet: Presented concise 3-slide visual summaries to student organizers to guide next-term scheduling.',
      ],
    },
  },
};

export interface LinkedInSuggestionItem {
  section: string;
  suggestion: string;
  exampleFormula: string;
}

export const LINKEDIN_SUGGESTIONS_BY_CAREER: Record<
  PerspectiveId,
  LinkedInSuggestionItem[]
> = {
  'systems-engineer': [
    {
      section: 'Headline',
      suggestion: 'State your education stage + target discipline + 2 concrete technical foundations (avoid vague buzzwords like "aspiring guru").',
      exampleFormula: '[Degree/Stage] Student | Systems Engineering, Linux & Resilient Backend Services (Python/TypeScript, Docker)',
    },
    {
      section: 'About Summary',
      suggestion: 'Connect what kinds of failures or bottlenecks make you curious, what you are actively building right now, and your next learning focus.',
      exampleFormula: '3 short paragraphs: Curiosity -> Current Build Project & Stack -> What roles/collaborations you are seeking.',
    },
    {
      section: 'Featured Section',
      suggestion: 'Pin your flagship GitHub repository with an architecture diagram and measured benchmark notes—not an empty repo list.',
      exampleFormula: 'Pin 1 deployed service + 1 short write-up explaining a debugging lesson or trade-off.',
    },
    {
      section: 'Skills & Experience',
      suggestion: 'List real tools you have used in projects (Linux CLI, SQL, Docker, Git) and describe class/club work with concrete actions.',
      exampleFormula: 'Action verb + technical context + verifiable result (without inflating metrics).',
    },
  ],
  'product-designer': [
    {
      section: 'Headline',
      suggestion: 'Highlight human-centered problem solving plus your target design focus and core workflow tools.',
      exampleFormula: '[Stage] Student | Product Design & UX Research · Simplifying Complex Workflows in Figma',
    },
    {
      section: 'About Summary',
      suggestion: 'Explain how you approach messy user friction: discovery interviews -> flow structure -> usability validation -> engineering collaboration.',
      exampleFormula: 'Lead with a real product observation, summarize 1–2 case studies, and state your weekly focus.',
    },
    {
      section: 'Featured Section',
      suggestion: 'Pin a crisp PDF/web link or visual summary of your strongest case study showing before/after user testing changes.',
      exampleFormula: 'Lead thumbnail with the problem & outcome, not generic phone mockups alone.',
    },
    {
      section: 'Skills & Experience',
      suggestion: 'Balance craft tools (Figma, Auto-Layout) with research & engineering fluency (Usability Testing, WCAG Accessibility, Design Systems).',
      exampleFormula: 'Mention collaboration with developers or PMs even from student clubs or hackathons.',
    },
  ],
  'data-analyst': [
    {
      section: 'Headline',
      suggestion: 'Combine your analytical toolkit (SQL, Python/Excel, BI) with the decisions you help teams answer.',
      exampleFormula: '[Stage] Student | Data Analytics · SQL, Python (pandas) & Decision-Focused Storytelling',
    },
    {
      section: 'About Summary',
      suggestion: 'Show analytical maturity: emphasize data hygiene, asking skeptical questions, and translating numbers into clear 1-page briefs.',
      exampleFormula: 'Mention your current flagship dataset investigation and what question it answers.',
    },
    {
      section: 'Featured Section',
      suggestion: 'Pin your cleanest analytical memo or GitHub repo where the top 3 executive findings are visible immediately.',
      exampleFormula: 'Avoid pinning raw unannotated Jupyter dumps—lead with a concise visual brief.',
    },
    {
      section: 'Skills & Experience',
      suggestion: 'Group core skills accurately (SQL Joins/CTEs, Data Cleaning, Cohort Analysis, Visualization) based only on work you can walk through in an interview.',
      exampleFormula: 'Describe spreadsheet, club, or coursework analysis using clear problem -> method -> insight framing.',
    },
  ],
};

export interface InterviewPrepQuestion {
  id: string;
  careerId: PerspectiveId;
  category: 'Technical / Craft' | 'System / Case Walkthrough' | 'Behavioral & Reflection';
  question: string;
  whatStrongAnswersCover: string[];
  pitfallsToAvoid: string[];
}

export const INTERVIEW_PREP_QUESTIONS: InterviewPrepQuestion[] = [
  // Systems Engineer
  {
    id: 'int-se-1',
    careerId: 'systems-engineer',
    category: 'System / Case Walkthrough',
    question:
      'A web API endpoint suddenly slows down from 80ms to 3 seconds during a peak campus registration surge. How do you isolate the bottleneck systematically?',
    whatStrongAnswersCover: [
      'Check observability signals first: latency percentiles (p95/p99), error rates, and CPU/memory/DB connection saturation.',
      'Separate client/network hops (DNS/TLS/proxy) from server execution and slow database queries or lock contention.',
      'Propose immediate mitigation (rate limiting, timeouts, caching) alongside longer-term decoupling (worker queues, indexing).',
    ],
    pitfallsToAvoid: [
      'Jumping straight to "rewrite in another language" or "add Kubernetes" before diagnosing where time is actually spent.',
      'Forgetting database connection limits and downstream timeouts.',
    ],
  },
  {
    id: 'int-se-2',
    careerId: 'systems-engineer',
    category: 'Technical / Craft',
    question:
      'Walk through a project you built: what was the hardest technical trade-off you made, and what breaks first if traffic increases 10x?',
    whatStrongAnswersCover: [
      'Explains concrete architectural choices honestly (e.g. choosing SQLite/in-memory queue for simplicity vs. distributed broker).',
      'Identifies the specific single point of failure or resource ceiling accurately.',
      'Mentions how you tested failure cases or measured latency.',
    ],
    pitfallsToAvoid: [
      'Saying "nothing breaks, it scales automatically" without naming concrete limits.',
      'Describing only UI features instead of data flow, error handling, and bottlenecks.',
    ],
  },
  {
    id: 'int-se-3',
    careerId: 'systems-engineer',
    category: 'Behavioral & Reflection',
    question:
      'Tell me about a time a script, deployment, or bug broke right before a deadline. How did you diagnose and fix it calmly?',
    whatStrongAnswersCover: [
      'Reproducing the issue deterministically in logs or local environment before changing random lines.',
      'Communicating status clearly to teammates and documenting a fix or safeguard so it does not recur.',
    ],
    pitfallsToAvoid: [
      'Blaming tools or teammates without explaining your own debugging process.',
    ],
  },

  // Product Designer
  {
    id: 'int-pd-1',
    careerId: 'product-designer',
    category: 'System / Case Walkthrough',
    question:
      'Walk me through a product flow you designed or redesigned: what user evidence convinced you the old flow was broken?',
    whatStrongAnswersCover: [
      'Leads with specific user research observations or task-completion friction rather than personal aesthetic preference.',
      'Shows at least two structural options explored and explains why the final flow won.',
      'Includes edge cases (empty/error states) and what changed after usability testing.',
    ],
    pitfallsToAvoid: [
      'Spending 80% of the answer on font choices or color palettes instead of problem framing.',
      'Presenting a linear story where the very first wireframe magically worked with zero critique.',
    ],
  },
  {
    id: 'int-pd-2',
    careerId: 'product-designer',
    category: 'Technical / Craft',
    question:
      'How do you balance visual simplicity with giving power users enough information—while keeping the interface WCAG accessible?',
    whatStrongAnswersCover: [
      'Progressive disclosure: primary task clarity upfront, secondary controls cleanly tucked behind clear triggers.',
      'Concrete craft checks: readable typographic hierarchy, >= 4.5:1 text contrast, explicit focus states, clear error copy.',
    ],
    pitfallsToAvoid: [
      'Hiding essential actions behind mystery icons without labels just to make screens look minimal.',
    ],
  },
  {
    id: 'int-pd-3',
    careerId: 'product-designer',
    category: 'Behavioral & Reflection',
    question:
      'Describe a time usability feedback or engineering constraints forced you to rethink your favorite design idea.',
    whatStrongAnswersCover: [
      'Demonstrates curiosity instead of ego when users struggled with a prototype.',
      'Explains collaborative compromise with engineering scope while protecting the core user outcome.',
    ],
    pitfallsToAvoid: [
      'Saying users "didn’t read carefully" instead of fixing unclear hierarchy or microcopy.',
    ],
  },

  // Data Analyst
  {
    id: 'int-da-1',
    careerId: 'data-analyst',
    category: 'System / Case Walkthrough',
    question:
      'Weekly active engagement dropped 15% after a product release. What are the very first 3 checks you run before raising an alarm?',
    whatStrongAnswersCover: [
      'Verify data/logging integrity first (did a mobile event break, get renamed, or arrive late?).',
      'Check seasonality, holiday effects, and denominator/query definition changes.',
      'Segment by platform, user tenure (new vs. returning cohort), and geography to isolate the shift.',
    ],
    pitfallsToAvoid: [
      'Immediately blaming the UI change before ruling out broken instrumentation or calendar anomalies.',
    ],
  },
  {
    id: 'int-da-2',
    careerId: 'data-analyst',
    category: 'Technical / Craft',
    question:
      'Explain a SQL or Python analysis you performed on a messy dataset. What data quality traps did you catch and how did you communicate caveats?',
    whatStrongAnswersCover: [
      'Specific hygiene steps: checking duplicate user IDs, skewed averages vs. medians/p90, null handling, and join fan-outs.',
      'Translating technical findings into 2–3 clear business or operational recommendations with honest scope limits.',
    ],
    pitfallsToAvoid: [
      'Treating correlation as causation or presenting averages alone when distributions are heavily skewed.',
    ],
  },
  {
    id: 'int-da-3',
    careerId: 'data-analyst',
    category: 'Behavioral & Reflection',
    question:
      'How would you explain a complex statistical caveat (like Simpson’s paradox or small sample size) to a non-technical stakeholder who wants a quick yes/no answer?',
    whatStrongAnswersCover: [
      'Uses plain language and a concrete split example instead of heavy statistical jargon.',
      'Frames the practical decision risk clearly and suggests a realistic next validation step.',
    ],
    pitfallsToAvoid: [
      'Hiding behind formulas or refusing to give any actionable next step.',
    ],
  },
];

export function generateGroundedAboutSummary(params: {
  profile: StudentCareerProfile;
  activeCareerId: PerspectiveId;
  headline: string;
  strengths: string[];
  projectTitles: string[];
}): string {
  const {profile, activeCareerId, strengths, projectTitles} = params;

  const roleName =
    activeCareerId === 'product-designer'
      ? 'Product Design'
      : activeCareerId === 'data-analyst'
        ? 'Data Analytics'
        : 'Systems Engineering';

  const stage = profile.educationStage ?? 'Undergraduate';
  const level = profile.level ?? 'Beginner';
  const namePart = profile.studentName?.trim() ? `I am ${profile.studentName.trim()}, a ` : 'I am a ';

  const rawSkills = Array.from(
    new Set([
      ...profile.skills,
      ...profile.customSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ])
  );
  const rawInterests = Array.from(
    new Set([
      ...profile.interests,
      ...profile.customInterestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ])
  );

  const skillSentence =
    rawSkills.length > 0
      ? `My current hands-on foundation includes ${rawSkills.slice(0, 5).join(', ')}.`
      : `I am currently building foundational practical fluency at a ${level.toLowerCase()} pace.`;

  const interestSentence =
    rawInterests.length > 0
      ? `I am especially drawn to ${rawInterests.slice(0, 3).join(', ')}.`
      : '';

  const goalSentence = profile.careerGoal?.trim()
    ? `Right now, my primary focus is: ${profile.careerGoal.trim()}`
    : `I dedicate ${profile.weeklyHours} per week toward structured skill-building and portfolio projects in ${roleName}.`;

  const strengthSentence =
    strengths.length > 0
      ? `Key strengths I bring to teams include ${strengths.slice(0, 3).join(', ')}.`
      : '';

  const projectSentence =
    projectTitles.length > 0
      ? `Currently showcasing hands-on work such as ${projectTitles.slice(0, 2).join(' and ')}.`
      : '';

  return [
    `${namePart}${stage} learner (${level} level) focused on ${roleName}.`,
    [skillSentence, interestSentence].filter(Boolean).join(' '),
    [goalSentence, strengthSentence, projectSentence].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join('\n\n');
}

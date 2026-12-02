import type {PerspectiveId} from './perspectives';
import type {
  SimulatedCareerFuture,
  SkillGapItem,
  StudentCareerProfile,
  StudentLevel,
  WeeklyTimeBudget,
} from '../types/careerSimulation';

function collectTokens(items: string[], customText: string): string[] {
  return Array.from(
    new Set([
      ...items.map((i) => i.trim()).filter(Boolean),
      ...customText
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean),
    ])
  );
}

function getPaceLabel(weeklyHours: WeeklyTimeBudget): string {
  switch (weeklyHours) {
    case '3–5 hrs':
      return 'two focused 90-minute sessions and a brief weekend check-in';
    case '10+ hrs':
      return 'three 2.5-hour deep-build blocks plus a weekly review/benchmark session';
    case '5–10 hrs':
    default:
      return 'three 2-hour build and practice blocks across the week';
  }
}

function getEffortSummary(level: StudentLevel, weeklyHours: WeeklyTimeBudget): string {
  if (level === 'Beginner') {
    return `Foundational ramp calibrated to ${weeklyHours}/week—expect steady concept-then-build progression before complex scale topics.`;
  }
  if (level === 'Intermediate') {
    return `Focused applied ramp at ${weeklyHours}/week—shifts quickly from core refresher labs into measurable portfolio builds.`;
  }
  return `High-leverage refinement at ${weeklyHours}/week—concentrates on architectural trade-offs, edge cases, and interview storytelling.`;
}

function buildSystemsEngineerDemo(
  profile: StudentCareerProfile,
  skills: string[],
  interests: string[],
  goalText: string
): SimulatedCareerFuture {
  const level = profile.level ?? 'Beginner';
  const weeklyHours = profile.weeklyHours ?? '5–10 hrs';
  const stage = profile.educationStage ?? 'Undergraduate';
  const paceLabel = getPaceLabel(weeklyHours);

  const hasLinuxOrGit = skills.some((s) => /linux|cli|bash|git/i.test(s));
  const hasCoding = skills.some((s) =>
    /python|javascript|typescript|java|c\+\+|go|node|api|sql/i.test(s)
  );
  const topInterest = interests[0] ?? 'understanding how systems behave under real load';

  const whyThisPath = [
    {
      profileSignal:
        skills.length > 0
          ? `Skills: ${skills.slice(0, 4).join(', ')}`
          : `Starting Level: ${level} (${stage})`,
      careerAlignment: hasCoding
        ? 'Your existing programming/technical base shortens the ramp into building HTTP services, automated scripts, and reliable backend logic.'
        : 'Systems Engineering rewards structured curiosity and stepwise troubleshooting—you can build real diagnostic fluency starting from core Linux and HTTP basics.',
      conclusion: hasLinuxOrGit
        ? 'You already hold a practical entry ramp into shell automation and service debugging.'
        : 'Anchoring Month 1 on command-line and HTTP fundamentals will unlock every later systems topic.',
    },
    {
      profileSignal:
        interests.length > 0
          ? `Interests: ${interests.slice(0, 3).join(', ')}`
          : 'Interest: Exploring engineering systems',
      careerAlignment: `Exploring ${topInterest} connects directly to how Systems Engineers diagnose bottlenecks, isolate failures, and design dependable architectures.`,
      conclusion: 'This makes interactive Day 30/60/90 trade-off modeling a realistic way to test day-to-day fit.',
    },
    {
      profileSignal: `Capacity: ${weeklyHours}/week · Goal: ${goalText}`,
      careerAlignment: `Sustaining ${paceLabel} provides predictable progress on one scoped infrastructure or backend artifact rather than shallow tutorial hopping.`,
      conclusion: 'Sample roadmap milestones below are scoped tightly to your real weekly budget.',
    },
  ];

  const skillGaps: SkillGapItem[] = [
    ...(!hasLinuxOrGit
      ? [
          {
            skill: 'Linux CLI, Processes & Shell Diagnostics',
            whyItMatters:
              'Systems Engineers inspect logs, ports, memory limits, and exit codes directly in the terminal instead of guessing.',
            priority: 'Core' as const,
          },
        ]
      : []),
    {
      skill: 'HTTP, DNS, Timeouts & Service Networking',
      whyItMatters:
        'Explains why requests stall across reverse proxies, databases, and external APIs under concurrent bursts.',
      priority: 'Core',
    },
    {
      skill: 'Resilient API & Queue Decoupling',
      whyItMatters:
        'Protects backend services from cascading failures using rate limiting, bounded retries, and background workers.',
      priority: 'Important',
    },
    {
      skill: 'Containerization & Latency Benchmarking',
      whyItMatters:
        'Turns local code into reproducible environments with measured p50/p95 proof reviewers can verify.',
      priority: 'Growth',
    },
  ];

  const firstProjectTitle =
    level === 'Beginner'
      ? 'Linux Service Health Probe & Rate-Limited Mini API'
      : level === 'Intermediate'
        ? 'Resilient Queue & Rate-Limited Task Service'
        : 'Backpressure-Aware Worker Pipeline & Load Postmortem';

  return {
    careerId: 'systems-engineer',
    careerTitle: 'Systems Engineer',
    whatIfHeadline: 'WHAT IF I BECAME A SYSTEMS ENGINEER?',
    scenarioFraming: 'DEMO MODE · Sample Simulation',
    isDemo: true,
    personalizedFitSummary: `DEMO MODE (Sample Guidance): Based on your ${stage} ${level} profile${skills.length > 0 ? ` (${skills.slice(0, 3).join(', ')})` : ''} and ${weeklyHours}/week capacity, this hypothetical pathway explores how you could build core Systems Engineering readiness through hands-on diagnostics, resilient backend architecture, and measurable trade-offs.`,
    whyThisPath,
    currentPosition: {
      summary:
        skills.length > 0
          ? `As a ${stage} learner at the ${level} level bringing ${skills.slice(0, 4).join(', ')}, you have a tangible base to connect coding or analytical logic to operational reliability.`
          : `As a ${stage} explorer starting at the ${level} level without prior technical tooling listed, your strongest asset is starting cleanly with structured systems fundamentals and ${weeklyHours}/week focus.`,
      existingAssets: [
        skills.length > 0
          ? `Existing foundation in ${skills.slice(0, 3).join(', ')} ready to apply to backend or CLI labs.`
          : `Fresh starting slate to build disciplined Linux and debugging habits cleanly.`,
        `Curiosity around ${topInterest}.`,
        `Realistic commitment of ${weeklyHours}/week (${paceLabel}).`,
      ],
    },
    skillGaps,
    firstProject: {
      title: firstProjectTitle,
      description:
        level === 'Beginner'
          ? 'Build a focused HTTP endpoint and shell health checker that detects slow/failing responses, logs structured latency timings, and documents failure recovery clearly.'
          : 'Build a containerized API backed by an asynchronous task queue, deterministic rate limiting, and a repeatable load-test benchmark comparing p50/p95 latency.',
      targetSkills: ['Linux CLI', 'HTTP & Timeouts', 'Rate Limiting', 'Load Benchmarking'],
      proofOutcome:
        'Public GitHub repository with an architecture diagram, reproducible run steps, and measured before/after latency observations.',
    },
    learningPath: {
      first: {
        topic: hasLinuxOrGit
          ? 'HTTP Request Lifecycle, Timeouts & Reverse Proxies'
          : 'Linux Shell, Process Inspection & Git Fundamentals',
        reason: hasLinuxOrGit
          ? 'Builds directly on your CLI comfort to explain network latency and failure codes.'
          : 'Removes terminal friction so every server, port, and container step is transparent.',
      },
      second: {
        topic: 'Resilient Backend APIs, Rate Limiting & Database State',
        reason: 'Connects systems theory to working code that handles bursts and invalid inputs gracefully.',
      },
      third: {
        topic: 'Docker Packaging, Structured Telemetry & Load Testing',
        reason: 'Proves your system runs reliably off your laptop and quantifies real bottlenecks.',
      },
    },
    opportunities: [
      {
        title: 'Systems, Cloud & Developer Tooling Hackathons',
        category: 'Hackathons & Buildathons',
        fitReason: `Great low-risk proving ground at the ${level} level to ship a live utility or monitoring demo in 48 hours.`,
      },
      {
        title: 'Backend & Infrastructure Engineering Internships',
        category: 'Internships & Apprenticeships',
        fitReason: `Matches your goal (${goalText}) once you finish one documented service project with measured reliability trade-offs.`,
      },
      {
        title: 'Open-Source CLI & Observability Contributions',
        category: 'Workshops & Learning Events',
        fitReason: 'Builds real confidence reading unfamiliar codebases and writing reproducible bug fixes.',
      },
    ],
    roadmap: {
      next30Days: {
        focus: 'Foundational Diagnostics & Local Environment Mastery',
        concreteActions: [
          `Dedicate ${paceLabel} to inspecting processes, ports, HTTP headers, and logs in the terminal.`,
          `Trace one full HTTP request from DNS lookup to database query and write a 1-page failure map.`,
          `Scaffold your "${firstProjectTitle}" repository with clean validation and a /health route.`,
        ],
      },
      next60Days: {
        focus: 'Resilient Service Build & Container Reproducibility',
        concreteActions: [
          'Implement bounded timeouts, retries with backoff, or rate-limit protections on core endpoints.',
          'Package the service in Docker so anyone can boot and test it with one command.',
          'Run a small synthetic load test and record the first bottleneck you uncover.',
        ],
      },
      next90Days: {
        focus: 'Benchmark Proof, Postmortem Storytelling & Readiness',
        concreteActions: [
          'Fix the bottleneck you measured (via indexing, caching, or queue decoupling) and log the delta.',
          'Publish a crisp GitHub README explaining architecture trade-offs and known limitations.',
          'Rehearse two systems bottleneck walkthroughs for internship or hackathon conversations.',
        ],
      },
    },
    nextBestAction: {
      action: `Step through the Day 30, Day 60, and Day 90 forks below, then scaffold "${firstProjectTitle}" with a single /health endpoint.`,
      estimatedTime: weeklyHours === '3–5 hrs' ? '45–60 mins' : '60–90 mins',
      whyNow: 'Testing branches interactively reveals which specialization motivates you before investing 90 days.',
    },
    comparisonSummary: {
      careerFit: `Strong fit if you enjoy ${topInterest} and diagnosing how interconnected technical pieces fail or scale.`,
      skillGap: skillGaps.slice(0, 2).map((g) => g.skill).join(' + '),
      learningEffort: getEffortSummary(level, weeklyHours),
      projectDirection: firstProjectTitle,
      opportunityTypes: 'Backend/infra internships, systems hackathons, open-source tooling',
      shortTermAction: 'Inspect HTTP/Linux failure paths and start a minimal health-checked service.',
      longTermDirection: 'Infrastructure, Backend Systems, or Cloud Reliability Engineering.',
    },
    agentContext: {
      primarySkillBottleneck: skillGaps[0]?.skill ?? 'HTTP & Linux diagnostics',
      recommendedNextQuestion:
        'Which Day 30 Systems Engineer fork fits my current skills best?',
      weeklyFocusTheme: 'Diagnose bottlenecks first, then build one small resilient artifact.',
      readinessSummary: `Sample ${level} readiness baseline at ${weeklyHours}/week.`,
    },
    assumptionsAndDisclaimer: {
      disclaimer:
        'DEMO MODE · Sample Simulation: Live Gemini AI generation is temporarily unavailable due to API quota exhaustion (HTTP 429). This interactive simulation is sample guidance adapted locally to your profile—not live Gemini output or a guaranteed career outcome.',
      assumptions: [
        `Calibrated to your current ${level} level and ${weeklyHours}/week capacity.`,
        'Assumes hands-on weekly builds rather than passive video watching alone.',
        'Use "Retry Live AI" anytime once API quota resets to regenerate with live Gemini.',
      ],
    },
  };
}

function buildProductDesignerDemo(
  profile: StudentCareerProfile,
  skills: string[],
  interests: string[],
  goalText: string
): SimulatedCareerFuture {
  const level = profile.level ?? 'Beginner';
  const weeklyHours = profile.weeklyHours ?? '5–10 hrs';
  const stage = profile.educationStage ?? 'Undergraduate';
  const paceLabel = getPaceLabel(weeklyHours);
  const topInterest = interests[0] ?? 'simplifying confusing everyday workflows';
  const hasDesignTools = skills.some((s) => /figma|ui|ux|design|research|wirefram/i.test(s));

  const skillGaps: SkillGapItem[] = [
    {
      skill: 'Unbiased User Discovery & Problem Framing',
      whyItMatters:
        'Prevents polishing screens that solve the wrong user confusion.',
      priority: 'Core',
    },
    {
      skill: hasDesignTools
        ? 'Edge-State Architecture & Design Tokens'
        : 'Figma Auto-Layout & Component Systems',
      whyItMatters:
        'Makes prototypes consistent, accessible, and ready for real engineering handoff.',
      priority: 'Core',
    },
    {
      skill: 'Moderated Usability Testing & Iteration',
      whyItMatters:
        'Case studies stand out when user feedback visibly changed your v2 layout.',
      priority: 'Important',
    },
    {
      skill: 'WCAG AA Accessibility & Microcopy Clarity',
      whyItMatters:
        'Demonstrates thoughtful craft beyond surface aesthetics.',
      priority: 'Growth',
    },
  ];

  const firstProjectTitle =
    level === 'Beginner'
      ? 'Student Onboarding Friction Redesign (1-Flow Case Study)'
      : 'Course & Career Planner Flow Redesign with 5 Usability Tests';

  return {
    careerId: 'product-designer',
    careerTitle: 'Product Designer',
    whatIfHeadline: 'WHAT IF I CHOSE PRODUCT DESIGN?',
    scenarioFraming: 'DEMO MODE · Sample Simulation',
    isDemo: true,
    personalizedFitSummary: `DEMO MODE (Sample Guidance): Tailored to your ${stage} ${level} profile (${weeklyHours}/week), this sample Product Design pathway explores turning ${topInterest} into structured user research, Figma prototypes, and validated case studies.`,
    whyThisPath: [
      {
        profileSignal:
          skills.length > 0
            ? `Skills: ${skills.slice(0, 4).join(', ')}`
            : `Level: ${level} (${stage})`,
        careerAlignment: hasDesignTools
          ? 'Your existing familiarity with design/UX concepts lets you shift quickly into structured user testing and edge-case iteration.'
          : 'You can build credible Product Design foundations quickly by pairing peer interviews with clean Figma auto-layout workflows.',
        conclusion: 'Real usability evidence matters more than flashy Dribbble visuals.',
      },
      {
        profileSignal: `Interests: ${interests.slice(0, 3).join(', ') || 'Human-centered problem solving'} · Goal: ${goalText}`,
        careerAlignment: `Product Designers bridge human psychology, interaction hierarchy, and engineering constraints across ${paceLabel}.`,
        conclusion: 'One concise before/after case study will anchor both internship and designathon applications.',
      },
    ],
    currentPosition: {
      summary: `Starting as a ${stage} ${level} learner with ${weeklyHours}/week available, your fastest edge comes from structured problem framing and testing real workflows with peers.`,
      existingAssets: [
        skills.length > 0
          ? `Transferable capabilities in ${skills.slice(0, 3).join(', ')}.`
          : 'Fresh perspective for spotting everyday student UX friction.',
        `Interest in ${topInterest}.`,
        `Steady ${weeklyHours}/week schedule (${paceLabel}).`,
      ],
    },
    skillGaps,
    firstProject: {
      title: firstProjectTitle,
      description:
        'Interview 4–5 peers on a frustrating student workflow, map drop-off points, prototype a simpler interactive flow in Figma, and validate improvements in usability tests.',
      targetSkills: ['User Interviews', 'Information Architecture', 'Figma Prototyping', 'Usability Testing'],
      proofOutcome: 'Concise 5-minute portfolio case study showing research findings and v1 -> v2 iterations.',
    },
    learningPath: {
      first: {
        topic: 'Non-Leading User Interviews & Journey Friction Mapping',
        reason: 'Ensures you solve real confusion before opening high-fidelity design tools.',
      },
      second: {
        topic: 'Figma Auto-Layout, WCAG AA Contrast & Edge States',
        reason: 'Covers loading, empty, and error states engineers actually need to implement.',
      },
      third: {
        topic: 'Moderated Usability Testing & Concise Case Storytelling',
        reason: 'Proves how user observation reshaped your final design decisions.',
      },
    },
    opportunities: [
      {
        title: 'Cross-Functional Product & Accessibility Buildathons',
        category: 'Hackathons & Buildathons',
        fitReason: 'Lets you practice fast user scoping and developer handoff in a weekend sprint.',
      },
      {
        title: 'Product & UX Design Internships and Apprenticeships',
        category: 'Internships & Apprenticeships',
        fitReason: `Directly aligns with your goal (${goalText}) once 1–2 evidence-backed case studies are ready.`,
      },
      {
        title: 'Product Case Challenges & Collegiate Designathons',
        category: 'Competitions & Ideathons',
        fitReason: 'Sharpens rapid framing and 5-minute stakeholder pitch clarity.',
      },
    ],
    roadmap: {
      next30Days: {
        focus: 'User Discovery & Low-Fidelity Flow Structure',
        concreteActions: [
          'Write a 6-question interview guide and talk to 4 peers about one confusing campus workflow.',
          'Sketch 2 contrasting low-fidelity flow options including empty/error recovery.',
          'Set up reusable Figma spacing, typography, and WCAG AA color tokens.',
        ],
      },
      next60Days: {
        focus: 'Interactive Prototyping & Usability Validation',
        concreteActions: [
          'Build an interactive mid-to-high fidelity Figma prototype for the core user task.',
          'Run 5 short moderated usability sessions and log every point of hesitation.',
          'Ship a targeted v2 iteration fixing the #1 usability blocker.',
        ],
      },
      next90Days: {
        focus: 'Case Study Storytelling & Critique Readiness',
        concreteActions: [
          'Publish a crisp case study leading with problem, constraints, and before/after proof.',
          'Present your walkthrough in a campus design critique or weekend designathon.',
          'Practice two product critique / portfolio walkthrough questions in Interview Prep.',
        ],
      },
    },
    nextBestAction: {
      action: `Pick one frustrating student tool and write 5 unbiased user-interview questions for "${firstProjectTitle}".`,
      estimatedTime: '40 mins',
      whyNow: 'Grounded user quotes instantly differentiate real product designers from visual-only portfolios.',
    },
    comparisonSummary: {
      careerFit: `Strong fit if ${topInterest} excites you and you enjoy iterative user testing + visual craft.`,
      skillGap: skillGaps.slice(0, 2).map((g) => g.skill).join(' + '),
      learningEffort: getEffortSummary(level, weeklyHours),
      projectDirection: firstProjectTitle,
      opportunityTypes: 'UX/product internships, designathons, product case competitions',
      shortTermAction: 'Interview 4 peers and sketch two low-fidelity flow alternatives.',
      longTermDirection: 'Product Design, UX Design, or User Experience Research.',
    },
    agentContext: {
      primarySkillBottleneck: skillGaps[0].skill,
      recommendedNextQuestion: 'How do I structure a strong 5-minute UX case study as a beginner?',
      weeklyFocusTheme: 'Observe real user friction first, then iterate visibly.',
      readinessSummary: `Sample ${level} Product Design readiness at ${weeklyHours}/week.`,
    },
    assumptionsAndDisclaimer: {
      disclaimer:
        'DEMO MODE · Sample Simulation: Live Gemini AI generation is temporarily unavailable due to API quota exhaustion (HTTP 429). This projection is sample guidance adapted locally to your profile—not live Gemini output or a guaranteed outcome.',
      assumptions: [
        `Scoped to your ${level} background and ${weeklyHours}/week capacity.`,
        'Assumes peer usability access (4–5 classmates or friends) for prototype validation.',
        'Use "Retry Live AI" anytime once API quota resets.',
      ],
    },
  };
}

function buildDataAnalystDemo(
  profile: StudentCareerProfile,
  skills: string[],
  interests: string[],
  goalText: string
): SimulatedCareerFuture {
  const level = profile.level ?? 'Beginner';
  const weeklyHours = profile.weeklyHours ?? '5–10 hrs';
  const stage = profile.educationStage ?? 'Undergraduate';
  const paceLabel = getPaceLabel(weeklyHours);
  const topInterest = interests[0] ?? 'uncovering patterns behind shifting metrics';
  const hasSqlOrPython = skills.some((s) => /sql|python|pandas|excel|spreadsheet|data|stat/i.test(s));

  const skillGaps: SkillGapItem[] = [
    {
      skill: hasSqlOrPython
        ? 'SQL Window Functions & Cohort Segmentation'
        : 'Relational SQL Joins, GROUP BY & CTEs',
      whyItMatters:
        'SQL is the daily foundation for slicing user, operations, and product tables reliably.',
      priority: 'Core',
    },
    {
      skill: 'Data Hygiene & Skeptical Sanity Checks',
      whyItMatters:
        'Prevents executive embarrassment from duplicate IDs, skewed means, or broken logging.',
      priority: 'Core',
    },
    {
      skill: 'Annotated Visualization & Executive Storytelling',
      whyItMatters:
        'Decision-makers act on 3 crisp headline findings, not 15 unannotated plots.',
      priority: 'Important',
    },
    {
      skill: 'Experimentation & Guardrail Metric Framing',
      whyItMatters:
        'Distinguishes mature product/business analysts during interviews.',
      priority: 'Growth',
    },
  ];

  const firstProjectTitle =
    level === 'Beginner'
      ? 'Public Transit / Campus Operations Bottleneck Investigation'
      : 'SaaS Product Funnel & Weekly Cohort Retention Brief';

  return {
    careerId: 'data-analyst',
    careerTitle: 'Data Analyst',
    whatIfHeadline: 'WHAT IF I PURSUED DATA ANALYSIS?',
    scenarioFraming: 'DEMO MODE · Sample Simulation',
    isDemo: true,
    personalizedFitSummary: `DEMO MODE (Sample Guidance): Adapted to your ${stage} ${level} profile (${weeklyHours}/week), this sample Data Analyst pathway maps how to combine SQL/Python fluency with skeptical data hygiene and clear decision memos.`,
    whyThisPath: [
      {
        profileSignal:
          skills.length > 0
            ? `Skills: ${skills.slice(0, 4).join(', ')}`
            : `Level: ${level} (${stage})`,
        careerAlignment: hasSqlOrPython
          ? 'Your existing SQL/Python/spreadsheet familiarity accelerates moving straight into cohort joins and executive decision briefs.'
          : 'Data Analysis offers fast early momentum through structured spreadsheets, SQL queries, and clean public dataset investigations.',
        conclusion: 'Pair every query with an explicit business or operational question.',
      },
      {
        profileSignal: `Interests: ${interests.slice(0, 3).join(', ') || 'Analytical pattern discovery'} · Goal: ${goalText}`,
        careerAlignment: `Exploring ${topInterest} matches daily analytics work—isolating which cohort moved and why.`,
        conclusion: `Using ${paceLabel}, you can deliver a portfolio-ready dataset brief in 4–6 weeks.`,
      },
    ],
    currentPosition: {
      summary: `As a ${stage} ${level} learner committing ${weeklyHours}/week, pairing technical querying with crisp 1-page decision storytelling creates an immediate differentiator.`,
      existingAssets: [
        skills.length > 0
          ? `Current technical/analytical base in ${skills.slice(0, 3).join(', ')}.`
          : 'Structured curiosity ready for foundational SQL and spreadsheet analysis.',
        `Interest in ${topInterest}.`,
        `Weekly budget of ${weeklyHours}/week (${paceLabel}).`,
      ],
    },
    skillGaps,
    firstProject: {
      title: firstProjectTitle,
      description:
        'Audit a messy public dataset for missingness and outliers, isolate peak bottleneck or retention shifts in SQL/Python, and present 3 actionable recommendations with caveats.',
      targetSkills: ['SQL Joins & CTEs', 'Data Cleaning', 'Cohort Segmentation', 'Executive Briefs'],
      proofOutcome: 'Reproducible GitHub repo opening directly to a 1-page visual executive summary.',
    },
    learningPath: {
      first: {
        topic: hasSqlOrPython
          ? 'SQL Window Functions, Funnel Denominators & Bias Checks'
          : 'Core SQL Filtering, Joins, Aggregations & Medians vs. Means',
        reason: 'Builds reliable slicing habits before touching advanced visualizations.',
      },
      second: {
        topic: 'Python (pandas) or Spreadsheet Cleaning Pipelines',
        reason: 'Handles messy dates, duplicates, and null anomalies reproducibly.',
      },
      third: {
        topic: 'Decision-Focused Visuals & Guardrail Metric Framing',
        reason: 'Turns charts into clear recommendations stakeholders actually trust.',
      },
    },
    opportunities: [
      {
        title: 'Civic & Open-Data Analytics Buildathons',
        category: 'Hackathons & Buildathons',
        fitReason: 'Great collaborative sprint to turn public records into clear decision insights.',
      },
      {
        title: 'Data, Product & Business Analytics Internships',
        category: 'Internships & Apprenticeships',
        fitReason: `Matches your goal (${goalText}) once one reproducible SQL/Python dataset brief is published.`,
      },
      {
        title: 'Datathons & Quantitative Case Competitions',
        category: 'Competitions & Ideathons',
        fitReason: 'Tests how calmly you structure ambiguous metrics under time constraints.',
      },
    ],
    roadmap: {
      next30Days: {
        focus: 'SQL Query Fluency & Data Hygiene Discipline',
        concreteActions: [
          'Complete 20+ progressive SQL queries covering joins, CTEs, and rolling aggregations.',
          'Select a public dataset and write a cleaning log documenting nulls, duplicates, and skew.',
          'Formulate 3 falsifiable analytical questions before plotting any charts.',
        ],
      },
      next60Days: {
        focus: 'Segmented Investigation & Clear Visual Comparisons',
        concreteActions: [
          'Segment your metrics by cohort, time window, or category to expose hidden spikes.',
          'Create 3 high-contrast charts each leading with a takeaway headline.',
          'Cross-check findings with median/p90 slices and guardrail caveats.',
        ],
      },
      next90Days: {
        focus: 'Executive Decision Brief & Interview Case Prep',
        concreteActions: [
          'Publish your flagship repo with a 5-line Executive Summary at the top of the README.',
          'Practice answering metric-drop diagnostic questions in Interview Prep.',
          'Join one campus datathon or peer chart critique session.',
        ],
      },
    },
    nextBestAction: {
      action: `Download one open operational CSV and run a 30-minute data quality check (row counts, nulls, duplicates) for "${firstProjectTitle}".`,
      estimatedTime: '45 mins',
      whyNow: 'Catching dirty schemas early is the fastest habit separating dependable analysts from chart-only beginners.',
    },
    comparisonSummary: {
      careerFit: `Strong fit if ${topInterest} energizes you and you like turning noisy records into clear decisions.`,
      skillGap: skillGaps.slice(0, 2).map((g) => g.skill).join(' + '),
      learningEffort: getEffortSummary(level, weeklyHours),
      projectDirection: firstProjectTitle,
      opportunityTypes: 'Data/product analyst internships, datathons, civic analytics sprints',
      shortTermAction: 'Practice SQL joins/CTEs and audit one public CSV for anomalies.',
      longTermDirection: 'Data Analytics, Product Analytics, or Applied Analytics Engineering.',
    },
    agentContext: {
      primarySkillBottleneck: skillGaps[0].skill,
      recommendedNextQuestion: 'How do I structure a strong Data Analyst portfolio project without prior work experience?',
      weeklyFocusTheme: 'Verify data hygiene first, then tell one sharp decision story.',
      readinessSummary: `Sample ${level} Data Analyst readiness at ${weeklyHours}/week.`,
    },
    assumptionsAndDisclaimer: {
      disclaimer:
        'DEMO MODE · Sample Simulation: Live Gemini AI generation is temporarily unavailable due to API quota exhaustion (HTTP 429). This projection is sample guidance adapted locally to your profile—not live Gemini output or a guaranteed outcome.',
      assumptions: [
        `Calibrated to your ${level} baseline and ${weeklyHours}/week study pace.`,
        'Uses open public datasets or documented schemas so no proprietary data is required.',
        'Use "Retry Live AI" anytime once API quota resets.',
      ],
    },
  };
}

export function buildDemoCareerSimulation(
  careerId: PerspectiveId,
  profile: StudentCareerProfile
): SimulatedCareerFuture {
  const skills = collectTokens(profile.skills, profile.customSkillsText);
  const interests = collectTokens(profile.interests, profile.customInterestsText);
  const goalText =
    profile.careerGoal.trim() || 'explore career fit and build practical portfolio readiness';

  if (careerId === 'product-designer') {
    return buildProductDesignerDemo(profile, skills, interests, goalText);
  }
  if (careerId === 'data-analyst') {
    return buildDataAnalystDemo(profile, skills, interests, goalText);
  }
  return buildSystemsEngineerDemo(profile, skills, interests, goalText);
}

import type {PerspectiveId} from './perspectives';
import type {CareerAccent, SkillGapItem} from '../types/careerSimulation';

export interface DashboardInsightResult {
  headline: string;
  insight: string;
  recommendedFocusRole: PerspectiveId;
  nextSuggestedPrompt: string;
  generatedAt: string;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'mentor';
  text: string;
  actionItems?: string[];
  followUpQuestions?: string[];
  timestamp: string;
  isDemo?: boolean;
}

export type CompassDomain =
  | 'All'
  | 'Systems & Engineering'
  | 'Product & Design'
  | 'Data & Intelligence';

export interface CareerCompassRole {
  id: string;
  title: string;
  domain: Exclude<CompassDomain, 'All'>;
  accent: CareerAccent;
  linkedPerspectiveId?: PerspectiveId;
  tagline: string;
  dayToDayReality: string;
  coreFoundations: string[];
  technicalStack: string[];
  problemSolvingHabits: string[];
  firstDeliverable: string;
  learningCurve: string;
  idealFor: string;
  entryOpportunities: string;
}

export const CAREER_COMPASS_ROLES: CareerCompassRole[] = [
  {
    id: 'systems-engineer',
    title: 'Systems Engineer',
    domain: 'Systems & Engineering',
    accent: 'blue',
    linkedPerspectiveId: 'systems-engineer',
    tagline: 'Architect reliable, scalable software and infrastructure that holds steady under peak load.',
    dayToDayReality:
      'Diagnosing bottlenecks, designing service boundaries, automating Linux/cloud workflows, and testing failure recovery.',
    coreFoundations: ['Operating Systems & Linux', 'Computer Networking', 'Concurrency & Bottleneck Modeling'],
    technicalStack: ['Python or Go', 'Docker & Containers', 'REST APIs & Databases', 'Observability Logs'],
    problemSolvingHabits: ['Root-cause isolation', 'Trade-off evaluation', 'Runbook documentation'],
    firstDeliverable: 'A load-tested API service with container deployment and latency benchmarking.',
    learningCurve: 'Steep technical fundamentals early; compounds rapidly once core Linux and networking click.',
    idealFor: 'Students who enjoy understanding how interconnected machines and workflows operate beneath the surface.',
    entryOpportunities: 'Infrastructure internships, backend hackathons, open-source tooling tracks.',
  },
  {
    id: 'product-designer',
    title: 'Product Designer',
    domain: 'Product & Design',
    accent: 'purple',
    linkedPerspectiveId: 'product-designer',
    tagline: 'Turn messy user confusion into intuitive workflows, interfaces, and measurable product clarity.',
    dayToDayReality:
      'Interviewing users, mapping task friction, prototyping flows in Figma, and collaborating closely with engineers.',
    coreFoundations: ['User Research & Synthesis', 'Information Architecture', 'Interaction & Visual Hierarchy'],
    technicalStack: ['Figma & Prototyping', 'Design Systems & Tokens', 'Usability Testing', 'Accessibility Standards'],
    problemSolvingHabits: ['Empathy with constraints', 'Rapid low-fidelity iteration', 'Critique-driven refinement'],
    firstDeliverable: 'An end-to-end problem-to-prototype case study validated with 5 real user tests.',
    learningCurve: 'Accessible entry through visual craft; mastery comes from framing the right product problem.',
    idealFor: 'Students who notice frustrating everyday experiences and love connecting human psychology with craft.',
    entryOpportunities: 'Designathons, product case competitions, UX/product design internships.',
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    domain: 'Data & Intelligence',
    accent: 'cyan',
    linkedPerspectiveId: 'data-analyst',
    tagline: 'Transform raw operational records into clear metrics, experiments, and high-stakes decisions.',
    dayToDayReality:
      'Writing SQL joins and window queries, cleaning noisy tables, building dashboards, and briefing stakeholders.',
    coreFoundations: ['Relational Data & SQL', 'Descriptive & Inferential Statistics', 'Metric Definition'],
    technicalStack: ['SQL', 'Python (pandas) or R', 'Spreadsheets / BI Dashboards', 'Data Visualization'],
    problemSolvingHabits: ['Skeptical data validation', 'Cohort segmentation', 'Executive storytelling'],
    firstDeliverable: 'A cleaned public dataset investigation with SQL queries, charts, and 3 concrete recommendations.',
    learningCurve: 'Fast practical momentum in SQL and spreadsheets; deepens with statistical judgment and domain sense.',
    idealFor: 'Students curious about why trends shift and how numbers expose hidden behavior.',
    entryOpportunities: 'Datathons, analytics case challenges, business/product analyst internships.',
  },
  {
    id: 'cloud-reliability-engineer',
    title: 'Cloud & DevOps Engineer',
    domain: 'Systems & Engineering',
    accent: 'blue',
    linkedPerspectiveId: 'systems-engineer',
    tagline: 'Bridge code and production environments through CI/CD automation, cloud architecture, and resilience.',
    dayToDayReality:
      'Automating deployments, monitoring uptime alerts, hardening cloud configurations, and eliminating manual release steps.',
    coreFoundations: ['Linux Administration', 'Networking & DNS/TLS', 'Infrastructure as Code'],
    technicalStack: ['GitHub Actions / CI', 'Docker & Kubernetes basics', 'Terraform', 'Cloud Monitoring'],
    problemSolvingHabits: ['Automate repetitive toil', 'Fail-safe rollbacks', 'Blameless postmortems'],
    firstDeliverable: 'Automated CI/CD pipeline deploying a containerized web service with health alerts.',
    learningCurve: 'Builds directly on Systems Engineer foundations; rewards hands-on home-lab experimentation.',
    idealFor: 'Students who like automation, command-line tooling, and keeping live applications dependable.',
    entryOpportunities: 'Cloud engineering internships, DevOps student challenges, open-source infrastructure.',
  },
  {
    id: 'ux-researcher',
    title: 'UX Researcher',
    domain: 'Product & Design',
    accent: 'purple',
    linkedPerspectiveId: 'product-designer',
    tagline: 'Uncover how real people think, struggle, and decide—guiding product teams before a single line is built.',
    dayToDayReality:
      'Designing interview scripts, running usability sessions, synthesizing qualitative themes, and aligning product roadmaps.',
    coreFoundations: ['Qualitative Interviewing', 'Behavioral Synthesis', 'Survey & Usability Design'],
    technicalStack: ['Research Repositories', 'Usability Testing Tools', 'Journey Mapping', 'Basic Quant Metrics'],
    problemSolvingHabits: ['Unbiased listening', 'Pattern clustering', 'Evidence-backed persuasion'],
    firstDeliverable: 'A generative + usability research report uncovering top user blockers in a student workflow.',
    learningCurve: 'Strong synergy with psychology, communication, and Product Design case studies.',
    idealFor: 'Students fascinated by human behavior, structured questioning, and evidence over guesswork.',
    entryOpportunities: 'UX research fellowships, civic tech sprints, product discovery internships.',
  },
  {
    id: 'ml-analytics-engineer',
    title: 'Applied Analytics & ML Engineer',
    domain: 'Data & Intelligence',
    accent: 'cyan',
    linkedPerspectiveId: 'data-analyst',
    tagline: 'Combine clean data pipelines with predictive modeling to power intelligent product features.',
    dayToDayReality:
      'Structuring feature tables, evaluating model drift, building baseline forecasts, and measuring real-world accuracy.',
    coreFoundations: ['Data Modeling & ETL', 'Probability & Regression', 'Model Evaluation Discipline'],
    technicalStack: ['Python & scikit-learn', 'SQL / dbt', 'Jupyter Notebooks', 'Feature Pipelines'],
    problemSolvingHabits: ['Baseline-first modeling', 'Leakage prevention', 'Error analysis'],
    firstDeliverable: 'An interpretable forecasting notebook comparing baseline heuristics against trained models.',
    learningCurve: 'Requires solid Data Analyst + Python engineering rigor before jumping to complex models.',
    idealFor: 'Students who enjoy both mathematical modeling and writing clean, reproducible data code.',
    entryOpportunities: 'Applied ML competitions, data engineering internships, campus research labs.',
  },
];

export interface SimulatorDecisionOption {
  id: string;
  label: string;
  challenge: string;
  outcome: string;
  tradeoff: string;
  skillUnlocked: string;
}

export interface SimulatorQuickPreview {
  careerId: PerspectiveId;
  roleTitle: string;
  accent: CareerAccent;
  signatureTagline: string;
  scenarioPrompt: string;
  options: SimulatorDecisionOption[];
}

export const SIMULATOR_QUICK_PREVIEWS: SimulatorQuickPreview[] = [
  {
    careerId: 'systems-engineer',
    roleTitle: 'Systems Engineer',
    accent: 'blue',
    signatureTagline: '7-stage branching simulation · Day 30 / 60 / 90 forks',
    scenarioPrompt:
      'Day 30 Fork: Your student service slows down when concurrent requests spike. Where do you focus your next 30 days?',
    options: [
      {
        id: 'linux',
        label: 'Linux & Process Diagnostics',
        challenge: 'You trace CPU throttling, socket limits, and background worker starvation in shell logs.',
        outcome: 'Builds deep OS intuition for diagnosing production bottlenecks rather than guessing.',
        tradeoff: 'Stronger operational mastery, slightly slower feature-level UI progress.',
        skillUnlocked: 'Process Profiling & CLI Diagnostics',
      },
      {
        id: 'networking',
        label: 'Networking & Traffic Flow',
        challenge: 'You inspect DNS lookups, TLS handshakes, and reverse-proxy timeouts across service hops.',
        outcome: 'Unlocks system-wide latency thinking essential for distributed and cloud architectures.',
        tradeoff: 'Higher conceptual abstraction early; requires disciplined packet/HTTP tracing.',
        skillUnlocked: 'HTTP/TLS & Queue Bottleneck Tracing',
      },
      {
        id: 'backend-dev',
        label: 'Backend Service Architecture',
        challenge: 'You refactor database queries, add connection pooling, and introduce clean API rate limits.',
        outcome: 'Produces a tangible portfolio API fast while reinforcing clean modular boundaries.',
        tradeoff: 'Quick builder momentum, though lower-level OS/network gaps must be revisited later.',
        skillUnlocked: 'API Resilience & Query Optimization',
      },
    ],
  },
  {
    careerId: 'product-designer',
    roleTitle: 'Product Designer',
    accent: 'purple',
    signatureTagline: 'Human-centered friction & prototype simulation',
    scenarioPrompt:
      'Product Challenge: First-time students abandon onboarding on step 2. How do you investigate and respond?',
    options: [
      {
        id: 'interviews',
        label: 'Run 5 Rapid User Interviews',
        challenge: 'Students reveal they hesitate because jargon makes the first choice feel irreversible.',
        outcome: 'Reframes the real bottleneck from UI polish to psychological clarity and copy hierarchy.',
        tradeoff: 'Takes 4–5 days before touching visuals, preventing wasted polished screens.',
        skillUnlocked: 'Problem Framing & Usability Synthesis',
      },
      {
        id: 'prototype',
        label: 'Prototype 2 Competing Flows',
        challenge: 'You build interactive Figma flows testing progressive disclosure vs. single-screen setup.',
        outcome: 'Generates concrete comparative usability evidence you can feature in a case study.',
        tradeoff: 'Requires tight scoping so prototypes test decisions rather than cosmetic details.',
        skillUnlocked: 'Interactive Prototyping & Flow Testing',
      },
      {
        id: 'design-system',
        label: 'Audit Hierarchy & Design System',
        challenge: 'You strip competing visual noise, clarify primary CTA contrast, and standardize spacing.',
        outcome: 'Dramatically improves scannability and accessibility across the entire product surface.',
        tradeoff: 'Polishes surface legibility, but needs user validation to confirm mental-model fit.',
        skillUnlocked: 'Visual Hierarchy & Accessible Tokens',
      },
    ],
  },
  {
    careerId: 'data-analyst',
    roleTitle: 'Data Analyst',
    accent: 'cyan',
    signatureTagline: 'Metric diagnosis & decision-storytelling simulation',
    scenarioPrompt:
      'Analytics Challenge: Weekly engagement dropped 18% after a feature update. What do you examine first?',
    options: [
      {
        id: 'cohort-sql',
        label: 'Cohort Retention in SQL',
        challenge: 'Writing window-function cohort queries reveals the drop came strictly from new mobile users.',
        outcome: 'Prevents an organization-wide panic rollback by isolating the exact affected segment.',
        tradeoff: 'Demands clean event-table joins and careful handling of null/duplicate timestamps.',
        skillUnlocked: 'SQL Cohort & Funnel Diagnostics',
      },
      {
        id: 'data-quality',
        label: 'Audit Instrumentation & Bias',
        challenge: 'You check logging schemas first and spot a renamed mobile event firing intermittently.',
        outcome: 'Saves leadership from acting on a phantom drop caused by broken telemetry.',
        tradeoff: 'Less glamorous than predictive charts, yet defines trustworthy senior analysts.',
        skillUnlocked: 'Data Hygiene & Anomaly Verification',
      },
      {
        id: 'decision-brief',
        label: 'Build Decision-Focused Brief',
        challenge: 'You pair funnel drop visuals with 3 testable hypotheses and estimated impact ranges.',
        outcome: 'Turns raw SQL findings into an actionable product meeting rather than a passive chart dump.',
        tradeoff: 'Requires translating statistical caveats into clear, plain language for stakeholders.',
        skillUnlocked: 'Executive Data Storytelling',
      },
    ],
  },
];

export interface BaselineMilestone {
  id: string;
  phase: '30' | '60' | '90';
  title: string;
  detail: string;
}

export interface BaselineRoadmapTrack {
  careerId: PerspectiveId;
  roleTitle: string;
  defaultGoal: string;
  recommendedSkills: SkillGapItem[];
  suggestedProject: {
    title: string;
    description: string;
    targetSkills: string[];
    proofOutcome: string;
  };
  milestones: BaselineMilestone[];
}

export const BASELINE_ROADMAP_TRACKS: Record<PerspectiveId, BaselineRoadmapTrack> = {
  'systems-engineer': {
    careerId: 'systems-engineer',
    roleTitle: 'Systems Engineer',
    defaultGoal: 'Build internship-ready systems engineering fluency in Linux, networking, and reliable backend services.',
    recommendedSkills: [
      {skill: 'Linux CLI & Process Diagnostics', whyItMatters: 'Lets you inspect services, logs, and resource limits directly.', priority: 'Core'},
      {skill: 'HTTP, DNS & Service Networking', whyItMatters: 'Explains latency, timeouts, and distributed failure modes.', priority: 'Core'},
      {skill: 'Containerized API & Caching', whyItMatters: 'Turns conceptual architecture into reproducible deployed code.', priority: 'Important'},
      {skill: 'Load Testing & Observability', whyItMatters: 'Proves resilience with measurable latency benchmarks.', priority: 'Growth'},
    ],
    suggestedProject: {
      title: 'Resilient Queue & Rate-Limited Task Service',
      description:
        'Build a lightweight REST API backed by a worker queue and SQLite/Postgres, package it with Docker, and benchmark p95 latency under simulated traffic spikes.',
      targetSkills: ['Linux CLI', 'REST APIs', 'Docker', 'Load Benchmarking'],
      proofOutcome: 'Public GitHub repository with architecture diagram, reproducible setup, and measured throughput report.',
    },
    milestones: [
      {id: 'se-30-1', phase: '30', title: 'Master essential Linux shell, processes, and Git workflows', detail: 'Practice inspecting ports, processes, logs, and environment variables daily.'},
      {id: 'se-30-2', phase: '30', title: 'Trace an HTTP request end-to-end (DNS -> TLS -> API -> DB)', detail: 'Write a short systems note documenting failure points along the path.'},
      {id: 'se-60-1', phase: '60', title: 'Build and containerize a rate-limited backend service', detail: 'Expose health checks, structured error logs, and clean retry handling.'},
      {id: 'se-60-2', phase: '60', title: 'Run synthetic load benchmarks and identify the first bottleneck', detail: 'Measure p50/p95 response times before and after caching or indexing.'},
      {id: 'se-90-1', phase: '90', title: 'Deploy publicly and publish a technical postmortem/README', detail: 'Document trade-offs clearly so engineers reviewing your portfolio see real judgment.'},
      {id: 'se-90-2', phase: '90', title: 'Complete 2 timed systems debugging or architecture walkthroughs', detail: 'Prepare concise explanations of reliability choices for internship interviews.'},
    ],
  },
  'product-designer': {
    careerId: 'product-designer',
    roleTitle: 'Product Designer',
    defaultGoal: 'Develop a human-centered product design portfolio anchored in user research, prototyping, and visual clarity.',
    recommendedSkills: [
      {skill: 'User Interview & Friction Synthesis', whyItMatters: 'Grounds design decisions in real student or user pain points.', priority: 'Core'},
      {skill: 'Figma Components & Auto-Layout', whyItMatters: 'Accelerates clean, consistent interface iteration.', priority: 'Core'},
      {skill: 'Usability Testing & Iteration', whyItMatters: 'Validates whether users actually understand your flow.', priority: 'Important'},
      {skill: 'WCAG Accessibility & Microcopy', whyItMatters: 'Separates thoughtful product craft from surface aesthetics.', priority: 'Growth'},
    ],
    suggestedProject: {
      title: 'Student Course & Career Planner Friction Redesign',
      description:
        'Interview 5 peers on how they choose electives or internships, map their drop-off points, prototype a clearer decision flow in Figma, and re-test.',
      targetSkills: ['User Research', 'Information Architecture', 'Figma Prototyping', 'Usability Testing'],
      proofOutcome: 'Concise 5-minute portfolio case study showing before/after evidence and usability findings.',
    },
    milestones: [
      {id: 'pd-30-1', phase: '30', title: 'Run 4 structured user interviews on a real student workflow', detail: 'Capture exact quotes, hesitations, and workarounds without leading questions.'},
      {id: 'pd-30-2', phase: '30', title: 'Build a reusable Figma spacing, typography, and color token kit', detail: 'Audit contrast ratios against WCAG AA legibility standards.'},
      {id: 'pd-60-1', phase: '60', title: 'Create 2 contrasting low-to-mid fidelity flow concepts', detail: 'Map edge cases, empty states, and error recovery explicitly.'},
      {id: 'pd-60-2', phase: '60', title: 'Conduct 5 moderated usability tests on your interactive prototype', detail: 'Log task completion confusion and iterate the weakest step.'},
      {id: 'pd-90-1', phase: '90', title: 'Publish a scannable problem-to-outcome case study', detail: 'Lead with the problem, constraints, trade-offs, and validated improvements.'},
      {id: 'pd-90-2', phase: '90', title: 'Participate in a weekend designathon or critique session', detail: 'Practice articulating design rationale clearly to engineers and PMs.'},
    ],
  },
  'data-analyst': {
    careerId: 'data-analyst',
    roleTitle: 'Data Analyst',
    defaultGoal: 'Build strong SQL, Python/spreadsheet analysis, and executive storytelling skills backed by real dataset investigations.',
    recommendedSkills: [
      {skill: 'SQL Joins, Aggregations & Window Functions', whyItMatters: 'Core everyday language for slicing relational product and operations tables.', priority: 'Core'},
      {skill: 'Data Cleaning & Sanity Verification', whyItMatters: 'Catches duplicates, missing slices, and misleading averages early.', priority: 'Core'},
      {skill: 'Cohort & Funnel Visualization', whyItMatters: 'Reveals behavioral shifts clearly without chart clutter.', priority: 'Important'},
      {skill: 'Decision-Focused Analytical Framing', whyItMatters: 'Connects metrics to realistic actions stakeholders can take.', priority: 'Growth'},
    ],
    suggestedProject: {
      title: 'Public Transit / Campus Operations Bottleneck Analysis',
      description:
        'Clean a multi-month public operational dataset using SQL and Python/Excel, diagnose peak-hour delays, and present 3 prioritized recommendations.',
      targetSkills: ['SQL', 'Data Cleaning', 'Cohort Analysis', 'Executive Storytelling'],
      proofOutcome: 'Reproducible notebook + clean 1-page visual executive summary with explicit caveats.',
    },
    milestones: [
      {id: 'da-30-1', phase: '30', title: 'Write 25+ progressive SQL queries using GROUP BY, CTEs, and window functions', detail: 'Focus on ranking, rolling averages, and cohort retention tables.'},
      {id: 'da-30-2', phase: '30', title: 'Complete a rigorous data-cleaning checklist on a messy CSV dataset', detail: 'Document null rates, outlier treatment, and unit normalization.'},
      {id: 'da-60-1', phase: '60', title: 'Build a multi-slice exploratory analysis in Python (pandas) or BI tool', detail: 'Pair clean tables with annotated trend charts answering one central question.'},
      {id: 'da-60-2', phase: '60', title: 'Design an A/B or metric-tradeoff evaluation memo', detail: 'Define primary success metrics alongside guardrail metrics.'},
      {id: 'da-90-1', phase: '90', title: 'Publish your flagship dataset investigation with an executive summary', detail: 'Lead with 3 clear insights and transparent assumptions/limitations.'},
      {id: 'da-90-2', phase: '90', title: 'Enter a student datathon or timed SQL/case analysis challenge', detail: 'Practice turning ambiguous prompts into structured analysis under time limits.'},
    ],
  },
};

export type LearningResourceType =
  | 'Recommended Course'
  | 'Learning Resource'
  | 'Technical Tutorial'
  | 'Practical Project';

export interface LearningHubItem {
  id: string;
  title: string;
  type: LearningResourceType;
  careerId: PerspectiveId;
  roleLabel: string;
  estimatedHours: string;
  level: 'Beginner' | 'Intermediate' | 'All Levels';
  summary: string;
  skillsCovered: string[];
  studySteps: string[];
}

export const LEARNING_HUB_ITEMS: LearningHubItem[] = [
  {
    id: 'lh-se-course',
    title: 'Foundations of Distributed Systems & Operational Reliability',
    type: 'Recommended Course',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    estimatedHours: '12 hrs',
    level: 'Beginner',
    summary:
      'Structured self-paced curriculum covering service latency, queues, caching trade-offs, and single-point bottleneck analysis.',
    skillsCovered: ['System Architecture', 'Latency Budgets', 'Queue Decoupling'],
    studySteps: [
      'Map request lifecycles from client browser to database storage.',
      'Compare synchronous vs. asynchronous worker queue designs.',
      'Analyze how timeouts, retries, and backpressure prevent cascading failures.',
    ],
  },
  {
    id: 'lh-se-resource',
    title: 'Linux Command Line, Processes & Socket Diagnostics Field Guide',
    type: 'Learning Resource',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    estimatedHours: '4 hrs',
    level: 'All Levels',
    summary:
      'Reference playbook of practical shell commands for inspecting memory, open ports, logs, and runaway background tasks.',
    skillsCovered: ['Linux CLI', 'Process Inspection', 'Log Filtering'],
    studySteps: [
      'Practice piping logs with grep, awk, and journal inspection commands.',
      'Trace open network ports and active connections locally.',
      'Write a clean shell script automating environment checks.',
    ],
  },
  {
    id: 'lh-se-tutorial',
    title: 'Step-by-Step: Adding Rate Limiting & Health Probes to an Express API',
    type: 'Technical Tutorial',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    estimatedHours: '3 hrs',
    level: 'Intermediate',
    summary:
      'Hands-on engineering tutorial implementing token-bucket rate limiting, graceful shutdown hooks, and structured health telemetry.',
    skillsCovered: ['Node / TypeScript', 'API Resilience', 'Observability'],
    studySteps: [
      'Implement deterministic request validation and bounded timeouts.',
      'Add a lightweight sliding-window rate limiter on write routes.',
      'Benchmark p95 latency under 50 concurrent simulated callers.',
    ],
  },
  {
    id: 'lh-se-project',
    title: 'Practical Project: Peak-Surge Queue Simulator & Bottleneck Report',
    type: 'Practical Project',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    estimatedHours: '8 hrs',
    level: 'Beginner',
    summary:
      'Model an arrival surge against multi-stage service counters in code and quantify how stage decoupling cuts wait times.',
    skillsCovered: ['Capacity Modeling', 'Python / TypeScript', 'Trade-off Analysis'],
    studySteps: [
      'Simulate baseline single-queue arrival spikes over a 45-minute window.',
      'Test two interventions: pre-order batching and express lane routing.',
      'Publish a short technical write-up highlighting improvements and downsides.',
    ],
  },
  {
    id: 'lh-pd-course',
    title: 'Human-Centered Product Design: From Friction to Clear Flows',
    type: 'Recommended Course',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    estimatedHours: '10 hrs',
    level: 'Beginner',
    summary:
      'End-to-end course connecting qualitative user discovery, information architecture, and testable interaction design.',
    skillsCovered: ['User Discovery', 'Task Flows', 'Usability Principles'],
    studySteps: [
      'Practice framing problem statements without jumping to UI solutions.',
      'Audit existing campus or consumer apps for cognitive load blockers.',
      'Design low-fidelity wireframes covering empty, loading, and error states.',
    ],
  },
  {
    id: 'lh-pd-resource',
    title: 'WCAG AA Contrast, Typography & Design System Token Handbook',
    type: 'Learning Resource',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    estimatedHours: '3.5 hrs',
    level: 'All Levels',
    summary:
      'Practical visual craft guide on spacing math, semantic color restraint, accessible contrast ratios, and component states.',
    skillsCovered: ['Accessibility', 'Typographic Scale', 'Design Tokens'],
    studySteps: [
      'Verify foreground-to-surface contrast >= 4.5:1 across dark and light cards.',
      'Define consistent padding, border radius, and interactive focus rings.',
      'Eliminate decorative noise in favor of scannable hierarchy.',
    ],
  },
  {
    id: 'lh-pd-tutorial',
    title: 'Technical Tutorial: Prototyping Interactive Branching Flows in Figma',
    type: 'Technical Tutorial',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    estimatedHours: '2.5 hrs',
    level: 'Beginner',
    summary:
      'Build reusable component variants, auto-layout grids, and interactive state transitions ready for live user testing.',
    skillsCovered: ['Figma Auto-Layout', 'Interactive Variants', 'Prototype Testing'],
    studySteps: [
      'Convert repeated cards into clean auto-layout components.',
      'Wire conditional interactive states for hover, selection, and confirmation.',
      'Export a shareable test link and script 3 unbiased user tasks.',
    ],
  },
  {
    id: 'lh-pd-project',
    title: 'Practical Project: 5-Minute Student Onboarding Clarity Case Study',
    type: 'Practical Project',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    estimatedHours: '7 hrs',
    level: 'Beginner',
    summary:
      'Identify a confusing student tool, interview 4 peers, redesign the core workflow, and validate improvement with timed tasks.',
    skillsCovered: ['User Interviews', 'Interaction Design', 'Case Study Writing'],
    studySteps: [
      'Record baseline task completion friction across 4 student participants.',
      'Ship a streamlined prototype reducing unnecessary form steps.',
      'Document measurable task clarity gains and remaining trade-offs.',
    ],
  },
  {
    id: 'lh-da-course',
    title: 'Applied SQL, Cohort Reasoning & Decision Analytics',
    type: 'Recommended Course',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    estimatedHours: '11 hrs',
    level: 'Beginner',
    summary:
      'Hands-on course moving from foundational SQL filtering and joins to window functions, cohort retention, and metric framing.',
    skillsCovered: ['SQL Queries', 'Cohort Retention', 'Metric Design'],
    studySteps: [
      'Write multi-table joins and CTE pipelines cleanly.',
      'Compute week-over-week cohort retention and moving averages.',
      'Pair primary KPIs with guardrail metrics to prevent misleading conclusions.',
    ],
  },
  {
    id: 'lh-da-resource',
    title: 'Exploratory Data Hygiene & Statistical Caveats Playbook',
    type: 'Learning Resource',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    estimatedHours: '3 hrs',
    level: 'All Levels',
    summary:
      'Checklist for catching Simpson’s paradox, survivorship bias, skewed averages, and instrumentation gaps before sharing charts.',
    skillsCovered: ['Data Cleaning', 'Statistical Skepticism', 'Bias Detection'],
    studySteps: [
      'Always compare medians and p90 alongside raw means.',
      'Segment aggregate metrics by user cohort and platform before concluding.',
      'State sample size and missing-data caveats openly in summaries.',
    ],
  },
  {
    id: 'lh-da-tutorial',
    title: 'Technical Tutorial: Cohort & Funnel Analysis in Python (pandas)',
    type: 'Technical Tutorial',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    estimatedHours: '3.5 hrs',
    level: 'Intermediate',
    summary:
      'Step-by-step notebook walkthrough transforming raw timestamped event logs into clean conversion funnels and visual heatmaps.',
    skillsCovered: ['Python pandas', 'Funnel Analysis', 'Data Visualization'],
    studySteps: [
      'Parse ISO timestamps, deduplicate events, and build session windows.',
      'Calculate stage-by-stage drop-off percentages with tabular precision.',
      'Render high-contrast, annotated charts focused on a single takeaway.',
    ],
  },
  {
    id: 'lh-da-project',
    title: 'Practical Project: Public Operations Dataset Investigation & Brief',
    type: 'Practical Project',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    estimatedHours: '8 hrs',
    level: 'Beginner',
    summary:
      'Analyze an open city transit or campus library usage dataset and deliver a concise 1-page decision memo with 3 action items.',
    skillsCovered: ['SQL + Python', 'Storytelling', 'Decision Framing'],
    studySteps: [
      'Formulate 3 testable hypotheses before writing analysis code.',
      'Produce reproducible summary tables and clean comparison visuals.',
      'Write a non-technical executive brief summarizing impact and assumptions.',
    ],
  },
];

export type OpportunityCategory =
  | 'Hackathons & Buildathons'
  | 'Internships & Apprenticeships'
  | 'Competitions & Ideathons'
  | 'Scholarships & Programmes'
  | 'Workshops & Learning Events'
  | 'Entry-Level Job Prep';

export interface OpportunityPrepStep {
  id: string;
  label: string;
}

export interface OpportunityTrackItem {
  id: string;
  title: string;
  category: OpportunityCategory;
  careerId: PerspectiveId;
  roleLabel: string;
  isSampleTrack: true;
  description: string;
  eligibility: string;
  relevantSkills: string[];
  applicationChecklist: OpportunityPrepStep[];
  suggestedNextAction: string;
  typicalTimeline: string;
  discoveryGuidance: string;
}

export const OPPORTUNITY_HUB_TRACKS: OpportunityTrackItem[] = [
  // 1. Hackathons & Buildathons
  {
    id: 'opp-se-hack',
    title: 'Systems, Cloud & Developer Tooling Hackathons',
    category: 'Hackathons & Buildathons',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    isSampleTrack: true,
    description:
      '24–48 hour build sprints rewarding resilient architecture, real-time diagnostics, developer utilities, and dependable live demos.',
    eligibility:
      'Open to high school, undergraduate, and graduate student teams (specific tracks vary by campus or event organizer).',
    relevantSkills: ['Linux CLI', 'Node.js / Express', 'Python', 'APIs & Backend', 'Docker'],
    applicationChecklist: [
      {id: 'chk-se-hack-1', label: 'Prepare a clean starter template repo with `/health` check and `.env.example`.'},
      {id: 'chk-se-hack-2', label: 'Practice a 2-minute live architecture + failure-handling demo.'},
      {id: 'chk-se-hack-3', label: 'Form a 2–4 person team splitting backend, UI, and pitch roles early.'},
    ],
    suggestedNextAction:
      'Complete Week 1–2 of your Build & Showcase API project so you have reusable backend boilerplates ready.',
    typicalTimeline: 'University and online build sprints run year-round, peaking in autumn and spring.',
    discoveryGuidance:
      'Check your university CS department mailing lists, official collegiate hackathon portals, and open developer communities.',
  },
  {
    id: 'opp-pd-hack',
    title: 'Cross-Functional Product & Accessibility Buildathons',
    category: 'Hackathons & Buildathons',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    isSampleTrack: true,
    description:
      'Weekend product buildathons pairing designers with student engineers to ship accessible, user-tested web or mobile prototypes fast.',
    eligibility:
      'Open to student designers, researchers, and multidisciplinary builders; no prior coding required on most design tracks.',
    relevantSkills: ['Figma', 'User Research', 'UI/UX Design', 'Prototyping', 'Accessibility'],
    applicationChecklist: [
      {id: 'chk-pd-hack-1', label: 'Assemble a lightweight Figma token kit (type scale, WCAG contrast colors, buttons).'},
      {id: 'chk-pd-hack-2', label: 'Prepare a 3-question rapid peer interview guide to validate your hackathon idea.'},
      {id: 'chk-pd-hack-3', label: 'Practice exporting clean interactive frames and spacing specs for engineers.'},
    ],
    suggestedNextAction:
      'Finish your reusable Figma component kit in Build & Showcase before joining a weekend build team.',
    typicalTimeline: 'Campus hackathons and accessibility designathons run throughout academic terms.',
    discoveryGuidance:
      'Look in campus design club channels, university innovation hubs, and official civic-tech event calendars.',
  },
  {
    id: 'opp-da-hack',
    title: 'Civic & Open-Data Analytics Buildathons',
    category: 'Hackathons & Buildathons',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    isSampleTrack: true,
    description:
      'Collaborative data sprints turning public transit, climate, health, or campus datasets into actionable visual decision tools.',
    eligibility:
      'Students from computer science, statistics, economics, social sciences, or public policy backgrounds.',
    relevantSkills: ['SQL', 'Python (pandas)', 'Data Visualization', 'Excel / Spreadsheets', 'Statistics'],
    applicationChecklist: [
      {id: 'chk-da-hack-1', label: 'Build a reusable Python/SQL data-cleaning template for fast CSV profiling.'},
      {id: 'chk-da-hack-2', label: 'Rehearse framing 1 crisp operational question within the first 2 hours.'},
      {id: 'chk-da-hack-3', label: 'Include explicit data limitations in your final judge slide deck.'},
    ],
    suggestedNextAction:
      'Practice running your data-quality checklist on a city open-data CSV in under 90 minutes.',
    typicalTimeline: 'Civic tech weekends and university open-data sprints occur quarterly.',
    discoveryGuidance:
      'Explore university data-science society newsletters and municipal open-data community event pages.',
  },

  // 2. Internships & Apprenticeships
  {
    id: 'opp-se-intern',
    title: 'Backend, Cloud & Infrastructure Engineering Internships',
    category: 'Internships & Apprenticeships',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    isSampleTrack: true,
    description:
      'Summer, semester, or apprenticeship programs where students work alongside platform teams on APIs, CI/CD reliability, and debugging.',
    eligibility:
      'Typically targets current undergraduate/graduate students or structured apprenticeship cohorts with foundational coding + Git skills.',
    relevantSkills: ['Linux CLI', 'Git & GitHub', 'APIs & Backend', 'Python', 'SQL', 'System Design'],
    applicationChecklist: [
      {id: 'chk-se-int-1', label: 'Ship 1 complete systems/backend project with a clean architecture README.'},
      {id: 'chk-se-int-2', label: 'Tailor your Professional Identity resume bullets around concrete reliability outcomes.'},
      {id: 'chk-se-int-3', label: 'Practice 2 timed debugging + request-flow walkthrough questions.'},
    ],
    suggestedNextAction:
      'Complete your Build & Showcase documentation checklist and pull the project into your Resume Builder.',
    typicalTimeline: 'Major recruiting waves often open 4–7 months before summer or fall cohorts.',
    discoveryGuidance:
      'Use university career portals, verified company early-careers pages, and faculty/alumni referral boards.',
  },
  {
    id: 'opp-pd-intern',
    title: 'Product & UX Design Internships and Apprenticeships',
    category: 'Internships & Apprenticeships',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    isSampleTrack: true,
    description:
      'Hands-on design internships collaborating with PMs and engineers on user discovery, wireframing, design systems, and usability testing.',
    eligibility:
      'Open to students or early-career design apprentices presenting 1–2 structured process case studies.',
    relevantSkills: ['Figma', 'User Research', 'UI/UX Design', 'Prototyping', 'Wireframing'],
    applicationChecklist: [
      {id: 'chk-pd-int-1', label: 'Polish 1–2 case studies emphasizing research evidence and usability iterations.'},
      {id: 'chk-pd-int-2', label: 'Write a 4-minute verbal walkthrough covering problem, trade-offs, and learnings.'},
      {id: 'chk-pd-int-3', label: 'Update your LinkedIn Featured section and Professional Identity About summary.'},
    ],
    suggestedNextAction:
      'Finish your 5-test usability iteration inside Build & Showcase and review Interview Prep questions.',
    typicalTimeline: 'Portfolio reviews typically run ahead of winter/spring internship deadlines.',
    discoveryGuidance:
      'Monitor university career centers, official early-career design apprentice tracks, and design community job boards.',
  },
  {
    id: 'opp-da-intern',
    title: 'Data, Product & Business Analytics Internships',
    category: 'Internships & Apprenticeships',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    isSampleTrack: true,
    description:
      'Analytical internships and apprenticeships focused on SQL querying, dashboard clarity, funnel diagnostics, and stakeholder briefs.',
    eligibility:
      'Students from quantitative, business, CS, or interdisciplinary majors demonstrating SQL + analytical storytelling.',
    relevantSkills: ['SQL', 'Python (pandas)', 'Excel / Spreadsheets', 'Data Visualization', 'Statistics'],
    applicationChecklist: [
      {id: 'chk-da-int-1', label: 'Publish 1 reproducible dataset investigation leading with a 3-point executive summary.'},
      {id: 'chk-da-int-2', label: 'Review SQL joins, CTEs, and window-function cohort queries.'},
      {id: 'chk-da-int-3', label: 'Prepare a 2-minute explanation of how you catch data bias or broken logging.'},
    ],
    suggestedNextAction:
      'Complete the executive brief milestone of your Data Analyst Build & Showcase project.',
    typicalTimeline: 'Rolling student analytics roles appear across spring, summer, and autumn cycles.',
    discoveryGuidance:
      'Search university career services, public-sector/nonprofit analytics fellowships, and verified employer career sites.',
  },

  // 3. Competitions & Ideathons
  {
    id: 'opp-se-comp',
    title: 'Systems Architecture & Reliability Engineering Challenges',
    category: 'Competitions & Ideathons',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    isSampleTrack: true,
    description:
      'Timed engineering competitions testing fault-tolerance design, throughput debugging, and cloud trade-off reasoning.',
    eligibility: 'Open to individual students or 2–3 member university engineering teams.',
    relevantSkills: ['System Design', 'Linux CLI', 'APIs & Backend', 'Networking'],
    applicationChecklist: [
      {id: 'chk-se-cmp-1', label: 'Practice drawing end-to-end request bottleneck diagrams in 10 minutes.'},
      {id: 'chk-se-cmp-2', label: 'Review caching, rate limiting, and retry trade-offs.'},
      {id: 'chk-se-cmp-3', label: 'Complete all 7 stages of the CareerOS Systems Branching Simulation.'},
    ],
    suggestedNextAction:
      'Run two competing timelines in the Systems Engineer Branching Simulation to sharpen trade-off articulation.',
    typicalTimeline: 'Seasonal collegiate coding, cloud architecture, and systems case challenges.',
    discoveryGuidance:
      'Look up ACM/IEEE student chapter events and collegiate engineering competition announcements.',
  },
  {
    id: 'opp-pd-comp',
    title: 'Product Case Challenges & Collegiate Designathons',
    category: 'Competitions & Ideathons',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    isSampleTrack: true,
    description:
      'Rapid product-thinking and UX design competitions judged on problem framing, accessibility, user empathy, and clarity.',
    eligibility: 'Open to undergraduate and graduate students across design, CS, and business majors.',
    relevantSkills: ['User Research', 'UI/UX Design', 'Figma', 'Product Thinking'],
    applicationChecklist: [
      {id: 'chk-pd-cmp-1', label: 'Create a reusable 6-slide case pitch template (Problem -> Insight -> Flow -> Impact).'},
      {id: 'chk-pd-cmp-2', label: 'Practice a 3-hour critique + wireframe sprint on an everyday app.'},
      {id: 'chk-pd-cmp-3', label: 'Verify WCAG AA contrast on your default slide/prototype palette.'},
    ],
    suggestedNextAction:
      'Complete a rapid wireframe critique and add the takeaway under Professional Identity achievements.',
    typicalTimeline: 'Academic semester designathons and national student product case tracks.',
    discoveryGuidance:
      'Check campus UX/product clubs, inter-university designathons, and official student competition portals.',
  },
  {
    id: 'opp-da-comp',
    title: 'Datathons & Quantitative Case Competitions',
    category: 'Competitions & Ideathons',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    isSampleTrack: true,
    description:
      'Team analytics competitions evaluating data hygiene rigor, metric selection, visual clarity, and practical recommendations.',
    eligibility: 'Open to 2–4 student teams from any quantitative or analytical discipline.',
    relevantSkills: ['SQL', 'Python (pandas)', 'Statistics', 'Data Visualization'],
    applicationChecklist: [
      {id: 'chk-da-cmp-1', label: 'Prepare a 4-hour exploratory notebook checklist (nulls, outliers, cohort splits).'},
      {id: 'chk-da-cmp-2', label: 'Practice converting findings into 3 concise headline-driven slides.'},
      {id: 'chk-da-cmp-3', label: 'Define primary vs. guardrail metrics cleanly before modeling.'},
    ],
    suggestedNextAction:
      'Review Data Analyst Interview Prep questions to tighten your hypothesis and caveat storytelling.',
    typicalTimeline: 'Autumn and spring university datathons plus open analytics challenges.',
    discoveryGuidance:
      'Check university statistics/analytics departments and student-run datathon announcements.',
  },

  // 4. Scholarships & Programmes
  {
    id: 'opp-se-scholar',
    title: 'Engineering Diversity, Open-Source & Cloud Learning Programmes',
    category: 'Scholarships & Programmes',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    isSampleTrack: true,
    description:
      'Mentored student fellowships, open-source mentorship cohorts, and merit/need scholarships supporting technical foundations.',
    eligibility:
      'Eligibility varies by academic standing, region, or community focus—always verify official programme rules directly.',
    relevantSkills: ['Git & GitHub', 'Linux CLI', 'APIs & Backend', 'Technical Writing'],
    applicationChecklist: [
      {id: 'chk-se-sch-1', label: 'Draft a clear personal learning statement grounded in your real curiosity and project work.'},
      {id: 'chk-se-sch-2', label: 'Make sure 1–2 public GitHub repos have clean READMEs and no broken links.'},
      {id: 'chk-se-sch-3', label: 'Identify a mentor, instructor, or peer lead early if a recommendation is requested.'},
    ],
    suggestedNextAction:
      'Draft your personalized About-Me narrative in Professional Identity to anchor scholarship essays.',
    typicalTimeline: 'Annual mentorship cohorts and scholarship windows commonly open 3–5 months ahead.',
    discoveryGuidance:
      'Consult your school financial aid/scholarship office, official open-source mentorship portals, and recognized non-profit tech foundations.',
  },
  {
    id: 'opp-pd-scholar',
    title: 'Design Mentorship Fellowships & Inclusive Tech Programmes',
    category: 'Scholarships & Programmes',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    isSampleTrack: true,
    description:
      'Structured mentorship cohorts and student design scholarships pairing emerging designers with industry critique and accessibility training.',
    eligibility:
      'Aimed at students or self-taught learners building early UX/product portfolios (check individual cohort criteria).',
    relevantSkills: ['UI/UX Design', 'User Research', 'Accessibility', 'Figma'],
    applicationChecklist: [
      {id: 'chk-pd-sch-1', label: 'Write a 200-word statement explaining what human problem motivates your design work.'},
      {id: 'chk-pd-sch-2', label: 'Attach 1 clean process artifact showing research sketches—not just polished screens.'},
      {id: 'chk-pd-sch-3', label: 'Prepare 2 thoughtful questions you want mentors to critique.'},
    ],
    suggestedNextAction:
      'Generate your About-Me narrative in Professional Identity and link your active Figma case study.',
    typicalTimeline: 'Spring and autumn fellowship application windows.',
    discoveryGuidance:
      'Explore university design department fellowships and recognized non-profit design mentorship communities.',
  },
  {
    id: 'opp-da-scholar',
    title: 'Public-Interest Data & Quantitative Summer Programmes',
    category: 'Scholarships & Programmes',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    isSampleTrack: true,
    description:
      'Funded student fellowships and quantitative bootcamps applying data analysis to civic policy, sustainability, education, or health.',
    eligibility:
      'Open to undergraduate and graduate students with introductory statistics, spreadsheet, SQL, or Python coursework.',
    relevantSkills: ['SQL', 'Python (pandas)', 'Statistics', 'Data Visualization'],
    applicationChecklist: [
      {id: 'chk-da-sch-1', label: 'Highlight 1 dataset investigation demonstrating ethical caveats and clear communication.'},
      {id: 'chk-da-sch-2', label: 'Organize unofficial coursework + self-taught technical skills cleanly in Resume Builder.'},
      {id: 'chk-da-sch-3', label: 'Articulate why a real-world social/operational dataset interests you.'},
    ],
    suggestedNextAction:
      'Use Resume Builder in Professional Identity to organize your Education and Analytical Projects cleanly.',
    typicalTimeline: 'Summer fellowship deadlines typically cluster in late winter and early spring.',
    discoveryGuidance:
      'Check campus undergraduate research offices, civic data institutes, and academic society fellowships.',
  },

  // 5. Workshops & Learning Events
  {
    id: 'opp-se-work',
    title: 'Hands-On Linux, Container & Debugging Study Workshops',
    category: 'Workshops & Learning Events',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    isSampleTrack: true,
    description:
      'Interactive 90-minute labs and study jams focused on shell diagnostics, Dockerizing apps, and reading HTTP/system traces.',
    eligibility: 'Open to all students including Beginners; ideal low-pressure way to build confidence.',
    relevantSkills: ['Linux CLI', 'Docker', 'Git & GitHub', 'Networking'],
    applicationChecklist: [
      {id: 'chk-se-wrk-1', label: 'Install Git and a local terminal/container environment ahead of the session.'},
      {id: 'chk-se-wrk-2', label: 'Bring 1 bug or setup question from your current project.'},
    ],
    suggestedNextAction:
      'Complete the Linux CLI Field Guide in Learning Hub to get maximum value from live labs.',
    typicalTimeline: 'Weekly or monthly via campus developer clubs and local technical meetups.',
    discoveryGuidance:
      'Follow campus engineering student clubs, library coding workshops, and local developer user groups.',
  },
  {
    id: 'opp-pd-work',
    title: 'Figma Portfolio Critique Nights & Usability Labs',
    category: 'Workshops & Learning Events',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    isSampleTrack: true,
    description:
      'Peer and practitioner critique sessions where students test prototypes live, refine visual hierarchy, and sharpen case-study storytelling.',
    eligibility: 'Open to students at any level—even mid-progress wireframes welcome.',
    relevantSkills: ['Figma', 'UI/UX Design', 'Usability Testing', 'Prototyping'],
    applicationChecklist: [
      {id: 'chk-pd-wrk-1', label: 'Pick 1 specific question you want feedback on before presenting.'},
      {id: 'chk-pd-wrk-2', label: 'Prepare clickable frames covering at least one empty or error state.'},
    ],
    suggestedNextAction:
      'Book a peer critique slot using your current Build & Showcase Week 2 wireframes.',
    typicalTimeline: 'Biweekly or monthly through campus UX clubs and local design meetups.',
    discoveryGuidance:
      'Check student UX organizations, campus career design workshops, and community portfolio-review nights.',
  },
  {
    id: 'opp-da-work',
    title: 'SQL Practice Clinics & Data Visualization Study Jams',
    category: 'Workshops & Learning Events',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    isSampleTrack: true,
    description:
      'Guided group sessions working through window-function SQL puzzles, data cleaning checklists, and chart readability critiques.',
    eligibility: 'Open to Beginners and Intermediates building analytical fluency.',
    relevantSkills: ['SQL', 'Excel / Spreadsheets', 'Data Visualization', 'Python (pandas)'],
    applicationChecklist: [
      {id: 'chk-da-wrk-1', label: 'Complete the SQL & Cohort Foundations module in Learning Hub first.'},
      {id: 'chk-da-wrk-2', label: 'Bring one chart from your project to test whether peers grasp the headline in 5 seconds.'},
    ],
    suggestedNextAction:
      'Pair your Learning Hub SQL study steps with a peer chart review.',
    typicalTimeline: 'Regular academic-term study jams hosted by analytics clubs or university libraries.',
    discoveryGuidance:
      'Look at university library data-services calendars and student analytics society events.',
  },

  // 6. Entry-Level Job Prep
  {
    id: 'opp-se-entry',
    title: 'Junior Systems & Associate Platform Engineer Readiness Track',
    category: 'Entry-Level Job Prep',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    isSampleTrack: true,
    description:
      'Structured transition prep for graduating students targeting junior systems, backend, and site-reliability roles.',
    eligibility:
      'Final-year students, recent graduates, or bootcamp learners ready to defend deployed systems projects.',
    relevantSkills: ['System Design', 'Linux CLI', 'APIs & Backend', 'Docker', 'SQL'],
    applicationChecklist: [
      {id: 'chk-se-ent-1', label: 'Finalize 2 documented GitHub projects with explicit engineering trade-offs.'},
      {id: 'chk-se-ent-2', label: 'Complete all Systems Engineer Interview Prep questions & self-checks.'},
      {id: 'chk-se-ent-3', label: 'Audit your LinkedIn headline, About section, and resume for accurate skill alignment.'},
    ],
    suggestedNextAction:
      'Use Professional Identity to verify your Resume Builder bullets and practice 2 systems bottleneck questions.',
    typicalTimeline: 'New-grad rotational and junior engineering cycles typically open 6–9 months ahead of start dates.',
    discoveryGuidance:
      'Apply through official employer graduate portals, university career fairs, and verified early-career engineering boards.',
  },
  {
    id: 'opp-pd-entry',
    title: 'Associate Product Designer & Junior UX Readiness Track',
    category: 'Entry-Level Job Prep',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    isSampleTrack: true,
    description:
      'Portfolio, case-study storytelling, and whiteboard critique preparation for associate product designer and junior UX roles.',
    eligibility:
      'Graduating students and early-career designers preparing 2–3 end-to-end case studies.',
    relevantSkills: ['Figma', 'User Research', 'UI/UX Design', 'Accessibility', 'Design Systems'],
    applicationChecklist: [
      {id: 'chk-pd-ent-1', label: 'Ensure every case study shows real user feedback and at least one honest iteration.'},
      {id: 'chk-pd-ent-2', label: 'Rehearse a 5-minute portfolio presentation following the Build & Showcase pitch guide.'},
      {id: 'chk-pd-ent-3', label: 'Practice 3 behavioral + craft questions in Interview Prep.'},
    ],
    suggestedNextAction:
      'Run through the Portfolio Presentation Guide in Build & Showcase and refine your LinkedIn Featured slot.',
    typicalTimeline: 'Associate design programs commonly recruit ahead of spring and autumn onboarding cohorts.',
    discoveryGuidance:
      'Follow official design team graduate postings, university alumni networks, and verified UX career boards.',
  },
  {
    id: 'opp-da-entry',
    title: 'Junior Data & Product Analyst Rotational Prep Track',
    category: 'Entry-Level Job Prep',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    isSampleTrack: true,
    description:
      'Interview, SQL case-study, and executive communication prep for entry-level analyst roles across product, finance, and operations.',
    eligibility:
      'Graduating students and career starters comfortable with SQL, spreadsheets/Python, and structured metric framing.',
    relevantSkills: ['SQL', 'Python (pandas)', 'Statistics', 'Data Visualization', 'Excel / Spreadsheets'],
    applicationChecklist: [
      {id: 'chk-da-ent-1', label: 'Verify your flagship dataset repo opens straight to a crisp 3-bullet executive summary.'},
      {id: 'chk-da-ent-2', label: 'Practice diagnosing metric drops (logging bugs vs. cohort shifts) in Interview Prep.'},
      {id: 'chk-da-ent-3', label: 'Align Resume Builder projects and skills cleanly without padded buzzwords.'},
    ],
    suggestedNextAction:
      'Practice the "15% metric drop" case question inside Professional Identity Interview Prep.',
    typicalTimeline: 'Early-career analyst hiring typically aligns with spring and autumn recruiting seasons.',
    discoveryGuidance:
      'Search university graduate job boards, official early-career rotational pages, and reputable regional job portals.',
  },
];


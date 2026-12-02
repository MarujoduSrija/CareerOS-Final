import type {
  Day30ChoiceId,
  Day60ChoiceId,
  Day90ChoiceId,
  DecisionConsequenceOutcome,
  SimulatedCareerFuture,
  StudentCareerProfile,
  SystemsBranchSelection,
  SystemsScenarioDiff,
  SystemsSimulationStageId,
  SystemsTimelineSnapshot,
} from '../types/careerSimulation';

export interface SystemsStageDefinition {
  id: SystemsSimulationStageId;
  index: string;
  title: string;
  shortTitle: string;
  description: string;
}

export const SYSTEMS_SIMULATION_STAGES: SystemsStageDefinition[] = [
  {
    id: 'starting-reality',
    index: '01',
    title: 'Your Starting Reality',
    shortTitle: 'Starting Reality',
    description: 'Real baseline profile and verified starting position before any simulation begins.',
  },
  {
    id: 'why-this-future',
    index: '02',
    title: 'Why This Future?',
    shortTitle: 'Why This Future',
    description: 'AI fit reasoning connecting your real profile to Systems Engineering.',
  },
  {
    id: 'skill-gap-map',
    index: '03',
    title: 'Your Skill Gap Map',
    shortTitle: 'Skill Gap Map',
    description: 'Target capability gaps and ordered learning foundations.',
  },
  {
    id: 'enter-simulation',
    index: '04',
    title: 'Enter the Simulation',
    shortTitle: 'Enter Simulation',
    description: 'Simulation rules, starter project context, and Day 30 launchpad.',
  },
  {
    id: 'decision-points',
    index: '05',
    title: 'Interactive Decision Points',
    shortTitle: 'Decision Points',
    description: 'Branch across Day 30, Day 60, and Day 90 engineering forks.',
  },
  {
    id: 'alternate-comparison',
    index: '06',
    title: 'Alternate Future Comparison',
    shortTitle: 'Compare Branches',
    description: 'Revisit forks, explore alternate choices, and inspect side-by-side deltas.',
  },
  {
    id: 'final-roadmap',
    index: '07',
    title: 'Your Final Roadmap',
    shortTitle: 'Final Roadmap',
    description: 'Simulated achievements vs. your real-world 30/60/90-day roadmap.',
  },
];

export interface BranchOptionCardMeta<T extends string> {
  id: T;
  code: string;
  title: string;
  focusLabel: string;
  summary: string;
  intensityNote: string;
}

export const DAY_30_OPTIONS: BranchOptionCardMeta<Day30ChoiceId>[] = [
  {
    id: 'linux',
    code: '30-A',
    title: 'Linux & Shell Automation',
    focusLabel: 'OS Internals & CLI',
    summary:
      'Spend your first 30 days mastering the Linux filesystem, permissions, systemd processes, bash scripting, and log diagnostics.',
    intensityNote: 'Strongest operational foundation for debugging production systems.',
  },
  {
    id: 'networking',
    code: '30-B',
    title: 'Networking & Protocol Diagnostics',
    focusLabel: 'TCP/IP, DNS & HTTP',
    summary:
      'Focus on packet flow, ports, DNS resolution, TLS handshakes, reverse proxies, and latency debugging with curl, ss, and tcpdump.',
    intensityNote: 'Sharpens root-cause diagnosis when distributed services fail.',
  },
  {
    id: 'backend-dev',
    code: '30-C',
    title: 'Backend Development & Services',
    focusLabel: 'Server Logic & Storage',
    summary:
      'Prioritize writing structured server endpoints, data validation, error handling, and database persistence in code.',
    intensityNote: 'Fastest route to shipping functional service code early.',
  },
];

export const DAY_60_OPTIONS: BranchOptionCardMeta<Day60ChoiceId>[] = [
  {
    id: 'build-api',
    code: '60-A',
    title: 'Building a Resilient API',
    focusLabel: 'Architecture & Contracts',
    summary:
      'Design and implement a rate-limited, fault-tolerant REST API with structured error telemetry, retries, and automated integration tests.',
    intensityNote: 'Demonstrates system contract design and reliability engineering.',
  },
  {
    id: 'deploy-app',
    code: '60-B',
    title: 'Deploying & Monitoring an Application',
    focusLabel: 'Containers & Runtime Ops',
    summary:
      'Package a service in Docker, configure reverse-proxy routing, set health probes, and inspect live container logs under load.',
    intensityNote: 'Bridges code on a laptop to repeatable runtime operations.',
  },
  {
    id: 'open-source',
    code: '60-C',
    title: 'Contributing to Open Source',
    focusLabel: 'Codebases & Review',
    summary:
      'Diagnose real bugs in an established systems or CLI repository, write reproducible regression tests, and ship reviewed pull requests.',
    intensityNote: 'Builds credibility navigating unfamiliar production codebases.',
  },
];

export const DAY_90_OPTIONS: BranchOptionCardMeta<Day90ChoiceId>[] = [
  {
    id: 'infrastructure',
    code: '90-A',
    title: 'Infrastructure Engineering',
    focusLabel: 'Automation & Reliability',
    summary:
      'Specialize in reproducible environments, CI/CD pipelines, incident runbooks, failure recovery drills, and observability.',
    intensityNote: 'Positions you toward SRE, Platform, and Infrastructure internships.',
  },
  {
    id: 'backend-systems',
    code: '90-B',
    title: 'Backend Systems Engineering',
    focusLabel: 'Throughput & Distributed State',
    summary:
      'Specialize in asynchronous job queues, caching layers, concurrency bottlenecks, and high-throughput service architecture.',
    intensityNote: 'Positions you toward Backend and Distributed Systems roles.',
  },
  {
    id: 'cloud-specialization',
    code: '90-C',
    title: 'Cloud Specialization',
    focusLabel: 'Managed Scale & IAM',
    summary:
      'Specialize in cloud networking (VPCs), least-privilege IAM, managed containers, autoscaling policies, and cost-aware architecture.',
    intensityNote: 'Positions you toward Cloud Engineering and DevOps-aligned internships.',
  },
];

function collectProfileSkills(profile: StudentCareerProfile): string[] {
  const custom = profile.customSkillsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return Array.from(new Set([...profile.skills, ...custom]));
}

function collectProfileInterests(profile: StudentCareerProfile): string[] {
  const custom = profile.customInterestsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return Array.from(new Set([...profile.interests, ...custom]));
}

function hasAnySkill(skills: string[], patterns: string[]): boolean {
  const lower = skills.map((s) => s.toLowerCase());
  return patterns.some((pat) => lower.some((s) => s.includes(pat)));
}

export function evaluateDay30Decision(
  choiceId: Day30ChoiceId,
  profile: StudentCareerProfile,
  baseProjection: SimulatedCareerFuture
): DecisionConsequenceOutcome {
  const realSkills = collectProfileSkills(profile);
  const realInterests = collectProfileInterests(profile);
  const interestClause =
    realInterests.length > 0
      ? ` Connects directly to your interest in ${realInterests[0]}.`
      : '';
  const hasLinux = hasAnySkill(realSkills, ['linux', 'cli', 'bash']);
  const hasPythonOrJs = hasAnySkill(realSkills, ['python', 'javascript', 'typescript', 'java', 'c++']);
  const paceNote =
    profile.weeklyHours === '3–5 hrs'
      ? 'At 3–5 hrs/week, scope stays focused on one core lab per week so fundamentals stick without burnout.'
      : profile.weeklyHours === '10+ hrs'
        ? 'At 10+ hrs/week, you have enough bandwidth to pair daily drills with mini-diagnostics every weekend.'
        : 'At 5–10 hrs/week, you can pair two focused study sessions with one weekend hands-on build.';

  if (choiceId === 'linux') {
    return {
      choiceId,
      day: 30,
      title: 'Linux & Shell Automation',
      tagline: 'Hypothetical Day 30 Path · Command-Line & Process Control',
      adaptationContext: hasLinux
        ? `Because your real profile already includes ${realSkills.find((s) => s.toLowerCase().includes('linux') || s.toLowerCase().includes('cli')) ?? 'CLI familiarity'}, you skip basic navigation and jump straight into systemd, permissions, and failure log triage. ${paceNote}${interestClause}`
        : `Starting from ${profile.level} level without prior Linux listed, your first 30 days close the #1 operational gap in Systems Engineering before touching distributed code. ${paceNote}${interestClause}`,
      consequences: [
        'You stop treating servers as black boxes and can trace process memory, open ports, and exit codes directly in the terminal.',
        'Debugging later deployment failures becomes significantly faster because shell tooling and system logs are familiar.',
        `Your starter project ("${baseProjection.firstProject.title}") runs cleanly inside automated bash scripts rather than manual IDE clicks.`,
      ],
      skillsGained: [
        'Linux Process & Permission Control',
        'Bash Automation Scripting',
        'Systemd & Journalctl Log Triage',
      ],
      tradeoffs: {
        gained: 'Deep operational intuition and fearless terminal troubleshooting across any server environment.',
        costOrRisk: 'Fewer visible application features shipped in Month 1 compared to jumping straight into backend coding.',
      },
      simulatedProjectMilestone:
        'Simulated Milestone: Automated Linux Service Health & Log-Rotation Monitor Script',
      challengeEncountered:
        'Unfamiliar OS error states (file-descriptor limits, permission denied errors, and zombie background processes).',
      nextChallengePrompt:
        'You now control the host environment—next at Day 60, how will you prove you can build, ship, or collaborate on real software systems?',
    };
  }

  if (choiceId === 'networking') {
    return {
      choiceId,
      day: 30,
      title: 'Networking & Protocol Diagnostics',
      tagline: 'Hypothetical Day 30 Path · Traffic Flow & Latency Reasoning',
      adaptationContext: `Starting at ${profile.level} level${realSkills.length > 0 ? ` with ${realSkills.slice(0, 3).join(', ')}` : ''}, focusing Month 1 on networking sharpens how you reason about timeouts, retries, and service boundaries. ${paceNote}${interestClause}`,
      consequences: [
        'You can trace every step from DNS lookup to TCP handshake to HTTP response status—and explain where latency hides.',
        'When services stall under load, you separate network packet drops from application CPU bottlenecks.',
        'Prepares strong systems intuition for API gateways, reverse proxies, and cloud VPC routing later.',
      ],
      skillsGained: [
        'TCP/IP, DNS & HTTP Diagnostics',
        'Nginx / Reverse-Proxy Routing',
        'Latency & Timeout Failure Analysis',
      ],
      tradeoffs: {
        gained: 'Rare cross-stack diagnostic clarity that distinguishes systems engineers from general coders.',
        costOrRisk: 'Heavy conceptual theory in Month 1 unless immediately anchored in packet captures and proxy labs.',
      },
      simulatedProjectMilestone:
        'Simulated Milestone: Reverse-Proxy Latency Profiler & Connection Failure Lab',
      challengeEncountered:
        'Cryptic connection-refused vs. gateway-timeout failures across local ports and TLS certificates.',
      nextChallengePrompt:
        'With traffic flow demystified, Day 60 tests whether you translate protocol fluency into an API, a live deployment, or open-source code.',
    };
  }

  return {
    choiceId,
    day: 30,
    title: 'Backend Development & Services',
    tagline: 'Hypothetical Day 30 Path · Service Logic & Structured State',
    adaptationContext: hasPythonOrJs
      ? `Leveraging your existing coding background (${realSkills.filter((s) => /python|javascript|typescript|java|c\+\+/i.test(s)).join(', ')}), Month 1 accelerates directly into building structured server handlers and database schemas. ${paceNote}${interestClause}`
      : `Starting at ${profile.level} level, focusing Month 1 on backend development establishes the core programming loops and HTTP handlers required for "${baseProjection.firstProject.title}". ${paceNote}${interestClause}`,
    consequences: [
      'You produce working, testable server code quickly and build confidence turning requirements into endpoints.',
      'You gain practical fluency with database queries, input validation, and structured JSON error responses.',
      'However, your code still runs mostly on localhost—leaving environment reproducibility and server ops untested until Day 60.',
    ],
    skillsGained: [
      'Server Request & Routing Architecture',
      'Database Schema & Query Design',
      'Structured Error Handling & Validation',
    ],
    tradeoffs: {
      gained: 'Fastest tangible coding momentum and early portfolio code you can demonstrate.',
      costOrRisk: 'Risk of "works on my machine" blind spots around Linux permissions, networking, and live hosting.',
    },
    simulatedProjectMilestone:
      'Simulated Milestone: Persistent Backend Service Core with Input Validation & SQLite/Postgres State',
    challengeEncountered:
      'Race conditions, unhandled async rejections, and schema edge cases when requests fail mid-write.',
    nextChallengePrompt:
      'Your local service logic works—at Day 60, choose how to harden, deploy, or battle-test your engineering in the wild.',
  };
}

export function evaluateDay60Decision(
  choiceId: Day60ChoiceId,
  day30Choice: Day30ChoiceId,
  profile: StudentCareerProfile,
  baseProjection: SimulatedCareerFuture
): DecisionConsequenceOutcome {
  const realSkills = collectProfileSkills(profile);

  if (choiceId === 'build-api') {
    const adaptationMap: Record<Day30ChoiceId, string> = {
      linux:
        'Adapted from your Day 30 Linux choice: your shell scripting and log triage make instrumenting API health endpoints natural, though you must spend extra focus on clean HTTP contract design and database indexing.',
      networking:
        'Adapted from your Day 30 Networking choice: your grasp of HTTP status codes, timeouts, and reverse proxies translates directly into an API designed with proper idempotency, retries, and rate-limiting.',
      'backend-dev':
        'Adapted from your Day 30 Backend choice: you build on your existing service logic to add production-grade contracts—authentication, rate limiting, and integration tests—turning a prototype into an engineered system.',
    };

    return {
      choiceId,
      day: 60,
      title: 'Building a Resilient API',
      tagline: 'Hypothetical Day 60 Path · Fault-Tolerant Service Contracts',
      adaptationContext: adaptationMap[day30Choice],
      consequences: [
        'Your simulated portfolio gains a well-tested API project with explicit rate limits, timeout budgets, and structured JSON telemetry.',
        'You practice writing automated failure-mode tests (malformed payloads, downstream timeouts) rather than only happy-path tests.',
        `Directly advances "${baseProjection.firstProject.title}" toward interview-ready engineering proof.`,
      ],
      skillsGained: [
        'Fault-Tolerant API Design',
        'Rate Limiting & Retry/Backoff Patterns',
        'Automated Integration & Contract Testing',
      ],
      tradeoffs: {
        gained: 'Strong architectural rigor and clean code proof valued in backend and systems interviews.',
        costOrRisk: 'Without live deployment discipline yet, operational realities (memory leaks, real traffic spikes) remain simulated locally.',
      },
      simulatedProjectMilestone:
        'Simulated Milestone: Rate-Limited Telemetry & Health API with Automated Failure Test Suite',
      challengeEncountered:
        'Balancing strict validation and retry safety against response latency when downstream dependencies degrade.',
      nextChallengePrompt:
        'With a resilient API contract built, Day 90 asks which long-term engineering specialization you want to anchor next.',
    };
  }

  if (choiceId === 'deploy-app') {
    const adaptationMap: Record<Day30ChoiceId, string> = {
      linux:
        'Adapted from your Day 30 Linux choice: your Day 30 CLI & systemd fluency acts as a force multiplier—Dockerfiles, container permissions, and live log inspection click rapidly.',
      networking:
        'Adapted from your Day 30 Networking choice: port binding, TLS termination, and reverse-proxy routing during deployment play directly to your Month 1 strengths.',
      'backend-dev':
        'Adapted from your Day 30 Backend choice: moving your Month 1 backend code off localhost exposes real environment variable, port, and containerization friction—creating steep but vital operational growth.',
    };

    return {
      choiceId,
      day: 60,
      title: 'Deploying & Monitoring an Application',
      tagline: 'Hypothetical Day 60 Path · Containers, Runtime Ops & Observability',
      adaptationContext: adaptationMap[day30Choice],
      consequences: [
        'You learn firsthand why "works locally" fails in production—fixing environment config drift, container networking, and restart policies.',
        'You establish live health checks and structured runtime logs so failures trigger diagnostics instead of silent outages.',
        realSkills.length > 0
          ? `Connects your starting baseline (${realSkills.slice(0, 2).join(', ')}) to a publicly inspectable live deployment.`
          : 'Produces a repeatable containerized build that anyone can spin up with a single command.',
      ],
      skillsGained: [
        'Docker Containerization & Multi-Stage Builds',
        'Health Probes & Runtime Observability',
        'Environment Config & Release Hygiene',
      ],
      tradeoffs: {
        gained: 'High real-world operational readiness; recruiters and peers can inspect a live running system.',
        costOrRisk: 'Substantial time spent debugging YAML, ports, and cloud config instead of writing core algorithmic features.',
      },
      simulatedProjectMilestone:
        'Simulated Milestone: Containerized Service with Automated Health Checks & Live Log Dashboard',
      challengeEncountered:
        'Container crash loops, port-binding mismatches, and debugging memory spikes in an isolated runtime.',
      nextChallengePrompt:
        'Now that you can ship and observe live software, Day 90 lets you lock in your systems specialization.',
    };
  }

  const adaptationMap: Record<Day30ChoiceId, string> = {
    linux:
      'Adapted from your Day 30 Linux choice: CLI tooling, reproducible test scripts, and comfort reading system logs make you effective in infrastructure and developer-tooling repositories.',
    networking:
      'Adapted from your Day 30 Networking choice: you target networking utilities, proxy middleware, or HTTP client libraries where protocol bugs require methodical reproduction.',
    'backend-dev':
      'Adapted from your Day 30 Backend choice: reading production backend repositories reveals idiomatic patterns, strict linting, and review standards far beyond solo tutorials.',
  };

  return {
    choiceId,
    day: 60,
    title: 'Contributing to Open Source',
    tagline: 'Hypothetical Day 60 Path · Collaborative Codebases & Code Review',
    adaptationContext: adaptationMap[day30Choice],
    consequences: [
      'You learn to read large unfamiliar repositories, isolate failing edge cases, and write minimal, well-scoped pull requests.',
      'Receiving real maintainer feedback exposes blind spots in naming, test coverage, and backwards compatibility.',
      'Creates verifiable public proof of collaboration—distinct from solo student side-projects.',
    ],
    skillsGained: [
      'Large-Codebase Navigation & Debugging',
      'Reproducible Regression Test Authoring',
      'Git Workflow & Technical Code Review',
    ],
    tradeoffs: {
      gained: 'Authentic team engineering habits and public PR proof that stands out at beginner/intermediate stages.',
      costOrRisk: 'Slower visible progress: waiting on maintainer reviews and understanding existing architecture takes patience.',
    },
    simulatedProjectMilestone:
      'Simulated Milestone: 2 Merged/Reviewed Issue Fixes + Regression Tests in an Open-Source Systems Repo',
    challengeEncountered:
      'Deciphering undocumented internal abstractions and revising code cleanly through multi-round PR reviews.',
    nextChallengePrompt:
      'After navigating real-world engineering standards, Day 90 asks which Systems Engineering specialization direction you want to pursue.',
  };
}

export function evaluateDay90Decision(
  choiceId: Day90ChoiceId,
  day30Choice: Day30ChoiceId,
  day60Choice: Day60ChoiceId,
  profile: StudentCareerProfile,
  baseProjection: SimulatedCareerFuture
): DecisionConsequenceOutcome {
  const goalPhrase = profile.careerGoal.trim()
    ? `aligned with your stated goal ("${profile.careerGoal.trim()}")`
    : 'positioned for entry-level engineering internships';

  if (choiceId === 'infrastructure') {
    const comboContext =
      day30Choice === 'linux' && day60Choice === 'deploy-app'
        ? 'Maximum synergy from Linux (Day 30) + Live Deployment (Day 60): you transition smoothly into CI/CD automation, reliability drills, and infrastructure-as-code.'
        : `Building on ${DAY_30_OPTIONS.find((o) => o.id === day30Choice)?.title} (Day 30) and ${DAY_60_OPTIONS.find((o) => o.id === day60Choice)?.title} (Day 60), shifting toward Infrastructure requires tightening your OS automation and failure-recovery discipline.`;

    return {
      choiceId,
      day: 90,
      title: 'Infrastructure Engineering',
      tagline: 'Hypothetical Day 90 Specialization · Reliability, CI/CD & Resilience',
      adaptationContext: `${comboContext} This trajectory is ${goalPhrase}.`,
      consequences: [
        'In this scenario, your capstone centers on automated pipelines, reproducible environments, and structured incident postmortems.',
        'You develop the systems reliability mindset sought in SRE, Platform Engineering, and Infrastructure internships.',
        `Builds directly on the opportunities highlighted in your baseline (${baseProjection.opportunities[0]?.title ?? 'Infrastructure competitions & OSS'}).`,
      ],
      skillsGained: [
        'CI/CD Pipeline & Release Automation',
        'Failure Injection & Recovery Runbooks',
        'Infrastructure-as-Code Foundations',
      ],
      tradeoffs: {
        gained: 'High leverage across entire engineering teams by preventing outages and automating deployments.',
        costOrRisk: 'Less focus on user-facing product features; requires comfort with operational on-call thinking and tooling complexity.',
      },
      simulatedProjectMilestone:
        'Simulated Capstone: Reproducible CI/CD + Failure-Simulation Pipeline with Automated Rollback',
      challengeEncountered:
        'Diagnosing cascading pipeline failures and proving recovery behavior without manual hotfixes.',
      nextChallengePrompt:
        'Simulation branch complete. Compare this timeline against an alternate fork or inspect your personalized real-world roadmap.',
    };
  }

  if (choiceId === 'backend-systems') {
    const comboContext =
      day30Choice === 'backend-dev' && day60Choice === 'build-api'
        ? 'Maximum synergy from Backend Development (Day 30) + Resilient API (Day 60): you advance naturally into worker queues, caching, and throughput optimization.'
        : `Building on ${DAY_30_OPTIONS.find((o) => o.id === day30Choice)?.title} (Day 30) and ${DAY_60_OPTIONS.find((o) => o.id === day60Choice)?.title} (Day 60), specializing in Backend Systems challenges you to scale data flow and concurrency safely.`;

    return {
      choiceId,
      day: 90,
      title: 'Backend Systems Engineering',
      tagline: 'Hypothetical Day 90 Specialization · Concurrency, Queues & Throughput',
      adaptationContext: `${comboContext} This trajectory is ${goalPhrase}.`,
      consequences: [
        'In this scenario, you tackle asynchronous task queues, caching invalidation, and load-tested data pipelines.',
        'Your simulated portfolio emphasizes measurable throughput, latency budgets, and clean architectural trade-offs.',
        'Prepares you directly for Backend Engineering and Core Systems internship technical interviews.',
      ],
      skillsGained: [
        'Async Task Queues & Worker Patterns',
        'Caching & Database Bottleneck Tuning',
        'Load Testing & Latency Budgeting',
      ],
      tradeoffs: {
        gained: 'Deep software architecture depth and strong versatility across product and infrastructure teams.',
        costOrRisk: 'Concurrency bugs and distributed state inconsistencies are subtle and harder to reproduce cleanly.',
      },
      simulatedProjectMilestone:
        'Simulated Capstone: Queue-Backed Worker Pipeline Benchmarked Under Simulated Traffic Spikes',
      challengeEncountered:
        'Preventing duplicate job execution, deadlocks, and queue backlogs under burst load.',
      nextChallengePrompt:
        'Simulation branch complete. Compare this timeline against an alternate fork or inspect your personalized real-world roadmap.',
    };
  }

  const comboContext =
    day30Choice === 'networking' || day60Choice === 'deploy-app'
      ? `Strong carryover from ${DAY_30_OPTIONS.find((o) => o.id === day30Choice)?.title} (Day 30) and ${DAY_60_OPTIONS.find((o) => o.id === day60Choice)?.title} (Day 60): networking and deployment concepts map straight into cloud VPCs, IAM, and managed scaling.`
      : `Building on ${DAY_30_OPTIONS.find((o) => o.id === day30Choice)?.title} (Day 30) and ${DAY_60_OPTIONS.find((o) => o.id === day60Choice)?.title} (Day 60), Cloud Specialization expands your scope into multi-service cloud topology and cost/security guardrails.`;

  return {
    choiceId,
    day: 90,
    title: 'Cloud Specialization',
    tagline: 'Hypothetical Day 90 Specialization · Cloud Topology, IAM & Managed Scale',
    adaptationContext: `${comboContext} This trajectory is ${goalPhrase}.`,
    consequences: [
      'In this scenario, you design isolated cloud network boundaries, least-privilege IAM roles, and autoscaling container workloads.',
      'You learn to balance reliability against cloud cost ceilings—an essential skill in modern production environments.',
      'Aligns well with Cloud Engineering, DevOps, and Solutions Engineering early-career tracks.',
    ],
    skillsGained: [
      'Cloud VPC Networking & Least-Privilege IAM',
      'Managed Container Orchestration & Autoscaling',
      'Cloud Cost & Security Boundary Design',
    ],
    tradeoffs: {
      gained: 'Modern cloud architecture fluency in high demand across startups and enterprise infrastructure teams.',
      costOrRisk: 'Provider-specific complexity and billing/IAM misconfiguration risks if not practiced within strict free-tier sandboxes.',
    },
    simulatedProjectMilestone:
      'Simulated Capstone: Multi-Service Cloud Architecture Blueprint with IAM Isolation & Autoscaling Rules',
    challengeEncountered:
      'Debugging silent IAM permission blocks, private subnet routing, and unexpected resource-tier limits.',
    nextChallengePrompt:
      'Simulation branch complete. Compare this timeline against an alternate fork or inspect your personalized real-world roadmap.',
  };
}

export function getDecisionOptionTitle(choiceId: Day30ChoiceId | Day60ChoiceId | Day90ChoiceId): string {
  const all = [...DAY_30_OPTIONS, ...DAY_60_OPTIONS, ...DAY_90_OPTIONS];
  return all.find((item) => item.id === choiceId)?.title ?? choiceId;
}

export function buildTimelineSnapshot(
  selection: {
    day30: Day30ChoiceId;
    day60: Day60ChoiceId;
    day90: Day90ChoiceId;
  },
  profile: StudentCareerProfile,
  baseProjection: SimulatedCareerFuture,
  label: string
): SystemsTimelineSnapshot {
  const day30 = evaluateDay30Decision(selection.day30, profile, baseProjection);
  const day60 = evaluateDay60Decision(selection.day60, selection.day30, profile, baseProjection);
  const day90 = evaluateDay90Decision(
    selection.day90,
    selection.day30,
    selection.day60,
    profile,
    baseProjection
  );

  const simulatedSkillsDeveloped = Array.from(
    new Set([...day30.skillsGained, ...day60.skillsGained, ...day90.skillsGained])
  );

  const projectsCompletedInScenario = [
    day30.simulatedProjectMilestone,
    day60.simulatedProjectMilestone,
    day90.simulatedProjectMilestone,
  ];

  const challengesEncountered = [
    day30.challengeEncountered,
    day60.challengeEncountered,
    day90.challengeEncountered,
  ];

  const realSkills = collectProfileSkills(profile);
  const strengthsRevealed = [
    realSkills.length > 0
      ? `Leveraged your real starting baseline (${realSkills.slice(0, 3).join(', ')}) as an entry ramp.`
      : `Built structured systems habits from a ${profile.level} baseline at ${profile.weeklyHours}/week.`,
    `Aligned ${day30.title} with ${day60.title} to unlock ${day90.title} readiness.`,
    day90.tradeoffs.gained,
  ];

  const remainingRealWorldGaps = [
    'None of the simulated milestones above exist in your real portfolio yet—they must be built and verified in real repositories.',
    ...baseProjection.skillGaps
      .slice(0, 2)
      .map((gap) => `${gap.skill} (${gap.priority} real-world gap): ${gap.whyItMatters}`),
    day90.tradeoffs.costOrRisk,
  ];

  return {
    id: `${selection.day30}__${selection.day60}__${selection.day90}`,
    label,
    selection,
    outcomes: {day30, day60, day90},
    simulatedSkillsDeveloped,
    projectsCompletedInScenario,
    challengesEncountered,
    trajectoryFocus: `${day90.title} via ${day30.title} & ${day60.title}`,
    primaryTradeoffSummary: `${day90.tradeoffs.gained} Tradeoff: ${day90.tradeoffs.costOrRisk}`,
    strengthsRevealed,
    remainingRealWorldGaps,
  };
}

export function suggestContrastSelection(current: {
  day30: Day30ChoiceId;
  day60: Day60ChoiceId;
  day90: Day90ChoiceId;
}): {
  day30: Day30ChoiceId;
  day60: Day60ChoiceId;
  day90: Day90ChoiceId;
} {
  const next30: Day30ChoiceId =
    current.day30 === 'linux'
      ? 'backend-dev'
      : current.day30 === 'backend-dev'
        ? 'networking'
        : 'linux';
  const next60: Day60ChoiceId =
    current.day60 === 'deploy-app'
      ? 'build-api'
      : current.day60 === 'build-api'
        ? 'open-source'
        : 'deploy-app';
  const next90: Day90ChoiceId =
    current.day90 === 'infrastructure'
      ? 'backend-systems'
      : current.day90 === 'backend-systems'
        ? 'cloud-specialization'
        : 'infrastructure';

  return {day30: next30, day60: next60, day90: next90};
}

export function computeScenarioDiff(
  a: SystemsTimelineSnapshot,
  b: SystemsTimelineSnapshot
): SystemsScenarioDiff {
  const decisionDifferences: SystemsScenarioDiff['decisionDifferences'] = [
    {
      day: 30,
      scenarioALabel: a.outcomes.day30.title,
      scenarioBLabel: b.outcomes.day30.title,
      changed: a.selection.day30 !== b.selection.day30,
      impactSummary:
        a.selection.day30 !== b.selection.day30
          ? `Month 1 shifts from ${a.outcomes.day30.title} to ${b.outcomes.day30.title}, changing which foundational bottleneck you resolve first.`
          : `Both scenarios start identically at Day 30 with ${a.outcomes.day30.title}.`,
    },
    {
      day: 60,
      scenarioALabel: a.outcomes.day60.title,
      scenarioBLabel: b.outcomes.day60.title,
      changed: a.selection.day60 !== b.selection.day60,
      impactSummary:
        a.selection.day60 !== b.selection.day60
          ? `Month 2 proof shifts from "${a.outcomes.day60.title}" to "${b.outcomes.day60.title}", changing your primary portfolio artifact.`
          : `Both scenarios execute ${a.outcomes.day60.title} at Day 60 (with context adapted from Day 30).`,
    },
    {
      day: 90,
      scenarioALabel: a.outcomes.day90.title,
      scenarioBLabel: b.outcomes.day90.title,
      changed: a.selection.day90 !== b.selection.day90,
      impactSummary:
        a.selection.day90 !== b.selection.day90
          ? `Day 90 specialization diverges from ${a.outcomes.day90.title} toward ${b.outcomes.day90.title}.`
          : `Both scenarios converge on ${a.outcomes.day90.title} via different earlier routes.`,
    },
  ];

  const skillsA = new Set(a.simulatedSkillsDeveloped);
  const skillsB = new Set(b.simulatedSkillsDeveloped);

  const uniqueSkillsToA = a.simulatedSkillsDeveloped.filter((s) => !skillsB.has(s));
  const uniqueSkillsToB = b.simulatedSkillsDeveloped.filter((s) => !skillsA.has(s));
  const sharedSkills = a.simulatedSkillsDeveloped.filter((s) => skillsB.has(s));

  const projectShift =
    a.outcomes.day90.simulatedProjectMilestone !== b.outcomes.day90.simulatedProjectMilestone
      ? `Your flagship simulated capstone shifts from "${a.outcomes.day90.simulatedProjectMilestone.replace('Simulated Capstone: ', '')}" to "${b.outcomes.day90.simulatedProjectMilestone.replace('Simulated Capstone: ', '')}".`
      : 'Both branches culminate in the same Day 90 capstone category, approached with different Day 30/60 habits.';

  const challengeShift = `Scenario A tests you primarily on ${a.outcomes.day60.challengeEncountered.toLowerCase()}, whereas Scenario B tests you on ${b.outcomes.day60.challengeEncountered.toLowerCase()}`;

  const trajectoryShift =
    a.selection.day90 !== b.selection.day90
      ? `Choosing Scenario A aims your early-career positioning at ${a.outcomes.day90.title}, while Scenario B steers toward ${b.outcomes.day90.title}.`
      : `Both timelines target ${a.outcomes.day90.title}, but Scenario B builds an alternate supporting foundation (${b.outcomes.day30.title} + ${b.outcomes.day60.title}).`;

  return {
    decisionDifferences,
    uniqueSkillsToA,
    uniqueSkillsToB,
    sharedSkills,
    projectShift,
    challengeShift,
    trajectoryShift,
  };
}

export function isBranchComplete(
  selection: SystemsBranchSelection
): selection is {day30: Day30ChoiceId; day60: Day60ChoiceId; day90: Day90ChoiceId} {
  return Boolean(selection.day30 && selection.day60 && selection.day90);
}

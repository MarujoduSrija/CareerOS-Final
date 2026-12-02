import type {PerspectiveId} from './perspectives';
import type {BuildProject} from '../types/careerSimulation';

export const BUILD_SHOWCASE_PROJECTS: BuildProject[] = [
  // =========================================================================
  // SYSTEMS ENGINEER
  // =========================================================================
  {
    id: 'proj-se-rate-limited-queue',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    title: 'Resilient Rate-Limited Task Queue & API Service',
    difficulty: 'Intermediate',
    estimatedDuration: '4 Weeks',
    summary:
      'Build a containerized backend API backed by an asynchronous worker queue, sliding-window rate limiter, and p50/p95 latency benchmarking harness to demonstrate real reliability engineering.',
    objectives: [
      'Separate fast HTTP request ingestion from slow background job execution.',
      'Protect downstream storage with deterministic rate limiting, timeouts, and retry backoff.',
      'Measure p50/p95 latency before and after queue decoupling using a repeatable load script.',
      'Document architectural trade-offs and failure-recovery paths clearly for technical reviewers.',
    ],
    requiredSkills: [
      'REST API Design',
      'Concurrency & Worker Queues',
      'Linux CLI Diagnostics',
      'Load Benchmarking',
      'Error & Retry Modeling',
    ],
    technologies: ['Node.js / TypeScript or Python', 'Express / FastAPI', 'SQLite or PostgreSQL', 'Docker', 'k6 or autocannon'],
    milestones: [
      {
        id: 'ms-se-1-m1',
        weekLabel: 'Week 1',
        title: 'Define Service Contract, Health Probes & Schema',
        detail: 'Design the job submission endpoint, status polling route, and persistent job states (queued, running, failed, dead-letter).',
        deliverable: 'OpenAPI/README endpoint spec + database schema + `/health` readiness route.',
      },
      {
        id: 'ms-se-1-m2',
        weekLabel: 'Week 2',
        title: 'Implement Worker Queue, Bounded Retries & Rate Limiter',
        detail: 'Decouple heavy processing into an isolated worker loop with configurable concurrency and per-client sliding-window rate limits (HTTP 429).',
        deliverable: 'Working API + background worker handling concurrent bursts cleanly.',
      },
      {
        id: 'ms-se-1-m3',
        weekLabel: 'Week 3',
        title: 'Containerize with Docker & Add Structured Observability',
        detail: 'Package the API and worker via Docker Compose with structured JSON logs (request ID, latency ms, queue depth).',
        deliverable: 'Reproducible `docker compose up` setup with live queue metrics.',
      },
      {
        id: 'ms-se-1-m4',
        weekLabel: 'Week 4',
        title: 'Run Load Benchmarks & Write Architecture Trade-Off Postmortem',
        detail: 'Simulate a 50-client traffic spike, inspect tail latency, tune worker concurrency or DB indexes, and record measured comparisons.',
        deliverable: 'Benchmark summary table + polished GitHub README.',
      },
    ],
    weeklyPlan: [
      {
        week: 'Week 1 · Foundation & Contract',
        focus: 'Scope API boundaries and persistent state transitions before writing queue logic.',
        tasks: [
          'Sketch request flow diagram (Client -> Rate Limiter -> API -> DB/Queue -> Worker).',
          'Scaffold server, input validation, and `/healthz` endpoint.',
          'Create database migration/schema for job lifecycle tracking.',
        ],
      },
      {
        week: 'Week 2 · Queue & Backpressure',
        focus: 'Build resilient execution under burst traffic without dropping jobs silently.',
        tasks: [
          'Implement sliding-window or token-bucket rate limiter returning explicit `Retry-After` headers.',
          'Add background worker with exponential backoff + dead-letter status after 3 retries.',
          'Write integration tests for burst overload and malformed payloads.',
        ],
      },
      {
        week: 'Week 3 · Packaging & Telemetry',
        focus: 'Make the system reproducible on any reviewer machine in one command.',
        tasks: [
          'Write a clean multi-stage `Dockerfile` and `docker-compose.yml`.',
          'Add structured logs tracking queue depth, job duration, and HTTP 429 rejections.',
          'Verify graceful shutdown drains in-flight jobs on SIGTERM.',
        ],
      },
      {
        week: 'Week 4 · Benchmarking & Showcase',
        focus: 'Prove performance gains with numbers and honest engineering trade-offs.',
        tasks: [
          'Run baseline synchronous load test vs. queued architecture under 50 concurrent callers.',
          'Record p50, p95, error rate, and memory footprint cleanly.',
          'Publish architecture notes, setup steps, and "What I would improve next" in README.',
        ],
      },
    ],
    documentationChecklist: [
      {
        id: 'doc-se-1-1',
        label: 'System architecture diagram included in README',
        detail: 'Show request path, queue buffer, retry path, and database storage.',
      },
      {
        id: 'doc-se-1-2',
        label: 'Reproducible 3-step local setup verified on clean environment',
        detail: 'Include exact environment variables in `.env.example` and one-command start.',
      },
      {
        id: 'doc-se-1-3',
        label: 'Measured benchmark table (baseline vs. tuned)',
        detail: 'Document request concurrency, p50/p95 latency, and hardware assumptions.',
      },
      {
        id: 'doc-se-1-4',
        label: 'Failure modes & engineering trade-offs documented',
        detail: 'Explain why you chose SQLite/Postgres vs. Redis, and where single points of failure remain.',
      },
    ],
    githubReadmeGuide: {
      sections: [
        {heading: '1. Problem & Why It Matters', guidance: 'State in 2 sentences what reliability failure this prevents (e.g., request bursts exhausting DB connections).'},
        {heading: '2. Architecture Overview', guidance: 'Include an ASCII or Mermaid diagram showing ingestion, rate limiting, worker decoupling, and storage.'},
        {heading: '3. Measured Load Results', guidance: 'Compare synchronous baseline vs. queue-backed behavior with test parameters openly stated.'},
        {heading: '4. Trade-Offs & Next Steps', guidance: 'Explain conscious simplifications (e.g., single-node queue) and how you would scale horizontally.'},
      ],
      starterTemplate: `# Resilient Rate-Limited Task Queue & API

## Problem Statement
Synchronous API handlers degrade rapidly under burst load when slow downstream tasks block worker threads. This service decouples request ingestion from background execution using bounded queues and deterministic rate limiting.

## Architecture
Client -> Sliding-Window Rate Limiter -> Express/FastAPI Ingestion -> Persistent Job Store -> Background Worker Pool

## Tech Stack
- Runtime & API: [TypeScript / Node.js or Python]
- Persistence & Queue: [PostgreSQL / SQLite]
- Containerization & Load Testing: Docker, [k6 / autocannon]

## Quickstart
\`\`\`bash
cp .env.example .env
docker compose up --build
\`\`\`

## Benchmark Observations (Local Test Environment)
- Concurrency: [e.g. 50 virtual users over 30s]
- Baseline sync p95 latency: [replace with measured value]
- Queue-decoupled ingestion p95 latency: [replace with measured value]

## Design Trade-Offs & Known Limitations
- Chose [storage choice] to minimize operational moving parts; horizontal multi-worker locking would require advisory locks or a dedicated broker.`,
    },
    portfolioPresentationGuide: {
      pitchStructure:
        'Lead with the failure mode ("When 50 concurrent users triggered export jobs, response times spiked..."), walk through your decoupling decision, share the measured p95 improvement, and finish with one bottleneck you would tackle next.',
      whatReviewersLookFor: [
        'Evidence that you tested failure cases (timeouts, retries, 429 responses) rather than only the happy path.',
        'Clear reasoning on trade-offs instead of claiming a toy project is "infinitely scalable."',
        'Clean repo hygiene: no committed secrets, clear `.env.example`, and working setup commands.',
      ],
      commonPitfalls: [
        'Publishing a generic CRUD app without load measurements or error handling.',
        'Hardcoding localhost secrets or skipping instructions for initializing the database.',
      ],
    },
  },
  {
    id: 'proj-se-cli-health-monitor',
    careerId: 'systems-engineer',
    roleLabel: 'Systems Engineer',
    title: 'Linux Service Health & Latency CLI Diagnostic Tool',
    difficulty: 'Beginner',
    estimatedDuration: '3 Weeks',
    summary:
      'Build a lightweight command-line diagnostic utility that probes HTTP endpoints, inspects local port/process availability, logs p95 latency drift, and alerts on threshold breaches.',
    objectives: [
      'Practice Unix process inspection, exit codes, and structured stdout/JSON reporting.',
      'Measure DNS, TCP connect, and HTTP response timing cleanly.',
      'Build reliable timeout and retry handling for flaky endpoints.',
    ],
    requiredSkills: ['Linux Shell & Processes', 'HTTP & DNS Fundamentals', 'CLI Argument Parsing', 'Structured Logging'],
    technologies: ['Python or Go or Node.js', 'Linux CLI (ss/lsof/curl)', 'JSON / CSV Output', 'Unit Tests'],
    milestones: [
      {
        id: 'ms-se-2-m1',
        weekLabel: 'Week 1',
        title: 'Build Multi-Endpoint HTTP Probe with Strict Timeouts',
        detail: 'Parse target URLs from a YAML/JSON config file and record status code plus round-trip milliseconds.',
        deliverable: 'Working CLI command probing 3+ local or public test targets.',
      },
      {
        id: 'ms-se-2-m2',
        weekLabel: 'Week 2',
        title: 'Add Latency Percentile Summary & Non-Zero Exit Codes',
        detail: 'Compute min, median, and p95 response times across N probe cycles and return proper Unix exit codes on SLA failure.',
        deliverable: 'Machine-readable `--json` flag + summary table output.',
      },
      {
        id: 'ms-se-2-m3',
        weekLabel: 'Week 3',
        title: 'Write Diagnostic Runbook & Automated Tests',
        detail: 'Add mock HTTP server tests covering timeouts, 503 retries, and unreachable ports, plus a clear README.',
        deliverable: 'Passing test suite + documented example terminal output.',
      },
    ],
    weeklyPlan: [
      {
        week: 'Week 1 · Core Probe Engine',
        focus: 'Create clean CLI ergonomics and deterministic timeouts.',
        tasks: [
          'Define config format (`targets.json`) with URL, timeoutMs, and expectedStatus.',
          'Implement concurrent or sequential probing without uncaught exceptions.',
        ],
      },
      {
        week: 'Week 2 · Diagnostics & Output Modes',
        focus: 'Turn raw probe timings into actionable operational signals.',
        tasks: [
          'Calculate p50 and p95 latency distributions accurately.',
          'Add `--json` output mode for piping into scripts or CI pipelines.',
        ],
      },
      {
        week: 'Week 3 · Testing & Polish',
        focus: 'Verify reliability against simulated failure scenarios.',
        tasks: [
          'Spin up an intentional slow/failing local test server to verify timeout isolation.',
          'Document sample terminal output and troubleshooting workflow in GitHub README.',
        ],
      },
    ],
    documentationChecklist: [
      {id: 'doc-se-2-1', label: 'Clear CLI flags (`--help`, `--json`, exit code docs)', detail: 'Document every flag and exit code clearly.'},
      {id: 'doc-se-2-2', label: 'Sample terminal output included in README', detail: 'Show healthy and degraded probe runs.'},
      {id: 'doc-se-2-3', label: 'Automated tests covering timeouts and 5xx failures', detail: 'Prove the tool behaves predictably when targets fail.'},
    ],
    githubReadmeGuide: {
      sections: [
        {heading: '1. Purpose', guidance: 'Explain what manual curl/grep toil this CLI eliminates.'},
        {heading: '2. Usage & Flags', guidance: 'Show copyable commands and exit code semantics (`0` healthy, `1` threshold breached).'},
        {heading: '3. Architecture & Error Handling', guidance: 'Explain bounded concurrency and timeout enforcement.'},
      ],
      starterTemplate: `# Service Health & Latency CLI Monitor

## Overview
A lightweight diagnostic CLI for measuring HTTP availability, status integrity, and p50/p95 response latency across local or staging services.

## Usage
\`\`\`bash
# Run 5 probe rounds against targets.json
health-probe --config targets.json --rounds 5
\`\`\`

## Exit Codes
- \`0\`: All targets met status and latency thresholds
- \`1\`: One or more targets breached timeout or status expectations`,
    },
    portfolioPresentationGuide: {
      pitchStructure:
        'Explain how this tool turns vague "the site feels slow" debugging into repeatable latency percentiles and scriptable exit codes.',
      whatReviewersLookFor: [
        'Thoughtful handling of timeouts, DNS errors, and Unix exit codes.',
        'Clean modular code with automated failure-case tests.',
      ],
      commonPitfalls: [
        'Using `console.log` without structured exit codes or ignoring hung sockets without `AbortController`/timeouts.',
      ],
    },
  },

  // =========================================================================
  // PRODUCT DESIGNER
  // =========================================================================
  {
    id: 'proj-pd-onboarding-redesign',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    title: 'Student Course & Career Planner Friction Redesign',
    difficulty: 'Beginner',
    estimatedDuration: '4 Weeks',
    summary:
      'Investigate where peers drop off when planning semester courses or internship prerequisites, redesign the end-to-end decision flow in Figma, and validate clarity through 5 moderated usability tests.',
    objectives: [
      'Practice unbiased user discovery before opening visual design tools.',
      'Reduce cognitive load through progressive disclosure and clear hierarchy.',
      'Validate prototype revisions with timed task-completion metrics and qualitative observations.',
    ],
    requiredSkills: ['User Interviews', 'Information Architecture', 'Figma Prototyping', 'Usability Testing', 'WCAG Accessibility'],
    technologies: ['Figma (Auto-Layout & Variants)', 'FigJam / Flow Mapping', 'Usability Test Script', 'Contrast Checker'],
    milestones: [
      {
        id: 'ms-pd-1-m1',
        weekLabel: 'Week 1',
        title: 'Run 4–5 Structured Discovery Interviews & Map Friction',
        detail: 'Ask peers to walk through how they currently plan courses or electives; record hesitations, spreadsheets, and tab overload.',
        deliverable: 'Synthesized affinity map + 1 crisp problem statement.',
      },
      {
        id: 'ms-pd-1-m2',
        weekLabel: 'Week 2',
        title: 'Design Information Architecture & Low-Fidelity Wireframes',
        detail: 'Sketch 2 competing flow structures (single-screen filter vs. guided 3-step planner) including empty and prerequisite-conflict states.',
        deliverable: 'Wireflow diagram covering happy path + error/conflict edge cases.',
      },
      {
        id: 'ms-pd-1-m3',
        weekLabel: 'Week 3',
        title: 'Build Accessible Component Kit & Interactive Figma Prototype',
        detail: 'Apply consistent spacing tokens, clear typographic scale, WCAG AA contrast, and interactive state transitions.',
        deliverable: 'Clickable mid-to-high fidelity Figma prototype ready for testing.',
      },
      {
        id: 'ms-pd-1-m4',
        weekLabel: 'Week 4',
        title: 'Run 5 Usability Tests, Iterate Weakest Step & Publish Case Study',
        detail: 'Ask 5 participants to complete 2 realistic planning tasks without hints; document what confused them and how your v2 fix resolved it.',
        deliverable: 'Scannable 5-minute portfolio case study with before/after evidence.',
      },
    ],
    weeklyPlan: [
      {
        week: 'Week 1 · Discovery & Problem Framing',
        focus: 'Understand real decision anxiety rather than assuming UI ugliness is the problem.',
        tasks: [
          'Write a 6-question non-leading interview script.',
          'Interview 4–5 students and cluster recurring blockers into 3 root themes.',
        ],
      },
      {
        week: 'Week 2 · Flow Exploration',
        focus: 'Explore structural alternatives cheaply before visual polish.',
        tasks: [
          'Compare two distinct user flows in low-fidelity boxes and labels.',
          'Explicitly design "no matching courses" and "prerequisite missing" recovery states.',
        ],
      },
      {
        week: 'Week 3 · Systems & Interactive Craft',
        focus: 'Build an accessible, consistent component set in Figma.',
        tasks: [
          'Establish 8px spacing rhythm, readable body scale, and >= 4.5:1 contrast tokens.',
          'Wire interactive prototype states for filtering, saving, and conflict warnings.',
        ],
      },
      {
        week: 'Week 4 · Validation & Case Study',
        focus: 'Prove design decisions with user observation and honest reflection.',
        tasks: [
          'Moderate 5 short usability tests observing clicks, pauses, and verbal confusion.',
          'Ship v2 iteration addressing the #1 friction point and write your case study.',
        ],
      },
    ],
    documentationChecklist: [
      {id: 'doc-pd-1-1', label: 'Problem statement grounded in real user quotes', detail: 'Show why the existing workflow caused hesitation.'},
      {id: 'doc-pd-1-2', label: 'Low-fi vs. final iteration comparison shown explicitly', detail: 'Include rejected option + why you chose the final direction.'},
      {id: 'doc-pd-1-3', label: 'Usability test findings & v2 changes documented', detail: 'Share at least 2 things users struggled with in testing.'},
      {id: 'doc-pd-1-4', label: 'Accessibility & edge states verified', detail: 'Note contrast checks, keyboard focus considerations, and error states.'},
    ],
    githubReadmeGuide: {
      sections: [
        {heading: '1. Case Study Overview (Markdown / Portfolio Page)', guidance: 'Even for design work, a clean GitHub or Notion case summary helps engineering collaborators see your structure.'},
        {heading: '2. Research Synthesis & Constraints', guidance: 'Summarize sample size (e.g., 5 peer interviews), core constraint, and target persona.'},
        {heading: '3. Design Decisions & Usability Iteration', guidance: 'Pair screenshots of v1 -> feedback -> v2 side by side.'},
      ],
      starterTemplate: `# Case Study: Student Course & Career Planner Redesign

## Context & Problem
Students planning upcoming terms juggle fragmented catalogs and prerequisite charts, leading to decision fatigue and last-minute schedule changes.

## Discovery Findings (N = [4-5] Peer Interviews)
- Friction 1: [e.g., Unclear prerequisite chains forced 6+ open browser tabs]
- Friction 2: [e.g., Filter labels used internal department codes instead of student goals]

## Key Design Decisions
1. Progressive 3-step constraint narrowing instead of overwhelming 18-filter sidebar.
2. Inline conflict explanation with one-click alternative suggestions.

## Usability Validation & v2 Iteration
- Tested clickable Figma prototype with [5] participants across 2 timed tasks.
- Revision made after testing: [Describe exact label/layout change that fixed confusion].`,
    },
    portfolioPresentationGuide: {
      pitchStructure:
        'Spend 20% on user context and problem framing, 50% on key structural trade-offs and iterations, 20% on usability test discoveries, and 10% on what you would measure next in production.',
      whatReviewersLookFor: [
        'Why you made specific layout/copy decisions—not just pretty Dribbble screenshots.',
        'Willingness to show early messy wireframes and admit what failed in usability testing.',
      ],
      commonPitfalls: [
        'Spending 10 slides on generic persona bios before showing a single screen.',
        'Claiming fake "90% conversion lift" metrics for an unshipped school concept—report honest test observations instead.',
      ],
    },
  },
  {
    id: 'proj-pd-design-system-audit',
    careerId: 'product-designer',
    roleLabel: 'Product Designer',
    title: 'Accessible Campus Mobile & Web Design System Audit',
    difficulty: 'Intermediate',
    estimatedDuration: '4 Weeks',
    summary:
      'Audit an everyday student web portal for visual hierarchy, WCAG AA accessibility, and inconsistent UI components, then build a documented multi-state Figma component library and developer handoff spec.',
    objectives: [
      'Diagnose real accessibility, contrast, and responsive layout failures systematically.',
      'Standardize reusable Figma tokens (type, color, elevation, spacing, states).',
      'Write engineering-ready handoff specs covering hover, focus, disabled, and error states.',
    ],
    requiredSkills: ['Accessibility (WCAG AA)', 'Design Systems & Tokens', 'Component Variants', 'Developer Handoff'],
    technologies: ['Figma Variables & Auto-Layout', 'Contrast & Screen Reader Audit Tools', 'Component Spec Docs'],
    milestones: [
      {
        id: 'ms-pd-2-m1',
        weekLabel: 'Week 1',
        title: 'Run Visual & Accessibility Audit on 3 High-Traffic Screens',
        detail: 'Document contrast failures, tiny touch targets (<44px), inconsistent button styles, and missing focus indicators.',
        deliverable: 'Annotated audit deck prioritizing top 8 high-impact fixes.',
      },
      {
        id: 'ms-pd-2-m2',
        weekLabel: 'Week 2',
        title: 'Define Semantic Color, Typography & Spacing Tokens',
        detail: 'Create Figma Variables separating primitive values from semantic UI roles (`surface`, `border`, `text-muted`, `action-primary`).',
        deliverable: 'Token documentation table verified at >= 4.5:1 text contrast.',
      },
      {
        id: 'ms-pd-2-m3',
        weekLabel: 'Week 3',
        title: 'Build Multi-State Component Variants & Responsive Layouts',
        detail: 'Design Button, Input, Select, Card, Alert, and Modal variants across desktop and 375px mobile breakpoints.',
        deliverable: 'Clean Figma component sheet with interactive states.',
      },
      {
        id: 'ms-pd-2-m4',
        weekLabel: 'Week 4',
        title: 'Publish Developer Handoff Spec & Before/After Redesign Proof',
        detail: 'Pair annotated redlines, keyboard tab-order notes, and side-by-side redesigned screens.',
        deliverable: 'Case study focused on craft rigor and design-to-engineering clarity.',
      },
    ],
    weeklyPlan: [
      {
        week: 'Week 1 · Heuristic & WCAG Audit',
        focus: 'Capture objective visual and keyboard usability defects.',
        tasks: [
          'Test keyboard-only Tab navigation and color contrast across 3 key screens.',
          'Catalog duplicate UI patterns (e.g. 5 different button styles doing the same job).',
        ],
      },
      {
        week: 'Week 2 · Token Architecture',
        focus: 'Establish predictable design math and semantic naming.',
        tasks: [
          'Define typographic hierarchy and spacing scale.',
          'Verify all semantic foreground/background pairs pass WCAG AA.',
        ],
      },
      {
        week: 'Week 3 · Component Library',
        focus: 'Cover every real interaction state engineers actually need to build.',
        tasks: [
          'Build default, hover, focus-visible, loading, error, and disabled variants.',
          'Test responsive wrapping on 375px mobile frames.',
        ],
      },
      {
        week: 'Week 4 · Handoff & Showcase',
        focus: 'Present measurable clarity and engineering collaboration value.',
        tasks: [
          'Annotate tab order, ARIA labels, and responsive rules.',
          'Compile concise case study comparing before/after screens.',
        ],
      },
    ],
    documentationChecklist: [
      {id: 'doc-pd-2-1', label: 'WCAG AA contrast ratios documented for all text tokens', detail: 'Include >= 4.5:1 normal text and >= 3:1 large/UI border checks.'},
      {id: 'doc-pd-2-2', label: 'Interactive focus, error, and empty states included', detail: 'Never design only ideal happy-path screenshots.'},
      {id: 'doc-pd-2-3', label: 'Developer handoff notes written cleanly', detail: 'Explain token naming and responsive rules clearly.'},
    ],
    githubReadmeGuide: {
      sections: [
        {heading: '1. Audit Scope & Defects Found', guidance: 'Quantify concrete issues found (e.g., 11 contrast violations, 4 inconsistent form controls).'},
        {heading: '2. Semantic Token Table', guidance: 'Document token names so frontend engineers can map them straight to CSS variables or Tailwind classes.'},
        {heading: '3. Component State Matrix', guidance: 'List states covered and responsive rules.'},
      ],
      starterTemplate: `# Accessible UI Design System & Handoff Spec

## Audit Findings
Evaluated [3] core student workflow screens for contrast, touch targets, and component consistency.

## Token System
- Surface / Elevated / Border hierarchy
- Semantic states: Primary Action, Info, Warning, Error (all verified >= 4.5:1 contrast)

## Engineering Handoff Highlights
- Minimum interactive target size: 44x44px
- Explicit \`:focus-visible\` ring tokens preserved across all buttons and inputs`,
    },
    portfolioPresentationGuide: {
      pitchStructure:
        'Highlight how design systems reduce engineering ambiguity and make accessibility default rather than an afterthought.',
      whatReviewersLookFor: [
        'Real edge-state thinking (long text truncation, validation errors, keyboard focus).',
        'Ability to speak engineering handoff language clearly.',
      ],
      commonPitfalls: [
        'Creating 40 decorative icons instead of documenting core high-leverage interactive components.',
      ],
    },
  },

  // =========================================================================
  // DATA ANALYST
  // =========================================================================
  {
    id: 'proj-da-operations-bottleneck',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    title: 'Public Transit / Campus Operations Bottleneck Investigation',
    difficulty: 'Beginner',
    estimatedDuration: '4 Weeks',
    summary:
      'Analyze a multi-month public operational dataset using SQL and Python (or spreadsheets), diagnose where peak-hour delays concentrate, and deliver a decision-ready 1-page executive brief with explicit data caveats.',
    objectives: [
      'Execute disciplined data cleaning (nulls, duplicates, outlier verification) before plotting charts.',
      'Use SQL aggregations, CTEs, and window functions to isolate segment-specific bottlenecks.',
      'Communicate 3 concrete, evidence-backed recommendations alongside honest limitations.',
    ],
    requiredSkills: ['SQL Joins & Window Functions', 'Data Hygiene & Validation', 'Cohort / Time-Window Segmentation', 'Executive Storytelling'],
    technologies: ['SQL (DuckDB / SQLite / Postgres)', 'Python (pandas) or Excel/Sheets', 'Matplotlib / Seaborn or BI Dashboard', 'Markdown / Slide Brief'],
    milestones: [
      {
        id: 'ms-da-1-m1',
        weekLabel: 'Week 1',
        title: 'Acquire Public Dataset & Complete Data Quality Audit',
        detail: 'Profile row counts, date coverage, null percentages, duplicate IDs, and impossible timestamps in a reproducible script.',
        deliverable: 'Data dictionary + cleaning log documenting every dropped or normalized row.',
      },
      {
        id: 'ms-da-1-m2',
        weekLabel: 'Week 2',
        title: 'Run SQL Exploratory Queries & Segment Peak Bottlenecks',
        detail: 'Break overall averages down by route/station, hour of day, and weekday vs. weekend using CTEs and percentiles (median, p90).',
        deliverable: 'Commented `.sql` analysis file answering 5 core diagnostic questions.',
      },
      {
        id: 'ms-da-1-m3',
        weekLabel: 'Week 3',
        title: 'Build Clean Visual Comparisons & Check Confounders',
        detail: 'Produce 3 focused charts (heatmap or slope/bar comparisons) highlighting tail delays rather than misleading overall means.',
        deliverable: 'Annotated charts with clear takeaway headlines.',
      },
      {
        id: 'ms-da-1-m4',
        weekLabel: 'Week 4',
        title: 'Write 1-Page Executive Decision Brief & Publish Repo',
        detail: 'Synthesize findings into 3 prioritized operational interventions, expected scope, and explicit analytical caveats.',
        deliverable: 'Reproducible GitHub repo + non-technical executive memo.',
      },
    ],
    weeklyPlan: [
      {
        week: 'Week 1 · Scoping & Data Hygiene',
        focus: 'Verify data trustworthiness before trusting any summary metric.',
        tasks: [
          'Write 3 falsifiable hypotheses before touching visualization code.',
          'Check missingness, duplicate timestamps, and skewed outliers.',
        ],
      },
      {
        week: 'Week 2 · SQL Deep Dive',
        focus: 'Isolate where aggregate numbers hide segment-specific spikes.',
        tasks: [
          'Use SQL CTEs and `PERCENTILE_CONT` / window rankings to find worst-affected segments.',
          'Compare weekday peak vs. off-peak distributions.',
        ],
      },
      {
        week: 'Week 3 · Visual Storytelling',
        focus: 'Design each chart around one clear decision takeaway.',
        tasks: [
          'Replace cluttered multi-line charts with highlighted top-3 bottleneck comparisons.',
          'Label units, sample sizes, and median/p90 baselines clearly.',
        ],
      },
      {
        week: 'Week 4 · Executive Brief & Caveats',
        focus: 'Translate analytical findings into stakeholder action.',
        tasks: [
          'Draft a crisp 1-page memo: Headline finding -> Evidence -> 3 recommendations -> Limitations.',
          'Verify anyone cloning the repo can re-run queries cleanly.',
        ],
      },
    ],
    documentationChecklist: [
      {id: 'doc-da-1-1', label: 'Data source attribution & cleaning decisions logged', detail: 'Explain how nulls, outliers, and duplicates were handled.'},
      {id: 'doc-da-1-2', label: 'Reproducible SQL / Python queries included', detail: 'Reviewers should see clean, well-commented code.'},
      {id: 'doc-da-1-3', label: 'Every chart includes an insight title & unit labels', detail: 'State the finding in the chart header instead of "Chart 1".'},
      {id: 'doc-da-1-4', label: 'Limitations & potential biases stated honestly', detail: 'Note unobserved variables (weather, reporting lag, sample window).'},
    ],
    githubReadmeGuide: {
      sections: [
        {heading: '1. Executive Summary (Top 3 Findings)', guidance: 'Put the concrete operational insight in the first 5 lines—do not make recruiters scroll past setup instructions to see your conclusion.'},
        {heading: '2. Dataset & Hygiene Log', guidance: 'Summarize row counts before/after cleaning and key schema definitions.'},
        {heading: '3. Methodology & SQL Highlights', guidance: 'Link to `.sql` / `.ipynb` files and explain why medians/p90 outperformed simple averages.'},
        {heading: '4. Recommendations & Caveats', guidance: 'State realistic operational changes and data limitations.'},
      ],
      starterTemplate: `# Operational Bottleneck Investigation (SQL + Python)

## Executive Summary
1. [Key insight #1 with exact metric and segment]
2. [Key insight #2 comparing peak vs. baseline windows]
3. [Key actionable recommendation and affected scope]

## Dataset & Cleaning Notes
- Source: [Public dataset name & timeframe]
- Cleaning rules applied: Removed [X]% duplicate records; isolated missing sensor intervals instead of imputing zeros.

## Repository Structure
- \`/sql/\`: Exploratory CTE and window-function queries
- \`/notebooks/\`: Cleaning, validation, and visualization scripts
- \`/brief/\`: 1-page executive decision summary

## Caveats & Next Questions
- Correlation observed during [window] cannot isolate [unmeasured factor]; an operational pilot test is recommended next.`,
    },
    portfolioPresentationGuide: {
      pitchStructure:
        'Start with the business question and top finding, show one "aha" chart where segmenting exposed what the overall average hid, and close with your concrete recommendation and caveat.',
      whatReviewersLookFor: [
        'Skepticism toward dirty data and misleading averages.',
        'Clean SQL/pandas readability and business judgment—not flashy 3D charts.',
      ],
      commonPitfalls: [
        'Dumping 15 unannotated exploratory plots into a notebook with no clear summary.',
        'Confusing correlation with causation in final recommendations.',
      ],
    },
  },
  {
    id: 'proj-da-cohort-funnel',
    careerId: 'data-analyst',
    roleLabel: 'Data Analyst',
    title: 'SaaS Product Funnel & Cohort Retention Diagnostics',
    difficulty: 'Intermediate',
    estimatedDuration: '4 Weeks',
    summary:
      'Analyze user event logs (real public product dataset or documented synthetic schema) using SQL window functions to build conversion funnels, weekly retention cohorts, and an A/B guardrail evaluation memo.',
    objectives: [
      'Write production-style SQL cohort retention and session funnel queries.',
      'Separate instrumentation bugs or mix shifts from genuine user behavior changes.',
      'Define primary KPIs alongside guardrail metrics in an experiment readout memo.',
    ],
    requiredSkills: ['SQL Window Functions', 'Cohort & Funnel Modeling', 'Experimentation Reasoning', 'Metric Tree Design'],
    technologies: ['SQL (CTE & Window Functions)', 'Python (pandas / scipy basics)', 'BI / Charting', 'Experiment Readout Memo'],
    milestones: [
      {
        id: 'ms-da-2-m1',
        weekLabel: 'Week 1',
        title: 'Model Session Events & Validate Telemetry Integrity',
        detail: 'Deduplicate repeated events, verify funnel event ordering, and check platform coverage (web vs. mobile).',
        deliverable: 'Event hygiene SQL script + funnel stage definitions.',
      },
      {
        id: 'ms-da-2-m2',
        weekLabel: 'Week 2',
        title: 'Build Multi-Step Funnel & Weekly Cohort Retention Queries',
        detail: 'Compute step-to-step drop-off and week-0 through week-6 retention segmented by acquisition channel or device.',
        deliverable: 'Clean retention cohort table + funnel conversion breakdown.',
      },
      {
        id: 'ms-da-2-m3',
        weekLabel: 'Week 3',
        title: 'Investigate Retention Drop & Evaluate Guardrail Metrics',
        detail: 'Isolate which cohort/device drove the shift and check whether conversion gains hurt downstream error rate or latency.',
        deliverable: 'Segmented cohort visualization + statistical sanity check.',
      },
      {
        id: 'ms-da-2-m4',
        weekLabel: 'Week 4',
        title: 'Publish Product Analytics Decision Memo & Annotated SQL',
        detail: 'Deliver a crisp decision memo recommending ship / iterate / investigate further with transparent assumptions.',
        deliverable: 'Portfolio case study demonstrating real product-analyst thinking.',
      },
    ],
    weeklyPlan: [
      {
        week: 'Week 1 · Schema & Telemetry Audit',
        focus: 'Prevent phantom conclusions caused by duplicate or missing event logs.',
        tasks: [
          'Define strict user-stage eligibility rules.',
          'Check for sudden platform-level logging drops across dates.',
        ],
      },
      {
        week: 'Week 2 · Window-Function SQL',
        focus: 'Compute retention cohorts and ordered step funnels cleanly.',
        tasks: [
          'Use `DATE_TRUNC`, `MIN() OVER`, and conditional aggregations.',
          'Verify denominator consistency across every funnel stage.',
        ],
      },
      {
        week: 'Week 3 · Segmentation & Guardrails',
        focus: 'Diagnose why metrics moved rather than merely reporting that they moved.',
        tasks: [
          'Compare new vs. returning users and mobile vs. desktop cohorts.',
          'Check guardrail metrics (error rate, unsubscribe/churn) alongside activation.',
        ],
      },
      {
        week: 'Week 4 · Decision Memo',
        focus: 'Communicate trade-offs concisely for PMs and engineers.',
        tasks: [
          'Write 1-page product recommendation memo with clear next measurement steps.',
          'Polish GitHub README with schema diagram and sample SQL.',
        ],
      },
    ],
    documentationChecklist: [
      {id: 'doc-da-2-1', label: 'Metric definitions & denominators written explicitly', detail: 'State whether conversion is user-level or session-level.'},
      {id: 'doc-da-2-2', label: 'Segmented cohort breakdown included', detail: 'Show at least 2 user slices (e.g., device or signup week).'},
      {id: 'doc-da-2-3', label: 'Guardrail metric & sample-size caveats included', detail: 'State clearly if dataset is public or synthetic.'},
    ],
    githubReadmeGuide: {
      sections: [
        {heading: '1. Product Question & Decision', guidance: 'Open with the exact product decision this analysis informs.'},
        {heading: '2. Metric Definitions', guidance: 'Define activation, retention, and guardrail metrics unambiguously.'},
        {heading: '3. SQL Cohort Pattern', guidance: 'Highlight your cleanest CTE/window query so technical reviewers see SQL fluency quickly.'},
      ],
      starterTemplate: `# Product Funnel & Cohort Retention Analysis

## Key Product Takeaway
[Summarize the highest-leverage drop-off stage and segmented root cause.]

## Metric Definitions
- Activation: [Exact user event & timeframe]
- Weekly Retention: [Cohort definition & denominator]
- Guardrails Tracked: [Error rate / support tickets / bounce rate]`,
    },
    portfolioPresentationGuide: {
      pitchStructure:
        'Walk through how you verified telemetry first, isolated the exact cohort driving retention change, and balanced conversion against guardrail metrics.',
      whatReviewersLookFor: [
        'Explicit denominator clarity and ability to distinguish telemetry glitches from product behavior.',
      ],
      commonPitfalls: [
        'Mixing session-level and user-level denominators inside the same funnel chart.',
      ],
    },
  },
];

export function getProjectsForCareer(careerId: PerspectiveId): BuildProject[] {
  return BUILD_SHOWCASE_PROJECTS.filter((p) => p.careerId === careerId);
}

export function getDefaultProjectForCareer(careerId: PerspectiveId): BuildProject {
  return (
    BUILD_SHOWCASE_PROJECTS.find((p) => p.careerId === careerId) ??
    BUILD_SHOWCASE_PROJECTS[0]
  );
}

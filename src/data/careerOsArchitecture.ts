import type {
  CareerDirectionOption,
  CareerOsBuildingBlockId,
  StudentProfileInput,
} from '../types/careerSimulation';

export interface CareerOsBlockDefinition {
  id: CareerOsBuildingBlockId;
  label: string;
  roleInWhatIf: string;
  isPrioritizedFocus: boolean;
}

/**
 * Product Identity & Central Architecture Blueprint
 * Official CareerOS – Parallel Career Reality Simulator identity mapped cleanly
 * onto the core CareerOS building blocks.
 */
export const PRODUCT_CONCEPT = {
  brandName: 'CareerOS',
  productTitle: 'CareerOS – Parallel Career Reality Simulator',
  category: 'AI-Powered Career OS',
  tagline: 'From career confusion to career clarity.',
  description:
    'An AI-powered platform that helps students discover career paths, explore parallel career futures, develop skills, find opportunities, and build personalized career roadmaps.',
  coreQuestion: 'What if I choose this career?',
  centralDifferentiator: [
    'One Student',
    'Multiple Possible Career Futures',
    'AI Simulation',
    'Compare',
    'Choose',
    'Personalized Roadmap',
    'Next Action',
  ] as const,
} as const;

/**
 * Official CareerOS Building Blocks mapped to CareerOS simulator capabilities.
 * Prioritized blocks guide focused incremental implementation without bloating the UI.
 */
export const CAREER_OS_BLOCKS: CareerOsBlockDefinition[] = [
  {
    id: 'discover',
    label: 'Discover',
    roleInWhatIf:
      'Captures student interests, strengths, current skills, and goals to surface plausible parallel career directions.',
    isPrioritizedFocus: true,
  },
  {
    id: 'ai-career-agent',
    label: 'Your AI Career Agent',
    roleInWhatIf:
      'Powers interactive scenario simulations, fit reasoning, trade-off analysis, and personalized action planning without claiming to predict the future.',
    isPrioritizedFocus: true,
  },
  {
    id: 'learn-and-upskill',
    label: 'Learn and Upskill',
    roleInWhatIf:
      'Maps skills the student already has against required skills and concrete skill gaps inside each simulated reality.',
    isPrioritizedFocus: true,
  },
  {
    id: 'roadmap',
    label: 'Roadmap',
    roleInWhatIf:
      'Generates an estimated, phase-by-phase pathway and immediate next actions once a student chooses a career reality to pursue.',
    isPrioritizedFocus: true,
  },
  {
    id: 'build-and-showcase',
    label: 'Build and Showcase',
    roleInWhatIf:
      'Recommends targeted portfolio projects inside each simulated career path to close skill gaps visibly.',
    isPrioritizedFocus: true,
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    roleInWhatIf:
      'Surfaces relevant competitions, hackathons, and fellowships aligned with the simulated career pathway.',
    isPrioritizedFocus: false,
  },
  {
    id: 'internships-and-jobs',
    label: 'Internships and Jobs',
    roleInWhatIf:
      'Outlines realistic entry-level internship and early-career role directions tied to readiness milestones.',
    isPrioritizedFocus: false,
  },
];

/**
 * Epistemic guardrails enforced across all AI prompts and UI copy.
 * The system assists informed exploration; it never claims deterministic prediction.
 */
export const SIMULATION_EPISTEMIC_RULES = {
  approvedFramingTerms: [
    'simulated career scenario',
    'possible pathway',
    'AI-generated projection',
    'assumptions',
    'estimated roadmap',
  ] as const,
  standardDisclaimer:
    'This is an AI-generated simulated career scenario based on your profile inputs and modeling assumptions—not a prediction of your actual future.',
} as const;

export const DEFAULT_STUDENT_PROFILE: StudentProfileInput = {
  interests: ['Problem solving', 'Technology & design', 'Understanding how systems work'],
  strengths: ['Analytical thinking', 'Structured communication'],
  currentSkills: ['Python basics', 'Spreadsheet modeling', 'Wireframing'],
  goals: 'Find a high-impact career direction before my next internship cycle.',
  experienceLevel: 'beginner',
};

export const QUICK_SKILL_OPTIONS = [
  'Python',
  'JavaScript / TypeScript',
  'SQL',
  'Spreadsheets / Excel',
  'Figma / Wireframing',
  'User Research',
  'Linux / CLI',
  'Data Visualization',
  'HTML / CSS',
  'C++ / Java',
] as const;

export const QUICK_INTEREST_OPTIONS = [
  'Solving technical puzzles',
  'Designing intuitive experiences',
  'Finding patterns in data',
  'Building backend systems',
  'Understanding user behavior',
  'Decision-making & strategy',
  'Automation & scalability',
  'Visual storytelling',
] as const;

export function createEmptyStudentProfile() {
  return {
    studentName: '',
    educationStage: 'Undergraduate' as const,
    level: 'Beginner' as const,
    skills: [] as string[],
    customSkillsText: '',
    interests: [] as string[],
    customInterestsText: '',
    careerGoal: '',
    weeklyHours: '5–10 hrs' as const,
  };
}

/**
 * Architectural bridge connecting the three starter career futures in CareerOS
 * to the Parallel Career Reality Simulator model.
 */
export const STARTER_CAREER_DIRECTIONS: CareerDirectionOption[] = [
  {
    id: 'systems-engineer',
    roleTitle: 'Systems Engineer',
    domain: 'Architecture & Operational Flow',
    accent: 'blue',
    coreQuestion: 'What if I build my career designing resilient, high-throughput systems?',
    fitSummary:
      'Suited to thinkers who enjoy diagnosing bottlenecks, mapping dependencies, and optimizing complex workflows.',
    linkedPerspectiveId: 'systems-engineer',
    mappedBlocks: ['discover', 'learn-and-upskill', 'build-and-showcase', 'roadmap', 'ai-career-agent'],
  },
  {
    id: 'product-designer',
    roleTitle: 'Product Designer',
    domain: 'Human Experience & Clarity',
    accent: 'purple',
    coreQuestion: 'What if I build my career shaping intuitive human-centered products?',
    fitSummary:
      'Suited to builders who notice user friction, care about clarity, and connect empathy with interaction design.',
    linkedPerspectiveId: 'product-designer',
    mappedBlocks: ['discover', 'learn-and-upskill', 'build-and-showcase', 'roadmap', 'ai-career-agent'],
  },
  {
    id: 'data-analyst',
    roleTitle: 'Data Analyst',
    domain: 'Patterns, Forecasting & Decisions',
    accent: 'cyan',
    coreQuestion: 'What if I build my career uncovering patterns that guide real-world decisions?',
    fitSummary:
      'Suited to curious investigators who enjoy quantifying behavior, spotting trends, and turning data into action.',
    linkedPerspectiveId: 'data-analyst',
    mappedBlocks: ['discover', 'learn-and-upskill', 'build-and-showcase', 'opportunities', 'roadmap', 'ai-career-agent'],
  },
];

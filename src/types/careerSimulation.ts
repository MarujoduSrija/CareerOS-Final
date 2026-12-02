/**
 * Core domain types for WHAT IF? — Parallel Career Simulator (CareerOS Edition).
 *
 * Establishes the internal data contracts connecting:
 * Student Profile -> Career Choice -> AI Simulation -> Personalized Future
 * -> Roadmap & Next Action -> Parallel Reality Comparison -> AI Career Agent
 */

export type CareerOsBuildingBlockId =
  | 'discover'
  | 'roadmap'
  | 'learn-and-upskill'
  | 'build-and-showcase'
  | 'opportunities'
  | 'internships-and-jobs'
  | 'ai-career-agent';

export type CareerAccent = 'blue' | 'purple' | 'cyan';

export type StudentLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type EducationStage =
  | 'High School'
  | 'Undergraduate'
  | 'Graduate / Master’s'
  | 'Bootcamp / Self-Taught';

export type WeeklyTimeBudget = '3–5 hrs' | '5–10 hrs' | '10+ hrs';

export interface StudentCareerProfile {
  studentName?: string;
  educationStage?: EducationStage;
  level: StudentLevel;
  skills: string[];
  customSkillsText: string;
  interests: string[];
  customInterestsText: string;
  careerGoal: string;
  weeklyHours: WeeklyTimeBudget;
}

export interface StudentProfileInput {
  interests: string[];
  strengths: string[];
  currentSkills: string[];
  goals: string;
  experienceLevel: 'explorer' | 'beginner' | 'intermediate' | 'advanced';
}

export interface CareerDirectionOption {
  id: string;
  roleTitle: string;
  domain: string;
  accent: CareerAccent;
  coreQuestion: string;
  fitSummary: string;
  linkedPerspectiveId?: 'systems-engineer' | 'product-designer' | 'data-analyst';
  mappedBlocks: CareerOsBuildingBlockId[];
}

export interface WhyThisPathReason {
  profileSignal: string;
  careerAlignment: string;
  conclusion: string;
}

export interface SkillGapItem {
  skill: string;
  whyItMatters: string;
  priority: 'Core' | 'Important' | 'Growth';
}

export interface LearningStep {
  topic: string;
  reason: string;
}

export interface CareerOpportunityItem {
  title: string;
  category: string;
  fitReason: string;
}

export interface RoadmapHorizon {
  focus: string;
  concreteActions: string[];
}

export interface CareerComparisonMetrics {
  careerFit: string;
  skillGap: string;
  learningEffort: string;
  projectDirection: string;
  opportunityTypes: string;
  shortTermAction: string;
  longTermDirection: string;
}

export interface CareerAgentContext {
  primarySkillBottleneck: string;
  recommendedNextQuestion: string;
  weeklyFocusTheme: string;
  readinessSummary: string;
}

/**
 * Structured AI output for a single simulated career future.
 * Every projection is framed as a simulated pathway with explicit assumptions,
 * never as a deterministic prediction of a student's actual future.
 */
export interface SimulatedCareerFuture {
  careerId: 'systems-engineer' | 'product-designer' | 'data-analyst';
  careerTitle: string;
  whatIfHeadline: string;
  scenarioFraming:
    | 'Simulated Career Future'
    | 'AI-Generated Projection'
    | 'DEMO MODE · Sample Simulation';
  isDemo?: boolean;
  personalizedFitSummary: string;
  whyThisPath: WhyThisPathReason[];
  currentPosition: {
    summary: string;
    existingAssets: string[];
  };
  skillGaps: SkillGapItem[];
  firstProject: {
    title: string;
    description: string;
    targetSkills: string[];
    proofOutcome: string;
  };
  learningPath: {
    first: LearningStep;
    second: LearningStep;
    third: LearningStep;
  };
  opportunities: CareerOpportunityItem[];
  roadmap: {
    next30Days: RoadmapHorizon;
    next60Days: RoadmapHorizon;
    next90Days: RoadmapHorizon;
  };
  nextBestAction: {
    action: string;
    estimatedTime: string;
    whyNow: string;
  };
  comparisonSummary: CareerComparisonMetrics;
  agentContext: CareerAgentContext;
  assumptionsAndDisclaimer: {
    disclaimer: string;
    assumptions: string[];
  };
}

export interface PersonalizedActionPlanStep {
  stepNumber: number;
  buildingBlock: CareerOsBuildingBlockId;
  title: string;
  action: string;
  estimatedTimeframe: string;
}

export interface PersonalizedCareerActionPlan {
  chosenCareerId: string;
  chosenCareerTitle: string;
  summary: string;
  prioritySteps: PersonalizedActionPlanStep[];
  firstSevenDaysActions: string[];
  assumptionsDisclaimer: string;
}

export type CareerSimulatorStage =
  | 'profile-discover'
  | 'select-futures'
  | 'simulate-and-compare'
  | 'chosen-action-plan';

export interface CareerAgentMemoryState {
  profile: StudentCareerProfile;
  activeCareerId: 'systems-engineer' | 'product-designer' | 'data-analyst';
  simulatedFutures: Partial<
    Record<'systems-engineer' | 'product-designer' | 'data-analyst', SimulatedCareerFuture>
  >;
}

export type SystemsSimulationStageId =
  | 'starting-reality'
  | 'why-this-future'
  | 'skill-gap-map'
  | 'enter-simulation'
  | 'decision-points'
  | 'alternate-comparison'
  | 'final-roadmap';

export type Day30ChoiceId = 'linux' | 'networking' | 'backend-dev';
export type Day60ChoiceId = 'build-api' | 'deploy-app' | 'open-source';
export type Day90ChoiceId = 'infrastructure' | 'backend-systems' | 'cloud-specialization';

export type DecisionChoiceId = Day30ChoiceId | Day60ChoiceId | Day90ChoiceId;

export interface SystemsBranchSelection {
  day30: Day30ChoiceId | null;
  day60: Day60ChoiceId | null;
  day90: Day90ChoiceId | null;
}

export interface DecisionConsequenceOutcome {
  choiceId: DecisionChoiceId;
  day: 30 | 60 | 90;
  title: string;
  tagline: string;
  adaptationContext: string;
  consequences: string[];
  skillsGained: string[];
  tradeoffs: {
    gained: string;
    costOrRisk: string;
  };
  simulatedProjectMilestone: string;
  challengeEncountered: string;
  nextChallengePrompt: string;
}

export interface SystemsTimelineSnapshot {
  id: string;
  label: string;
  selection: {
    day30: Day30ChoiceId;
    day60: Day60ChoiceId;
    day90: Day90ChoiceId;
  };
  outcomes: {
    day30: DecisionConsequenceOutcome;
    day60: DecisionConsequenceOutcome;
    day90: DecisionConsequenceOutcome;
  };
  simulatedSkillsDeveloped: string[];
  projectsCompletedInScenario: string[];
  challengesEncountered: string[];
  trajectoryFocus: string;
  primaryTradeoffSummary: string;
  strengthsRevealed: string[];
  remainingRealWorldGaps: string[];
}

export interface SystemsScenarioDiff {
  decisionDifferences: {
    day: 30 | 60 | 90;
    scenarioALabel: string;
    scenarioBLabel: string;
    changed: boolean;
    impactSummary: string;
  }[];
  uniqueSkillsToA: string[];
  uniqueSkillsToB: string[];
  sharedSkills: string[];
  projectShift: string;
  challengeShift: string;
  trajectoryShift: string;
}

export type BuildProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface BuildProjectMilestone {
  id: string;
  weekLabel: string;
  title: string;
  detail: string;
  deliverable: string;
}

export interface BuildProjectWeeklyPlanItem {
  week: string;
  focus: string;
  tasks: string[];
}

export interface BuildProjectDocumentationItem {
  id: string;
  label: string;
  detail: string;
}

export interface BuildProject {
  id: string;
  careerId: 'systems-engineer' | 'product-designer' | 'data-analyst';
  roleLabel: string;
  title: string;
  difficulty: BuildProjectDifficulty;
  estimatedDuration: string;
  summary: string;
  objectives: string[];
  requiredSkills: string[];
  technologies: string[];
  milestones: BuildProjectMilestone[];
  weeklyPlan: BuildProjectWeeklyPlanItem[];
  documentationChecklist: BuildProjectDocumentationItem[];
  githubReadmeGuide: {
    sections: Array<{heading: string; guidance: string}>;
    starterTemplate: string;
  };
  portfolioPresentationGuide: {
    pitchStructure: string;
    whatReviewersLookFor: string[];
    commonPitfalls: string[];
  };
}

export interface ProfessionalProjectEntry {
  id: string;
  title: string;
  roleOrScope: string;
  outcome: string;
  technologies: string;
  isSample?: boolean;
}

export interface ProfessionalExperienceEntry {
  id: string;
  title: string;
  organization: string;
  timeframe: string;
  bullets: string[];
  isSample?: boolean;
}

export interface ProfessionalIdentityState {
  headline: string;
  aboutSummary: string;
  strengths: string[];
  projects: ProfessionalProjectEntry[];
  achievements: string[];
  educationDetails: string;
  experienceEntries: ProfessionalExperienceEntry[];
}

export type WeeklyActionCategory =
  | 'Learning'
  | 'Project'
  | 'Opportunity Prep'
  | 'Career Readiness';

export interface WeeklyActionTask {
  id: string;
  category: WeeklyActionCategory;
  title: string;
  detail: string;
  estimatedMinutes: string;
  linkedSectionId: string;
}



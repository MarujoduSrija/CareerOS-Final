import type {DashboardInsightResult} from '../data/careerDashboardData';
import {createEmptyStudentProfile} from '../data/careerOsArchitecture';
import type {PerspectiveId} from '../data/perspectives';
import type {
  ProfessionalIdentityState,
  SimulatedCareerFuture,
  StudentCareerProfile,
} from '../types/careerSimulation';

const STORAGE_KEY = 'careeros_workspace_v1';

export interface PersistedCareerOsWorkspace {
  version: 1;
  selectedPerspective: PerspectiveId;
  profile: StudentCareerProfile;
  hasConfirmedProfile: boolean;
  simulationsByFuture: Partial<Record<PerspectiveId, SimulatedCareerFuture>>;
  completedMilestones: Record<string, boolean>;
  completedLearningIds: Record<string, boolean>;
  selectedProjectIdByCareer: Partial<Record<PerspectiveId, string>>;
  completedProjectSteps: Record<string, boolean>;
  completedProjectDocs: Record<string, boolean>;
  savedOpportunityIds: Record<string, boolean>;
  completedOpportunityPrepIds: Record<string, boolean>;
  completedWeeklyTaskIds: Record<string, boolean>;
  professionalIdentity: ProfessionalIdentityState;
  dashboardInsight: DashboardInsightResult | null;
  insightProfileKey: string | null;
}

export function createEmptyProfessionalIdentity(): ProfessionalIdentityState {
  return {
    headline: '',
    aboutSummary: '',
    strengths: [],
    projects: [],
    achievements: [],
    educationDetails: '',
    experienceEntries: [],
  };
}

export function createDefaultWorkspace(): PersistedCareerOsWorkspace {
  return {
    version: 1,
    selectedPerspective: 'systems-engineer',
    profile: createEmptyStudentProfile(),
    hasConfirmedProfile: false,
    simulationsByFuture: {},
    completedMilestones: {},
    completedLearningIds: {},
    selectedProjectIdByCareer: {},
    completedProjectSteps: {},
    completedProjectDocs: {},
    savedOpportunityIds: {},
    completedOpportunityPrepIds: {},
    completedWeeklyTaskIds: {},
    professionalIdentity: createEmptyProfessionalIdentity(),
    dashboardInsight: null,
    insightProfileKey: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function sanitizeBooleanMap(value: unknown): Record<string, boolean> {
  if (!isRecord(value)) return {};
  const result: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(value)) {
    if (typeof v === 'boolean' && v) {
      result[k] = true;
    }
  }
  return result;
}

function sanitizePerspectiveId(value: unknown): PerspectiveId {
  if (
    value === 'systems-engineer' ||
    value === 'product-designer' ||
    value === 'data-analyst'
  ) {
    return value;
  }
  return 'systems-engineer';
}

function sanitizeProfessionalIdentity(value: unknown): ProfessionalIdentityState {
  const empty = createEmptyProfessionalIdentity();
  if (!isRecord(value)) return empty;

  return {
    headline: typeof value.headline === 'string' ? value.headline : '',
    aboutSummary: typeof value.aboutSummary === 'string' ? value.aboutSummary : '',
    strengths: Array.isArray(value.strengths)
      ? value.strengths.filter((s): s is string => typeof s === 'string')
      : [],
    projects: Array.isArray(value.projects)
      ? value.projects.filter(
          (p): p is ProfessionalIdentityState['projects'][number] =>
            isRecord(p) && typeof p.id === 'string' && typeof p.title === 'string'
        )
      : [],
    achievements: Array.isArray(value.achievements)
      ? value.achievements.filter((a): a is string => typeof a === 'string')
      : [],
    educationDetails:
      typeof value.educationDetails === 'string' ? value.educationDetails : '',
    experienceEntries: Array.isArray(value.experienceEntries)
      ? value.experienceEntries.filter(
          (e): e is ProfessionalIdentityState['experienceEntries'][number] =>
            isRecord(e) && typeof e.id === 'string' && typeof e.title === 'string'
        )
      : [],
  };
}

export function loadCareerOsWorkspace(): PersistedCareerOsWorkspace {
  const defaults = createDefaultWorkspace();
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaults;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;

    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) return defaults;

    const rawProfile = isRecord(parsed.profile) ? parsed.profile : {};
    const defaultProfile = createEmptyStudentProfile();

    const profile: StudentCareerProfile = {
      studentName:
        typeof rawProfile.studentName === 'string'
          ? rawProfile.studentName
          : defaultProfile.studentName,
      educationStage:
        rawProfile.educationStage === 'High School' ||
        rawProfile.educationStage === 'Undergraduate' ||
        rawProfile.educationStage === 'Graduate / Master’s' ||
        rawProfile.educationStage === 'Bootcamp / Self-Taught'
          ? rawProfile.educationStage
          : defaultProfile.educationStage,
      level:
        rawProfile.level === 'Beginner' ||
        rawProfile.level === 'Intermediate' ||
        rawProfile.level === 'Advanced'
          ? rawProfile.level
          : defaultProfile.level,
      skills: Array.isArray(rawProfile.skills)
        ? rawProfile.skills.filter((s): s is string => typeof s === 'string')
        : defaultProfile.skills,
      customSkillsText:
        typeof rawProfile.customSkillsText === 'string'
          ? rawProfile.customSkillsText
          : defaultProfile.customSkillsText,
      interests: Array.isArray(rawProfile.interests)
        ? rawProfile.interests.filter((i): i is string => typeof i === 'string')
        : defaultProfile.interests,
      customInterestsText:
        typeof rawProfile.customInterestsText === 'string'
          ? rawProfile.customInterestsText
          : defaultProfile.customInterestsText,
      careerGoal:
        typeof rawProfile.careerGoal === 'string'
          ? rawProfile.careerGoal
          : defaultProfile.careerGoal,
      weeklyHours:
        rawProfile.weeklyHours === '3–5 hrs' ||
        rawProfile.weeklyHours === '5–10 hrs' ||
        rawProfile.weeklyHours === '10+ hrs'
          ? rawProfile.weeklyHours
          : defaultProfile.weeklyHours,
    };

    const selectedProjectIdByCareer: Partial<Record<PerspectiveId, string>> = {};
    if (isRecord(parsed.selectedProjectIdByCareer)) {
      for (const careerId of [
        'systems-engineer',
        'product-designer',
        'data-analyst',
      ] as const) {
        const val = parsed.selectedProjectIdByCareer[careerId];
        if (typeof val === 'string' && val.trim()) {
          selectedProjectIdByCareer[careerId] = val;
        }
      }
    }

    const simulationsByFuture: Partial<Record<PerspectiveId, SimulatedCareerFuture>> = {};
    if (isRecord(parsed.simulationsByFuture)) {
      for (const careerId of [
        'systems-engineer',
        'product-designer',
        'data-analyst',
      ] as const) {
        const sim = parsed.simulationsByFuture[careerId];
        if (isRecord(sim) && typeof sim.careerTitle === 'string') {
          simulationsByFuture[careerId] = sim as unknown as SimulatedCareerFuture;
        }
      }
    }

    const dashboardInsight =
      isRecord(parsed.dashboardInsight) &&
      typeof parsed.dashboardInsight.headline === 'string' &&
      typeof parsed.dashboardInsight.insight === 'string'
        ? (parsed.dashboardInsight as unknown as DashboardInsightResult)
        : null;

    return {
      version: 1,
      selectedPerspective: sanitizePerspectiveId(parsed.selectedPerspective),
      profile,
      hasConfirmedProfile: Boolean(parsed.hasConfirmedProfile),
      simulationsByFuture,
      completedMilestones: sanitizeBooleanMap(parsed.completedMilestones),
      completedLearningIds: sanitizeBooleanMap(parsed.completedLearningIds),
      selectedProjectIdByCareer,
      completedProjectSteps: sanitizeBooleanMap(parsed.completedProjectSteps),
      completedProjectDocs: sanitizeBooleanMap(parsed.completedProjectDocs),
      savedOpportunityIds: sanitizeBooleanMap(parsed.savedOpportunityIds),
      completedOpportunityPrepIds: sanitizeBooleanMap(parsed.completedOpportunityPrepIds),
      completedWeeklyTaskIds: sanitizeBooleanMap(parsed.completedWeeklyTaskIds),
      professionalIdentity: sanitizeProfessionalIdentity(parsed.professionalIdentity),
      dashboardInsight,
      insightProfileKey:
        typeof parsed.insightProfileKey === 'string' ? parsed.insightProfileKey : null,
    };
  } catch {
    return defaults;
  }
}

export function saveCareerOsWorkspace(state: PersistedCareerOsWorkspace): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const serialized = JSON.stringify(state);
    if (window.localStorage.getItem(STORAGE_KEY) === serialized) {
      return false;
    }
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return true;
  } catch {
    // Ignore storage quota / privacy mode write errors gracefully
    return false;
  }
}

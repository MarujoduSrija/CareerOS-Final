import type {StudentCareerProfile} from '../types/careerSimulation';

export interface NormalizedApiProfile {
  studentName?: string;
  educationStage: StudentCareerProfile['educationStage'];
  level: StudentCareerProfile['level'];
  skills: string[];
  interests: string[];
  careerGoal: string;
  weeklyHours: StudentCareerProfile['weeklyHours'];
}

export function parseCommaTokens(raw: string): string[] {
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function getNormalizedProfileTokens(
  items: readonly string[],
  customText: string
): string[] {
  return Array.from(
    new Set([
      ...items.map((item) => item.trim()).filter(Boolean),
      ...parseCommaTokens(customText),
    ])
  );
}

export function toApiProfilePayload(
  profile: StudentCareerProfile,
  options: {includeStudentName?: boolean} = {}
): NormalizedApiProfile {
  const payload: NormalizedApiProfile = {
    educationStage: profile.educationStage ?? 'Undergraduate',
    level: profile.level,
    skills: getNormalizedProfileTokens(profile.skills, profile.customSkillsText),
    interests: getNormalizedProfileTokens(profile.interests, profile.customInterestsText),
    careerGoal: profile.careerGoal.trim(),
    weeklyHours: profile.weeklyHours,
  };

  const trimmedName = profile.studentName?.trim();
  if (options.includeStudentName && trimmedName) {
    payload.studentName = trimmedName;
  }

  return payload;
}

export function buildProfileComparisonKey(profile: StudentCareerProfile): string {
  return JSON.stringify(toApiProfilePayload(profile));
}

export function areNormalizedProfilesEqual(
  a: StudentCareerProfile,
  b: StudentCareerProfile
): boolean {
  return buildProfileComparisonKey(a) === buildProfileComparisonKey(b);
}

import {describe, expect, it} from 'vitest';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';
import {
  areNormalizedProfilesEqual,
  getNormalizedProfileTokens,
  parseCommaTokens,
  toApiProfilePayload,
} from '../../src/utils/profileUtils';

describe('profileUtils', () => {
  it('parses comma-separated tokens cleanly and drops empties', () => {
    expect(parseCommaTokens(' SQL, dbt , , Python , ')).toEqual(['SQL', 'dbt', 'Python']);
    expect(parseCommaTokens('   ')).toEqual([]);
  });

  it('combines and deduplicates preset items and custom comma-separated text', () => {
    expect(
      getNormalizedProfileTokens(['Python', 'SQL'], 'SQL, Docker,  , Git')
    ).toEqual(['Python', 'SQL', 'Docker', 'Git']);
  });

  it('serializes API profile payloads consistently with optional studentName', () => {
    const profile = {
      ...createEmptyStudentProfile(),
      studentName: '  Riya  ',
      educationStage: 'Undergraduate' as const,
      level: 'Intermediate' as const,
      skills: ['Python'],
      customSkillsText: 'SQL, Docker',
      interests: ['Building systems & software'],
      customInterestsText: 'Distributed systems',
      careerGoal: '  Build reliable APIs  ',
      weeklyHours: '10+ hrs' as const,
    };

    const withoutName = toApiProfilePayload(profile);
    expect(withoutName).toEqual({
      educationStage: 'Undergraduate',
      level: 'Intermediate',
      skills: ['Python', 'SQL', 'Docker'],
      interests: ['Building systems & software', 'Distributed systems'],
      careerGoal: 'Build reliable APIs',
      weeklyHours: '10+ hrs',
    });
    expect(withoutName.studentName).toBeUndefined();

    const withName = toApiProfilePayload(profile, {includeStudentName: true});
    expect(withName.studentName).toBe('Riya');
  });

  it('treats semantically equivalent profiles as equal regardless of trailing whitespace or duplicate tokens', () => {
    const a = {
      ...createEmptyStudentProfile(),
      studentName: 'Alex',
      skills: ['Python', 'SQL'],
      customSkillsText: 'SQL, Docker',
      careerGoal: 'Backend internship',
    };
    const b = {
      ...createEmptyStudentProfile(),
      studentName: 'Alex B',
      skills: ['Python', 'SQL'],
      customSkillsText: 'Docker',
      careerGoal: '  Backend internship ',
    };

    expect(areNormalizedProfilesEqual(a, b)).toBe(true);

    const c = {...b, weeklyHours: '10+ hrs' as const};
    expect(areNormalizedProfilesEqual(a, c)).toBe(false);
  });
});

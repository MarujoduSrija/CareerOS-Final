// @vitest-environment jsdom

import {beforeEach, describe, expect, it} from 'vitest';
import {
  createDefaultWorkspace,
  createEmptyProfessionalIdentity,
  loadCareerOsWorkspace,
  saveCareerOsWorkspace,
} from '../../src/utils/careerOsStorage';

describe('careerOsStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns default workspace when localStorage is empty', () => {
    const workspace = loadCareerOsWorkspace();
    expect(workspace.version).toBe(1);
    expect(workspace.selectedPerspective).toBe('systems-engineer');
    expect(workspace.hasConfirmedProfile).toBe(false);
    expect(workspace.profile.level).toBe('Beginner');
    expect(workspace.profile.weeklyHours).toBe('5–10 hrs');
    expect(workspace.professionalIdentity).toEqual(createEmptyProfessionalIdentity());
  });

  it('persists and reloads student registration, roadmap milestones, and identity updates', () => {
    const workspace = createDefaultWorkspace();
    workspace.selectedPerspective = 'data-analyst';
    workspace.hasConfirmedProfile = true;
    workspace.profile = {
      studentName: 'Aarav',
      educationStage: 'Undergraduate',
      level: 'Intermediate',
      skills: ['Python', 'Data Analysis'],
      customSkillsText: 'SQL, dbt',
      interests: ['Working with data & patterns'],
      customInterestsText: 'fintech',
      careerGoal: 'Land a summer data analytics internship',
      weeklyHours: '10+ hrs',
    };
    workspace.completedMilestones = {'da-30-1': true, 'da-60-1': true};
    workspace.savedOpportunityIds = {'opp-da-1': true};
    workspace.professionalIdentity = {
      ...createEmptyProfessionalIdentity(),
      headline: 'CS Student | SQL & Python Analytics',
      strengths: ['Cohort analysis', 'Data hygiene'],
      achievements: ['Campus Datathon Winner'],
    };

    saveCareerOsWorkspace(workspace);
    const reloaded = loadCareerOsWorkspace();

    expect(reloaded.selectedPerspective).toBe('data-analyst');
    expect(reloaded.hasConfirmedProfile).toBe(true);
    expect(reloaded.profile.studentName).toBe('Aarav');
    expect(reloaded.profile.level).toBe('Intermediate');
    expect(reloaded.profile.customSkillsText).toBe('SQL, dbt');
    expect(reloaded.completedMilestones).toEqual({'da-30-1': true, 'da-60-1': true});
    expect(reloaded.savedOpportunityIds).toEqual({'opp-da-1': true});
    expect(reloaded.professionalIdentity.headline).toBe('CS Student | SQL & Python Analytics');
    expect(reloaded.professionalIdentity.strengths).toEqual(['Cohort analysis', 'Data hygiene']);
  });

  it('falls back gracefully when localStorage contains corrupted JSON', () => {
    window.localStorage.setItem('careeros_workspace_v1', '{not-valid-json');
    const workspace = loadCareerOsWorkspace();
    expect(workspace).toEqual(createDefaultWorkspace());
  });

  it('sanitizes invalid enum values, non-boolean map entries, and malformed identity entries', () => {
    window.localStorage.setItem(
      'careeros_workspace_v1',
      JSON.stringify({
        selectedPerspective: 'unknown-career',
        profile: {
          studentName: 123,
          educationStage: 'Astronaut Academy',
          level: 'Grandmaster',
          weeklyHours: '99 hrs',
          skills: ['Python', 42, null],
          interests: ['Coding', false],
          careerGoal: 'Build reliable APIs',
        },
        completedMilestones: {
          'm-1': true,
          'm-2': false,
          'm-3': 'yes',
        },
        professionalIdentity: {
          headline: 'Explorer',
          strengths: ['Debugging', 99],
          projects: [
            {id: 'p1', title: 'Valid Project', roleOrScope: 'Solo', outcome: 'Done', technologies: 'TS'},
            {id: 'bad', title: 123},
          ],
          achievements: ['Built API', null],
          experienceEntries: [{id: 'e1', title: 'Tutor', organization: 'Lab', timeframe: '2025', bullets: []}],
        },
      })
    );

    const workspace = loadCareerOsWorkspace();
    expect(workspace.selectedPerspective).toBe('systems-engineer');
    expect(workspace.profile.educationStage).toBe('Undergraduate');
    expect(workspace.profile.level).toBe('Beginner');
    expect(workspace.profile.weeklyHours).toBe('5–10 hrs');
    expect(workspace.profile.skills).toEqual(['Python']);
    expect(workspace.profile.interests).toEqual(['Coding']);
    expect(workspace.completedMilestones).toEqual({'m-1': true});
    expect(workspace.professionalIdentity.strengths).toEqual(['Debugging']);
    expect(workspace.professionalIdentity.projects).toHaveLength(1);
    expect(workspace.professionalIdentity.achievements).toEqual(['Built API']);
    expect(workspace.professionalIdentity.experienceEntries).toHaveLength(1);
  });

  it('deduplicates redundant localStorage writes when workspace state has not changed', () => {
    const workspace = createDefaultWorkspace();
    expect(saveCareerOsWorkspace(workspace)).toBe(true);
    expect(saveCareerOsWorkspace(workspace)).toBe(false);

    workspace.selectedPerspective = 'product-designer';
    expect(saveCareerOsWorkspace(workspace)).toBe(true);
    expect(saveCareerOsWorkspace(workspace)).toBe(false);
  });
});

import {describe, expect, it} from 'vitest';
import {
  generateGroundedAboutSummary,
  INTERVIEW_PREP_QUESTIONS,
  LINKEDIN_SUGGESTIONS_BY_CAREER,
  SAMPLE_IDENTITY_PRESETS,
} from '../../src/data/professionalIdentityData';
import type {StudentCareerProfile} from '../../src/types/careerSimulation';

describe('professionalIdentityData', () => {
  it('generates a grounded About summary incorporating student name, skills, goal, and projects', () => {
    const profile: StudentCareerProfile = {
      studentName: 'Riya',
      educationStage: 'Undergraduate',
      level: 'Intermediate',
      skills: ['Figma', 'User Research'],
      customSkillsText: 'Accessibility',
      interests: ['Designing user experiences'],
      customInterestsText: '',
      careerGoal: 'Build inclusive mobile onboarding experiences',
      weeklyHours: '5–10 hrs',
    };

    const summary = generateGroundedAboutSummary({
      profile,
      activeCareerId: 'product-designer',
      headline: 'UX Student',
      strengths: ['Usability testing', 'Systems thinking'],
      projectTitles: ['Campus Planner Redesign'],
    });

    expect(summary).toContain('I am Riya, a Undergraduate learner (Intermediate level) focused on Product Design.');
    expect(summary).toContain('Figma, User Research, Accessibility');
    expect(summary).toContain('Build inclusive mobile onboarding experiences');
    expect(summary).toContain('Usability testing, Systems thinking');
    expect(summary).toContain('Campus Planner Redesign');
  });

  it('handles sparse profile cleanly without inventing fake skills or projects', () => {
    const summary = generateGroundedAboutSummary({
      profile: {
        studentName: '',
        educationStage: 'High School',
        level: 'Beginner',
        skills: [],
        customSkillsText: '',
        interests: [],
        customInterestsText: '',
        careerGoal: '',
        weeklyHours: '3–5 hrs',
      },
      activeCareerId: 'systems-engineer',
      headline: '',
      strengths: [],
      projectTitles: [],
    });

    expect(summary).toContain('I am a High School learner (Beginner level) focused on Systems Engineering.');
    expect(summary).toContain('3–5 hrs per week');
    expect(summary).not.toContain('Currently showcasing');
  });

  it('provides sample presets, LinkedIn suggestions, and interview prep for every career track', () => {
    for (const id of ['systems-engineer', 'product-designer', 'data-analyst'] as const) {
      expect(SAMPLE_IDENTITY_PRESETS[id].strengths.length).toBeGreaterThan(0);
      expect(LINKEDIN_SUGGESTIONS_BY_CAREER[id].length).toBe(4);
      expect(INTERVIEW_PREP_QUESTIONS.filter((q) => q.careerId === id).length).toBe(3);
    }
  });
});

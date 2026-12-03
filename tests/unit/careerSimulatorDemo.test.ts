import {describe, expect, it} from 'vitest';
import {validateCareerSimulationPayload} from '../../server/schemas';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';
import {buildDemoCareerSimulation} from '../../src/data/careerSimulatorDemo';

describe('careerSimulatorDemo', () => {
  it('builds valid schema-compliant Demo Mode simulations for every career track', () => {
    const profile = {
      ...createEmptyStudentProfile(),
      studentName: 'Sam',
      level: 'Intermediate' as const,
      skills: ['Python', 'SQL', 'Figma'],
      customSkillsText: 'Docker',
      interests: ['Solving technical puzzles'],
      customInterestsText: 'reliability',
      careerGoal: 'Ship portfolio-grade engineering systems',
      weeklyHours: '10+ hrs' as const,
    };

    for (const careerId of ['systems-engineer', 'product-designer', 'data-analyst'] as const) {
      const sim = buildDemoCareerSimulation(careerId, profile);
      expect(sim.careerId).toBe(careerId);
      expect(sim.isDemo).toBe(true);
      expect(sim.scenarioFraming).toBe('DEMO MODE · Sample Simulation');
      expect(validateCareerSimulationPayload(sim)).toBe(true);
    }
  });
});

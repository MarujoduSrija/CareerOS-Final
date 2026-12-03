import {describe, expect, it} from 'vitest';
import {buildDemoCareerSimulation} from '../../src/data/careerSimulatorDemo';
import {
  buildTimelineSnapshot,
  computeScenarioDiff,
  evaluateDay30Decision,
  evaluateDay60Decision,
  evaluateDay90Decision,
  getDecisionOptionTitle,
  isBranchComplete,
  suggestContrastSelection,
} from '../../src/data/systemsEngineerBranches';
import type {StudentCareerProfile} from '../../src/types/careerSimulation';

const sampleProfile: StudentCareerProfile = {
  studentName: 'Maya',
  educationStage: 'Undergraduate',
  level: 'Intermediate',
  skills: ['Linux / CLI', 'Python'],
  customSkillsText: 'Docker',
  interests: ['Building systems & software'],
  customInterestsText: 'distributed reliability',
  careerGoal: 'Prepare for systems & SRE internships',
  weeklyHours: '5–10 hrs',
};

const baseProjection = buildDemoCareerSimulation('systems-engineer', sampleProfile);

describe('systemsEngineerBranches', () => {
  it('evaluates Day 30 decisions with profile-grounded adaptation context', () => {
    const linuxOutcome = evaluateDay30Decision('linux', sampleProfile, baseProjection);
    expect(linuxOutcome.day).toBe(30);
    expect(linuxOutcome.adaptationContext).toContain('Linux / CLI');
    expect(linuxOutcome.skillsGained.length).toBeGreaterThanOrEqual(3);

    const networkOutcome = evaluateDay30Decision('networking', sampleProfile, baseProjection);
    expect(networkOutcome.title).toContain('Networking');
    expect(networkOutcome.adaptationContext).toContain('Intermediate');
  });

  it('adapts Day 60 and Day 90 outcomes based on cumulative earlier decisions', () => {
    const day60 = evaluateDay60Decision('deploy-app', 'linux', sampleProfile, baseProjection);
    expect(day60.adaptationContext).toContain('Day 30 Linux');

    const day90 = evaluateDay90Decision(
      'infrastructure',
      'linux',
      'deploy-app',
      sampleProfile,
      baseProjection
    );
    expect(day90.adaptationContext).toContain('Maximum synergy');
    expect(day90.adaptationContext).toContain('Prepare for systems & SRE internships');
  });

  it('checks branch completeness and builds full timeline snapshots', () => {
    expect(isBranchComplete({day30: 'linux', day60: null, day90: null})).toBe(false);
    expect(
      isBranchComplete({day30: 'linux', day60: 'deploy-app', day90: 'infrastructure'})
    ).toBe(true);

    const snapshot = buildTimelineSnapshot(
      {day30: 'linux', day60: 'deploy-app', day90: 'infrastructure'},
      sampleProfile,
      baseProjection,
      'Timeline A'
    );

    expect(snapshot.id).toBe('linux__deploy-app__infrastructure');
    expect(snapshot.projectsCompletedInScenario).toHaveLength(3);
    expect(snapshot.challengesEncountered).toHaveLength(3);
    expect(snapshot.remainingRealWorldGaps[0]).toContain('real portfolio yet');
    expect(getDecisionOptionTitle('infrastructure')).toBe('Infrastructure Engineering');
  });

  it('generates contrasting selections and computes scenario diffs accurately', () => {
    const branchA = buildTimelineSnapshot(
      {day30: 'linux', day60: 'deploy-app', day90: 'infrastructure'},
      sampleProfile,
      baseProjection,
      'Timeline A'
    );
    const contrast = suggestContrastSelection(branchA.selection);
    expect(contrast.day30).not.toBe(branchA.selection.day30);
    expect(contrast.day60).not.toBe(branchA.selection.day60);
    expect(contrast.day90).not.toBe(branchA.selection.day90);

    const branchB = buildTimelineSnapshot(contrast, sampleProfile, baseProjection, 'Timeline B');
    const diff = computeScenarioDiff(branchA, branchB);

    expect(diff.decisionDifferences).toHaveLength(3);
    expect(diff.decisionDifferences.every((d) => d.changed)).toBe(true);
    expect(diff.uniqueSkillsToA.length).toBeGreaterThan(0);
    expect(diff.uniqueSkillsToB.length).toBeGreaterThan(0);
    expect(diff.trajectoryShift).toContain('Infrastructure Engineering');
  });
});

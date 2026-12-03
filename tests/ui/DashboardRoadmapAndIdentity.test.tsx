// @vitest-environment jsdom

import {useState} from 'react';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import {DashboardProfessionalIdentity} from '../../src/components/dashboard/DashboardProfessionalIdentity';
import {DashboardRoadmapSection} from '../../src/components/dashboard/DashboardRoadmapSection';
import {DashboardWeeklyActionPlan} from '../../src/components/dashboard/DashboardWeeklyActionPlan';
import {BASELINE_ROADMAP_TRACKS} from '../../src/data/careerDashboardData';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';
import type {ProfessionalIdentityState} from '../../src/types/careerSimulation';
import {createEmptyProfessionalIdentity} from '../../src/utils/careerOsStorage';

function RoadmapHarness() {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [profile, setProfile] = useState({
    ...createEmptyStudentProfile(),
    skills: ['Python', 'Linux / CLI'],
    careerGoal: 'Build reliable backend systems',
  });

  return (
    <DashboardRoadmapSection
      activeCareerId="systems-engineer"
      profile={profile}
      completedMilestones={completed}
      onToggleMilestone={(id) => setCompleted((prev) => ({...prev, [id]: !prev[id]}))}
      onUpdateGoal={(newGoal) => setProfile((prev) => ({...prev, careerGoal: newGoal}))}
      onLaunchSimulator={vi.fn()}
    />
  );
}

function IdentityHarness() {
  const [identity, setIdentity] = useState<ProfessionalIdentityState>(
    createEmptyProfessionalIdentity()
  );
  return (
    <DashboardProfessionalIdentity
      activeCareerId="systems-engineer"
      profile={{
        ...createEmptyStudentProfile(),
        studentName: 'Maya',
        skills: ['Python', 'Git'],
        careerGoal: 'Ship an observability project',
      }}
      identity={identity}
      selectedProjectIdByCareer={{}}
      onUpdateIdentity={setIdentity}
      onAskMentor={vi.fn()}
    />
  );
}

describe('Dashboard Roadmap, Identity & Weekly Plan UI tests', () => {
  it('tracks roadmap milestone progress across phases and validates empty goal edits', async () => {
    const user = userEvent.setup();
    render(<RoadmapHarness />);

    const checkboxes = screen.getAllByRole('checkbox');
    const totalMilestones = BASELINE_ROADMAP_TRACKS['systems-engineer'].milestones.length;
    expect(checkboxes).toHaveLength(totalMilestones);

    // Check first milestone and verify progressbar updates
    await user.click(checkboxes[0]);
    const overallBar = screen.getByRole('progressbar', {name: /Overall roadmap progress/i});
    const expectedPct = Math.round((1 / totalMilestones) * 100);
    expect(overallBar).toHaveAttribute('aria-valuenow', String(expectedPct));

    // Phase filter switches to Day 30 milestones only
    await user.click(screen.getByRole('button', {name: 'Day 30'}));
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);

    // Empty goal edit triggers inline validation alert
    await user.click(screen.getByRole('button', {name: /Edit Goal/i}));
    const goalInput = screen.getByLabelText(/Current career goal/i);
    await user.clear(goalInput);
    await user.click(screen.getByRole('button', {name: /^Save$/i}));
    expect(screen.getByRole('alert')).toHaveTextContent(/Please enter a career goal/i);

    // Overly long goal (>260 chars) triggers inline validation alert
    await user.type(goalInput, 'x'.repeat(261));
    await user.click(screen.getByRole('button', {name: /^Save$/i}));
    expect(screen.getByRole('alert')).toHaveTextContent(/260 characters or fewer/i);

    // Valid goal save updates display
    await user.clear(goalInput);
    await user.type(goalInput, 'Specialize in distributed API reliability');
    await user.click(screen.getByRole('button', {name: /^Save$/i}));
    expect(screen.getByText('Specialize in distributed API reliability')).toBeInTheDocument();
  });

  it('validates and updates strengths, projects, achievements, experience, and copies Resume Draft in Professional Identity', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: {writeText: writeTextMock},
      configurable: true,
    });

    render(<IdentityHarness />);

    // Empty strength triggers alert
    await user.click(screen.getByRole('button', {name: /Add Strength/i}));
    expect(screen.getByRole('alert')).toHaveTextContent(/Enter a strength/i);

    // Valid strength adds and removes cleanly
    await user.type(screen.getByLabelText(/Personal Strengths/i), 'Root-cause debugging');
    await user.click(screen.getByRole('button', {name: /Add Strength/i}));
    expect(screen.getByText('Root-cause debugging')).toBeInTheDocument();

    // Generate grounded About-Me summary
    await user.click(screen.getByRole('button', {name: /Generate About-Me Draft/i}));
    const aboutBox = screen.getByLabelText(/About-Me Narrative/i) as HTMLTextAreaElement;
    expect(aboutBox.value).toContain('I am Maya');
    expect(aboutBox.value).toContain('Root-cause debugging');

    // Switch to Resume & Projects Builder tab
    await user.click(screen.getByRole('tab', {name: /Resume & Projects Builder/i}));

    // Empty project title triggers validation error
    await user.click(screen.getByRole('button', {name: /Add Project Entry/i}));
    expect(screen.getByRole('alert')).toHaveTextContent(/Project title is required/i);

    // Add valid project entry
    await user.type(screen.getByLabelText(/Project title/i), 'HTTP Load Balancer');
    await user.click(screen.getByRole('button', {name: /Add Project Entry/i}));
    expect(screen.getByText(/HTTP Load Balancer/)).toBeInTheDocument();

    // Empty achievement triggers validation error
    await user.click(screen.getByRole('button', {name: /Add Achievement/i}));
    expect(screen.getByRole('alert')).toHaveTextContent(/Enter an achievement/i);

    // Valid achievement adds and deduplicates duplicates cleanly
    const achInput = screen.getByLabelText(/Achievements, Hackathons/i);
    await user.type(achInput, 'Campus Hackathon Finalist');
    await user.click(screen.getByRole('button', {name: /Add Achievement/i}));
    await user.type(achInput, 'Campus Hackathon Finalist');
    await user.click(screen.getByRole('button', {name: /Add Achievement/i}));
    expect(screen.getAllByText('Campus Hackathon Finalist')).toHaveLength(1);

    // Empty experience submission triggers alert
    await user.click(screen.getByRole('button', {name: /Add Experience/i}));
    expect(screen.getByRole('alert')).toHaveTextContent(/Role title is required/i);

    // Add valid experience entry and verify removal
    await user.type(screen.getByLabelText(/Experience role title/i), 'CS Teaching Assistant');
    await user.type(screen.getByLabelText(/Experience organization/i), 'Systems Lab');
    await user.type(screen.getByLabelText(/Experience timeframe/i), 'Fall 2025');
    await user.type(screen.getByLabelText(/Experience contribution/i), 'Led weekly Linux debugging labs');
    await user.click(screen.getByRole('button', {name: /Add Experience/i}));
    expect(screen.getByText(/CS Teaching Assistant — Systems Lab/)).toBeInTheDocument();
    expect(screen.getByText(/Led weekly Linux debugging labs/)).toBeInTheDocument();

    // Copy Resume Draft copies formatted resume text including experience to clipboard
    await user.click(screen.getByRole('button', {name: /Copy Resume Draft/i}));
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    const copiedText = writeTextMock.mock.calls[0][0] as string;
    expect(copiedText).toContain('Maya');
    expect(copiedText).toContain('HTTP Load Balancer');
    expect(copiedText).toContain('Root-cause debugging');
    expect(copiedText).toContain('CS Teaching Assistant');

    // Delete experience, achievement, and project entries
    await user.click(screen.getByRole('button', {name: /Remove experience CS Teaching Assistant/i}));
    expect(screen.queryByText(/CS Teaching Assistant — Systems Lab/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Remove achievement Campus Hackathon Finalist/i}));
    expect(screen.queryByText('Campus Hackathon Finalist')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Remove project HTTP Load Balancer/i}));
    expect(screen.queryByText(/HTTP Load Balancer/)).not.toBeInTheDocument();

    // Navigate to LinkedIn Suggestions tab
    await user.click(screen.getByRole('tab', {name: /LinkedIn Suggestions/i}));
    expect(screen.getAllByText(/Sample Formula/i).length).toBeGreaterThanOrEqual(1);

    // Navigate to Interview Prep tab and expand a feedback guide
    await user.click(screen.getByRole('tab', {name: /Interview Prep/i}));
    await user.click(screen.getAllByRole('button', {name: /View Feedback Guide/i})[0]);
    expect(screen.getByText(/What Strong Answers Demonstrate/i)).toBeInTheDocument();
    expect(screen.getByText(/Pitfalls to Avoid/i)).toBeInTheDocument();

    // Switch back to Headline & About Me and delete strength
    await user.click(screen.getByRole('tab', {name: /Headline & About Me/i}));
    await user.click(screen.getByRole('button', {name: /Remove strength Root-cause debugging/i}));
    expect(screen.queryByText('Root-cause debugging')).not.toBeInTheDocument();
  });

  it('toggles Weekly Action Plan completion counters interactively', async () => {
    const user = userEvent.setup();
    function WeeklyHarness() {
      const [tasks, setTasks] = useState<Record<string, boolean>>({});
      return (
        <DashboardWeeklyActionPlan
          activeCareerId="systems-engineer"
          profile={createEmptyStudentProfile()}
          completedLearningIds={{}}
          selectedProjectIdByCareer={{}}
          completedProjectSteps={{}}
          savedOpportunityIds={{}}
          completedOpportunityPrepIds={{}}
          professionalIdentity={createEmptyProfessionalIdentity()}
          completedWeeklyTaskIds={tasks}
          onToggleWeeklyTask={(id) => setTasks((prev) => ({...prev, [id]: !prev[id]}))}
          onJumpToSection={vi.fn()}
          onAskMentor={vi.fn()}
        />
      );
    }

    render(<WeeklyHarness />);
    expect(screen.getByText('0/4 completed this week')).toBeInTheDocument();
    const firstTask = screen.getAllByRole('checkbox')[0];
    await user.click(firstTask);
    expect(screen.getByText('1/4 completed this week')).toBeInTheDocument();
  });
});

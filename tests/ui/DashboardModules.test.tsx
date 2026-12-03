// @vitest-environment jsdom

import {useState} from 'react';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import {DashboardBuildShowcase} from '../../src/components/dashboard/DashboardBuildShowcase';
import {DashboardCareerCompass} from '../../src/components/dashboard/DashboardCareerCompass';
import {
  DashboardLearningHub,
  DashboardOpportunityHub,
} from '../../src/components/dashboard/DashboardLearningAndOpportunity';
import {DashboardSimulatorSection} from '../../src/components/dashboard/DashboardSimulatorSection';
import {SystemsEngineerBranchingSimulation} from '../../src/components/SystemsEngineerBranchingSimulation';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';
import {buildDemoCareerSimulation} from '../../src/data/careerSimulatorDemo';
import type {PerspectiveId} from '../../src/data/perspectives';

const sampleProfile = {
  ...createEmptyStudentProfile(),
  studentName: 'Kiran',
  level: 'Intermediate' as const,
  skills: ['Python', 'SQL'],
  interests: ['Finding patterns in data'],
  careerGoal: 'Build analytics and backend systems',
};

describe('Dashboard modules & Systems Engineer branching UI tests', () => {
  it('filters, searches, resets, and compares roles in DashboardCareerCompass', async () => {
    const user = userEvent.setup();
    const onSelectFocusCareer = vi.fn();
    const onLaunchSimulator = vi.fn();
    const onAskMentor = vi.fn();

    render(
      <DashboardCareerCompass
        activeCareerId="systems-engineer"
        simulationsByFuture={{}}
        onSelectFocusCareer={onSelectFocusCareer}
        onLaunchSimulator={onLaunchSimulator}
        onAskMentor={onAskMentor}
      />
    );

    // Search filter + empty-state reset
    const searchInput = screen.getByLabelText(/Search career roles or required skills/i);
    await user.type(searchInput, 'xyznonexistent');
    expect(screen.getByText(/No career roles matched/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Reset Filters/i}));
    expect((searchInput as HTMLInputElement).value).toBe('');

    // Domain tab filter
    await user.click(screen.getByRole('tab', {name: 'Product & Design'}));
    expect(screen.getAllByRole('button', {name: /Product Designer/i}).length).toBeGreaterThanOrEqual(1);

    // Side-by-side comparison toggle
    await user.click(screen.getByRole('button', {name: /Compare Options/i}));
    expect(screen.getByText('Side-by-Side Career Comparison')).toBeInTheDocument();
  });

  it('switches quick decision choices in DashboardSimulatorSection sandbox', async () => {
    const user = userEvent.setup();
    const onLaunch = vi.fn();

    render(
      <DashboardSimulatorSection
        activeCareerId="systems-engineer"
        simulationsByFuture={{}}
        onSelectFocusCareer={vi.fn()}
        onLaunchFullSimulator={onLaunch}
      />
    );

    const buttons = screen.getAllByRole('button', {pressed: false});
    const choiceButton = buttons.find((b) => b.getAttribute('aria-pressed') === 'false');
    expect(choiceButton).toBeDefined();
    if (choiceButton) {
      await user.click(choiceButton);
      expect(choiceButton).toHaveAttribute('aria-pressed', 'true');
    }

    await user.click(screen.getByRole('button', {name: /Open Full Simulator/i}));
    expect(onLaunch).toHaveBeenCalledWith('systems-engineer');
  });

  it('tracks Learning Hub modules, Build Showcase steps/docs/README copy, and Opportunity Hub prep', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: {writeText: writeTextMock},
      configurable: true,
    });

    function LearningBuildOpportunityHarness() {
      const [completedLearning, setCompletedLearning] = useState<Record<string, boolean>>({});
      const [selectedProject, setSelectedProject] = useState<Partial<Record<PerspectiveId, string>>>({});
      const [steps, setSteps] = useState<Record<string, boolean>>({});
      const [docs, setDocs] = useState<Record<string, boolean>>({});
      const [savedOpps, setSavedOpps] = useState<Record<string, boolean>>({});
      const [oppPrep, setOppPrep] = useState<Record<string, boolean>>({});

      return (
        <div>
          <DashboardLearningHub
            activeCareerId="systems-engineer"
            completedLearningIds={completedLearning}
            onToggleLearningComplete={(id) =>
              setCompletedLearning((prev) => ({...prev, [id]: !prev[id]}))
            }
          />
          <DashboardBuildShowcase
            activeCareerId="systems-engineer"
            profile={sampleProfile}
            selectedProjectIdByCareer={selectedProject}
            completedProjectSteps={steps}
            completedProjectDocs={docs}
            onSelectProject={(c, p) => setSelectedProject((prev) => ({...prev, [c]: p}))}
            onToggleProjectStep={(id) => setSteps((prev) => ({...prev, [id]: !prev[id]}))}
            onToggleProjectDoc={(id) => setDocs((prev) => ({...prev, [id]: !prev[id]}))}
            onAskMentor={vi.fn()}
          />
          <DashboardOpportunityHub
            activeCareerId="systems-engineer"
            profile={sampleProfile}
            savedOpportunityIds={savedOpps}
            completedOpportunityPrepIds={oppPrep}
            onToggleOpportunitySave={(id) => setSavedOpps((prev) => ({...prev, [id]: !prev[id]}))}
            onToggleOpportunityPrepStep={(id) => setOppPrep((prev) => ({...prev, [id]: !prev[id]}))}
            onAskMentor={vi.fn()}
          />
        </div>
      );
    }

    render(<LearningBuildOpportunityHarness />);

    // Learning Hub: mark first module complete
    const markBtns = screen.getAllByRole('button', {name: /Mark Complete/i});
    await user.click(markBtns[0]);
    expect(screen.getByText(/1 of \d+ modules completed/i)).toBeInTheDocument();

    // Build Showcase: toggle milestone step and copy README template
    const buildBar = screen.getByRole('progressbar', {name: /Build milestone progress/i});
    expect(buildBar).toHaveAttribute('aria-valuenow', '0');

    const stepCheckboxes = screen.getAllByRole('checkbox');
    await user.click(stepCheckboxes[0]);
    expect(Number(buildBar.getAttribute('aria-valuenow'))).toBeGreaterThan(0);

    await user.click(screen.getByRole('tab', {name: /GitHub README Guide/i}));
    await user.click(screen.getByRole('button', {name: /Copy Template/i}));
    expect(writeTextMock).toHaveBeenCalledTimes(1);

    // Opportunity Hub: save an opportunity and filter saved prep list
    await user.click(screen.getAllByRole('button', {name: /Save Opportunity/i})[0]);
    expect(screen.getByText(/1 saved · Sample Opportunity Tracks/i)).toBeInTheDocument();
  });

  it('completes Day 30 / 60 / 90 branching decisions and spawns alternate comparison inside SystemsEngineerBranchingSimulation', async () => {
    const user = userEvent.setup();
    const projection = buildDemoCareerSimulation('systems-engineer', sampleProfile);

    render(
      <SystemsEngineerBranchingSimulation
        profile={sampleProfile}
        normalizedSkills={['Python', 'SQL']}
        normalizedInterests={['Finding patterns in data']}
        normalizedGoal={sampleProfile.careerGoal}
        projection={projection}
        onEditProfile={vi.fn()}
        onExploreParallelFuture={vi.fn()}
        otherFutures={[
          {
            id: 'product-designer',
            role: 'Product Designer',
            accent: 'purple',
            alreadySimulated: false,
            exploreLabel: 'EXPLORE PRODUCT DESIGN',
          },
        ]}
        isSimulating={false}
      />
    );

    // Navigate directly to 05 · Decision Points stage (wait for AnimatePresence mode="wait")
    await user.click(screen.getByRole('button', {name: /05\s+Decision Points/i}));
    await user.click(await screen.findByRole('button', {name: /Linux & Shell Automation/i}));
    await user.click(await screen.findByRole('button', {name: /Continue to Day 60 Decision/i}));
    await user.click(await screen.findByRole('button', {name: /Deploying & Monitoring an Application/i}));
    await user.click(await screen.findByRole('button', {name: /Continue to Day 90 Decision/i}));
    await user.click(await screen.findByRole('button', {name: /Infrastructure Engineering/i}));

    // Stage 06 alternate comparison becomes available and diff renders when contrast branch spawned
    await user.click(screen.getByRole('button', {name: /06\s+Compare Branches/i}));
    await user.click(await screen.findByRole('button', {name: /Explore Contrasting Alternate Branch/i}));
    expect(await screen.findByText(/WHAT CHANGED BETWEEN SCENARIO A AND SCENARIO B/i)).toBeInTheDocument();
  });
});

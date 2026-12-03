// @vitest-environment jsdom

import {useState} from 'react';
import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {PerspectiveSelectionView} from '../../src/components/PerspectiveSelectionView';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';
import {buildDemoCareerSimulation} from '../../src/data/careerSimulatorDemo';
import type {PerspectiveId} from '../../src/data/perspectives';
import type {
  SimulatedCareerFuture,
  StudentCareerProfile,
} from '../../src/types/careerSimulation';

function SimulatorHarness({initialCareer = 'product-designer'}: {initialCareer?: PerspectiveId}) {
  const [selected, setSelected] = useState<PerspectiveId>(initialCareer);
  const [profile, setProfile] = useState<StudentCareerProfile>(() => ({
    ...createEmptyStudentProfile(),
    studentName: 'Elena',
    skills: ['Figma', 'User Research'],
    interests: ['Designing user experiences'],
    careerGoal: 'Design mobile onboarding flows',
  }));
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [sims, setSims] = useState<Partial<Record<PerspectiveId, SimulatedCareerFuture>>>({});

  return (
    <PerspectiveSelectionView
      selectedId={selected}
      onSelectPerspective={setSelected}
      onCompareNext={() => {}}
      onReturnOpening={() => {}}
      onOpenDashboard={() => {}}
      sharedProfile={profile}
      onChangeSharedProfile={setProfile}
      sharedHasConfirmedProfile={hasConfirmed}
      onConfirmSharedProfile={setHasConfirmed}
      sharedSimulationsByFuture={sims}
      onUpdateSharedSimulations={setSims}
    />
  );
}

describe('PerspectiveSelectionView 200 OK simulation, multi-career comparison & cache invalidation', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('runs 200 OK live simulation for Product Designer & Data Analyst, renders skill gaps & 30/60/90 roadmap, compares futures side by side, and invalidates cache on profile edit', async () => {
    const user = userEvent.setup();
    const requestBodies: Array<{careerId: PerspectiveId; profile: Record<string, unknown>}> = [];

    globalThis.fetch = vi.fn(async (_input, init) => {
      const parsedBody = JSON.parse(String(init?.body ?? '{}')) as {
        careerId: PerspectiveId;
        profile: Record<string, unknown>;
      };
      requestBodies.push(parsedBody);

      const simPayload = {
        ...buildDemoCareerSimulation(parsedBody.careerId, {
          ...createEmptyStudentProfile(),
          studentName: 'Elena',
          skills: (parsedBody.profile.skills as string[]) ?? ['Figma'],
          interests: (parsedBody.profile.interests as string[]) ?? ['Designing user experiences'],
          careerGoal: String(parsedBody.profile.careerGoal ?? 'Grow product craft'),
          weeklyHours:
            (parsedBody.profile.weeklyHours as StudentCareerProfile['weeklyHours']) ?? '5–10 hrs',
        }),
        isDemo: false,
        scenarioFraming: 'LIVE SIMULATED FUTURE',
      };

      return new Response(
        JSON.stringify({
          careerId: parsedBody.careerId,
          simulation: simPayload,
        }),
        {status: 200, headers: {'content-type': 'application/json'}}
      );
    }) as typeof fetch;

    render(<SimulatorHarness initialCareer="product-designer" />);

    // Confirm profile on Product Designer launch
    await user.click(screen.getAllByRole('button', {name: /Simulate This Future/i})[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: /LAUNCH AI SIMULATION/i}));

    // Wait for 200 OK Product Designer simulation results (live, non-demo)
    const productSection = await screen.findByRole('region', {
      name: /Simulated career future for Product Designer/i,
    });
    expect(within(productSection).getByText('SIMULATED CAREER FUTURE')).toBeInTheDocument();
    expect(within(productSection).getByText(/WHY THIS PATH\?/i)).toBeInTheDocument();
    expect(within(productSection).getByText(/SKILL GAPS TO CLOSE/i)).toBeInTheDocument();
    expect(within(productSection).getByText(/FIRST PROJECT TO BUILD/i)).toBeInTheDocument();
    expect(within(productSection).getByText(/LEARNING PATH · ORDERED SEQUENCE/i)).toBeInTheDocument();
    expect(within(productSection).getByText(/NEXT 30 DAYS/i)).toBeInTheDocument();
    expect(within(productSection).getByText(/NEXT 60 DAYS/i)).toBeInTheDocument();
    expect(within(productSection).getByText(/NEXT 90 DAYS/i)).toBeInTheDocument();
    expect(within(productSection).getByText(/NEXT BEST ACTION/i)).toBeInTheDocument();

    // Run second parallel career (Data Analyst) without reopening profile confirmation modal
    await user.click(screen.getByRole('button', {name: /EXPLORE DATA ANALYSIS/i}));

    const dataSection = await screen.findByRole('region', {
      name: /Simulated career future for Data Analyst/i,
    });
    expect(within(dataSection).getByText('SIMULATED CAREER FUTURE')).toBeInTheDocument();
    expect(within(dataSection).getByText(/SKILL GAPS TO CLOSE/i)).toBeInTheDocument();

    // Side-by-Side Comparison Matrix appears automatically when 2+ futures are simulated
    const comparisonSection = screen.getByRole('region', {
      name: /Side-by-side career future comparison/i,
    });
    expect(within(comparisonSection).getByText('Compare Your Simulated Futures')).toBeInTheDocument();
    expect(within(comparisonSection).getByText('Career fit')).toBeInTheDocument();
    expect(within(comparisonSection).getByText('Skill gap')).toBeInTheDocument();
    expect(within(comparisonSection).getByText('Learning effort')).toBeInTheDocument();
    expect(within(comparisonSection).getByText('Project direction')).toBeInTheDocument();
    expect(within(comparisonSection).getByText('+ Simulate Systems Engineer')).toBeInTheDocument();

    // Edit Profile -> change weekly hours & goal -> invalidates previously cached Product Designer simulation
    await user.click(screen.getAllByRole('button', {name: /Edit Profile/i})[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: '10+ hrs'}));
    const goalInput = screen.getByLabelText(/CAREER GOAL/i);
    await user.clear(goalInput);
    await user.type(goalInput, 'Lead telemetry & BI analytics projects');
    await user.click(screen.getByRole('button', {name: /SAVE & CONTINUE/i}));

    await waitFor(() => {
      expect(requestBodies.length).toBe(3);
    });
    expect(requestBodies[2].careerId).toBe('data-analyst');
    expect(requestBodies[2].profile.weeklyHours).toBe('10+ hrs');
    expect(requestBodies[2].profile.careerGoal).toBe('Lead telemetry & BI analytics projects');

    // Old Product Designer cache was wiped when profile changed -> Comparison table hides until a 2nd path is re-run
    await waitFor(() => {
      expect(
        screen.queryByRole('region', {name: /Side-by-side career future comparison/i})
      ).not.toBeInTheDocument();
    });
    expect(screen.getByRole('radio', {name: /Product Designer/i})).toHaveTextContent(
      'Select future to simulate'
    );
  });

  it('displays network failure cleanly and recovers via Retry Live AI', async () => {
    const user = userEvent.setup();
    const simPayload = {
      ...buildDemoCareerSimulation('data-analyst', createEmptyStudentProfile()),
      isDemo: false,
    };

    globalThis.fetch = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network connection lost'))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({careerId: 'data-analyst', simulation: simPayload}), {
          status: 200,
          headers: {'content-type': 'application/json'},
        })
      );

    render(<SimulatorHarness initialCareer="data-analyst" />);

    await user.click(screen.getAllByRole('button', {name: /Simulate This Future/i})[0]);
    await user.click(screen.getByRole('button', {name: /LAUNCH AI SIMULATION/i}));

    await waitFor(() => {
      expect(screen.getByText('Career simulation could not complete')).toBeInTheDocument();
      expect(screen.getByText('Network connection lost')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', {name: /Retry Live AI/i}));

    await screen.findByRole(
      'region',
      {name: /Simulated career future for Data Analyst/i},
      {timeout: 8000}
    );
  });
});

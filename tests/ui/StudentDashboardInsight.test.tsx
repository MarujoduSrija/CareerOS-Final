// @vitest-environment jsdom

import {useState} from 'react';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {StudentDashboardView} from '../../src/components/StudentDashboardView';
import type {DashboardInsightResult} from '../../src/data/careerDashboardData';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';
import type {StudentCareerProfile} from '../../src/types/careerSimulation';
import {createEmptyProfessionalIdentity} from '../../src/utils/careerOsStorage';

describe('StudentDashboardView AI Insight error, retry, refresh & recommendation handoff', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  function renderDashboardHarness(onLaunchSimulator = vi.fn()) {
    function Harness() {
      const [profile, setProfile] = useState<StudentCareerProfile>(() => ({
        ...createEmptyStudentProfile(),
        studentName: 'Tariq',
        skills: ['Python', 'SQL'],
        interests: ['Working with data & patterns'],
        careerGoal: 'Build analytics pipelines',
      }));
      const [insight, setInsight] = useState<DashboardInsightResult | null>(null);
      const [insightKey, setInsightKey] = useState<string | null>(null);

      return (
        <StudentDashboardView
          profile={profile}
          hasConfirmedProfile={true}
          activeCareerId="systems-engineer"
          simulationsByFuture={{}}
          completedMilestones={{}}
          completedLearningIds={{}}
          selectedProjectIdByCareer={{}}
          completedProjectSteps={{}}
          completedProjectDocs={{}}
          savedOpportunityIds={{}}
          completedOpportunityPrepIds={{}}
          completedWeeklyTaskIds={{}}
          professionalIdentity={createEmptyProfessionalIdentity()}
          savedInsight={insight}
          savedInsightProfileKey={insightKey}
          onInsightGenerated={(nextInsight, nextKey) => {
            setInsight(nextInsight);
            setInsightKey(nextKey);
          }}
          onUpdateProfile={(updater) => setProfile(updater)}
          onConfirmProfile={() => {}}
          onSelectFocusCareer={() => {}}
          onLaunchSimulator={onLaunchSimulator}
          onToggleMilestone={() => {}}
          onToggleLearningComplete={() => {}}
          onSelectProject={() => {}}
          onToggleProjectStep={() => {}}
          onToggleProjectDoc={() => {}}
          onToggleOpportunitySave={() => {}}
          onToggleOpportunityPrepStep={() => {}}
          onToggleWeeklyTask={() => {}}
          onUpdateProfessionalIdentity={() => {}}
        />
      );
    }

    return render(<Harness />);
  }

  it('recovers from initial AI Insight failure via Retry Insight, supports Refresh, launches recommended simulator path, and prefills AI Mentor question', async () => {
    const user = userEvent.setup();
    const onLaunchSimulator = vi.fn();

    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({error: 'Temporary Gemini quota limit reached.'}), {
          status: 429,
          headers: {'content-type': 'application/json'},
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            headline: 'Pair your SQL base with a clean cohort project.',
            insight: 'Data Analysis offers the fastest leverage from your Python + SQL foundation.',
            recommendedFocusRole: 'data-analyst',
            nextSuggestedPrompt: 'Which public dataset proves SQL skill best?',
          }),
          {status: 200, headers: {'content-type': 'application/json'}}
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            headline: 'Refreshed insight: ship one reproducible SQL audit.',
            insight: 'Document clear methodology and tradeoffs alongside your SQL workbook.',
            recommendedFocusRole: 'data-analyst',
            nextSuggestedPrompt: 'Review my SQL workbook plan',
          }),
          {status: 200, headers: {'content-type': 'application/json'}}
        )
      );

    renderDashboardHarness(onLaunchSimulator);

    // 1. Initial auto-fetch error renders Retry Insight action
    await waitFor(() => {
      expect(screen.getByText('Temporary Gemini quota limit reached.')).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', {name: /Retry Insight/i}));

    // 2. Retry succeeds with personalized headline & actions
    await waitFor(() => {
      expect(
        screen.getByText('Pair your SQL base with a clean cohort project.')
      ).toBeInTheDocument();
    });

    // 3. Simulate Recommended Path invokes callback with API's recommendedFocusRole
    await user.click(screen.getByRole('button', {name: /Simulate Recommended Path/i}));
    expect(onLaunchSimulator).toHaveBeenCalledWith('data-analyst');

    // 4. Refresh fetches latest insight
    await user.click(screen.getByRole('button', {name: /Refresh personalized AI career insight/i}));
    await waitFor(() => {
      expect(
        screen.getByText('Refreshed insight: ship one reproducible SQL audit.')
      ).toBeInTheDocument();
    });

    // 5. Clicking insight card's Ask Mentor button prefills the mentor input composer
    const askMentorButtons = screen.getAllByRole('button', {name: 'Ask Mentor'});
    await user.click(askMentorButtons[0]);

    const mentorInput = screen.getByLabelText(/Ask the AI Career Mentor a question/i) as HTMLInputElement;
    expect(mentorInput.value).toBe('Review my SQL workbook plan');
  });
});

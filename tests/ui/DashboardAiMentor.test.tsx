// @vitest-environment jsdom

import {act, render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {DashboardAiMentor} from '../../src/components/dashboard/DashboardAiMentor';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';

const testProfile = {
  ...createEmptyStudentProfile(),
  studentName: 'Aarav',
  level: 'Intermediate' as const,
  skills: ['Python', 'Linux / CLI'],
  interests: ['Building systems & software'],
  careerGoal: 'Backend engineering internship',
};

describe('DashboardAiMentor UI tests', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('shows inline validation alert when submitting an empty or whitespace question', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <DashboardAiMentor
        profile={testProfile}
        activeCareerId="systems-engineer"
        simulationsByFuture={{}}
        prefilledQuestion={null}
        onClearPrefilledQuestion={() => {}}
      />
    );

    const input = screen.getByLabelText(/Ask the AI Career Mentor a question/i);
    await user.type(input, '   ');
    await user.click(screen.getByRole('button', {name: /Ask Mentor/i}));

    expect(screen.getByRole('alert')).toHaveTextContent(/Please enter a career question/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('submits a starter question, renders structured mentor guidance, and supports follow-up clicks', async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          reply: 'Start with a small Express API with SQLite persistence.',
          actionItems: ['Define 2 endpoints', 'Write unit tests'],
          followUpQuestions: ['How should I deploy this project?'],
        }),
        {status: 200, headers: {'content-type': 'application/json'}}
      )
    );

    render(
      <DashboardAiMentor
        profile={testProfile}
        activeCareerId="systems-engineer"
        activeProjectTitle="Resilient Task Queue"
        simulationsByFuture={{}}
        prefilledQuestion={null}
        onClearPrefilledQuestion={() => {}}
      />
    );

    await user.click(
      screen.getAllByRole('button', {
        name: /What starter project should I build in the next 30 days\?/i,
      })[0]
    );

    await waitFor(() => {
      expect(
        screen.getByText('Start with a small Express API with SQLite persistence.')
      ).toBeInTheDocument();
    });

    expect(screen.getByText('Define 2 endpoints')).toBeInTheDocument();
    expect(screen.getByText('Write unit tests')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {name: 'How should I deploy this project?'})
    ).toBeInTheDocument();
  });

  it('surfaces backend error cleanly and recovers when clicking Retry', async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: 'GEMINI_API_KEY is not configured.',
            code: 'MISSING_API_KEY',
          }),
          {status: 503, headers: {'content-type': 'application/json'}}
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            reply: 'Live connection restored! Focus on SQL joins next.',
            actionItems: ['Practice 5 cohort queries'],
            followUpQuestions: [],
          }),
          {status: 200, headers: {'content-type': 'application/json'}}
        )
      );

    render(
      <DashboardAiMentor
        profile={testProfile}
        activeCareerId="data-analyst"
        simulationsByFuture={{}}
        prefilledQuestion={null}
        onClearPrefilledQuestion={() => {}}
      />
    );

    const input = screen.getByLabelText(/Ask the AI Career Mentor a question/i);
    await user.type(input, 'How do I prepare for analyst roles?');
    await user.click(screen.getByRole('button', {name: /Ask Mentor/i}));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('GEMINI_API_KEY is not configured.');
    });

    await user.click(screen.getByRole('button', {name: /Retry/i}));

    await waitFor(() => {
      expect(
        screen.getByText('Live connection restored! Focus on SQL joins next.')
      ).toBeInTheDocument();
    });
  });

  it('populates composer when a prefilled question arrives from another module', () => {
    const onClear = vi.fn();
    render(
      <DashboardAiMentor
        profile={testProfile}
        activeCareerId="systems-engineer"
        simulationsByFuture={{}}
        prefilledQuestion="How do I scope my first API project?"
        onClearPrefilledQuestion={onClear}
      />
    );

    const input = screen.getByLabelText(/Ask the AI Career Mentor a question/i) as HTMLInputElement;
    expect(input.value).toBe('How do I scope my first API project?');
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('rejects questions exceeding 1,000 characters without calling API', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <DashboardAiMentor
        profile={testProfile}
        activeCareerId="systems-engineer"
        simulationsByFuture={{}}
        prefilledQuestion={'x'.repeat(1001)}
        onClearPrefilledQuestion={() => {}}
      />
    );

    await user.click(screen.getByRole('button', {name: /Ask Mentor/i}));
    expect(screen.getByRole('alert')).toHaveTextContent(/1,000 characters or fewer/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sends prior conversation history when clicking a mentor follow-up question', async () => {
    const user = userEvent.setup();
    const payloads: Array<{question: string; history: Array<{role: string; text: string}>}> = [];

    globalThis.fetch = vi.fn(async (_url, init) => {
      const body = JSON.parse(String(init?.body ?? '{}')) as {
        question: string;
        history: Array<{role: string; text: string}>;
      };
      payloads.push(body);

      if (payloads.length === 1) {
        return new Response(
          JSON.stringify({
            reply: 'Focus on Linux process debugging first.',
            actionItems: ['Practice journalctl'],
            followUpQuestions: ['What Linux project proves this best?'],
          }),
          {status: 200, headers: {'content-type': 'application/json'}}
        );
      }

      return new Response(
        JSON.stringify({
          reply: 'Build a systemd health-check daemon.',
          actionItems: ['Add automatic restart policies'],
          followUpQuestions: [],
        }),
        {status: 200, headers: {'content-type': 'application/json'}}
      );
    }) as typeof fetch;

    render(
      <DashboardAiMentor
        profile={testProfile}
        activeCareerId="systems-engineer"
        simulationsByFuture={{}}
        prefilledQuestion={null}
        onClearPrefilledQuestion={() => {}}
      />
    );

    const input = screen.getByLabelText(/Ask the AI Career Mentor a question/i);
    await user.type(input, 'Where should I start?');
    await user.click(screen.getByRole('button', {name: /Ask Mentor/i}));

    const followUpBtn = await screen.findByRole('button', {
      name: 'What Linux project proves this best?',
    });
    await user.click(followUpBtn);

    await screen.findByText('Build a systemd health-check daemon.');
    expect(payloads).toHaveLength(2);
    expect(payloads[1].question).toBe('What Linux project proves this best?');
    expect(payloads[1].history.some((m) => m.text === 'Where should I start?')).toBe(true);
    expect(
      payloads[1].history.some((m) => m.text === 'Focus on Linux process debugging first.')
    ).toBe(true);
  });

  it('surfaces client 30s timeout cleanly and recovers on Retry', async () => {
    vi.useFakeTimers({shouldAdvanceTime: true});

    try {
      globalThis.fetch = vi
        .fn()
        .mockImplementationOnce(
          (_url, init?: RequestInit) =>
            new Promise((_resolve, reject) => {
              init?.signal?.addEventListener('abort', () => {
                reject(new DOMException('The operation was aborted.', 'AbortError'));
              });
            })
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              reply: 'Recovered after timeout — start with one endpoint test.',
              actionItems: [],
              followUpQuestions: [],
            }),
            {status: 200, headers: {'content-type': 'application/json'}}
          )
        );

      const user = userEvent.setup({advanceTimers: vi.advanceTimersByTime});
      render(
        <DashboardAiMentor
          profile={testProfile}
          activeCareerId="systems-engineer"
          simulationsByFuture={{}}
          prefilledQuestion={null}
          onClearPrefilledQuestion={() => {}}
        />
      );

      const input = screen.getByLabelText(/Ask the AI Career Mentor a question/i);
      await user.type(input, 'How do I test timeouts?');
      await user.click(screen.getByRole('button', {name: /Ask Mentor/i}));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(30_100);
      });

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/timed out after 30 seconds/i);
      });

      vi.useRealTimers();
      const realUser = userEvent.setup();
      await realUser.click(screen.getByRole('button', {name: /Retry/i}));
      await screen.findByText('Recovered after timeout — start with one endpoint test.');
    } finally {
      vi.useRealTimers();
    }
  });
});


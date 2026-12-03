// @vitest-environment jsdom

import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import App from '../../src/App';

describe('App end-to-end flows, persistence, and responsive navigation', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          headline: 'Test one Systems project at your weekly pace.',
          insight: 'Your profile is ready for an introductory backend architecture sprint.',
          recommendedFocusRole: 'systems-engineer',
          nextSuggestedPrompt: 'What should I build first?',
        }),
        {status: 200, headers: {'content-type': 'application/json'}}
      )
    );
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('renders OpeningView with skip link, hero portal, and navigates between Simulator and Dashboard', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('link', {name: /Skip to main content/i})).toHaveAttribute(
      'href',
      '#main-content'
    );
    expect(screen.getAllByText('CareerOS').length).toBeGreaterThanOrEqual(1);

    // Interactive Clarity Stage tabs in OpeningView
    await user.click(screen.getByRole('tab', {name: /03 · Roadmap/i}));
    expect(screen.getByText('Choice & Next Best Action')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', {name: /Simulated career decision readiness/i})).toHaveAttribute(
      'aria-valuenow',
      '100'
    );

    // Enter Reality Simulator view (lazy-loaded)
    await user.click(screen.getByRole('button', {name: 'Enter Experience'}));
    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Step into a possible future/i})).toBeInTheDocument();
    });

    // Switch career radio branch and navigate to Student Dashboard (lazy-loaded)
    await user.click(screen.getByRole('radio', {name: /Product Designer/i}));
    await user.click(screen.getByRole('button', {name: 'Dashboard'}));

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Student Explorer/i})).toBeInTheDocument();
    });

    // Persisted workspace retains selected perspective in localStorage
    const savedRaw = window.localStorage.getItem('careeros_workspace_v1');
    expect(savedRaw).toContain('product-designer');
  });

  it('registers student profile, simulates a future via /api/simulate-career-future, runs Demo Mode fallback on error, and persists across reload', async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/simulate-career-future')) {
        return new Response(
          JSON.stringify({error: 'GEMINI_API_KEY is not configured.', code: 'MISSING_API_KEY'}),
          {status: 503, headers: {'content-type': 'application/json'}}
        );
      }
      return new Response(
        JSON.stringify({
          headline: 'Clarity starts with one focused backend experiment.',
          insight: 'Your Python base fits Systems Engineering.',
          recommendedFocusRole: 'systems-engineer',
          nextSuggestedPrompt: 'What should I build first?',
        }),
        {status: 200, headers: {'content-type': 'application/json'}}
      );
    }) as typeof fetch;

    const firstRender = render(<App />);

    // Launch Systems Engineer from OpeningView
    await user.click(screen.getByRole('button', {name: /Simulate Systems Engineer/i}));
    await waitFor(() => {
      expect(screen.getAllByRole('button', {name: /Simulate This Future/i}).length).toBeGreaterThanOrEqual(1);
    });

    // Click Simulate -> opens StudentProfileModal for registration
    await user.click(screen.getAllByRole('button', {name: /Simulate This Future/i})[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/NAME OR HANDLE/i), 'Nadia');
    await user.click(screen.getByRole('button', {name: 'Python'}));
    await user.type(screen.getByLabelText(/CAREER GOAL/i), 'Build fault-tolerant APIs');
    await user.click(screen.getByRole('button', {name: /LAUNCH AI SIMULATION/i}));

    // Error boundary displays API error + offers Sample Demo fallback
    await waitFor(() => {
      expect(screen.getByText(/Career simulation could not complete/i)).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', {name: /Use Sample Demo/i}));

    // Branching simulation workspace loads
    await waitFor(() => {
      expect(screen.getByText(/STAGE 01 · YOUR STARTING REALITY/i)).toBeInTheDocument();
    });

    // Unmount & re-render App to simulate full browser page reload
    firstRender.unmount();
    window.location.hash = '#dashboard';
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Nadia/i})).toBeInTheDocument();
    });
    expect(screen.getAllByText(/1 simulated/i).length).toBeGreaterThanOrEqual(1);
  });

  it('supports mobile navigation drawer toggle, Escape dismissal, and responsive dashboard navigation across mobile and desktop viewports', async () => {
    const user = userEvent.setup();
    Object.defineProperty(window, 'innerWidth', {writable: true, configurable: true, value: 390});
    window.dispatchEvent(new Event('resize'));

    const {unmount} = render(<App />);

    const toggleBtn = screen.getByRole('button', {name: /Open navigation menu/i});
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggleBtn);
    expect(screen.getByRole('navigation', {name: /Mobile navigation/i})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Close navigation menu/i})).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    fireEvent.keyDown(window, {key: 'Escape'});
    expect(screen.queryByRole('navigation', {name: /Mobile navigation/i})).not.toBeInTheDocument();

    unmount();

    // Desktop viewport checks
    Object.defineProperty(window, 'innerWidth', {writable: true, configurable: true, value: 1280});
    window.dispatchEvent(new Event('resize'));
    window.location.hash = '#dashboard';
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('navigation', {name: /Dashboard modules/i})).toBeInTheDocument();
      expect(screen.getByRole('navigation', {name: /Dashboard sections/i})).toBeInTheDocument();
    });
  });
});

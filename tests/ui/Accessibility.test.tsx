// @vitest-environment jsdom

import {useState} from 'react';
import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import App from '../../src/App';
import {Navbar} from '../../src/components/Navbar';
import {OpeningView} from '../../src/components/OpeningView';
import {PerspectiveSelectionView} from '../../src/components/PerspectiveSelectionView';
import {StudentProfileModal} from '../../src/components/StudentProfileModal';
import {SystemsEngineerBranchingSimulation} from '../../src/components/SystemsEngineerBranchingSimulation';
import {DashboardBuildShowcase} from '../../src/components/dashboard/DashboardBuildShowcase';
import {DashboardCareerCompass} from '../../src/components/dashboard/DashboardCareerCompass';
import {
  DashboardLearningHub,
  DashboardOpportunityHub,
} from '../../src/components/dashboard/DashboardLearningAndOpportunity';
import {DashboardProfessionalIdentity} from '../../src/components/dashboard/DashboardProfessionalIdentity';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';
import {buildDemoCareerSimulation} from '../../src/data/careerSimulatorDemo';
import type {PerspectiveId} from '../../src/data/perspectives';
import type {
  ProfessionalIdentityState,
  SimulatedCareerFuture,
  StudentCareerProfile,
} from '../../src/types/careerSimulation';
import {createEmptyProfessionalIdentity} from '../../src/utils/careerOsStorage';

const sampleProfile: StudentCareerProfile = {
  ...createEmptyStudentProfile(),
  studentName: 'Elena',
  level: 'Intermediate',
  skills: ['Python', 'SQL'],
  interests: ['Finding patterns in data'],
  careerGoal: 'Build reliable APIs and telemetry tools',
};

describe('WCAG 2.2 AA Accessibility Behaviors', () => {
  const originalFetch = globalThis.fetch;
  const originalMatchMedia = window.matchMedia;
  const originalScrollTo = window.scrollTo;

  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    window.matchMedia = originalMatchMedia;
    window.scrollTo = originalScrollTo;
    vi.restoreAllMocks();
  });

  it('traps keyboard focus inside StudentProfileModal and restores focus to trigger on Escape', async () => {
    const user = userEvent.setup();

    function ModalTriggerHarness() {
      const [isOpen, setIsOpen] = useState(false);
      const [profile, setProfile] = useState<StudentCareerProfile>(sampleProfile);
      return (
        <div>
          <button type="button" onClick={() => setIsOpen(true)}>
            Open Student Profile
          </button>
          <StudentProfileModal
            isOpen={isOpen}
            targetCareerRole="Systems Engineer"
            targetCareerAccent="blue"
            profile={profile}
            isFirstConfirmation={true}
            onChangeProfile={setProfile}
            onClose={() => setIsOpen(false)}
            onConfirmAndLaunch={() => setIsOpen(false)}
          />
        </div>
      );
    }

    render(<ModalTriggerHarness />);

    const trigger = screen.getByRole('button', {name: 'Open Student Profile'});
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    await user.click(trigger);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'profile-modal-heading');
    expect(dialog).toHaveAttribute('aria-describedby', 'profile-modal-description');
    expect(document.activeElement).toBe(dialog);

    const closeBtn = screen.getByRole('button', {name: /Close profile dialog/i});
    const submitBtn = screen.getByRole('button', {name: /LAUNCH AI SIMULATION/i});

    // Shift+Tab from dialog root wraps to last focusable element inside modal
    await user.tab({shift: true});
    expect(document.activeElement).toBe(submitBtn);

    // Tab from last focusable element wraps back to first focusable element inside modal
    await user.tab();
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab from first focusable element wraps back to last focusable element
    await user.tab({shift: true});
    expect(document.activeElement).toBe(submitBtn);

    // Escape closes dialog and restores focus to trigger button
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(document.activeElement).toBe(trigger);
  });

  it('supports WAI-ARIA tablist, roving tabIndex, arrow/Home/End keys, and panel links in OpeningView', async () => {
    const user = userEvent.setup();
    render(<OpeningView onChoosePerspective={vi.fn()} />);

    const tab1 = screen.getByRole('tab', {name: /01 · Uncertainty/i});
    const tab2 = screen.getByRole('tab', {name: /02 · Simulation/i});
    const tab3 = screen.getByRole('tab', {name: /03 · Roadmap/i});

    expect(tab2).toHaveAttribute('aria-selected', 'true');
    expect(tab2).toHaveAttribute('tabindex', '0');
    expect(tab1).toHaveAttribute('tabindex', '-1');
    expect(tab3).toHaveAttribute('tabindex', '-1');

    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', tab2.getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('aria-labelledby', tab2.getAttribute('id'));

    tab2.focus();
    await user.keyboard('{ArrowRight}');
    expect(tab3).toHaveAttribute('aria-selected', 'true');
    expect(tab3).toHaveAttribute('tabindex', '0');
    expect(document.activeElement).toBe(tab3);
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', tab3.getAttribute('id'));

    await user.keyboard('{ArrowRight}');
    expect(tab1).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(tab1);

    await user.keyboard('{ArrowLeft}');
    expect(tab3).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(tab3);

    await user.keyboard('{Home}');
    expect(tab1).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(tab1);

    await user.keyboard('{End}');
    expect(tab3).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(tab3);
  });

  it('supports WAI-ARIA tabs and keyboard navigation across CareerCompass, ProfessionalIdentity, BuildShowcase, LearningHub, and OpportunityHub', async () => {
    const user = userEvent.setup();

    function DashboardTabsHarness() {
      const [identity, setIdentity] = useState<ProfessionalIdentityState>(() =>
        createEmptyProfessionalIdentity()
      );
      const [selectedProject, setSelectedProject] = useState<Partial<Record<PerspectiveId, string>>>(
        {}
      );
      return (
        <div>
          <DashboardCareerCompass
            activeCareerId="systems-engineer"
            simulationsByFuture={{}}
            onSelectFocusCareer={vi.fn()}
            onLaunchSimulator={vi.fn()}
            onAskMentor={vi.fn()}
          />
          <DashboardProfessionalIdentity
            activeCareerId="systems-engineer"
            profile={sampleProfile}
            identity={identity}
            selectedProjectIdByCareer={selectedProject}
            onUpdateIdentity={setIdentity}
            onAskMentor={vi.fn()}
          />
          <DashboardBuildShowcase
            activeCareerId="systems-engineer"
            profile={sampleProfile}
            selectedProjectIdByCareer={selectedProject}
            completedProjectSteps={{}}
            completedProjectDocs={{}}
            onSelectProject={(c, p) => setSelectedProject((prev) => ({...prev, [c]: p}))}
            onToggleProjectStep={vi.fn()}
            onToggleProjectDoc={vi.fn()}
            onAskMentor={vi.fn()}
          />
          <DashboardLearningHub
            activeCareerId="systems-engineer"
            completedLearningIds={{}}
            onToggleLearningComplete={vi.fn()}
          />
          <DashboardOpportunityHub
            activeCareerId="systems-engineer"
            profile={sampleProfile}
            savedOpportunityIds={{}}
            completedOpportunityPrepIds={{}}
            onToggleOpportunitySave={vi.fn()}
            onToggleOpportunityPrepStep={vi.fn()}
            onAskMentor={vi.fn()}
          />
        </div>
      );
    }

    render(<DashboardTabsHarness />);

    // 1. Career Compass domain tabs
    const compassSection = within(document.getElementById('career-compass')!);
    const compassAll = compassSection.getByRole('tab', {name: 'All'});
    const compassSystems = compassSection.getByRole('tab', {name: 'Systems & Engineering'});
    expect(compassAll).toHaveAttribute('aria-controls', 'compass-domain-panel');
    compassAll.focus();
    await user.keyboard('{ArrowRight}');
    expect(compassSystems).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(compassSystems);

    // 2. Professional Identity tabs
    const identitySection = within(document.getElementById('professional-identity')!);
    const idProfile = identitySection.getByRole('tab', {name: /Headline & About Me/i});
    const idResume = identitySection.getByRole('tab', {name: /Resume & Projects Builder/i});
    const idInterview = identitySection.getByRole('tab', {name: /Interview Prep/i});
    idProfile.focus();
    await user.keyboard('{ArrowRight}');
    expect(idResume).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(idResume);
    expect(document.getElementById(idResume.getAttribute('aria-controls')!)).toBeInTheDocument();
    await user.keyboard('{End}');
    expect(idInterview).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(idInterview);

    // 3. Build Showcase career tabs + guide tabs
    const showcaseSection = within(document.getElementById('build-showcase')!);
    const showcaseSystems = showcaseSection.getByRole('tab', {name: 'Systems Engineer'});
    const showcaseProduct = showcaseSection.getByRole('tab', {name: 'Product Designer'});
    showcaseSystems.focus();
    await user.keyboard('{ArrowRight}');
    expect(showcaseProduct).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(showcaseProduct);

    const guideWeekly = showcaseSection.getByRole('tab', {name: /Weekly Build Plan/i});
    const guideDocs = showcaseSection.getByRole('tab', {name: /Docs Checklist/i});
    const guideReadme = showcaseSection.getByRole('tab', {name: /GitHub README Guide/i});
    guideWeekly.focus();
    await user.keyboard('{ArrowRight}');
    expect(guideDocs).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(guideDocs);
    await user.keyboard('{ArrowRight}');
    expect(guideReadme).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(guideReadme);

    // 4. Learning Hub category tabs
    const learningSection = within(document.getElementById('learning-hub')!);
    const learningAll = learningSection.getByRole('tab', {name: 'All'});
    const learningCourse = learningSection.getByRole('tab', {name: 'Recommended Course'});
    learningAll.focus();
    await user.keyboard('{ArrowRight}');
    expect(learningCourse).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(learningCourse);
    expect(learningSection.getByRole('tabpanel', {name: 'Recommended Course'})).toBeInTheDocument();

    // 5. Opportunity Hub tabs
    const oppSection = within(document.getElementById('opportunity-hub')!);
    const oppAll = oppSection.getByRole('tab', {name: 'All'});
    const oppJobPrep = oppSection.getByRole('tab', {name: 'Entry-Level Job Prep'});
    oppAll.focus();
    await user.keyboard('{End}');
    expect(oppJobPrep).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(oppJobPrep);
    expect(oppSection.getByRole('tabpanel', {name: 'Entry-Level Job Prep'})).toBeInTheDocument();
  });

  it('skips locked branching forks in SystemsEngineerBranchingSimulation and unlocks keyboard navigation once chosen', async () => {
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
        otherFutures={[]}
        isSimulating={false}
      />
    );

    await user.click(screen.getByRole('button', {name: /05\s+Decision Points/i}));
    const day30Tab = await screen.findByRole('tab', {name: /Day 30 Fork/i});
    const day60Tab = screen.getByRole('tab', {name: /Day 60 Fork/i});
    const day90Tab = screen.getByRole('tab', {name: /Day 90 Fork/i});

    expect(day60Tab).toBeDisabled();
    expect(day90Tab).toBeDisabled();

    // Locked Day 60 & 90 tabs are skipped cleanly on ArrowRight/End
    day30Tab.focus();
    await user.keyboard('{ArrowRight}');
    expect(day30Tab).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(day30Tab);

    // Choose Day 30 & Day 60 to unlock all 3 forks, then verify End & Home work
    await user.click(screen.getByRole('button', {name: /Linux & Shell Automation/i}));
    await user.click(await screen.findByRole('button', {name: /Continue to Day 60 Decision/i}));
    await user.click(await screen.findByRole('button', {name: /Deploying & Monitoring an Application/i}));

    expect(screen.getByRole('tab', {name: /Day 90 Fork/i})).not.toBeDisabled();
    const unlockedDay60 = screen.getByRole('tab', {name: /Day 60 Fork/i});
    unlockedDay60.focus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', {name: /Day 90 Fork/i})).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(screen.getByRole('tab', {name: /Day 90 Fork/i}));

    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', {name: /Day 30 Fork/i})).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(screen.getByRole('tab', {name: /Day 30 Fork/i}));
  });

  it('synchronizes arrow-key focus and roving tabIndex in PerspectiveSelectionView radiogroup', async () => {
    const user = userEvent.setup();

    function RadioHarness() {
      const [selected, setSelected] = useState<PerspectiveId>('systems-engineer');
      const [sims, setSims] = useState<Partial<Record<PerspectiveId, SimulatedCareerFuture>>>({});
      const [profile, setProfile] = useState<StudentCareerProfile>(sampleProfile);
      return (
        <PerspectiveSelectionView
          selectedId={selected}
          onSelectPerspective={setSelected}
          onCompareNext={vi.fn()}
          onReturnOpening={vi.fn()}
          onOpenDashboard={vi.fn()}
          sharedProfile={profile}
          onChangeSharedProfile={setProfile}
          sharedHasConfirmedProfile={true}
          onConfirmSharedProfile={vi.fn()}
          sharedSimulationsByFuture={sims}
          onUpdateSharedSimulations={setSims}
        />
      );
    }

    render(<RadioHarness />);

    const systemsRadio = screen.getByRole('radio', {name: /Systems Engineer/i});
    const productRadio = screen.getByRole('radio', {name: /Product Designer/i});
    const dataRadio = screen.getByRole('radio', {name: /Data Analyst/i});

    expect(systemsRadio).toHaveAttribute('aria-checked', 'true');
    expect(systemsRadio).toHaveAttribute('tabindex', '0');
    expect(productRadio).toHaveAttribute('tabindex', '-1');
    expect(dataRadio).toHaveAttribute('tabindex', '-1');

    systemsRadio.focus();
    await user.keyboard('{ArrowRight}');
    expect(productRadio).toHaveAttribute('aria-checked', 'true');
    expect(productRadio).toHaveAttribute('tabindex', '0');
    expect(systemsRadio).toHaveAttribute('tabindex', '-1');
    expect(document.activeElement).toBe(productRadio);

    await user.keyboard('{ArrowDown}');
    expect(dataRadio).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(dataRadio);

    await user.keyboard('{ArrowRight}');
    expect(systemsRadio).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(systemsRadio);

    await user.keyboard('{ArrowLeft}');
    expect(dataRadio).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(dataRadio);

    await user.keyboard('{Home}');
    expect(systemsRadio).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(systemsRadio);

    await user.keyboard('{End}');
    expect(dataRadio).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(dataRadio);
  });

  it('moves focus into mobile navigation drawer on open and restores focus to toggle button on Escape', async () => {
    const user = userEvent.setup();
    render(
      <Navbar
        onNavigateSection={vi.fn()}
        onReturnOpening={vi.fn()}
        onEnterExperience={vi.fn()}
        onOpenDashboard={vi.fn()}
        activeView="opening"
      />
    );

    const toggle = screen.getByRole('button', {name: /Open navigation menu/i});
    expect(toggle).toHaveAttribute('aria-controls', 'mobile-navigation-drawer');
    await user.click(toggle);

    const mobileNav = screen.getByRole('navigation', {name: /Mobile navigation/i});
    const drawer = document.getElementById('mobile-navigation-drawer');
    expect(drawer).not.toBeNull();
    expect(drawer).toContainElement(mobileNav);
    await waitFor(() => {
      expect(mobileNav.contains(document.activeElement)).toBe(true);
    });

    fireEvent.keyDown(window, {key: 'Escape'});
    await waitFor(() => {
      expect(screen.queryByRole('navigation', {name: /Mobile navigation/i})).not.toBeInTheDocument();
    });
    expect(document.activeElement).toBe(
      screen.getByRole('button', {name: /Open navigation menu/i})
    );
  });

  it('updates document.title, announces view changes, moves focus to the new view heading, and honors prefers-reduced-motion', async () => {
    const user = userEvent.setup();
    const scrollToSpy = vi.fn();
    window.scrollTo = scrollToSpy;

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          headline: 'Start one project sprint this week.',
          insight: 'Focus on backend API clarity.',
          recommendedFocusRole: 'systems-engineer',
          nextSuggestedPrompt: 'What should I build first?',
        }),
        {status: 200, headers: {'content-type': 'application/json'}}
      )
    );

    render(<App />);
    expect(document.title).toBe('CareerOS — Parallel Career Reality Simulator');

    // Opening -> Reality Simulator
    await user.click(screen.getByRole('button', {name: 'Enter Experience'}));
    const simulatorHeading = await screen.findByRole('heading', {
      level: 1,
      name: /Step into a possible future/i,
    });
    expect(document.title).toContain('Reality Simulator');
    expect(scrollToSpy).toHaveBeenCalledWith({top: 0, behavior: 'auto'});
    expect(
      await screen.findByText('Navigated to Parallel Career Reality Simulator')
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(document.activeElement).toBe(simulatorHeading);
    });

    // Reality Simulator -> Dashboard
    await user.click(screen.getByRole('button', {name: 'Dashboard'}));
    const dashboardHeading = await screen.findByRole('heading', {
      level: 1,
      name: /Student Explorer/i,
    });
    expect(document.title).toBe('CareerOS — Student Career Dashboard');
    expect(
      await screen.findByText('Navigated to Student Career Dashboard')
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(document.activeElement).toBe(dashboardHeading);
    });
  });
});

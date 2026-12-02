/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useState} from 'react';
import {Navbar} from './components/Navbar';
import {OpeningView} from './components/OpeningView';
import {PerspectiveSelectionView} from './components/PerspectiveSelectionView';
import {StudentDashboardView} from './components/StudentDashboardView';
import type {DashboardInsightResult} from './data/careerDashboardData';
import {PERSPECTIVES, type PerspectiveId} from './data/perspectives';
import type {
  ProfessionalIdentityState,
  SimulatedCareerFuture,
  StudentCareerProfile,
} from './types/careerSimulation';
import {
  loadCareerOsWorkspace,
  saveCareerOsWorkspace,
} from './utils/careerOsStorage';

type ActiveView = 'opening' | 'dashboard' | 'selection';

export default function App() {
  const [initialWorkspace] = useState(() => loadCareerOsWorkspace());

  const [view, setView] = useState<ActiveView>(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash === '#dashboard') return 'dashboard';
      if (window.location.hash === '#simulator') return 'selection';
    }
    return 'opening';
  });

  const [selectedPerspective, setSelectedPerspective] = useState<PerspectiveId>(
    () => initialWorkspace.selectedPerspective
  );
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);

  // Shared CareerOS student state synchronized across Dashboard, Simulator, and localStorage
  const [profile, setProfile] = useState<StudentCareerProfile>(
    () => initialWorkspace.profile
  );
  const [hasConfirmedProfile, setHasConfirmedProfile] = useState<boolean>(
    () => initialWorkspace.hasConfirmedProfile
  );
  const [simulationsByFuture, setSimulationsByFuture] = useState<
    Partial<Record<PerspectiveId, SimulatedCareerFuture>>
  >(() => initialWorkspace.simulationsByFuture);
  const [completedMilestones, setCompletedMilestones] = useState<Record<string, boolean>>(
    () => initialWorkspace.completedMilestones
  );
  const [completedLearningIds, setCompletedLearningIds] = useState<Record<string, boolean>>(
    () => initialWorkspace.completedLearningIds
  );
  const [selectedProjectIdByCareer, setSelectedProjectIdByCareer] = useState<
    Partial<Record<PerspectiveId, string>>
  >(() => initialWorkspace.selectedProjectIdByCareer);
  const [completedProjectSteps, setCompletedProjectSteps] = useState<Record<string, boolean>>(
    () => initialWorkspace.completedProjectSteps
  );
  const [completedProjectDocs, setCompletedProjectDocs] = useState<Record<string, boolean>>(
    () => initialWorkspace.completedProjectDocs
  );
  const [savedOpportunityIds, setSavedOpportunityIds] = useState<Record<string, boolean>>(
    () => initialWorkspace.savedOpportunityIds
  );
  const [completedOpportunityPrepIds, setCompletedOpportunityPrepIds] = useState<
    Record<string, boolean>
  >(() => initialWorkspace.completedOpportunityPrepIds);
  const [completedWeeklyTaskIds, setCompletedWeeklyTaskIds] = useState<
    Record<string, boolean>
  >(() => initialWorkspace.completedWeeklyTaskIds);
  const [professionalIdentity, setProfessionalIdentity] =
    useState<ProfessionalIdentityState>(() => initialWorkspace.professionalIdentity);
  const [dashboardInsight, setDashboardInsight] = useState<DashboardInsightResult | null>(
    () => initialWorkspace.dashboardInsight
  );
  const [insightProfileKey, setInsightProfileKey] = useState<string | null>(
    () => initialWorkspace.insightProfileKey
  );

  // Persist workspace state to localStorage across refreshes
  useEffect(() => {
    saveCareerOsWorkspace({
      version: 1,
      selectedPerspective,
      profile,
      hasConfirmedProfile,
      simulationsByFuture,
      completedMilestones,
      completedLearningIds,
      selectedProjectIdByCareer,
      completedProjectSteps,
      completedProjectDocs,
      savedOpportunityIds,
      completedOpportunityPrepIds,
      completedWeeklyTaskIds,
      professionalIdentity,
      dashboardInsight,
      insightProfileKey,
    });
  }, [
    completedLearningIds,
    completedMilestones,
    completedOpportunityPrepIds,
    completedProjectDocs,
    completedProjectSteps,
    completedWeeklyTaskIds,
    dashboardInsight,
    hasConfirmedProfile,
    insightProfileKey,
    professionalIdentity,
    profile,
    savedOpportunityIds,
    selectedPerspective,
    selectedProjectIdByCareer,
    simulationsByFuture,
  ]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const openSelection = useCallback(
    (perspectiveId?: PerspectiveId) => {
      if (perspectiveId) {
        setSelectedPerspective(perspectiveId);
      }
      setPendingSectionId(null);
      setView('selection');
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '#simulator');
      }
      scrollToTop();
    },
    [scrollToTop]
  );

  const openDashboard = useCallback(() => {
    setPendingSectionId(null);
    setView('dashboard');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#dashboard');
    }
    scrollToTop();
  }, [scrollToTop]);

  const returnToOpening = useCallback(() => {
    setPendingSectionId(null);
    setView('opening');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#top');
    }
    scrollToTop();
  }, [scrollToTop]);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#${sectionId}`);
      }
      if (view !== 'opening') {
        setPendingSectionId(sectionId);
        setView('opening');
        return;
      }
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    },
    [view]
  );

  useEffect(() => {
    if (view === 'opening' && pendingSectionId) {
      const id = pendingSectionId;
      setPendingSectionId(null);
      requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
      });
    }
  }, [view, pendingSectionId]);

  const handleCompareNext = useCallback(() => {
    const currentIndex = PERSPECTIVES.findIndex(
      (p) => p.id === selectedPerspective
    );
    const nextIndex = (currentIndex + 1) % PERSPECTIVES.length;
    setSelectedPerspective(PERSPECTIVES[nextIndex].id);
  }, [selectedPerspective]);

  const toggleMilestone = useCallback((id: string) => {
    setCompletedMilestones((prev) => ({...prev, [id]: !prev[id]}));
  }, []);

  const toggleLearningComplete = useCallback((id: string) => {
    setCompletedLearningIds((prev) => ({...prev, [id]: !prev[id]}));
  }, []);

  const handleSelectProject = useCallback(
    (careerId: PerspectiveId, projectId: string) => {
      setSelectedProjectIdByCareer((prev) => ({...prev, [careerId]: projectId}));
    },
    []
  );

  const toggleProjectStep = useCallback((stepId: string) => {
    setCompletedProjectSteps((prev) => ({...prev, [stepId]: !prev[stepId]}));
  }, []);

  const toggleProjectDoc = useCallback((docId: string) => {
    setCompletedProjectDocs((prev) => ({...prev, [docId]: !prev[docId]}));
  }, []);

  const toggleOpportunitySave = useCallback((id: string) => {
    setSavedOpportunityIds((prev) => ({...prev, [id]: !prev[id]}));
  }, []);

  const toggleOpportunityPrepStep = useCallback((stepId: string) => {
    setCompletedOpportunityPrepIds((prev) => ({...prev, [stepId]: !prev[stepId]}));
  }, []);

  const toggleWeeklyTask = useCallback((taskId: string) => {
    setCompletedWeeklyTaskIds((prev) => ({...prev, [taskId]: !prev[taskId]}));
  }, []);

  const handleInsightGenerated = useCallback(
    (insight: DashboardInsightResult, profileKey: string) => {
      setDashboardInsight(insight);
      setInsightProfileKey(profileKey);
    },
    []
  );

  return (
    <div className="min-h-screen bg-[#050814] text-slate-100">
      <Navbar
        onNavigateSection={navigateToSection}
        onReturnOpening={returnToOpening}
        onEnterExperience={() => openSelection()}
        onOpenDashboard={openDashboard}
        activeView={view}
      />

      <main>
        {view === 'opening' ? (
          <OpeningView onChoosePerspective={openSelection} />
        ) : view === 'dashboard' ? (
          <StudentDashboardView
            profile={profile}
            hasConfirmedProfile={hasConfirmedProfile}
            activeCareerId={selectedPerspective}
            simulationsByFuture={simulationsByFuture}
            completedMilestones={completedMilestones}
            completedLearningIds={completedLearningIds}
            selectedProjectIdByCareer={selectedProjectIdByCareer}
            completedProjectSteps={completedProjectSteps}
            completedProjectDocs={completedProjectDocs}
            savedOpportunityIds={savedOpportunityIds}
            completedOpportunityPrepIds={completedOpportunityPrepIds}
            completedWeeklyTaskIds={completedWeeklyTaskIds}
            professionalIdentity={professionalIdentity}
            savedInsight={dashboardInsight}
            savedInsightProfileKey={insightProfileKey}
            onInsightGenerated={handleInsightGenerated}
            onUpdateProfile={setProfile}
            onConfirmProfile={() => setHasConfirmedProfile(true)}
            onSelectFocusCareer={setSelectedPerspective}
            onLaunchSimulator={openSelection}
            onToggleMilestone={toggleMilestone}
            onToggleLearningComplete={toggleLearningComplete}
            onSelectProject={handleSelectProject}
            onToggleProjectStep={toggleProjectStep}
            onToggleProjectDoc={toggleProjectDoc}
            onToggleOpportunitySave={toggleOpportunitySave}
            onToggleOpportunityPrepStep={toggleOpportunityPrepStep}
            onToggleWeeklyTask={toggleWeeklyTask}
            onUpdateProfessionalIdentity={setProfessionalIdentity}
          />
        ) : (
          <PerspectiveSelectionView
            selectedId={selectedPerspective}
            onSelectPerspective={setSelectedPerspective}
            onCompareNext={handleCompareNext}
            onReturnOpening={returnToOpening}
            onOpenDashboard={openDashboard}
            sharedProfile={profile}
            onChangeSharedProfile={setProfile}
            sharedHasConfirmedProfile={hasConfirmedProfile}
            onConfirmSharedProfile={setHasConfirmedProfile}
            sharedSimulationsByFuture={simulationsByFuture}
            onUpdateSharedSimulations={setSimulationsByFuture}
          />
        )}
      </main>
    </div>
  );
}

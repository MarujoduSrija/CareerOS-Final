import {useState} from 'react';
import {ArrowRight, GitBranch, Play, Sparkles} from 'lucide-react';
import {CAREER_FUTURES} from '../../data/careerFutures';
import {SIMULATOR_QUICK_PREVIEWS} from '../../data/careerDashboardData';
import {ACCENT_STYLES, type PerspectiveId} from '../../data/perspectives';
import type {SimulatedCareerFuture} from '../../types/careerSimulation';
import {ResilientImage} from '../ResilientImage';

interface DashboardSimulatorSectionProps {
  activeCareerId: PerspectiveId;
  simulationsByFuture: Partial<Record<PerspectiveId, SimulatedCareerFuture>>;
  onSelectFocusCareer: (id: PerspectiveId) => void;
  onLaunchFullSimulator: (id: PerspectiveId) => void;
}

export function DashboardSimulatorSection({
  activeCareerId,
  simulationsByFuture,
  onSelectFocusCareer,
  onLaunchFullSimulator,
}: DashboardSimulatorSectionProps) {
  const [selectedChoices, setSelectedChoices] = useState<Record<PerspectiveId, string>>({
    'systems-engineer': 'linux',
    'product-designer': 'interviews',
    'data-analyst': 'cohort-sql',
  });

  const activePreview =
    SIMULATOR_QUICK_PREVIEWS.find((item) => item.careerId === activeCareerId) ??
    SIMULATOR_QUICK_PREVIEWS[0];
  const activeOption =
    activePreview.options.find((opt) => opt.id === selectedChoices[activeCareerId]) ??
    activePreview.options[0];
  const activeAccent = ACCENT_STYLES[activePreview.accent];

  const simulatedList = CAREER_FUTURES.map((future) => ({
    future,
    simulation: simulationsByFuture[future.id] ?? null,
  })).filter(
    (entry): entry is {future: (typeof CAREER_FUTURES)[number]; simulation: SimulatedCareerFuture} =>
      entry.simulation !== null
  );

  return (
    <section
      id="parallel-simulator"
      aria-labelledby="heading-parallel-simulator"
      className="scroll-mt-24 space-y-6"
    >
      {/* Signature Feature Banner Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-cyan-300">
            03. SIGNATURE FEATURE · PARALLEL REALITY SIMULATOR
          </p>
          <h2
            id="heading-parallel-simulator"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            Test Decisions & Compare Career Futures Before You Commit
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Step into Systems Engineer, Product Designer, or Data Analyst. Encounter realistic challenges, make branching decisions, inspect trade-offs, and launch full AI simulations tailored to your profile.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onLaunchFullSimulator(activeCareerId)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-700 px-5 py-2.5 text-xs font-bold tracking-wide text-white shadow-[0_0_28px_-4px_rgba(37,99,235,0.75)] transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Open Full Simulator</span>
        </button>
      </div>

      {/* Three Signature Career Portals */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {CAREER_FUTURES.map((future) => {
          const isSelected = future.id === activeCareerId;
          const accent = ACCENT_STYLES[future.accent];
          const sim = simulationsByFuture[future.id];

          return (
            <div
              key={future.id}
              className={`glass-surface flex flex-col justify-between overflow-hidden rounded-2xl border transition-all ${
                isSelected
                  ? `${accent.border} shadow-[0_0_32px_-12px_rgba(59,130,246,0.55)]`
                  : 'border-slate-800/90 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="relative h-32 w-full overflow-hidden bg-slate-950">
                  <ResilientImage
                    src={future.image}
                    alt={future.imageAlt}
                    fallbackTitle={future.role}
                    accent={future.accent}
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#070B1A] via-[#070B1A]/45 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between px-4 pb-3">
                    <span className={`font-mono text-[10px] font-semibold tracking-wider ${accent.text}`}>
                      REALITY {future.indexLabel}
                    </span>
                    <span
                      className={`font-mono text-[10px] ${
                        sim?.isDemo ? 'text-amber-300' : 'text-slate-300'
                      }`}
                    >
                      {sim
                        ? sim.isDemo
                          ? 'DEMO MODE · Sample'
                          : 'AI Simulated'
                        : future.id === 'systems-engineer'
                          ? '7-Stage Branching'
                          : 'Ready to Simulate'}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-white">{future.role}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {sim ? sim.personalizedFitSummary : future.focusStatement}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => onSelectFocusCareer(future.id)}
                  className={`text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected ? accent.text : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isSelected ? 'Active Preview' : 'Preview Challenge'}
                </button>

                <button
                  type="button"
                  onClick={() => onLaunchFullSimulator(future.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-blue-400/60 hover:bg-blue-600/20 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{sim ? 'View Simulation' : 'Simulate'}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive In-Dashboard Decision & Trade-off Sandbox */}
      <div className={`glass-surface rounded-2xl border p-6 ${activeAccent.border}`}>
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <p className={`flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] ${activeAccent.text}`}>
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>INTERACTIVE DECISION SANDBOX · {activePreview.roleTitle.toUpperCase()}</span>
            </p>
            <p className="mt-1.5 text-sm font-medium text-white">
              {activePreview.scenarioPrompt}
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {activePreview.signatureTagline}
          </span>
        </div>

        {/* Decision Fork Buttons */}
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {activePreview.options.map((option) => {
            const isChosen = option.id === activeOption.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isChosen}
                onClick={() =>
                  setSelectedChoices((prev) => ({
                    ...prev,
                    [activeCareerId]: option.id,
                  }))
                }
                className={`rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer ${
                  isChosen
                    ? `${activeAccent.border} ${activeAccent.surfaceTint} text-white`
                    : 'border-slate-800/90 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                <p className="text-xs font-bold text-white">{option.label}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Unlocks: {option.skillUnlocked}
                </p>
              </button>
            );
          })}
        </div>

        {/* Live Simulated Consequence & Trade-off Readout */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 md:grid-cols-3">
          <div>
            <p className="font-mono text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
              Simulated Challenge
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {activeOption.challenge}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] font-semibold tracking-wider text-cyan-300 uppercase">
              Alternate Outcome
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {activeOption.outcome}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] font-semibold tracking-wider text-blue-300 uppercase">
              Key Trade-Off
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {activeOption.tradeoff}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
          <p className="text-xs text-slate-400">
            Want multi-step Day 30 / 60 / 90 branching and personalized AI skill-gap modeling?
          </p>
          <button
            type="button"
            onClick={() => onLaunchFullSimulator(activeCareerId)}
            className="inline-flex items-center gap-2 rounded-xl border border-blue-400/50 bg-blue-500/15 px-4 py-2 text-xs font-semibold text-blue-100 transition-colors hover:bg-blue-500/25 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>Launch {activePreview.roleTitle} Reality</span>
          </button>
        </div>
      </div>

      {/* Live Simulated Futures Comparison Summary (when 1+ AI simulations exist) */}
      {simulatedList.length > 0 && (
        <div className="glass-surface overflow-x-auto rounded-2xl border border-slate-800/90 p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-blue-400 uppercase">
                Active Simulation Snapshots ({simulatedList.length} of 3)
                {simulatedList.some((entry) => entry.simulation.isDemo)
                  ? ' · Includes DEMO MODE Sample'
                  : ''}
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-white">
                Your Simulated Career Futures
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onLaunchFullSimulator(activeCareerId)}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 underline-offset-4 hover:underline cursor-pointer"
            >
              Compare & Simulate More in Full View
            </button>
          </div>

          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <caption className="sr-only">Side-by-side comparison of your simulated career futures</caption>
            <thead>
              <tr className="border-b border-slate-800/80">
                <th scope="col" className="py-2.5 pr-4 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Career Future
                </th>
                <th scope="col" className="px-4 py-2.5 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Primary Skill Gap
                </th>
                <th scope="col" className="px-4 py-2.5 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Starter Project
                </th>
                <th scope="col" className="px-4 py-2.5 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Next Best Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {simulatedList.map(({future, simulation}) => (
                <tr key={future.id} className="align-top">
                  <th scope="row" className="py-3 pr-4 font-display font-bold text-white text-left">
                    {future.role}
                  </th>
                  <td className="px-4 py-3 text-slate-200">
                    {simulation.comparisonSummary.skillGap}
                  </td>
                  <td className="px-4 py-3 text-slate-200">
                    {simulation.firstProject.title}
                  </td>
                  <td className="px-4 py-3 text-cyan-200">
                    {simulation.nextBestAction.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

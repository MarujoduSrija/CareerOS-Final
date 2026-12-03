import {useMemo, useRef, useState} from 'react';
import {ArrowRight, Check, Compass, MessageSquare, Search} from 'lucide-react';
import {
  CAREER_COMPASS_ROLES,
  type CareerCompassRole,
  type CompassDomain,
} from '../../data/careerDashboardData';
import {ACCENT_STYLES, type PerspectiveId} from '../../data/perspectives';
import type {SimulatedCareerFuture} from '../../types/careerSimulation';
import {handleTabListKeyDown} from '../../utils/a11y';

interface DashboardCareerCompassProps {
  activeCareerId: PerspectiveId;
  simulationsByFuture: Partial<Record<PerspectiveId, SimulatedCareerFuture>>;
  onSelectFocusCareer: (id: PerspectiveId) => void;
  onLaunchSimulator: (id: PerspectiveId) => void;
  onAskMentor: (question: string) => void;
}

const DOMAINS: CompassDomain[] = [
  'All',
  'Systems & Engineering',
  'Product & Design',
  'Data & Intelligence',
];

function toCompassTabId(domain: CompassDomain): string {
  return `compass-tab-${domain
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

export function DashboardCareerCompass({
  activeCareerId,
  simulationsByFuture,
  onSelectFocusCareer,
  onLaunchSimulator,
  onAskMentor,
}: DashboardCareerCompassProps) {
  const [domainFilter, setDomainFilter] = useState<CompassDomain>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState<string>(activeCareerId);
  const [compareIds, setCompareIds] = useState<string[]>([
    'systems-engineer',
    'product-designer',
    'data-analyst',
  ]);
  const [showComparison, setShowComparison] = useState(false);
  const domainTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const filteredRoles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAREER_COMPASS_ROLES.filter((role) => {
      const domainMatch = domainFilter === 'All' || role.domain === domainFilter;
      if (!domainMatch) return false;
      if (!q) return true;
      return (
        role.title.toLowerCase().includes(q) ||
        role.tagline.toLowerCase().includes(q) ||
        role.coreFoundations.some((s) => s.toLowerCase().includes(q)) ||
        role.technicalStack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [domainFilter, searchQuery]);

  const activeRole: CareerCompassRole =
    CAREER_COMPASS_ROLES.find((r) => r.id === selectedRoleId) ?? CAREER_COMPASS_ROLES[0];
  const activeAccent = ACCENT_STYLES[activeRole.accent];

  const comparedRoles = useMemo(
    () => CAREER_COMPASS_ROLES.filter((role) => compareIds.includes(role.id)),
    [compareIds]
  );

  const toggleCompareRole = (roleId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(roleId)) {
        return prev.length > 2 ? prev.filter((id) => id !== roleId) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), roleId];
      }
      return [...prev, roleId];
    });
  };

  return (
    <section
      id="career-compass"
      aria-labelledby="heading-career-compass"
      className="scroll-mt-24 space-y-6"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-400">
            02. CAREER COMPASS
          </p>
          <h2
            id="heading-career-compass"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{textWrap: 'balance'}}
          >
            Discover Roles, Required Skills & Trade-Offs
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Explore how engineering, design, and data pathways differ in daily craft, core skills, and first portfolio deliverables—then compare options side by side.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowComparison((prev) => !prev)}
          aria-expanded={showComparison}
          aria-controls="compass-role-comparison"
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 whitespace-nowrap shrink-0 cursor-pointer ${
            showComparison
              ? 'border-blue-400/70 bg-blue-500/20 text-white'
              : 'border-slate-700/80 bg-slate-900/60 text-slate-200 hover:border-blue-400/50 hover:text-white'
          }`}
        >
          <Compass className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
          <span>
            {showComparison
              ? 'Hide Role Comparison'
              : `Compare Options (${comparedRoles.length})`}
          </span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter career roles by domain"
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-1"
        >
          {DOMAINS.map((domain) => {
            const active = domainFilter === domain;
            return (
              <button
                key={domain}
                ref={(el) => {
                  domainTabRefs.current[domain] = el;
                }}
                id={toCompassTabId(domain)}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="compass-domain-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => setDomainFilter(domain)}
                onKeyDown={(e) =>
                  handleTabListKeyDown(
                    e,
                    DOMAINS,
                    domainFilter,
                    setDomainFilter,
                    domainTabRefs.current
                  )
                }
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600/90 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                {domain}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter roles or skills..."
            aria-label="Search career roles or required skills"
            className="w-full rounded-xl border border-slate-800/90 bg-slate-950/70 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-400 focus:border-blue-400/70 focus:outline-none focus:ring-2 focus:ring-blue-400/40"
          />
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        Showing {filteredRoles.length} career {filteredRoles.length === 1 ? 'role' : 'roles'} in {domainFilter}.
      </p>

      {/* Role Discovery Grid + Detailed Skill Inspector */}
      <div
        role="tabpanel"
        id="compass-domain-panel"
        aria-labelledby={toCompassTabId(domainFilter)}
        className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
      >
        {/* Left: Role Selector List */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          {filteredRoles.length === 0 ? (
            <div className="glass-surface rounded-2xl border border-slate-800/90 p-6 text-center">
              <p className="text-sm font-medium text-slate-200">
                No career roles matched "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDomainFilter('All');
                }}
                className="mt-3 rounded-lg border border-blue-400/40 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-200 hover:bg-blue-500/20 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredRoles.map((role) => {
              const isSelected = role.id === activeRole.id;
              const isInCompare = compareIds.includes(role.id);
              const linkedSim = role.linkedPerspectiveId
                ? simulationsByFuture[role.linkedPerspectiveId]
                : undefined;

              return (
                <div
                  key={role.id}
                  className={`glass-surface flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? 'border-blue-400/70 bg-blue-950/25 shadow-[0_0_28px_-12px_rgba(37,99,235,0.6)]'
                      : 'border-slate-800/90 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRoleId(role.id);
                        if (role.linkedPerspectiveId) {
                          onSelectFocusCareer(role.linkedPerspectiveId);
                        }
                      }}
                      className="flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-md cursor-pointer"
                    >
                      <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-slate-400 uppercase">
                        {role.domain}
                        {linkedSim ? ' · Simulated' : ''}
                      </p>
                      <h3 className="mt-1 font-display text-base font-bold text-white">
                        {role.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300 line-clamp-2">
                        {role.tagline}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCompareRole(role.id)}
                      aria-pressed={isInCompare}
                      aria-label={`${isInCompare ? 'Remove' : 'Add'} ${role.title} to comparison`}
                      className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 whitespace-nowrap cursor-pointer ${
                        isInCompare
                          ? 'border-blue-400/60 bg-blue-500/20 text-blue-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                      }`}
                    >
                      {isInCompare && <Check className="h-3 w-3" aria-hidden="true" />}
                      <span>{isInCompare ? 'Compare' : '+ Compare'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Detailed Required Skills & Pathway Inspector */}
        <div className="glass-surface flex flex-col justify-between rounded-2xl border border-slate-800/90 p-6 lg:col-span-7">
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
              <div>
                <p className={`font-mono text-[11px] font-semibold tracking-[0.16em] ${activeAccent.text}`}>
                  {activeRole.domain.toUpperCase()} · ROLE ARCHITECTURE
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">
                  {activeRole.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {activeRole.dayToDayReality}
                </p>
              </div>
            </div>

            {/* Required Skills Grid (Clean Typography + Hairline Dividers, Zero Pill Enclosures) */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="space-y-2">
                <h4 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-blue-300 uppercase">
                  Core Foundations
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {activeRole.coreFoundations.map((skill) => (
                    <li key={skill} className="border-b border-slate-800/60 pb-1.5 last:border-b-0">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-cyan-300 uppercase">
                  Technical & Craft Tools
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {activeRole.technicalStack.map((tool) => (
                    <li key={tool} className="border-b border-slate-800/60 pb-1.5 last:border-b-0">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-purple-300 uppercase">
                  Daily Problem Habits
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {activeRole.problemSolvingHabits.map((habit) => (
                    <li key={habit} className="border-b border-slate-800/60 pb-1.5 last:border-b-0">
                      {habit}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* First Deliverable & Fit Signals */}
            <div className="grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  First Proof Deliverable
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {activeRole.firstDeliverable}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                  Best Student Fit
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {activeRole.idealFor}
                </p>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
            <button
              type="button"
              onClick={() =>
                onAskMentor(
                  `How do my current skills line up with becoming a ${activeRole.title}, and what should I learn first?`
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-blue-400/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              <span>Ask Mentor About Role</span>
            </button>

            {activeRole.linkedPerspectiveId && (
              <button
                type="button"
                onClick={() => onLaunchSimulator(activeRole.linkedPerspectiveId!)}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-[0_0_24px_-6px_rgba(37,99,235,0.8)] transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Simulate This Future</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Side-by-Side Role Comparison Table */}
      {showComparison && comparedRoles.length >= 2 && (
        <div
          id="compass-role-comparison"
          className="glass-surface overflow-x-auto rounded-2xl border border-blue-500/35 p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Side-by-Side Career Comparison
              </h3>
              <p className="text-xs text-slate-400">
                Select 2 to 3 roles above to compare required skills, deliverables, and learning curves.
              </p>
            </div>
          </div>

          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <caption className="sr-only">Side-by-side comparison of selected career roles</caption>
            <thead>
              <tr className="border-b border-slate-800/80">
                <th scope="col" className="w-40 py-3 pr-4 font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Dimension
                </th>
                {comparedRoles.map((role) => (
                  <th key={role.id} scope="col" className="px-4 py-3 font-display text-sm font-bold text-white">
                    {role.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              <tr>
                <th scope="row" className="py-3 pr-4 font-mono font-semibold text-slate-300 text-left">Core Focus</th>
                {comparedRoles.map((role) => (
                  <td key={`${role.id}-focus`} className="px-4 py-3 text-slate-200 leading-relaxed">
                    {role.tagline}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-mono font-semibold text-slate-300 text-left">Top Skills</th>
                {comparedRoles.map((role) => (
                  <td key={`${role.id}-skills`} className="px-4 py-3 text-slate-200 leading-relaxed">
                    {[...role.coreFoundations.slice(0, 2), role.technicalStack[0]].join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-mono font-semibold text-slate-300 text-left">Learning Curve</th>
                {comparedRoles.map((role) => (
                  <td key={`${role.id}-curve`} className="px-4 py-3 text-slate-200 leading-relaxed">
                    {role.learningCurve}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-mono font-semibold text-slate-300 text-left">First Artifact</th>
                {comparedRoles.map((role) => (
                  <td key={`${role.id}-artifact`} className="px-4 py-3 text-slate-200 leading-relaxed">
                    {role.firstDeliverable}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-mono font-semibold text-slate-300 text-left">Opportunities</th>
                {comparedRoles.map((role) => (
                  <td key={`${role.id}-opps`} className="px-4 py-3 text-slate-200 leading-relaxed">
                    {role.entryOpportunities}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

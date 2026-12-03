export type PerspectiveId = 'systems-engineer' | 'product-designer' | 'data-analyst';

export interface FocusIntervention {
  index: string;
  text: string;
  shortLabel: string;
  minutesSaved: number;
  throughputGain: number;
}

export interface Perspective {
  id: PerspectiveId;
  indexLabel: string;
  category: string;
  role: string;
  accent: 'blue' | 'purple' | 'cyan';
  mainQuestion: string;
  description: string;
  focusPoints: FocusIntervention[];
  selectionTitle: string;
  selectionDescription: string;
  image: string;
  imageAlt: string;
  comparison: {
    identifiesProblem: string;
    thinkingStyle: string;
    prioritizes: string;
    crisisApproach: string;
  };
}

export const HERO_IMAGE = '/src/assets/images/hero_crowded_canteen_1796205389614.webp';
export const PROBLEM_IMAGE = '/src/assets/images/problem_canteen_queue_1796205390162.webp';

export const CHALLENGE_STATS = [
  {
    value: '5,000',
    unit: 'Students',
    label: 'At noon peak',
    detail: 'Leaving lecture halls simultaneously at 12:30 PM toward a single dining hall.',
  },
  {
    value: '45',
    unit: 'min',
    label: 'Break between lectures',
    detail: 'Hard ceiling to walk in, order, pay, eat, and return before 1:15 PM classes.',
  },
  {
    value: '22',
    unit: 'min',
    label: 'Average queue wait',
    detail: 'Nearly half of the entire midday break consumed before sitting down with food.',
  },
];

export const CRISIS_IMPACTS = [
  {
    index: '01',
    title: 'Extremely long queues',
    detail: 'Single-file lines spill out past the main entrance within four minutes of the 12:30 PM bell.',
  },
  {
    index: '02',
    title: 'Overcrowded food counters',
    detail: 'Students waiting to browse menus block students waiting to pay or pick up finished trays.',
  },
  {
    index: '03',
    title: 'Slow payment systems',
    detail: 'Every card tap and manual tray audit stalls upstream assembly stations across the room.',
  },
  {
    index: '04',
    title: 'Kitchen preparation delays',
    detail: 'Prep teams react to sudden order spikes too late, leaving hot lines starved during peak waves.',
  },
  {
    index: '05',
    title: 'Students missing lunch',
    detail: 'When queues cross 22 minutes, hundreds abandon food altogether to make 1:15 PM lectures.',
  },
  {
    index: '06',
    title: '22-minute average wait',
    detail: 'A chronic daily bottleneck inside the exact same dining footprint every weekday noon.',
  },
];

export const HOW_IT_WORKS_CARDS = [
  {
    index: '01',
    title: 'One Shared Problem',
    description:
      'Every role begins inside the same campus crisis: 5,000 students, one canteen, and a 45-minute lunch window.',
  },
  {
    index: '02',
    title: 'Three Parallel Realities',
    description:
      'Switch between Systems Engineer, Product Designer, and Data Analyst to see how each discipline frames the exact same chaos.',
  },
  {
    index: '03',
    title: 'Discover How You Think',
    description:
      'Instead of reading generic career descriptions, experience the instincts, questions, and trade-offs that energize you.',
  },
];

export const PERSPECTIVES: Perspective[] = [
  {
    id: 'systems-engineer',
    indexLabel: '01',
    category: 'Architecture & Flow',
    role: 'Systems Engineer',
    accent: 'blue',
    mainQuestion: 'Where is the system breaking under load?',
    description:
      'You do not see a room full of impatient students—you see a series of mismatched queues, single-point payment bottlenecks, and idle kitchen capacity waiting to be rebalanced.',
    focusPoints: [
      {
        index: '01',
        text: 'Separate ordering, assembly, and checkout into parallel lanes.',
        shortLabel: 'Parallel Lane Decoupling',
        minutesSaved: 6,
        throughputGain: 28,
      },
      {
        index: '02',
        text: 'Balance counter capacity against peak arrival waves.',
        shortLabel: 'Dynamic Counter Rebalancing',
        minutesSaved: 4,
        throughputGain: 19,
      },
      {
        index: '03',
        text: 'Eliminate single points of failure during the 12:30 PM surge.',
        shortLabel: 'Checkout Redundancy',
        minutesSaved: 5,
        throughputGain: 24,
      },
    ],
    selectionTitle: 'Systems Engineer reality selected',
    selectionDescription:
      'Inside this reality, you will inspect counter throughput, queue topology, and station handoffs to cut wait times without expanding the building.',
    image: '/src/assets/images/perspective_systems_engineer_1796205389611.webp',
    imageAlt: 'Futuristic cobalt blue architectural doorway illustrating structured parallel flow lanes',
    comparison: {
      identifiesProblem: 'Coupled queues and a single-point payment choke halting upstream kitchen stations.',
      thinkingStyle: 'Topological & constraint-first—maps arrival rate vs. service rate across every handoff.',
      prioritizes: 'Counter throughput, lane separation, and eliminating cascading station bottlenecks.',
      crisisApproach: 'Decouples ordering, assembly, and payment into balanced parallel streams under the same roof.',
    },
  },
  {
    id: 'product-designer',
    indexLabel: '02',
    category: 'Human Experience',
    role: 'Product Designer',
    accent: 'purple',
    mainQuestion: 'Why do students feel stressed before they even order?',
    description:
      'You watch faces instead of clocks. Half the line stalls because students cannot read the menu until they reach the counter—turning hunger into hesitation and crowding.',
    focusPoints: [
      {
        index: '01',
        text: 'Remove menu confusion before students ever join a queue.',
        shortLabel: 'Pre-Queue Menu Clarity',
        minutesSaved: 5,
        throughputGain: 22,
      },
      {
        index: '02',
        text: 'Design clear spatial wayfinding and split pick-up zones.',
        shortLabel: 'Spatial Wayfinding & Pick-Up',
        minutesSaved: 5,
        throughputGain: 24,
      },
      {
        index: '03',
        text: 'Transform frantic waiting into predictable, low-stress moments.',
        shortLabel: 'Predictable Wait Feedback',
        minutesSaved: 3,
        throughputGain: 14,
      },
    ],
    selectionTitle: 'Product Designer reality selected',
    selectionDescription:
      'Inside this reality, you will explore menu clarity, customer experience, spatial navigation, and better pickup experiences.',
    image: '/src/assets/images/perspective_product_designer_1796205392554.webp',
    imageAlt: 'Modern bright cafeteria framed by a glowing purple architectural doorway with clear spatial wayfinding',
    comparison: {
      identifiesProblem: 'Cognitive overload at the counter caused by illegible menus and chaotic pick-up zones.',
      thinkingStyle: 'Human-centered & behavioral—observes hesitation, sightlines, and emotional friction.',
      prioritizes: 'Pre-queue clarity, intuitive spatial navigation, and calm, predictable customer journeys.',
      crisisApproach: 'Moves decisions upstream with clear signage and separates browsing from quick pick-up.',
    },
  },
  {
    id: 'data-analyst',
    indexLabel: '03',
    category: 'Patterns & Timing',
    role: 'Data Analyst',
    accent: 'cyan',
    mainQuestion: 'What hidden rhythms drive the noon rush?',
    description:
      'Every tray leaves a clue. You notice that 68% of orders cluster around two dishes and arrive in three sharp class-bell waves—meaning the kitchen always reacts ten minutes too late.',
    focusPoints: [
      {
        index: '01',
        text: 'Model arrival spikes by lecture schedule and day of week.',
        shortLabel: 'Class-Bell Wave Modeling',
        minutesSaved: 4,
        throughputGain: 18,
      },
      {
        index: '02',
        text: 'Forecast high-demand dishes to trigger smart pre-batching.',
        shortLabel: 'Demand Skew Pre-Batching',
        minutesSaved: 6,
        throughputGain: 29,
      },
      {
        index: '03',
        text: 'Track service velocity across counters to flag slowdowns early.',
        shortLabel: 'Velocity Drift Detection',
        minutesSaved: 4,
        throughputGain: 20,
      },
    ],
    selectionTitle: 'Data Analyst reality selected',
    selectionDescription:
      'Inside this reality, you will uncover arrival patterns, demand skew, and preparation lead times to stay ahead of the crowd.',
    image: '/src/assets/images/perspective_data_analyst_1796205390811.webp',
    imageAlt: 'Futuristic glowing cyan architectural doorway with holographic arrival wave graphs and demand curves',
    comparison: {
      identifiesProblem: 'A 10-minute kitchen lag behind predictable bell waves and 68% order concentration.',
      thinkingStyle: 'Empirical & predictive—extracts distributions, lead times, and temporal skew from order logs.',
      prioritizes: 'Demand forecasting, schedule-linked pre-batching, and real-time service velocity metrics.',
      crisisApproach: 'Shifts preparation ahead of the 12:30 PM arrival curve so high-volume dishes never stall.',
    },
  },
];

export const ACCENT_STYLES: Record<
  Perspective['accent'],
  {
    text: string;
    border: string;
    hoverBorder: string;
    activeCard: string;
    glowShadow: string;
    surfaceTint: string;
    button: string;
    bar: string;
    ring: string;
  }
> = {
  blue: {
    text: 'text-blue-400',
    border: 'border-blue-500/40',
    hoverBorder: 'hover:border-blue-500/50',
    activeCard: 'border-blue-400/70 bg-blue-950/35 shadow-[0_0_32px_-8px_rgba(59,130,246,0.45)]',
    glowShadow: 'shadow-[0_0_40px_-12px_rgba(59,130,246,0.4)]',
    surfaceTint: 'bg-blue-500/10',
    button: 'bg-blue-500 hover:bg-blue-400 text-slate-950',
    bar: 'bg-blue-400',
    ring: 'focus-visible:ring-blue-400',
  },
  purple: {
    text: 'text-purple-400',
    border: 'border-purple-500/40',
    hoverBorder: 'hover:border-purple-500/50',
    activeCard: 'border-purple-400/70 bg-purple-950/35 shadow-[0_0_32px_-8px_rgba(168,85,247,0.45)]',
    glowShadow: 'shadow-[0_0_40px_-12px_rgba(168,85,247,0.4)]',
    surfaceTint: 'bg-purple-500/10',
    button: 'bg-purple-500 hover:bg-purple-400 text-slate-950',
    bar: 'bg-purple-400',
    ring: 'focus-visible:ring-purple-400',
  },
  cyan: {
    text: 'text-cyan-400',
    border: 'border-cyan-500/40',
    hoverBorder: 'hover:border-cyan-500/50',
    activeCard: 'border-cyan-400/70 bg-cyan-950/35 shadow-[0_0_32px_-8px_rgba(34,211,238,0.45)]',
    glowShadow: 'shadow-[0_0_40px_-12px_rgba(34,211,238,0.4)]',
    surfaceTint: 'bg-cyan-500/10',
    button: 'bg-cyan-400 hover:bg-cyan-300 text-slate-950',
    bar: 'bg-cyan-400',
    ring: 'focus-visible:ring-cyan-400',
  },
};

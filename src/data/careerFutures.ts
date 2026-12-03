import type {PerspectiveId} from './perspectives';

export interface CareerFutureFocusPillar {
  index: string;
  label: string;
  detail: string;
}

export interface CareerFutureOption {
  id: PerspectiveId;
  indexLabel: string;
  role: string;
  accent: 'blue' | 'purple' | 'cyan';
  focusStatement: string;
  mainQuestion: string;
  description: string;
  pathwayExplorations: string[];
  pillars: CareerFutureFocusPillar[];
  selectionTitle: string;
  selectionDescription: string;
  image: string;
  imageAlt: string;
}

export const CAREER_FUTURES: CareerFutureOption[] = [
  {
    id: 'systems-engineer',
    indexLabel: '01',
    role: 'Systems Engineer',
    accent: 'blue',
    focusStatement: 'Build systems that solve complex problems.',
    mainQuestion: 'What if you chose to engineer the systems behind tomorrow?',
    description:
      'In this possible career future, you step into technical architecture, reliability, and operational problem-solving—learning how interconnected components scale under real-world pressure.',
    pathwayExplorations: [
      'Core technical foundations in systems thinking, architecture, and reliability.',
      'Hands-on infrastructure or workflow optimization projects to demonstrate engineering judgment.',
      'Early-career engineering internships, technical competitions, and practical next milestones.',
    ],
    pillars: [
      {
        index: '01',
        label: 'Learn & Upskill',
        detail: 'System architecture, constraints, and tooling',
      },
      {
        index: '02',
        label: 'Build & Showcase',
        detail: 'End-to-end reliability or simulation projects',
      },
      {
        index: '03',
        label: 'Opportunities & Roles',
        detail: 'Engineering hackathons and technical internships',
      },
    ],
    selectionTitle: 'Systems Engineer future selected',
    selectionDescription:
      'Simulate this possible pathway to inspect required skills, likely skill gaps, portfolio projects, opportunities, and an estimated roadmap from where you are today.',
    image: '/src/assets/images/perspective_systems_engineer_1796205389611.webp',
    imageAlt:
      'Futuristic cobalt blue architectural doorway representing a Systems Engineer career pathway',
  },
  {
    id: 'product-designer',
    indexLabel: '02',
    role: 'Product Designer',
    accent: 'purple',
    focusStatement: 'Design products around real human needs.',
    mainQuestion: 'What if you chose to turn problems into better experiences?',
    description:
      'In this possible career future, you explore user research, interaction design, and product clarity—translating messy human pain points into intuitive digital and physical experiences.',
    pathwayExplorations: [
      'Foundations in user research, information architecture, prototyping, and visual craft.',
      'Case-study projects that prove how you diagnose friction and validate design decisions.',
      'Design jams, product hackathons, and entry-level UX/product design internship paths.',
    ],
    pillars: [
      {
        index: '01',
        label: 'Learn & Upskill',
        detail: 'User research, wireframing, and design systems',
      },
      {
        index: '02',
        label: 'Build & Showcase',
        detail: 'Problem-to-prototype product case studies',
      },
      {
        index: '03',
        label: 'Opportunities & Roles',
        detail: 'Design challenges and product design internships',
      },
    ],
    selectionTitle: 'Product Designer future selected',
    selectionDescription:
      'Simulate this possible pathway to explore skill gaps, case-study project ideas, design opportunities, and an estimated roadmap tailored to your starting point.',
    image: '/src/assets/images/perspective_product_designer_1796205392554.webp',
    imageAlt:
      'Illuminated violet purple architectural doorway representing a Product Designer career pathway',
  },
  {
    id: 'data-analyst',
    indexLabel: '03',
    role: 'Data Analyst',
    accent: 'cyan',
    focusStatement: 'Turn data into decisions and insight.',
    mainQuestion: 'What if you chose to turn data into decisions?',
    description:
      'In this possible career future, you explore quantitative reasoning, exploratory analysis, and clear storytelling—helping teams spot patterns, test hypotheses, and make better decisions.',
    pathwayExplorations: [
      'Core fluency in SQL, spreadsheets, Python or R, statistics, and decision framing.',
      'Analytical portfolio projects built around real datasets and clear business recommendations.',
      'Data challenges, analytics competitions, and junior data or product analyst internships.',
    ],
    pillars: [
      {
        index: '01',
        label: 'Learn & Upskill',
        detail: 'SQL, data cleaning, and statistical reasoning',
      },
      {
        index: '02',
        label: 'Build & Showcase',
        detail: 'Decision-focused dataset investigations',
      },
      {
        index: '03',
        label: 'Opportunities & Roles',
        detail: 'Datathons and entry-level analyst internships',
      },
    ],
    selectionTitle: 'Data Analyst future selected',
    selectionDescription:
      'Simulate this possible pathway to examine required analytical skills, skill gaps, dataset project ideas, competitions, and an estimated roadmap.',
    image: '/src/assets/images/perspective_data_analyst_1796205390811.webp',
    imageAlt:
      'Luminous cyan architectural doorway representing a Data Analyst career pathway',
  },
];

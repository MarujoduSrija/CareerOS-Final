import {Type} from '@google/genai';

export const SIMULATION_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reality: {
      type: Type.STRING,
      description: 'The professional lens name, e.g. Systems Engineer.',
    },
    coreBottleneck: {
      type: Type.STRING,
      description:
        'Concise root-cause diagnosis of what is causing the main system failure during the 12:30 PM canteen rush.',
    },
    systemModel: {
      type: Type.ARRAY,
      description:
        '3 to 4 key flow, queue, constraint, or capacity-loss factors identified in the canteen system.',
      items: {
        type: Type.OBJECT,
        properties: {
          factor: {
            type: Type.STRING,
            description: 'Short label for the flow/capacity factor (3-6 words).',
          },
          mechanism: {
            type: Type.STRING,
            description: 'How this factor constrains capacity or forms queues under load.',
          },
        },
        required: ['factor', 'mechanism'],
      },
    },
    simulatedIntervention: {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description: 'Concise name of the primary operational intervention introduced.',
        },
        operationalChange: {
          type: Type.STRING,
          description:
            'Concrete explanation of how queues, stations, or handoffs are restructured operationally.',
        },
      },
      required: ['title', 'operationalChange'],
    },
    projectedOutcome: {
      type: Type.OBJECT,
      properties: {
        estimatedWaitTime: {
          type: Type.STRING,
          description:
            'Explicitly labeled simulation estimate range in minutes vs 22 min baseline (e.g. "~9–12 min (simulation estimate)").',
        },
        estimatedThroughputChange: {
          type: Type.STRING,
          description:
            'Explicitly labeled estimated throughput change (e.g. "~+35–45% peak throughput (projected)").',
        },
        congestionImpact: {
          type: Type.STRING,
          description:
            'How queue length, station starvation/blocking, and spillover are projected to shift.',
        },
      },
      required: ['estimatedWaitTime', 'estimatedThroughputChange', 'congestionImpact'],
    },
    tradeOff: {
      type: Type.OBJECT,
      properties: {
        improves: {
          type: Type.STRING,
          description: 'What this operational intervention improves.',
        },
        potentialDownside: {
          type: Type.STRING,
          description: 'What this intervention potentially makes worse, stresses, or costs.',
        },
      },
      required: ['improves', 'potentialDownside'],
    },
    confidenceAndAssumptions: {
      type: Type.OBJECT,
      properties: {
        disclaimer: {
          type: Type.STRING,
          description:
            'Clear statement that all projected numbers are simulation estimates based on assumptions, not real measured outcomes.',
        },
        assumptions: {
          type: Type.ARRAY,
          items: {type: Type.STRING},
          description: '2 to 3 explicit modeling assumptions underlying the projection.',
        },
      },
      required: ['disclaimer', 'assumptions'],
    },
  },
  required: [
    'reality',
    'coreBottleneck',
    'systemModel',
    'simulatedIntervention',
    'projectedOutcome',
    'tradeOff',
    'confidenceAndAssumptions',
  ],
};

export const CAREER_FUTURE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    careerId: {type: Type.STRING},
    careerTitle: {type: Type.STRING},
    whatIfHeadline: {
      type: Type.STRING,
      description:
        'Uppercase headline such as "WHAT IF I BECAME A SYSTEMS ENGINEER?", "WHAT IF I CHOSE PRODUCT DESIGN?", or "WHAT IF I PURSUED DATA ANALYSIS?".',
    },
    scenarioFraming: {
      type: Type.STRING,
      description:
        'Must be "Simulated Career Future" or "AI-Generated Projection" — never a deterministic prediction.',
    },
    personalizedFitSummary: {
      type: Type.STRING,
      description:
        'Short 1-2 sentence personalized statement using non-predictive language ("Based on your current profile...") explaining why this path may fit.',
    },
    whyThisPath: {
      type: Type.ARRAY,
      description:
        '2 to 4 concise reasoning links connecting actual student inputs dynamically to this career pathway.',
      items: {
        type: Type.OBJECT,
        properties: {
          profileSignal: {
            type: Type.STRING,
            description: 'Specific skill, interest, level, or goal supplied by the student.',
          },
          careerAlignment: {
            type: Type.STRING,
            description: 'How that input maps to real demands of this specific career.',
          },
          conclusion: {
            type: Type.STRING,
            description: 'Concise synthesis of what that means for this simulated pathway.',
          },
        },
        required: ['profileSignal', 'careerAlignment', 'conclusion'],
      },
    },
    currentPosition: {
      type: Type.OBJECT,
      properties: {
        summary: {
          type: Type.STRING,
          description: 'Honest assessment of what the student appears to already bring.',
        },
        existingAssets: {
          type: Type.ARRAY,
          items: {type: Type.STRING},
          description: '2 to 4 transferable skills or starting strengths from their profile.',
        },
      },
      required: ['summary', 'existingAssets'],
    },
    skillGaps: {
      type: Type.ARRAY,
      description: '3 to 4 most important skill gaps the student would need to develop.',
      items: {
        type: Type.OBJECT,
        properties: {
          skill: {type: Type.STRING},
          whyItMatters: {type: Type.STRING},
          priority: {type: Type.STRING, description: 'Core, Important, or Growth'},
        },
        required: ['skill', 'whyItMatters', 'priority'],
      },
    },
    firstProject: {
      type: Type.OBJECT,
      description: 'One realistic, concrete starter project tailored to this career and level.',
      properties: {
        title: {type: Type.STRING},
        description: {type: Type.STRING},
        targetSkills: {type: Type.ARRAY, items: {type: Type.STRING}},
        proofOutcome: {type: Type.STRING},
      },
      required: ['title', 'description', 'targetSkills', 'proofOutcome'],
    },
    learningPath: {
      type: Type.OBJECT,
      description: 'Ordered 3-step sequence of what to learn first, second, and third.',
      properties: {
        first: {
          type: Type.OBJECT,
          properties: {topic: {type: Type.STRING}, reason: {type: Type.STRING}},
          required: ['topic', 'reason'],
        },
        second: {
          type: Type.OBJECT,
          properties: {topic: {type: Type.STRING}, reason: {type: Type.STRING}},
          required: ['topic', 'reason'],
        },
        third: {
          type: Type.OBJECT,
          properties: {topic: {type: Type.STRING}, reason: {type: Type.STRING}},
          required: ['topic', 'reason'],
        },
      },
      required: ['first', 'second', 'third'],
    },
    opportunities: {
      type: Type.ARRAY,
      description:
        '3 realistic opportunity types (hackathons, competitions, open-source, internships, communities) suited to this path—never fabricated live job postings.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: {type: Type.STRING},
          category: {type: Type.STRING},
          fitReason: {type: Type.STRING},
        },
        required: ['title', 'category', 'fitReason'],
      },
    },
    roadmap: {
      type: Type.OBJECT,
      description: 'Estimated 30/60/90-day roadmap calibrated to weekly time budget.',
      properties: {
        next30Days: {
          type: Type.OBJECT,
          properties: {
            focus: {type: Type.STRING},
            concreteActions: {type: Type.ARRAY, items: {type: Type.STRING}},
          },
          required: ['focus', 'concreteActions'],
        },
        next60Days: {
          type: Type.OBJECT,
          properties: {
            focus: {type: Type.STRING},
            concreteActions: {type: Type.ARRAY, items: {type: Type.STRING}},
          },
          required: ['focus', 'concreteActions'],
        },
        next90Days: {
          type: Type.OBJECT,
          properties: {
            focus: {type: Type.STRING},
            concreteActions: {type: Type.ARRAY, items: {type: Type.STRING}},
          },
          required: ['focus', 'concreteActions'],
        },
      },
      required: ['next30Days', 'next60Days', 'next90Days'],
    },
    nextBestAction: {
      type: Type.OBJECT,
      description: 'ONE highly specific immediate action the student can start right now.',
      properties: {
        action: {type: Type.STRING},
        estimatedTime: {type: Type.STRING},
        whyNow: {type: Type.STRING},
      },
      required: ['action', 'estimatedTime', 'whyNow'],
    },
    comparisonSummary: {
      type: Type.OBJECT,
      description: 'Qualitative comparison summary for side-by-side future comparison.',
      properties: {
        careerFit: {type: Type.STRING},
        skillGap: {type: Type.STRING},
        learningEffort: {type: Type.STRING},
        projectDirection: {type: Type.STRING},
        opportunityTypes: {type: Type.STRING},
        shortTermAction: {type: Type.STRING},
        longTermDirection: {type: Type.STRING},
      },
      required: [
        'careerFit',
        'skillGap',
        'learningEffort',
        'projectDirection',
        'opportunityTypes',
        'shortTermAction',
        'longTermDirection',
      ],
    },
    agentContext: {
      type: Type.OBJECT,
      description: 'Structured memory for a future AI Career Agent.',
      properties: {
        primarySkillBottleneck: {type: Type.STRING},
        recommendedNextQuestion: {type: Type.STRING},
        weeklyFocusTheme: {type: Type.STRING},
        readinessSummary: {type: Type.STRING},
      },
      required: [
        'primarySkillBottleneck',
        'recommendedNextQuestion',
        'weeklyFocusTheme',
        'readinessSummary',
      ],
    },
    assumptionsAndDisclaimer: {
      type: Type.OBJECT,
      properties: {
        disclaimer: {
          type: Type.STRING,
          description:
            'Explicit statement that this is an AI-generated simulated career pathway based on current inputs and assumptions—not a prediction or guarantee.',
        },
        assumptions: {
          type: Type.ARRAY,
          items: {type: Type.STRING},
          description: '2 to 3 explicit assumptions underlying the estimated timeline and scope.',
        },
      },
      required: ['disclaimer', 'assumptions'],
    },
  },
  required: [
    'careerId',
    'careerTitle',
    'whatIfHeadline',
    'scenarioFraming',
    'personalizedFitSummary',
    'whyThisPath',
    'currentPosition',
    'skillGaps',
    'firstProject',
    'learningPath',
    'opportunities',
    'roadmap',
    'nextBestAction',
    'comparisonSummary',
    'agentContext',
    'assumptionsAndDisclaimer',
  ],
};

export const DASHBOARD_INSIGHT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    headline: {
      type: Type.STRING,
      description: 'Crisp 1-sentence personalized career clarity headline (max 18 words).',
    },
    insight: {
      type: Type.STRING,
      description:
        '2 practical sentences connecting the student education level, skills, and interests to an actionable next exploration.',
    },
    recommendedFocusRole: {
      type: Type.STRING,
      description: 'Must be one of: systems-engineer, product-designer, data-analyst.',
    },
    nextSuggestedPrompt: {
      type: Type.STRING,
      description: 'A natural question the student could ask the AI Career Mentor next.',
    },
  },
  required: ['headline', 'insight', 'recommendedFocusRole', 'nextSuggestedPrompt'],
};

export const CAREER_MENTOR_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'Direct, helpful, student-friendly guidance answering the student question (2 to 4 crisp sentences, grounded in their profile and simulated pathways).',
    },
    actionItems: {
      type: Type.ARRAY,
      items: {type: Type.STRING},
      description: '2 to 3 concrete, realistic next actions the student can take this week.',
    },
    followUpQuestions: {
      type: Type.ARRAY,
      items: {type: Type.STRING},
      description: '2 short natural follow-up questions the student might ask next.',
    },
  },
  required: ['reply', 'actionItems', 'followUpQuestions'],
};

export function validateCareerSimulationPayload(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  return (
    typeof obj.careerTitle === 'string' &&
    typeof obj.personalizedFitSummary === 'string' &&
    Array.isArray(obj.whyThisPath) &&
    obj.whyThisPath.length >= 2 &&
    typeof obj.currentPosition === 'object' &&
    obj.currentPosition !== null &&
    Array.isArray(obj.skillGaps) &&
    typeof obj.firstProject === 'object' &&
    obj.firstProject !== null &&
    typeof obj.learningPath === 'object' &&
    obj.learningPath !== null &&
    Array.isArray(obj.opportunities) &&
    typeof obj.roadmap === 'object' &&
    obj.roadmap !== null &&
    typeof obj.nextBestAction === 'object' &&
    obj.nextBestAction !== null &&
    typeof obj.comparisonSummary === 'object' &&
    obj.comparisonSummary !== null &&
    typeof obj.agentContext === 'object' &&
    obj.agentContext !== null &&
    typeof obj.assumptionsAndDisclaimer === 'object' &&
    obj.assumptionsAndDisclaimer !== null
  );
}

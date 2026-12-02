import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type PerspectiveId = 'systems-engineer' | 'product-designer' | 'data-analyst';

interface SimulateRequestBody {
  perspectiveId?: PerspectiveId;
  activeInterventions?: string[];
}

const SIMULATION_RESPONSE_SCHEMA = {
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

function buildSystemsEngineerPrompt(activeInterventions: string[]): string {
  const focusContext =
    activeInterventions.length > 0
      ? `The operator currently has these candidate levers toggled ON in the sandbox: ${activeInterventions.join(', ')}. Incorporate how these interact with the system topology.`
      : 'No candidate levers are toggled ON yet; propose the primary systems-level intervention from first principles.';

  return [
    'SCENARIO INPUT:',
    '- Facility: Single college canteen serving approximately 5,000 students.',
    '- Lunch window: 45 minutes (12:30 PM to 1:15 PM).',
    '- Baseline average queue wait: approximately 22 minutes.',
    '- Surge pattern: Lecture halls dismiss together at 12:30 PM, creating an intense arrival spike inside the first few minutes.',
    '',
    'LENS: Systems Engineer',
    focusContext,
    '',
    'TASK:',
    'Model this 12:30 PM canteen bottleneck strictly as a Systems Engineer.',
    '- Identify the core system bottleneck (coupled queues, single-point checkout/menu stalls blocking upstream prep/assembly, arrival rate >> service rate).',
    '- Model 3-4 concrete flow, capacity, constraint, or dependency factors.',
    '- Introduce a concrete operational intervention (decoupling stages, rebalancing counter capacity, redundancy, batching/buffer decoupling).',
    '- Project estimated outcomes clearly framed as simulation estimates (ranges, never presented as real measured facts).',
    '- State an honest operational trade-off (what improves vs. what could degrade such as coordination overhead, staffing load, floor space congestion, or cold-buffer inventory waste).',
    '- Provide explicit assumptions and a clear disclaimer that every projected figure is a simulation estimate.',
  ].join('\n');
}

const GEMINI_MODEL = 'gemini-3.8-flash';
const GEMINI_REQUEST_TIMEOUT_MS = 25_000;

async function generateSimulationWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string,
  responseSchema: object = SIMULATION_RESPONSE_SCHEMA
) {
  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const generationPromise = ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error('Gemini API request timed out (DEADLINE_EXCEEDED).'));
        }, GEMINI_REQUEST_TIMEOUT_MS);
      });

      return await Promise.race([generationPromise, timeoutPromise]);
    } catch (err) {
      lastError = err;
      const message = err instanceof Error ? err.message : String(err);
      const isTransient =
        !message.includes('DEADLINE_EXCEEDED') &&
        (message.includes('503') ||
          message.includes('500') ||
          message.includes('UNAVAILABLE') ||
          message.includes('fetch failed'));
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 650 * attempt));
    } finally {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    }
  }

  throw lastError;
}

function safeParseGeminiJson<T>(rawText: string): T | null {
  const cleaned = rawText
    .replace(/^\uFEFF/, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstObj = cleaned.indexOf('{');
    const lastObj = cleaned.lastIndexOf('}');
    if (firstObj !== -1 && lastObj > firstObj) {
      try {
        return JSON.parse(cleaned.slice(firstObj, lastObj + 1)) as T;
      } catch {
        // Fall through to array check
      }
    }
    const firstArr = cleaned.indexOf('[');
    const lastArr = cleaned.lastIndexOf(']');
    if (firstArr !== -1 && lastArr > firstArr) {
      try {
        return JSON.parse(cleaned.slice(firstArr, lastArr + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function getGeminiErrorResponse(
  error: unknown,
  fallback: string
): {status: number; message: string} {
  const errObj =
    error && typeof error === 'object'
      ? (error as {status?: unknown; code?: unknown})
      : null;
  let parsedCode: number | undefined =
    typeof errObj?.status === 'number'
      ? errObj.status
      : typeof errObj?.code === 'number'
        ? errObj.code
        : undefined;

  const raw = error instanceof Error ? error.message : String(error ?? '');
  let extracted = raw;
  let apiStatusText = '';

  const trimmedRaw = raw.trim();
  const jsonCandidate = trimmedRaw.startsWith('{')
    ? trimmedRaw
    : trimmedRaw.includes('{')
      ? trimmedRaw.slice(trimmedRaw.indexOf('{'))
      : '';

  if (jsonCandidate) {
    try {
      const parsed = JSON.parse(jsonCandidate) as {
        error?: {code?: number; status?: string; message?: string};
      };
      if (parsed?.error?.message) {
        extracted = parsed.error.message;
      }
      if (typeof parsed?.error?.status === 'string') {
        apiStatusText = parsed.error.status;
      }
      if (typeof parsed?.error?.code === 'number') {
        parsedCode = parsed.error.code;
      }
    } catch {
      // Ignore non-JSON error messages
    }
  }

  const upperStatus = apiStatusText.toUpperCase();
  const upper = `${upperStatus} ${extracted} ${raw}`.toUpperCase();

  if (
    parsedCode === 404 ||
    upperStatus === 'NOT_FOUND' ||
    upper.includes('NOT_FOUND') ||
    (upper.includes('MODEL') &&
      (upper.includes('NOT FOUND') ||
        upper.includes('UNSUPPORTED') ||
        upper.includes('DOES NOT EXIST') ||
        upper.includes('INVALID MODEL') ||
        upper.includes('NO LONGER AVAILABLE') ||
        upper.includes('NOT SUPPORTED FOR GENERATECONTENT')))
  ) {
    return {
      status: 404,
      message: `The configured Gemini AI model is invalid or unsupported (${extracted || 'model not found'}). Please verify the model identifier.`,
    };
  }

  if (
    parsedCode === 429 ||
    upperStatus === 'RESOURCE_EXHAUSTED' ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('QUOTA EXCEEDED') ||
    upper.includes('QUOTA') ||
    upper.includes('RATE LIMIT') ||
    upper.includes('429')
  ) {
    return {
      status: 429,
      message:
        'Live AI generation is temporarily unavailable because the Gemini API quota limit was reached. Please try again shortly.',
    };
  }

  if (
    parsedCode === 401 ||
    parsedCode === 403 ||
    upperStatus === 'PERMISSION_DENIED' ||
    upperStatus === 'UNAUTHENTICATED' ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('UNAUTHENTICATED') ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID') ||
    upper.includes('INVALID API KEY') ||
    upper.includes('API KEY EXPIRED') ||
    (upper.includes('API_KEY') && upper.includes('INVALID'))
  ) {
    return {
      status: 403,
      message:
        'The configured Gemini API key was rejected or is invalid. Please verify your GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  if (
    parsedCode === 504 ||
    upperStatus === 'DEADLINE_EXCEEDED' ||
    upper.includes('DEADLINE_EXCEEDED') ||
    upper.includes('TIMED OUT') ||
    upper.includes('TIMEOUT')
  ) {
    return {
      status: 504,
      message: 'The Gemini AI request timed out before completing. Please try again.',
    };
  }

  if (
    parsedCode === 503 ||
    upperStatus === 'UNAVAILABLE' ||
    upper.includes('503') ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('OVERLOADED')
  ) {
    return {
      status: 503,
      message:
        'The Gemini service is temporarily busy. Please wait a moment and try again.',
    };
  }

  if (parsedCode === 400 || upperStatus === 'INVALID_ARGUMENT') {
    return {
      status: 400,
      message: extracted || fallback,
    };
  }

  return {
    status: 500,
    message: extracted || fallback,
  };
}

async function createServer() {
  const app = express();
  // Diagnostic logging for /api requests (method, URL, matched route, status, Content-Type; no secrets or profile PII)
  app.use('/api', (req, res, next) => {
    res.locals.matchedRoute = 'unmatched';
    res.on('finish', () => {
      const contentType = res.getHeader('content-type') ?? 'unset';
      console.info(
        `[API] ${req.method} ${req.originalUrl} -> route=${String(res.locals.matchedRoute)} status=${res.statusCode} content-type=${String(contentType)}`
      );
    });
    next();
  });

  app.use(express.json());

  app.post('/api/simulate-reality', async (req, res) => {
    res.locals.matchedRoute = 'POST /api/simulate-reality';
    const body = (req.body ?? {}) as SimulateRequestBody;
    const perspectiveId = body.perspectiveId;

    if (
      perspectiveId !== 'systems-engineer' &&
      perspectiveId !== 'product-designer' &&
      perspectiveId !== 'data-analyst'
    ) {
      res.status(400).json({error: 'Invalid perspectiveId provided.'});
      return;
    }

    if (perspectiveId !== 'systems-engineer') {
      res.status(400).json({
        error: `Live AI reality simulation is currently configured for the Systems Engineer lens.`,
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to run the AI simulation.',
      });
      return;
    }

    const activeInterventions = Array.isArray(body.activeInterventions)
      ? body.activeInterventions.filter((item): item is string => typeof item === 'string').slice(0, 6)
      : [];

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction =
        'You are the simulation engine for CareerOS – Parallel Career Reality Simulator. ' +
        'Reason strictly from the requested professional discipline (Systems Engineering). ' +
        'Keep every field crisp, analytical, and concrete (2-3 sentences max per field, no generic fluff). ' +
        'All numbers you output for wait time or throughput MUST be explicitly presented as approximate simulation estimates or projections based on modeling assumptions, never as real-world measured facts.';

      const prompt = buildSystemsEngineerPrompt(activeInterventions);
      const response = await generateSimulationWithRetry(ai, prompt, systemInstruction);
      const rawText = (response.text ?? '').trim();

      if (!rawText) {
        res.status(502).json({error: 'The AI model returned an empty simulation response.'});
        return;
      }

      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);
      if (!parsed) {
        res.status(502).json({
          error: 'The AI simulation returned malformed JSON. Please retry.',
        });
        return;
      }
      res.json({
        perspectiveId,
        generatedAt: new Date().toISOString(),
        simulation: parsed,
      });
    } catch (error) {
      const {status, message} = getGeminiErrorResponse(
        error,
        'Simulation request failed.'
      );
      console.error('[/api/simulate-reality] Error:', error);
      res
        .status(status)
        .type('application/json')
        .json({
          error: message,
          ...(status === 429 ? {code: 'QUOTA_EXHAUSTED'} : {}),
        });
    }
  });

  const CAREER_FUTURE_RESPONSE_SCHEMA = {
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

  function validateCareerSimulationPayload(data: unknown): boolean {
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

  app.post('/api/simulate-career-future', async (req, res) => {
    res.locals.matchedRoute = 'POST /api/simulate-career-future';
    const body = (req.body ?? {}) as {
      careerId?: PerspectiveId;
      profile?: {
        level?: string;
        skills?: string[];
        interests?: string[];
        careerGoal?: string;
        weeklyHours?: string;
      };
    };

    const careerSpecs: Record<
      PerspectiveId,
      {
        title: string;
        headline: string;
        lensFocus: string;
      }
    > = {
      'systems-engineer': {
        title: 'Systems Engineer',
        headline: 'WHAT IF I BECAME A SYSTEMS ENGINEER?',
        lensFocus:
          'Focus deeply on systems thinking, programming, architecture, debugging, infrastructure, reliability, scalability, and concrete technical engineering projects.',
      },
      'product-designer': {
        title: 'Product Designer',
        headline: 'WHAT IF I CHOSE PRODUCT DESIGN?',
        lensFocus:
          'Focus deeply on user research, UX thinking, wireframing/prototyping, interaction design, product thinking, usability testing, and portfolio case-study projects.',
      },
      'data-analyst': {
        title: 'Data Analyst',
        headline: 'WHAT IF I PURSUED DATA ANALYSIS?',
        lensFocus:
          'Focus deeply on analytical thinking, spreadsheets/SQL, statistics, data cleaning, visualization, data storytelling, and decision-oriented analytical projects.',
      },
    };

    const careerId = body.careerId;
    if (!careerId || !(careerId in careerSpecs)) {
      res.status(400).json({error: 'Invalid careerId provided.'});
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to simulate this career future.',
      });
      return;
    }

    const spec = careerSpecs[careerId];
    const rawProfile = body.profile ?? {};

    const level =
      rawProfile.level === 'Beginner' ||
      rawProfile.level === 'Intermediate' ||
      rawProfile.level === 'Advanced'
        ? rawProfile.level
        : 'Beginner';

    const weeklyHours =
      rawProfile.weeklyHours === '3–5 hrs' ||
      rawProfile.weeklyHours === '5–10 hrs' ||
      rawProfile.weeklyHours === '10+ hrs'
        ? rawProfile.weeklyHours
        : '5–10 hrs';

    const skills = Array.isArray(rawProfile.skills)
      ? rawProfile.skills
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s) => s.trim().slice(0, 60))
          .slice(0, 12)
      : [];

    const interests = Array.isArray(rawProfile.interests)
      ? rawProfile.interests
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s) => s.trim().slice(0, 80))
          .slice(0, 10)
      : [];

    const careerGoal =
      typeof rawProfile.careerGoal === 'string' && rawProfile.careerGoal.trim()
        ? rawProfile.careerGoal.trim().slice(0, 260)
        : 'Explore whether this career direction fits and identify realistic next steps';

    const prompt = [
      `SELECTED CAREER FUTURE: ${spec.title} (careerId: "${careerId}")`,
      `HEADLINE TO USE: "${spec.headline}"`,
      `CAREER LENS DIRECTIVE: ${spec.lensFocus}`,
      '',
      'STUDENT PROFILE INPUTS (use these exact inputs dynamically—do NOT invent unstated personal background):',
      `- Current level: ${level}`,
      `- Current skills: ${skills.length > 0 ? skills.join(', ') : 'None listed yet (starting from scratch)'}`,
      `- Interests: ${interests.length > 0 ? interests.join(', ') : 'Exploring general interests'}`,
      `- Career goal: ${careerGoal}`,
      `- Time available per week: ${weeklyHours}`,
      '',
      'SIMULATION REQUIREMENTS:',
      '1. Set careerId exactly to "' + careerId + '", careerTitle to "' + spec.title + '", and whatIfHeadline to "' + spec.headline + '".',
      '2. Make WHY THIS PATH? explicitly reference the student’s actual skills, interests, level, or goal.',
      '3. Calibrate FIRST PROJECT, LEARNING PATH (1st/2nd/3rd), and NEXT 30 / 60 / 90 DAYS roadmap specifically to their "' + level + '" level and "' + weeklyHours + '" weekly capacity.',
      '4. Do NOT fabricate salary numbers, hiring percentages, live job postings, or guaranteed outcomes.',
      '5. Use decision-support language: "Based on your current profile...", "This simulated pathway suggests...", "One possible route...", "Estimated skill progression...". Never say "You will become" or "You are guaranteed".',
    ].join('\n');

    const systemInstruction =
      'You are Your AI Career Agent inside CareerOS – Parallel Career Reality Simulator (AI-Powered Career OS). ' +
      'Produce deeply differentiated, practical, non-generic career simulations tailored to the selected career discipline and exact student profile. ' +
      'All timelines and projections must be framed strictly as estimates based on inputs and assumptions, never predictions.';

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await generateSimulationWithRetry(
        ai,
        prompt,
        systemInstruction,
        CAREER_FUTURE_RESPONSE_SCHEMA
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({error: 'The AI model returned an empty career simulation.'});
        return;
      }

      const parsed = safeParseGeminiJson<unknown>(rawText);
      if (!parsed || !validateCareerSimulationPayload(parsed)) {
        res.status(502).json({
          error: 'The AI response did not match the expected simulation structure. Please retry.',
        });
        return;
      }

      res.json({
        careerId,
        generatedAt: new Date().toISOString(),
        simulation: parsed,
      });
    } catch (error) {
      const {status, message} = getGeminiErrorResponse(
        error,
        'Career simulation request failed.'
      );
      console.error('[/api/simulate-career-future] Error:', error);
      res
        .status(status)
        .type('application/json')
        .json({
          error: message,
          ...(status === 429 ? {code: 'QUOTA_EXHAUSTED'} : {}),
        });
    }
  });

  const DASHBOARD_INSIGHT_SCHEMA = {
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

  app.post('/api/dashboard-insight', async (req, res) => {
    res.locals.matchedRoute = 'POST /api/dashboard-insight';
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to generate personalized CareerOS insights.',
      });
      return;
    }

    const body = (req.body ?? {}) as {
      profile?: {
        studentName?: string;
        educationStage?: string;
        level?: string;
        skills?: string[];
        interests?: string[];
        careerGoal?: string;
        weeklyHours?: string;
      };
      activeCareerId?: string;
      simulatedCareerIds?: string[];
    };

    const rawProfile = body.profile ?? {};
    const educationStage =
      typeof rawProfile.educationStage === 'string' && rawProfile.educationStage.trim()
        ? rawProfile.educationStage.trim().slice(0, 60)
        : 'Undergraduate';
    const level =
      rawProfile.level === 'Beginner' ||
      rawProfile.level === 'Intermediate' ||
      rawProfile.level === 'Advanced'
        ? rawProfile.level
        : 'Beginner';
    const weeklyHours =
      typeof rawProfile.weeklyHours === 'string' && rawProfile.weeklyHours.trim()
        ? rawProfile.weeklyHours.trim().slice(0, 30)
        : '5–10 hrs';
    const skills = Array.isArray(rawProfile.skills)
      ? rawProfile.skills
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s) => s.trim().slice(0, 60))
          .slice(0, 12)
      : [];
    const interests = Array.isArray(rawProfile.interests)
      ? rawProfile.interests
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s) => s.trim().slice(0, 80))
          .slice(0, 10)
      : [];
    const careerGoal =
      typeof rawProfile.careerGoal === 'string' && rawProfile.careerGoal.trim()
        ? rawProfile.careerGoal.trim().slice(0, 240)
        : 'Clarify which career direction fits best and pick a concrete next step';
    const activeCareerId =
      body.activeCareerId === 'systems-engineer' ||
      body.activeCareerId === 'product-designer' ||
      body.activeCareerId === 'data-analyst'
        ? body.activeCareerId
        : 'systems-engineer';
    const simulatedCareerIds = Array.isArray(body.simulatedCareerIds)
      ? body.simulatedCareerIds
          .filter(
            (id): id is PerspectiveId =>
              id === 'systems-engineer' || id === 'product-designer' || id === 'data-analyst'
          )
          .slice(0, 3)
      : [];

    const prompt = [
      'STUDENT DASHBOARD CONTEXT:',
      `- Education stage: ${educationStage}`,
      `- Skill level: ${level}`,
      `- Weekly study time: ${weeklyHours}`,
      `- Current skills: ${skills.length > 0 ? skills.join(', ') : 'Exploring foundational skills'}`,
      `- Selected career interests: ${interests.length > 0 ? interests.join(', ') : 'Open to Systems Engineer, Product Designer, or Data Analyst'}`,
      `- Career goal: ${careerGoal}`,
      `- Current focus pathway: ${activeCareerId}`,
      `- Futures already simulated: ${simulatedCareerIds.length > 0 ? simulatedCareerIds.join(', ') : 'None yet'}`,
      '',
      'Generate a concise, motivating, honest personalized insight for their CareerOS Welcome panel.',
      'recommendedFocusRole MUST be strictly one of: "systems-engineer", "product-designer", or "data-analyst".',
      'Do not fabricate job postings, URLs, salaries, or guaranteed outcomes.',
    ].join('\n');

    const systemInstruction =
      'You are the CareerOS Student Dashboard intelligence engine ("From career confusion to career clarity."). ' +
      'Provide crisp, grounded, non-generic guidance tailored strictly to the student profile inputs provided.';

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await generateSimulationWithRetry(
        ai,
        prompt,
        systemInstruction,
        DASHBOARD_INSIGHT_SCHEMA
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({error: 'The AI model returned an empty dashboard insight.'});
        return;
      }

      const parsed = safeParseGeminiJson<{
        headline?: string;
        insight?: string;
        recommendedFocusRole?: string;
        nextSuggestedPrompt?: string;
      }>(rawText);
      if (!parsed) {
        res.status(502).json({error: 'The AI insight response could not be parsed. Please retry.'});
        return;
      }

      const validRole: PerspectiveId =
        parsed.recommendedFocusRole === 'product-designer' ||
        parsed.recommendedFocusRole === 'data-analyst' ||
        parsed.recommendedFocusRole === 'systems-engineer'
          ? parsed.recommendedFocusRole
          : activeCareerId;

      res.json({
        headline:
          typeof parsed.headline === 'string' && parsed.headline.trim()
            ? parsed.headline.trim()
            : 'Focus on one concrete career experiment this week.',
        insight:
          typeof parsed.insight === 'string' && parsed.insight.trim()
            ? parsed.insight.trim()
            : 'Compare your top two career pathways inside the Parallel Reality Simulator to identify which starter project fits your schedule best.',
        recommendedFocusRole: validRole,
        nextSuggestedPrompt:
          typeof parsed.nextSuggestedPrompt === 'string' && parsed.nextSuggestedPrompt.trim()
            ? parsed.nextSuggestedPrompt.trim()
            : 'Which first project should I build next based on my current skills?',
        generatedAt: new Date().toISOString(),
      });
    } catch (error) {
      const {status, message} = getGeminiErrorResponse(
        error,
        'Failed to generate dashboard insight.'
      );
      console.error('[/api/dashboard-insight] Error:', error);
      res
        .status(status)
        .type('application/json')
        .json({
          error: message,
          ...(status === 429 ? {code: 'QUOTA_EXHAUSTED'} : {}),
        });
    }
  });

  const CAREER_MENTOR_SCHEMA = {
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

  app.post('/api/career-mentor', async (req, res) => {
    res.locals.matchedRoute = 'POST /api/career-mentor';
    try {
      const body = (req.body ?? {}) as {
        question?: string;
        history?: Array<{role?: string; text?: string}>;
        profile?: {
          studentName?: string;
          educationStage?: string;
          level?: string;
          skills?: string[];
          interests?: string[];
          careerGoal?: string;
          weeklyHours?: string;
        };
        activeCareerId?: string;
        workspaceContext?: {
          selectedProjectTitle?: string;
          headline?: string;
        };
        simulatedSummary?: Array<{
          careerTitle?: string;
          topGap?: string;
          firstProject?: string;
          nextAction?: string;
        }>;
      };

      const question =
        typeof body.question === 'string' ? body.question.trim().slice(0, 1000) : '';
      if (!question) {
        res.status(400).json({error: 'Please enter a career question for the AI Mentor.'});
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to chat with the AI Career Mentor.',
        });
        return;
      }

      const rawProfile = body.profile ?? {};
      const educationStage =
        typeof rawProfile.educationStage === 'string' && rawProfile.educationStage.trim()
          ? rawProfile.educationStage.trim().slice(0, 60)
          : 'Undergraduate';
      const level =
        rawProfile.level === 'Beginner' ||
        rawProfile.level === 'Intermediate' ||
        rawProfile.level === 'Advanced'
          ? rawProfile.level
          : 'Beginner';
      const weeklyHours =
        typeof rawProfile.weeklyHours === 'string' && rawProfile.weeklyHours.trim()
          ? rawProfile.weeklyHours.trim().slice(0, 30)
          : '5–10 hrs';
      const skills = Array.isArray(rawProfile.skills)
        ? rawProfile.skills
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .map((s) => s.trim().slice(0, 60))
            .slice(0, 12)
        : [];
      const interests = Array.isArray(rawProfile.interests)
        ? rawProfile.interests
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .map((s) => s.trim().slice(0, 80))
            .slice(0, 10)
        : [];
      const careerGoal =
        typeof rawProfile.careerGoal === 'string' && rawProfile.careerGoal.trim()
          ? rawProfile.careerGoal.trim().slice(0, 240)
          : 'Explore career paths and build practical readiness';

      const selectedProjectTitle =
        typeof body.workspaceContext?.selectedProjectTitle === 'string' &&
        body.workspaceContext.selectedProjectTitle.trim()
          ? body.workspaceContext.selectedProjectTitle.trim().slice(0, 120)
          : '';
      const professionalHeadline =
        typeof body.workspaceContext?.headline === 'string' &&
        body.workspaceContext.headline.trim()
          ? body.workspaceContext.headline.trim().slice(0, 160)
          : '';

      const historyLines = Array.isArray(body.history)
        ? body.history
            .slice(-6)
            .filter(
              (m): m is {role: string; text: string} =>
                Boolean(m && typeof m.text === 'string' && m.text.trim())
            )
            .map((m) => `${m.role === 'mentor' ? 'Mentor' : 'Student'}: ${m.text.trim().slice(0, 400)}`)
        : [];

      const simLines = Array.isArray(body.simulatedSummary)
        ? body.simulatedSummary
            .slice(0, 3)
            .filter((s) => s && typeof s.careerTitle === 'string')
            .map(
              (s) =>
                `- ${s.careerTitle}: Top Gap=${s.topGap ?? 'N/A'} | Starter Project=${s.firstProject ?? 'N/A'} | Next Action=${s.nextAction ?? 'N/A'}`
            )
        : [];

      const prompt = [
        'STUDENT PROFILE:',
        `- Education stage: ${educationStage}`,
        `- Experience level: ${level}`,
        `- Weekly time budget: ${weeklyHours}`,
        `- Current skills: ${skills.length > 0 ? skills.join(', ') : 'None specified yet'}`,
        `- Interests: ${interests.length > 0 ? interests.join(', ') : 'Exploring'}`,
        `- Career goal: ${careerGoal}`,
        `- Active career focus: ${typeof body.activeCareerId === 'string' ? body.activeCareerId : 'systems-engineer'}`,
        ...(selectedProjectTitle ? [`- Selected Build & Showcase project: ${selectedProjectTitle}`] : []),
        ...(professionalHeadline ? [`- Professional headline: ${professionalHeadline}`] : []),
        ...(simLines.length > 0 ? ['', 'SIMULATED FUTURES CONTEXT:', ...simLines] : []),
        ...(historyLines.length > 0 ? ['', 'RECENT CONVERSATION:', ...historyLines] : []),
        '',
        `CURRENT STUDENT QUESTION: ${question}`,
        '',
        'Provide practical, tailored mentorship grounded in their profile. Do NOT invent live job URLs, fake companies, or guaranteed hiring outcomes.',
      ].join('\n');

      const systemInstruction =
        'You are the AI Career Mentor inside CareerOS ("From career confusion to career clarity."). ' +
        'Help students evaluate career decisions, skills, starter projects, learning priorities, and internship readiness honestly and clearly. ' +
        'Never invent external application URLs, live job postings, or guaranteed salaries.';

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await generateSimulationWithRetry(
        ai,
        prompt,
        systemInstruction,
        CAREER_MENTOR_SCHEMA
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({error: 'The AI Career Mentor returned an empty response.'});
        return;
      }

      const rawParsed = safeParseGeminiJson<unknown>(rawText);

      const extractMentorPayload = (
        value: unknown
      ): {
        reply?: string;
        actionItems?: string[];
        followUpQuestions?: string[];
      } | null => {
        if (!value) return null;
        if (Array.isArray(value)) {
          return value.length > 0 ? extractMentorPayload(value[0]) : null;
        }
        if (typeof value !== 'object') return null;

        const record = value as Record<string, unknown>;
        const nested =
          (record.data && typeof record.data === 'object' ? record.data : null) ??
          (record.result && typeof record.result === 'object' ? record.result : null) ??
          (record.response && typeof record.response === 'object' ? record.response : null);
        if (nested) {
          const unwrapped = extractMentorPayload(nested);
          if (unwrapped) return unwrapped;
        }

        const candidateReply =
          typeof record.reply === 'string'
            ? record.reply
            : typeof record.answer === 'string'
              ? record.answer
              : typeof record.response === 'string'
                ? record.response
                : typeof record.message === 'string'
                  ? record.message
                  : typeof record.text === 'string'
                    ? record.text
                    : undefined;

        const toStringList = (input: unknown): string[] =>
          Array.isArray(input)
            ? input
                .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
                .map((item) => item.trim())
                .slice(0, 3)
            : [];

        return {
          reply: candidateReply,
          actionItems: toStringList(record.actionItems ?? record.actions),
          followUpQuestions: toStringList(record.followUpQuestions ?? record.followUps),
        };
      };

      const parsed = extractMentorPayload(rawParsed);
      const looksLikeBrokenJson =
        rawText.startsWith('{') || rawText.startsWith('[') || rawText.startsWith('<');

      if (!parsed && looksLikeBrokenJson) {
        res.status(502).json({
          error: 'The AI Career Mentor returned an unexpected format. Please retry.',
        });
        return;
      }

      const replyText =
        parsed && typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : !parsed && !looksLikeBrokenJson
            ? rawText
            : 'Let us break your next step down into one manageable milestone this week.';

      res.status(200).type('application/json').json({
        reply: replyText,
        actionItems: parsed?.actionItems ?? [],
        followUpQuestions: parsed?.followUpQuestions ?? [],
        generatedAt: new Date().toISOString(),
      });
    } catch (error) {
      const {status, message} = getGeminiErrorResponse(
        error,
        'AI Career Mentor request failed.'
      );
      console.error('[/api/career-mentor] Error:', error);
      res
        .status(status)
        .type('application/json')
        .json({
          error: message,
          ...(status === 429 ? {code: 'QUOTA_EXHAUSTED'} : {}),
        });
    }
  });

  app.all('/api/career-mentor', (req, res) => {
    res.locals.matchedRoute = 'ALL /api/career-mentor (405)';
    res.status(405).type('application/json').json({
      error: `Method ${req.method} not allowed for /api/career-mentor. Use POST.`,
    });
  });

  app.use('/api', (req, res) => {
    res.locals.matchedRoute = 'API_404_FALLBACK';
    res.status(404).type('application/json').json({
      error: `API endpoint not found or method not supported: ${req.method} ${req.originalUrl}`,
    });
  });

  app.use(
    '/api',
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      res.locals.matchedRoute = 'API_ERROR_HANDLER';
      const status =
        err &&
        typeof err === 'object' &&
        'status' in err &&
        typeof (err as {status?: unknown}).status === 'number'
          ? (err as {status: number}).status
          : 500;
      const message =
        err instanceof Error ? err.message : 'Unexpected API server error.';
      res.status(status).type('application/json').json({error: message});
    }
  );

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

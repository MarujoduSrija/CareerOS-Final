import type {GoogleGenAI} from '@google/genai';
import request from 'supertest';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {createApiApp} from '../../server/app';
import {buildDemoCareerSimulation} from '../../src/data/careerSimulatorDemo';
import {createEmptyStudentProfile} from '../../src/data/careerOsArchitecture';

function createMockGeminiFactory(
  implementation: (args: {
    model: string;
    contents: string;
    config?: Record<string, unknown>;
  }) => Promise<{text: string}>
) {
  const generateContent = vi.fn(implementation);
  const factory = vi.fn((_apiKey: string) => ({
    models: {
      generateContent,
    },
  })) as unknown as (apiKey: string) => GoogleGenAI;

  return {factory, generateContent};
}

describe('Backend API integration tests (/api/*)', () => {
  const originalKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    process.env.GEMINI_API_KEY = 'test-gemini-api-key';
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalKey;
    }
    vi.restoreAllMocks();
  });

  describe('Security headers, method guards, and error boundaries', () => {
    it('sets security headers, omits x-powered-by, and returns JSON 404 on unknown API routes', async () => {
      const {factory} = createMockGeminiFactory(async () => ({text: '{}'}));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app).get('/api/unknown-route');
      expect(res.status).toBe(404);
      expect(res.headers['content-type']).toContain('application/json');
      expect(res.headers['x-powered-by']).toBeUndefined();
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(res.headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()');
      expect(res.body.error).toContain('API endpoint not found');
    });

    it('returns clean JSON 400 when request body contains malformed JSON', async () => {
      const {factory} = createMockGeminiFactory(async () => ({text: '{}'}));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app)
        .post('/api/career-mentor')
        .set('Content-Type', 'application/json')
        .send('{"question": invalid json');

      expect(res.status).toBe(400);
      expect(res.headers['content-type']).toContain('application/json');
      expect(res.body.error).toBe('Invalid JSON request body.');
    });
  });

  describe('POST /api/career-mentor', () => {
    it('returns 200 structured mentor reply grounded in profile and workspace context', async () => {
      const {factory, generateContent} = createMockGeminiFactory(async () => ({
        text: JSON.stringify({
          reply: 'Start with a rate-limited Express service this week.',
          actionItems: ['Write 3 API endpoints', 'Add input validation tests'],
          followUpQuestions: ['How should I document trade-offs?'],
        }),
      }));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app)
        .post('/api/career-mentor')
        .send({
          question: 'What project should I build first?',
          activeCareerId: 'systems-engineer',
          profile: {
            level: 'Beginner',
            weeklyHours: '5–10 hrs',
            skills: ['Python', 'Git'],
            interests: ['Building systems & software'],
            careerGoal: 'Backend engineering internship',
          },
          workspaceContext: {
            selectedProjectTitle: 'Resilient Rate-Limited API',
          },
        });

      expect(res.status).toBe(200);
      expect(res.body.reply).toBe('Start with a rate-limited Express service this week.');
      expect(res.body.actionItems).toHaveLength(2);
      expect(res.body.followUpQuestions).toHaveLength(1);
      expect(typeof res.body.generatedAt).toBe('string');
      expect(generateContent).toHaveBeenCalledTimes(1);
    });

    it('rejects empty or whitespace-only question with HTTP 400', async () => {
      const {factory, generateContent} = createMockGeminiFactory(async () => ({text: '{}'}));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app).post('/api/career-mentor').send({question: '   '});
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('enter a career question');
      expect(generateContent).not.toHaveBeenCalled();
    });

    it('returns 405 Method Not Allowed on GET /api/career-mentor', async () => {
      const {factory} = createMockGeminiFactory(async () => ({text: '{}'}));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app).get('/api/career-mentor');
      expect(res.status).toBe(405);
      expect(res.body.error).toContain('Use POST');
    });

    it('returns 503 MISSING_API_KEY when GEMINI_API_KEY is unset or placeholder', async () => {
      delete process.env.GEMINI_API_KEY;
      const {factory} = createMockGeminiFactory(async () => ({text: '{}'}));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app)
        .post('/api/career-mentor')
        .send({question: 'How should I start learning SQL?'});

      expect(res.status).toBe(503);
      expect(res.body.code).toBe('MISSING_API_KEY');
      expect(res.body.error).toContain('GEMINI_API_KEY');
    });

    it('maps Gemini quota 429 and invalid API key 403 errors properly', async () => {
      const {factory: quotaFactory} = createMockGeminiFactory(async () => {
        throw new Error('429 RESOURCE_EXHAUSTED quota limit reached');
      });
      const quotaApp = createApiApp({
        geminiClientFactory: quotaFactory,
        enableRequestLogging: false,
      });

      const quotaRes = await request(quotaApp)
        .post('/api/career-mentor')
        .send({question: 'What next?'});
      expect(quotaRes.status).toBe(429);
      expect(quotaRes.body.code).toBe('QUOTA_EXHAUSTED');

      const {factory: keyFactory} = createMockGeminiFactory(async () => {
        throw new Error('PERMISSION_DENIED: API key not valid');
      });
      const keyApp = createApiApp({
        geminiClientFactory: keyFactory,
        enableRequestLogging: false,
      });

      const keyRes = await request(keyApp)
        .post('/api/career-mentor')
        .send({question: 'What next?'});
      expect(keyRes.status).toBe(403);
      expect(keyRes.body.error).toContain('GEMINI_API_KEY');
    });

    it('returns 502 when Gemini returns malformed JSON object or empty text', async () => {
      const {factory: emptyFactory} = createMockGeminiFactory(async () => ({text: '   '}));
      const emptyApp = createApiApp({
        geminiClientFactory: emptyFactory,
        enableRequestLogging: false,
      });
      const emptyRes = await request(emptyApp)
        .post('/api/career-mentor')
        .send({question: 'What should I study?'});
      expect(emptyRes.status).toBe(502);

      const {factory: brokenFactory} = createMockGeminiFactory(async () => ({
        text: '{"reply": unclosed',
      }));
      const brokenApp = createApiApp({
        geminiClientFactory: brokenFactory,
        enableRequestLogging: false,
      });
      const brokenRes = await request(brokenApp)
        .post('/api/career-mentor')
        .send({question: 'What should I study?'});
      expect(brokenRes.status).toBe(502);
    });
  });

  describe('POST /api/simulate-career-future', () => {
    it('returns 200 and valid career simulation payload for supported careerId', async () => {
      const sampleSim = buildDemoCareerSimulation('product-designer', {
        ...createEmptyStudentProfile(),
        skills: ['Figma'],
        careerGoal: 'Design mobile flows',
      });
      const {factory} = createMockGeminiFactory(async () => ({
        text: JSON.stringify(sampleSim),
      }));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app)
        .post('/api/simulate-career-future')
        .send({
          careerId: 'product-designer',
          profile: {
            level: 'Beginner',
            weeklyHours: '5–10 hrs',
            skills: ['Figma'],
            interests: ['Designing user experiences'],
            careerGoal: 'Design mobile flows',
          },
        });

      expect(res.status).toBe(200);
      expect(res.body.careerId).toBe('product-designer');
      expect(res.body.simulation.careerTitle).toBe('Product Designer');
      expect(res.body.simulation.skillGaps.length).toBeGreaterThan(0);
    });

    it('returns 400 for invalid careerId and 502 for incomplete simulation payload', async () => {
      const {factory} = createMockGeminiFactory(async () => ({
        text: JSON.stringify({careerTitle: 'Incomplete'}),
      }));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const badIdRes = await request(app)
        .post('/api/simulate-career-future')
        .send({careerId: 'invalid-role'});
      expect(badIdRes.status).toBe(400);

      const incompleteRes = await request(app)
        .post('/api/simulate-career-future')
        .send({careerId: 'data-analyst'});
      expect(incompleteRes.status).toBe(502);
    });

    it('maps timeout errors to HTTP 504', async () => {
      const {factory} = createMockGeminiFactory(async () => {
        throw new Error('Gemini API request timed out (DEADLINE_EXCEEDED).');
      });
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app)
        .post('/api/simulate-career-future')
        .send({careerId: 'systems-engineer'});
      expect(res.status).toBe(504);
      expect(res.body.error).toContain('timed out');
    });

    it('returns 503 MISSING_API_KEY when GEMINI_API_KEY is unset and retries transient 503 failures', async () => {
      delete process.env.GEMINI_API_KEY;
      const {factory: unusedFactory} = createMockGeminiFactory(async () => ({text: '{}'}));
      const noKeyApp = createApiApp({geminiClientFactory: unusedFactory, enableRequestLogging: false});

      const missingRes = await request(noKeyApp)
        .post('/api/simulate-career-future')
        .send({careerId: 'data-analyst'});
      expect(missingRes.status).toBe(503);
      expect(missingRes.body.code).toBe('MISSING_API_KEY');

      process.env.GEMINI_API_KEY = 'test-gemini-api-key';
      const sampleSim = buildDemoCareerSimulation('data-analyst', createEmptyStudentProfile());
      let attempt = 0;
      const {factory: retryFactory, generateContent} = createMockGeminiFactory(async () => {
        attempt += 1;
        if (attempt === 1) {
          throw new Error('503 UNAVAILABLE temporary glitch');
        }
        return {text: JSON.stringify(sampleSim)};
      });
      const retryApp = createApiApp({geminiClientFactory: retryFactory, enableRequestLogging: false});

      const retryRes = await request(retryApp)
        .post('/api/simulate-career-future')
        .send({careerId: 'data-analyst'});
      expect(retryRes.status).toBe(200);
      expect(generateContent).toHaveBeenCalledTimes(2);
    });

    it('rejects oversized JSON payloads above 100kb cleanly with HTTP 413', async () => {
      const {factory} = createMockGeminiFactory(async () => ({text: '{}'}));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const oversizedRes = await request(app)
        .post('/api/career-mentor')
        .send({question: 'x'.repeat(120_000)});
      expect(oversizedRes.status).toBe(413);
      expect(oversizedRes.headers['content-type']).toContain('application/json');
    });
  });

  describe('POST /api/dashboard-insight', () => {
    it('returns 200 personalized insight and falls back to activeCareerId if recommended role is unrecognized', async () => {
      const {factory} = createMockGeminiFactory(async () => ({
        text: JSON.stringify({
          headline: 'Anchor your 5–10 hrs/week in one SQL dataset brief.',
          insight: 'Your Python familiarity transfers smoothly into cohort queries.',
          recommendedFocusRole: 'unrecognized-role',
          nextSuggestedPrompt: 'What SQL dataset should I pick first?',
        }),
      }));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app)
        .post('/api/dashboard-insight')
        .send({
          activeCareerId: 'data-analyst',
          simulatedCareerIds: ['systems-engineer'],
          profile: {
            level: 'Beginner',
            skills: ['Python'],
            weeklyHours: '5–10 hrs',
          },
        });

      expect(res.status).toBe(200);
      expect(res.body.headline).toContain('SQL dataset brief');
      expect(res.body.recommendedFocusRole).toBe('data-analyst');
    });

    it('returns 503 when GEMINI_API_KEY is missing', async () => {
      delete process.env.GEMINI_API_KEY;
      const {factory} = createMockGeminiFactory(async () => ({text: '{}'}));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app).post('/api/dashboard-insight').send({});
      expect(res.status).toBe(503);
      expect(res.body.code).toBe('MISSING_API_KEY');
    });
  });

  describe('POST /api/simulate-reality', () => {
    it('returns 200 for systems-engineer lens and 400 for invalid or unsupported lenses', async () => {
      const {factory} = createMockGeminiFactory(async () => ({
        text: JSON.stringify({
          reality: 'Systems Engineer',
          coreBottleneck: 'Coupled ordering and payment terminal blocks queue head.',
          systemModel: [{factor: 'Arrival spike', mechanism: 'Batch lecture dismissal'}],
          simulatedIntervention: {
            title: 'Decouple Order & Payment',
            operationalChange: 'Split kiosk ordering from counter pickup.',
          },
          projectedOutcome: {
            estimatedWaitTime: '~10–13 min (simulation estimate)',
            estimatedThroughputChange: '~+35% peak throughput (projected)',
            congestionImpact: 'Reduces corridor spillover',
          },
          tradeOff: {
            improves: 'Counter throughput',
            potentialDownside: 'Extra floor signage needed',
          },
          confidenceAndAssumptions: {
            disclaimer: 'Simulation estimate based on simplified queuing assumptions.',
            assumptions: ['Arrival burst spans 8 minutes'],
          },
        }),
      }));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const badLens = await request(app)
        .post('/api/simulate-reality')
        .send({perspectiveId: 'unknown'});
      expect(badLens.status).toBe(400);

      const nonSystems = await request(app)
        .post('/api/simulate-reality')
        .send({perspectiveId: 'product-designer'});
      expect(nonSystems.status).toBe(400);

      const okRes = await request(app)
        .post('/api/simulate-reality')
        .send({
          perspectiveId: 'systems-engineer',
          activeInterventions: ['Pre-order tokens'],
        });
      expect(okRes.status).toBe(200);
      expect(okRes.body.simulation.reality).toBe('Systems Engineer');
    });
  });

  describe('Security hardening: CSP, rate limiting, strict validation, and safe errors', () => {
    it('enforces strict production Content-Security-Policy and preserves iframe compatibility', async () => {
      const {factory} = createMockGeminiFactory(async () => ({text: '{}'}));
      const prodApp = createApiApp({
        geminiClientFactory: factory,
        enableRequestLogging: false,
        isProduction: true,
      });

      const prodRes = await request(prodApp).get('/api/unknown');
      const prodCsp = prodRes.headers['content-security-policy'];
      expect(prodCsp).toContain("default-src 'self'");
      expect(prodCsp).toContain("script-src 'self'");
      expect(prodCsp).not.toContain("script-src 'self' 'unsafe-inline'");
      expect(prodCsp).toContain("object-src 'none'");
      expect(prodCsp).not.toContain('frame-ancestors');
      expect(prodRes.headers['x-frame-options']).toBeUndefined();

      const devApp = createApiApp({
        geminiClientFactory: factory,
        enableRequestLogging: false,
        isProduction: false,
      });
      const devRes = await request(devApp).get('/api/unknown');
      expect(devRes.headers['content-security-policy']).toContain(
        "script-src 'self' 'unsafe-inline'"
      );
      expect(devRes.headers['content-security-policy']).toContain('ws: wss:');
    });

    it('enforces per-IP rate limiting with 429 RATE_LIMITED and ignores spoofed X-Forwarded-For by default', async () => {
      const {factory} = createMockGeminiFactory(async () => ({
        text: JSON.stringify({
          reply: 'Start with a tiny project.',
          actionItems: ['Build CLI'],
          followUpQuestions: ['What next?'],
        }),
      }));

      const app = createApiApp({
        geminiClientFactory: factory,
        enableRequestLogging: false,
        rateLimit: {windowMs: 60_000, maxRequests: 2},
      });

      const first = await request(app)
        .post('/api/career-mentor')
        .set('X-Forwarded-For', '203.0.113.10')
        .send({question: 'First question?'});
      expect(first.status).toBe(200);
      expect(first.headers['x-ratelimit-limit']).toBe('2');
      expect(first.headers['x-ratelimit-remaining']).toBe('1');

      const second = await request(app)
        .post('/api/career-mentor')
        .set('X-Forwarded-For', '198.51.100.77')
        .send({question: 'Second question?'});
      expect(second.status).toBe(200);
      expect(second.headers['x-ratelimit-remaining']).toBe('0');

      const blocked = await request(app)
        .post('/api/career-mentor')
        .set('X-Forwarded-For', '192.0.2.55')
        .send({question: 'Third question?'});
      expect(blocked.status).toBe(429);
      expect(blocked.body.code).toBe('RATE_LIMITED');
      expect(blocked.headers['retry-after']).toBeDefined();
      expect(blocked.headers['x-ratelimit-remaining']).toBe('0');
    });

    it('rejects non-object JSON bodies, oversized mentor questions, and invalid nested payload types with HTTP 400', async () => {
      const {factory, generateContent} = createMockGeminiFactory(async () => ({text: '{}'}));
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const arrayBodyRes = await request(app)
        .post('/api/career-mentor')
        .set('Content-Type', 'application/json')
        .send('[]');
      expect(arrayBodyRes.status).toBe(400);
      expect(arrayBodyRes.body.error).toContain('JSON object');

      const longQuestionRes = await request(app)
        .post('/api/career-mentor')
        .send({question: 'a'.repeat(1001)});
      expect(longQuestionRes.status).toBe(400);
      expect(longQuestionRes.body.error).toContain('1000 characters or fewer');

      const badProfileRes = await request(app)
        .post('/api/simulate-career-future')
        .send({careerId: 'systems-engineer', profile: 'not-an-object'});
      expect(badProfileRes.status).toBe(400);

      const badInterventionsRes = await request(app)
        .post('/api/simulate-reality')
        .send({perspectiveId: 'systems-engineer', activeInterventions: 'not-an-array'});
      expect(badInterventionsRes.status).toBe(400);

      const badHistoryRes = await request(app)
        .post('/api/career-mentor')
        .send({question: 'Valid?', history: 'not-an-array'});
      expect(badHistoryRes.status).toBe(400);

      expect(generateContent).not.toHaveBeenCalled();
    });

    it('does not leak raw internal error details or API keys in HTTP 500 responses', async () => {
      const {factory} = createMockGeminiFactory(async () => {
        throw new Error('Internal socket crash with AIzaSecretKey1234567890 on /srv/internal');
      });
      const app = createApiApp({geminiClientFactory: factory, enableRequestLogging: false});

      const res = await request(app)
        .post('/api/career-mentor')
        .send({question: 'How do I start?'});
      expect(res.status).toBe(500);
      expect(res.body.error).toBe('AI Career Mentor request failed.');
      expect(res.body.error).not.toContain('AIza');
      expect(res.body.error).not.toContain('/srv/internal');
    });
  });
});

import type {GoogleGenAI} from '@google/genai';
import express from 'express';
import {
  createGeminiClient,
  extractMentorPayload,
  generateSimulationWithRetry,
  getConfiguredGeminiApiKey,
  getGeminiErrorResponse,
  safeParseGeminiJson,
  scrubSensitiveText,
} from './gemini.ts';
import {
  buildCareerFuturePrompt,
  buildCareerMentorPrompt,
  buildDashboardInsightPrompt,
  buildSystemsEngineerPrompt,
  CAREER_SPECS,
  isPerspectiveId,
  normalizeStudentProfile,
} from './prompts.ts';
import {createIpRateLimiter, type RateLimitOptions} from './rateLimit.ts';
import {
  CAREER_FUTURE_RESPONSE_SCHEMA,
  CAREER_MENTOR_SCHEMA,
  DASHBOARD_INSIGHT_SCHEMA,
  SIMULATION_RESPONSE_SCHEMA,
  validateCareerSimulationPayload,
} from './schemas.ts';
import type {
  CareerFutureRequestBody,
  CareerMentorRequestBody,
  DashboardInsightRequestBody,
  PerspectiveId,
  SimulateRequestBody,
} from './types.ts';

export interface CreateAppOptions {
  geminiClientFactory?: (apiKey: string) => GoogleGenAI;
  enableRequestLogging?: boolean;
  isProduction?: boolean;
  trustProxy?: boolean | number | string;
  rateLimit?: false | RateLimitOptions;
}

const MISSING_API_KEY_ERROR =
  'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets under the name GEMINI_API_KEY, then restart or republish.';

const MAX_MENTOR_QUESTION_LENGTH = 1000;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function parseTrustProxySetting(
  explicit: CreateAppOptions['trustProxy'],
  envValue: string | undefined
): boolean | number | string {
  if (explicit !== undefined) return explicit;
  const trimmed = envValue?.trim();
  if (!trimmed || trimmed.toLowerCase() === 'false' || trimmed === '0') {
    return false;
  }
  if (trimmed.toLowerCase() === 'true') {
    return true;
  }
  const parsedHops = Number.parseInt(trimmed, 10);
  if (Number.isInteger(parsedHops) && parsedHops > 0 && parsedHops <= 10) {
    return parsedHops;
  }
  return false;
}

function buildContentSecurityPolicy(isProduction: boolean): string {
  const scriptSrc = isProduction
    ? "script-src 'self'"
    : "script-src 'self' 'unsafe-inline'";
  const connectSrc = isProduction
    ? "connect-src 'self'"
    : "connect-src 'self' ws: wss:";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    connectSrc,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

function safeLogApiError(routeLabel: string, error: unknown) {
  const rawMessage = error instanceof Error ? error.message : String(error ?? 'Unknown error');
  console.error(`[${routeLabel}] Error:`, scrubSensitiveText(rawMessage));
}

export function createApiApp(options: CreateAppOptions = {}): express.Express {
  const clientFactory = options.geminiClientFactory ?? createGeminiClient;
  const enableLogging = options.enableRequestLogging ?? process.env.NODE_ENV !== 'test';
  const isProduction = options.isProduction ?? process.env.NODE_ENV !== 'development';
  const trustProxy = parseTrustProxySetting(options.trustProxy, process.env.TRUST_PROXY);
  const cspHeader = buildContentSecurityPolicy(isProduction);

  const aiRateLimitMiddleware: express.RequestHandler =
    options.rateLimit === false
      ? (_req, _res, next) => next()
      : createIpRateLimiter(options.rateLimit);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', trustProxy);

  // Defensive browser security headers (preserve iframe embedding in AI Studio)
  app.use((_req, res, next) => {
    res.setHeader('Content-Security-Policy', cspHeader);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Diagnostic logging for /api requests (no secrets or PII)
  app.use('/api', (req, res, next) => {
    res.locals.matchedRoute = 'unmatched';
    if (enableLogging) {
      res.on('finish', () => {
        const contentType = res.getHeader('content-type') ?? 'unset';
        console.info(
          `[API] ${req.method} ${req.originalUrl} -> route=${String(res.locals.matchedRoute)} status=${res.statusCode} content-type=${String(contentType)}`
        );
      });
    }
    next();
  });

  app.use(express.json({limit: '100kb'}));

  app.post('/api/simulate-reality', aiRateLimitMiddleware, async (req, res) => {
    res.locals.matchedRoute = 'POST /api/simulate-reality';
    if (!isPlainObject(req.body)) {
      res.status(400).json({error: 'Request body must be a JSON object.'});
      return;
    }

    const body = req.body as SimulateRequestBody;
    const perspectiveId = body.perspectiveId;

    if (!isPerspectiveId(perspectiveId)) {
      res.status(400).json({error: 'Invalid perspectiveId provided.'});
      return;
    }

    if (perspectiveId !== 'systems-engineer') {
      res.status(400).json({
        error: 'Live AI reality simulation is currently configured for the Systems Engineer lens.',
      });
      return;
    }

    if (body.activeInterventions !== undefined && !Array.isArray(body.activeInterventions)) {
      res.status(400).json({error: 'activeInterventions must be an array of strings.'});
      return;
    }

    const apiKey = getConfiguredGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: MISSING_API_KEY_ERROR,
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const activeInterventions = Array.isArray(body.activeInterventions)
      ? body.activeInterventions
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim().slice(0, 80))
          .slice(0, 6)
      : [];

    try {
      const ai = clientFactory(apiKey);
      const systemInstruction =
        'You are the simulation engine for CareerOS – Parallel Career Reality Simulator. ' +
        'Reason strictly from the requested professional discipline (Systems Engineering). ' +
        'Keep every field crisp, analytical, and concrete (2-3 sentences max per field, no generic fluff). ' +
        'All numbers you output for wait time or throughput MUST be explicitly presented as approximate simulation estimates or projections based on modeling assumptions, never as real-world measured facts.';

      const prompt = buildSystemsEngineerPrompt(activeInterventions);
      const response = await generateSimulationWithRetry(
        ai,
        prompt,
        systemInstruction,
        SIMULATION_RESPONSE_SCHEMA
      );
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
      const {status, message} = getGeminiErrorResponse(error, 'Simulation request failed.');
      if (enableLogging) {
        safeLogApiError('/api/simulate-reality', error);
      }
      res
        .status(status)
        .type('application/json')
        .json({
          error: message,
          ...(status === 429 ? {code: 'QUOTA_EXHAUSTED'} : {}),
        });
    }
  });

  app.post('/api/simulate-career-future', aiRateLimitMiddleware, async (req, res) => {
    res.locals.matchedRoute = 'POST /api/simulate-career-future';
    if (!isPlainObject(req.body)) {
      res.status(400).json({error: 'Request body must be a JSON object.'});
      return;
    }

    const body = req.body as CareerFutureRequestBody;
    const careerId = body.careerId;

    if (!isPerspectiveId(careerId) || !(careerId in CAREER_SPECS)) {
      res.status(400).json({error: 'Invalid careerId provided.'});
      return;
    }

    if (body.profile !== undefined && !isPlainObject(body.profile)) {
      res.status(400).json({error: 'profile must be a JSON object when provided.'});
      return;
    }

    const apiKey = getConfiguredGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: MISSING_API_KEY_ERROR,
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const normalizedProfile = normalizeStudentProfile(
      body.profile,
      'Explore whether this career direction fits and identify realistic next steps'
    );
    const prompt = buildCareerFuturePrompt(careerId, normalizedProfile);
    const systemInstruction =
      'You are Your AI Career Agent inside CareerOS – Parallel Career Reality Simulator (AI-Powered Career OS). ' +
      'Produce deeply differentiated, practical, non-generic career simulations tailored to the selected career discipline and exact student profile. ' +
      'All timelines and projections must be framed strictly as estimates based on inputs and assumptions, never predictions.';

    try {
      const ai = clientFactory(apiKey);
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
      if (enableLogging) {
        safeLogApiError('/api/simulate-career-future', error);
      }
      res
        .status(status)
        .type('application/json')
        .json({
          error: message,
          ...(status === 429 ? {code: 'QUOTA_EXHAUSTED'} : {}),
        });
    }
  });

  app.post('/api/dashboard-insight', aiRateLimitMiddleware, async (req, res) => {
    res.locals.matchedRoute = 'POST /api/dashboard-insight';
    if (!isPlainObject(req.body)) {
      res.status(400).json({error: 'Request body must be a JSON object.'});
      return;
    }

    const body = req.body as DashboardInsightRequestBody;
    if (body.profile !== undefined && !isPlainObject(body.profile)) {
      res.status(400).json({error: 'profile must be a JSON object when provided.'});
      return;
    }
    if (body.simulatedCareerIds !== undefined && !Array.isArray(body.simulatedCareerIds)) {
      res.status(400).json({error: 'simulatedCareerIds must be an array.'});
      return;
    }

    const apiKey = getConfiguredGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: MISSING_API_KEY_ERROR,
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const normalizedProfile = normalizeStudentProfile(
      body.profile,
      'Clarify which career direction fits best and pick a concrete next step'
    );
    const activeCareerId: PerspectiveId = isPerspectiveId(body.activeCareerId)
      ? body.activeCareerId
      : 'systems-engineer';
    const simulatedCareerIds = Array.isArray(body.simulatedCareerIds)
      ? body.simulatedCareerIds.filter((id): id is PerspectiveId => isPerspectiveId(id)).slice(0, 3)
      : [];

    const prompt = buildDashboardInsightPrompt({
      profile: normalizedProfile,
      activeCareerId,
      simulatedCareerIds,
    });
    const systemInstruction =
      'You are the CareerOS Student Dashboard intelligence engine ("From career confusion to career clarity."). ' +
      'Provide crisp, grounded, non-generic guidance tailored strictly to the student profile inputs provided.';

    try {
      const ai = clientFactory(apiKey);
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

      const validRole: PerspectiveId = isPerspectiveId(parsed.recommendedFocusRole)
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
      if (enableLogging) {
        safeLogApiError('/api/dashboard-insight', error);
      }
      res
        .status(status)
        .type('application/json')
        .json({
          error: message,
          ...(status === 429 ? {code: 'QUOTA_EXHAUSTED'} : {}),
        });
    }
  });

  app.post('/api/career-mentor', aiRateLimitMiddleware, async (req, res) => {
    res.locals.matchedRoute = 'POST /api/career-mentor';
    try {
      if (!isPlainObject(req.body)) {
        res.status(400).json({error: 'Request body must be a JSON object.'});
        return;
      }

      const body = req.body as CareerMentorRequestBody;
      const question = typeof body.question === 'string' ? body.question.trim() : '';
      if (!question) {
        res.status(400).json({error: 'Please enter a career question for the AI Mentor.'});
        return;
      }
      if (question.length > MAX_MENTOR_QUESTION_LENGTH) {
        res.status(400).json({
          error: `Question must be ${MAX_MENTOR_QUESTION_LENGTH} characters or fewer.`,
        });
        return;
      }
      if (body.profile !== undefined && !isPlainObject(body.profile)) {
        res.status(400).json({error: 'profile must be a JSON object when provided.'});
        return;
      }
      if (body.history !== undefined && !Array.isArray(body.history)) {
        res.status(400).json({error: 'history must be an array when provided.'});
        return;
      }
      if (body.workspaceContext !== undefined && !isPlainObject(body.workspaceContext)) {
        res.status(400).json({error: 'workspaceContext must be a JSON object when provided.'});
        return;
      }

      const apiKey = getConfiguredGeminiApiKey();
      if (!apiKey) {
        res.status(503).json({
          error: MISSING_API_KEY_ERROR,
          code: 'MISSING_API_KEY',
        });
        return;
      }

      const normalizedProfile = normalizeStudentProfile(
        body.profile,
        'Explore career paths and build practical readiness'
      );
      const prompt = buildCareerMentorPrompt({
        question,
        profile: normalizedProfile,
        body,
      });

      const systemInstruction =
        'You are the AI Career Mentor inside CareerOS ("From career confusion to career clarity."). ' +
        'Help students evaluate career decisions, skills, starter projects, learning priorities, and internship readiness honestly and clearly. ' +
        'Never invent external application URLs, live job postings, or guaranteed salaries.';

      const ai = clientFactory(apiKey);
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
      if (enableLogging) {
        safeLogApiError('/api/career-mentor', error);
      }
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
      const isJsonSyntaxError =
        err instanceof SyntaxError && 'status' in err && (err as {status?: number}).status === 400;
      const errStatus =
        err &&
        typeof err === 'object' &&
        'status' in err &&
        typeof (err as {status?: unknown}).status === 'number'
          ? (err as {status: number}).status
          : 500;
      const status = isJsonSyntaxError ? 400 : errStatus;
      const message = isJsonSyntaxError
        ? 'Invalid JSON request body.'
        : status >= 500
          ? 'Unexpected API server error.'
          : status === 413
            ? 'Request payload exceeds the 100kb limit.'
            : err instanceof Error
              ? scrubSensitiveText(err.message)
              : 'Invalid API request.';
      if (enableLogging && status >= 500) {
        safeLogApiError('/api', err);
      }
      res.status(status).type('application/json').json({error: message});
    }
  );

  return app;
}

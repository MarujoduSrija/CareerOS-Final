import {GoogleGenAI, ThinkingLevel} from '@google/genai';
import {SIMULATION_RESPONSE_SCHEMA} from './schemas.ts';
import type {ExtractedMentorPayload} from './types.ts';

export const GEMINI_MODEL = 'gemini-4-hydrogen';
export const GEMINI_REQUEST_TIMEOUT_MS = 25_000;

export function getConfiguredGeminiApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return raw;
}

export function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateSimulationWithRetry(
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

export function safeParseGeminiJson<T>(rawText: string): T | null {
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

export function scrubSensitiveText(input: string): string {
  return input
    .replace(/AIza[0-9A-Za-z_-]{8,}/g, '[REDACTED_API_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]');
}

export function getGeminiErrorResponse(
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

  const safeExtracted = scrubSensitiveText(extracted).slice(0, 220).trim();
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
      message: `The configured Gemini AI model is invalid or unsupported (${safeExtracted || 'model not found'}). Please verify the model identifier.`,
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
        'Live AI generation is temporarily unavailable because the GEMINI_API_KEY quota limit was reached. Check your quota or API key in Settings > Secrets and try again.',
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
      message: safeExtracted || fallback,
    };
  }

  return {
    status: 500,
    message: fallback,
  };
}

export function extractMentorPayload(value: unknown): ExtractedMentorPayload | null {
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
}

function stripJsonDecorators(text: string): string {
  return text
    .replace(/^\uFEFF/, '')
    .replace(/^\)\]\}',?\s*/, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
}

function tryParseJsonPayload(text: string): unknown | undefined {
  const cleaned = stripJsonDecorators(text);
  if (!cleaned) return undefined;

  try {
    return JSON.parse(cleaned);
  } catch {
    // Try parsing SSE (data: ...) or NDJSON lines
    const lines = cleaned
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const sseDataLines = lines
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim())
      .filter((payload) => payload && payload !== '[DONE]');

    const candidateLines = sseDataLines.length > 0 ? sseDataLines : lines;
    if (candidateLines.length > 1 || sseDataLines.length > 0) {
      const parsedChunks: Record<string, unknown>[] = [];
      const textChunks: string[] = [];

      for (const item of candidateLines) {
        try {
          const obj = JSON.parse(item) as unknown;
          if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
            parsedChunks.push(obj as Record<string, unknown>);
          } else if (typeof obj === 'string') {
            textChunks.push(obj);
          }
        } catch {
          if (sseDataLines.length > 0) {
            textChunks.push(item);
          }
        }
      }

      if (parsedChunks.length > 0) {
        const merged: Record<string, unknown> = {};
        let combinedReply = '';
        let sawIncrementalChunk = false;
        for (const chunk of parsedChunks) {
          const prevReply = combinedReply;
          Object.assign(merged, chunk);
          if (typeof chunk.delta === 'string' && chunk.delta) {
            sawIncrementalChunk = true;
            combinedReply = `${prevReply}${chunk.delta}`;
          } else if (
            typeof chunk.text === 'string' &&
            typeof chunk.reply !== 'string' &&
            chunk.text
          ) {
            sawIncrementalChunk = true;
            combinedReply = `${prevReply}${chunk.text}`;
          } else if (typeof chunk.reply === 'string' && chunk.reply) {
            combinedReply =
              sawIncrementalChunk && prevReply && chunk.reply.startsWith(prevReply)
                ? chunk.reply
                : `${prevReply}${chunk.reply}`;
          }
        }
        if (combinedReply) {
          merged.reply = combinedReply;
        }
        return merged;
      }

      if (textChunks.length > 0) {
        return {reply: textChunks.join('')};
      }
    }

    return undefined;
  }
}

export async function safeFetchJson<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<{
  ok: boolean;
  status: number;
  contentType: string;
  rawText: string;
  data: T & {error?: string};
}> {
  const response = await fetch(input, {
    ...init,
    credentials: init?.credentials ?? 'include',
  });
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  const rawText = await response.text();
  const trimmed = rawText.trim();

  if (!trimmed) {
    return {
      ok: false,
      status: response.status,
      contentType,
      rawText,
      data: {
        error: `Server returned an empty response (HTTP ${response.status}). Please retry.`,
      } as T & {error?: string},
    };
  }

  const looksLikeHtml =
    contentType.includes('text/html') ||
    /^<(?:!doctype|html|head|body|script)\b/i.test(trimmed) ||
    (trimmed.startsWith('<') && trimmed.includes('</'));

  if (looksLikeHtml) {
    const redirectedToAuth =
      response.redirected &&
      (response.url.includes('__cookie_check') ||
        response.url.includes('applet-auth-bridge'));

    return {
      ok: false,
      status: response.status,
      contentType,
      rawText,
      data: {
        error: redirectedToAuth
          ? `Your preview session requires cookie verification before calling the API (HTTP ${response.status}). Please reload the page and try again.`
          : response.redirected
            ? `API request was redirected to an HTML page (${response.url}) instead of returning JSON (HTTP ${response.status}). Please refresh the page and retry.`
            : `Received an HTML page instead of JSON from the API (HTTP ${response.status}). Please refresh the page or verify the server route.`,
      } as T & {error?: string},
    };
  }

  const parsed = tryParseJsonPayload(trimmed);
  if (parsed !== undefined) {
    if (typeof parsed === 'string') {
      return {
        ok: response.ok,
        status: response.status,
        contentType,
        rawText,
        data: (response.ok
          ? {reply: parsed, text: parsed, message: parsed}
          : {error: parsed}) as T & {error?: string},
      };
    }

    return {
      ok: response.ok,
      status: response.status,
      contentType,
      rawText,
      data: (parsed && typeof parsed === 'object' ? parsed : {}) as T & {error?: string},
    };
  }

  // Successful HTTP 200 plain text response should not be treated as a failure
  if (response.ok) {
    return {
      ok: true,
      status: response.status,
      contentType,
      rawText,
      data: {
        reply: trimmed,
        text: trimmed,
        message: trimmed,
      } as unknown as T & {error?: string},
    };
  }

  return {
    ok: false,
    status: response.status,
    contentType,
    rawText,
    data: {
      error: trimmed.slice(0, 300),
    } as T & {error?: string},
  };
}

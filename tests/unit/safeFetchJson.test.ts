import {afterEach, describe, expect, it, vi} from 'vitest';
import {safeFetchJson} from '../../src/utils/safeFetchJson';

function mockResponse(
  body: string,
  options: {status?: number; contentType?: string; redirected?: boolean; url?: string} = {}
): Response {
  const status = options.status ?? 200;
  const headers = new Headers();
  if (options.contentType !== undefined) {
    headers.set('content-type', options.contentType);
  } else {
    headers.set('content-type', 'application/json');
  }
  const resp = new Response(body, {status, headers});
  if (options.redirected) {
    Object.defineProperty(resp, 'redirected', {value: true});
    Object.defineProperty(resp, 'url', {
      value: options.url ?? 'https://example.test/__cookie_check',
    });
  }
  return resp;
}

describe('safeFetchJson', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('parses standard JSON responses cleanly', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      mockResponse(JSON.stringify({reply: 'Start with a small SQL project.'}), {status: 200})
    );

    const result = await safeFetchJson<{reply?: string}>('/api/career-mentor');
    expect(result.ok).toBe(true);
    expect(result.status).toBe(200);
    expect(result.data.reply).toBe('Start with a small SQL project.');
  });

  it('strips UTF-8 BOM, XSSI prefix, and markdown code fences before parsing JSON', async () => {
    const decorated = "\uFEFF)]}',\n```json\n{\"headline\":\"Clarity first\"}\n```";
    globalThis.fetch = vi.fn().mockResolvedValue(mockResponse(decorated, {status: 200}));

    const result = await safeFetchJson<{headline?: string}>('/api/dashboard-insight');
    expect(result.ok).toBe(true);
    expect(result.data.headline).toBe('Clarity first');
  });

  it('parses SSE data lines and merges streamed chunks', async () => {
    const sse = [
      'data: {"reply":"First part. "}',
      'data: {"delta":"Second part.","actionItems":["Build CLI"]}',
      'data: [DONE]',
    ].join('\n');

    globalThis.fetch = vi.fn().mockResolvedValue(
      mockResponse(sse, {status: 200, contentType: 'text/event-stream'})
    );

    const result = await safeFetchJson<{reply?: string; actionItems?: string[]}>(
      '/api/career-mentor'
    );
    expect(result.ok).toBe(true);
    expect(result.data.reply).toBe('First part. Second part.');
    expect(result.data.actionItems).toEqual(['Build CLI']);
  });

  it('prefers full final reply when incremental deltas are followed by complete summary chunk', async () => {
    const sse = [
      'data: {"delta":"Hel"}',
      'data: {"delta":"lo"}',
      'data: {"reply":"Hello world"}',
      'data: [DONE]',
    ].join('\n');

    globalThis.fetch = vi.fn().mockResolvedValue(
      mockResponse(sse, {status: 200, contentType: 'text/event-stream'})
    );

    const result = await safeFetchJson<{reply?: string}>('/api/career-mentor');
    expect(result.ok).toBe(true);
    expect(result.data.reply).toBe('Hello world');
  });

  it('flags HTML responses and auth redirects cleanly instead of throwing JSON parse errors', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      mockResponse('<!doctype html><html><body>Auth Check</body></html>', {
        status: 200,
        contentType: 'text/html',
        redirected: true,
        url: 'https://preview.local/__cookie_check',
      })
    );

    const result = await safeFetchJson('/api/career-mentor');
    expect(result.ok).toBe(false);
    expect(result.data.error).toContain('cookie verification');
  });

  it('handles empty server responses cleanly', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(mockResponse('   ', {status: 502}));

    const result = await safeFetchJson('/api/simulate-career-future');
    expect(result.ok).toBe(false);
    expect(result.status).toBe(502);
    expect(result.data.error).toContain('empty response');
  });

  it('returns trimmed error message on plain-text HTTP 500 error responses', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      mockResponse('Internal gateway failure', {status: 500, contentType: 'text/plain'})
    );

    const result = await safeFetchJson('/api/career-mentor');
    expect(result.ok).toBe(false);
    expect(result.status).toBe(500);
    expect(result.data.error).toBe('Internal gateway failure');
  });
});

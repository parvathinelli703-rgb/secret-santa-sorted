import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '*';

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly code?: string
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
  };
}

export function jsonResponse(statusCode: number, body: unknown): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(),
    },
    body: JSON.stringify(body),
  };
}

export function handleError(err: unknown): APIGatewayProxyResultV2 {
  if (err instanceof HttpError) {
    return jsonResponse(err.statusCode, {
      error: err.message,
      ...(err.code ? { code: err.code } : {}),
    });
  }

  console.error('Unhandled Lambda error:', err);
  return jsonResponse(500, {
    error: 'Something went wrong on our end. Please try again.',
    code: 'INTERNAL_ERROR',
  });
}

export function parseJsonBody<T = Record<string, unknown>>(event: APIGatewayProxyEventV2): T {
  if (!event.body) {
    throw new HttpError(400, 'Request body is required.', 'INVALID_BODY');
  }
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : event.body;
    return JSON.parse(raw) as T;
  } catch {
    throw new HttpError(400, 'Invalid JSON body.', 'INVALID_JSON');
  }
}

export function requireString(value: unknown, field: string, maxLen = 200): string {
  if (typeof value !== 'string') {
    throw new HttpError(400, `${field} is required.`, 'VALIDATION_ERROR');
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new HttpError(400, `${field} cannot be empty.`, 'VALIDATION_ERROR');
  }
  if (trimmed.length > maxLen) {
    throw new HttpError(400, `${field} must be at most ${maxLen} characters.`, 'VALIDATION_ERROR');
  }
  return trimmed;
}

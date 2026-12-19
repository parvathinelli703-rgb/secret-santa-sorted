import { createHash, randomBytes } from 'node:crypto';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { HttpError } from './http.js';

interface JwtAuthorizerContext {
  jwt?: {
    claims?: Record<string, string | number | boolean>;
  };
}

export function getOrganiserSub(event: APIGatewayProxyEventV2): string {
  const auth = (event.requestContext as { authorizer?: JwtAuthorizerContext }).authorizer;
  const sub = auth?.jwt?.claims?.sub;
  if (typeof sub !== 'string' || !sub.trim()) {
    throw new HttpError(401, 'Organiser sign-in required.', 'UNAUTHORIZED');
  }
  return sub;
}

export function generateId(prefix: string): string {
  return `${prefix}_${randomBytes(9).toString('base64url')}`;
}

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateInviteCode(length = 8): string {
  const bytes = randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
  }
  return code;
}

/** 256-bit cryptographically random unguessable token for participant links. */
export function generateParticipantToken(): string {
  return randomBytes(32).toString('base64url');
}

/** Only the SHA-256 hash of a participant token is persisted in DynamoDB. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

import type {
  ApiErrorBody,
  DrawActionResponse,
  DropoutActionResponse,
  ForbiddenPairRecord,
  GroupDetailResponse,
  GroupSummary,
  JoinGroupResponse,
  ParticipantStateResponse,
  PublicInviteResponse,
  RevealResponse,
} from '@sss/shared';
import { getStoredSession } from './auth';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (options.auth) {
    const session = getStoredSession();
    if (!session) {
      throw new ApiError(401, 'Please sign in as organiser to continue.', 'UNAUTHORIZED');
    }
    headers.set('Authorization', `Bearer ${session.idToken}`);
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      referrerPolicy: 'no-referrer',
    });
  } catch {
    throw new ApiError(
      0,
      'Could not reach the server. Check your connection or make sure the API is running.'
    );
  }

  const text = await res.text();
  let json: unknown = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = {};
  }

  if (!res.ok) {
    const errBody = json as Partial<ApiErrorBody>;
    throw new ApiError(
      res.status,
      errBody.error || `Request failed (${res.status})`,
      errBody.code
    );
  }
  return json as T;
}

export const api = {
  // Organiser endpoints (Cognito JWT required)
  listGroups: () => request<{ groups: GroupSummary[] }>('/groups', { auth: true }),

  createGroup: (body: {
    name: string;
    budgetInr: number;
    exchangeDate: string;
    forbiddenNamePairs: Array<{ a: string; b: string }>;
  }) =>
    request<{ group: GroupSummary }>('/groups', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(body),
    }),

  getGroup: (groupId: string) =>
    request<GroupDetailResponse>(`/groups/${encodeURIComponent(groupId)}`, { auth: true }),

  addForbiddenPair: (groupId: string, body: { a: string; b: string; kind: 'ID' | 'NAME' }) =>
    request<{ pair: ForbiddenPairRecord }>(
      `/groups/${encodeURIComponent(groupId)}/forbidden-pairs`,
      {
        method: 'POST',
        auth: true,
        body: JSON.stringify(body),
      }
    ),

  deleteForbiddenPair: (groupId: string, pairId: string) =>
    request<{ deleted: boolean }>(
      `/groups/${encodeURIComponent(groupId)}/forbidden-pairs/${encodeURIComponent(pairId)}`,
      {
        method: 'DELETE',
        auth: true,
      }
    ),

  runDraw: (groupId: string) =>
    request<DrawActionResponse>(`/groups/${encodeURIComponent(groupId)}/draw`, {
      method: 'POST',
      auth: true,
    }),

  markDropout: (groupId: string, participantId: string) =>
    request<DropoutActionResponse>(
      `/groups/${encodeURIComponent(groupId)}/participants/${encodeURIComponent(participantId)}/dropout`,
      {
        method: 'POST',
        auth: true,
      }
    ),

  // Public invite routes
  getInvite: (inviteCode: string) =>
    request<{ group: PublicInviteResponse }>(`/invite/${encodeURIComponent(inviteCode)}`),

  joinGroup: (inviteCode: string, body: { name: string; wishlist: string }) =>
    request<JoinGroupResponse>(`/invite/${encodeURIComponent(inviteCode)}/join`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Participant routes (unguessable token in path)
  getParticipantState: (token: string) =>
    request<ParticipantStateResponse>(`/p/${encodeURIComponent(token)}`),

  updateWishlist: (token: string, wishlist: string) =>
    request<{ wishlist: string; updatedAt: string }>(
      `/p/${encodeURIComponent(token)}/wishlist`,
      {
        method: 'PUT',
        body: JSON.stringify({ wishlist }),
      }
    ),

  revealAssignment: (token: string) =>
    request<RevealResponse>(`/p/${encodeURIComponent(token)}/reveal`, {
      method: 'POST',
    }),

  ackNotification: (token: string) =>
    request<{ cleared: boolean }>(`/p/${encodeURIComponent(token)}/ack-notification`, {
      method: 'POST',
    }),
};

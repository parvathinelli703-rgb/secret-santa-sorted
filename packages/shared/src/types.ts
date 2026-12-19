export type GroupStatus = 'OPEN' | 'DRAWN';
export type ParticipantStatus = 'ACTIVE' | 'DROPPED';
export type ForbiddenPairKind = 'ID' | 'NAME';
export type ForbiddenDirection = 'both' | 'a-to-b';

export interface ForbiddenEdge {
  a: string;
  b: string;
  direction?: ForbiddenDirection;
}

export interface ForbiddenPairRecord {
  pairId: string;
  a: string;
  b: string;
  kind: ForbiddenPairKind;
  createdAt: string;
}

export interface GroupSummary {
  groupId: string;
  name: string;
  budgetInr: number;
  exchangeDate: string;
  inviteCode: string;
  status: GroupStatus;
  participantCount: number;
  activeCount: number;
  drawnAt?: string;
  createdAt: string;
}

export interface OrganiserParticipantView {
  participantId: string;
  name: string;
  status: ParticipantStatus;
  hasWishlist: boolean;
  hasRevealed: boolean;
  joinedAt: string;
}

export interface GroupDetailResponse {
  group: GroupSummary;
  participants: OrganiserParticipantView[];
  forbiddenPairs: ForbiddenPairRecord[];
}

export interface PublicInviteResponse {
  groupId: string;
  name: string;
  budgetInr: number;
  exchangeDate: string;
  status: GroupStatus;
  participantCount: number;
  forbiddenHintCount: number;
}

export interface JoinGroupResponse {
  participantId: string;
  name: string;
  token: string;
  personalPath: string;
  group: PublicInviteResponse;
}

export interface ParticipantStateResponse {
  participantId: string;
  name: string;
  wishlist: string;
  status: ParticipantStatus;
  hasRevealed: boolean;
  revealedAt?: string;
  notificationNote?: string;
  group: PublicInviteResponse & { drawnAt?: string };
  recipient?: {
    name: string;
    wishlist: string;
  };
}

export interface RevealResponse {
  firstReveal: boolean;
  revealedAt: string;
  recipient: {
    name: string;
    wishlist: string;
  };
}

export interface DrawActionResponse {
  status: GroupStatus;
  drawnAt: string;
  participantCount: number;
}

export interface DropoutActionResponse {
  status: GroupStatus;
  remainingCount: number;
  affectedCount: number;
}

export interface ApiErrorBody {
  error: string;
  code?: string;
}

import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import type {
  JoinGroupResponse,
  ParticipantStateResponse,
  PublicInviteResponse,
  RevealResponse,
} from '@sss/shared';
import { generateParticipantToken } from '../lib/auth.js';
import {
  clearParticipantNotification,
  createParticipant,
  getGroupByInviteCode,
  getGroupMeta,
  getOwnAssignment,
  getParticipantById,
  getParticipantByToken,
  listForbiddenPairs,
  markParticipantRevealed,
  updateParticipantWishlist,
} from '../lib/db.js';
import {
  HttpError,
  corsHeaders,
  handleError,
  jsonResponse,
  parseJsonBody,
  requireString,
} from '../lib/http.js';

function toPublicInvite(
  meta: {
    groupId: string;
    name: string;
    budgetInr: number;
    exchangeDate: string;
    status: 'OPEN' | 'DRAWN';
    activeCount?: number;
    participantCount: number;
  },
  forbiddenHintCount: number
): PublicInviteResponse {
  return {
    groupId: meta.groupId,
    name: meta.name,
    budgetInr: meta.budgetInr,
    exchangeDate: meta.exchangeDate,
    status: meta.status,
    participantCount: meta.activeCount ?? meta.participantCount ?? 0,
    forbiddenHintCount,
  };
}

export async function handler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> {
  const method = event.requestContext.http.method.toUpperCase();
  if (method === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders(), body: '' };
  }

  try {
    const routeKey = event.routeKey;
    const params = event.pathParameters ?? {};

    // GET /invite/{inviteCode}
    if (routeKey === 'GET /invite/{inviteCode}') {
      const inviteCode = params.inviteCode?.trim();
      if (!inviteCode) throw new HttpError(400, 'Invite code is required.');

      const meta = await getGroupByInviteCode(inviteCode);
      if (!meta) {
        throw new HttpError(404, 'This invite link is invalid or has expired.', 'INVITE_NOT_FOUND');
      }

      const forbiddenPairs = await listForbiddenPairs(meta.groupId);
      return jsonResponse(200, {
        group: toPublicInvite(meta, forbiddenPairs.length),
      });
    }

    // POST /invite/{inviteCode}/join
    if (routeKey === 'POST /invite/{inviteCode}/join') {
      const inviteCode = params.inviteCode?.trim();
      if (!inviteCode) throw new HttpError(400, 'Invite code is required.');

      const meta = await getGroupByInviteCode(inviteCode);
      if (!meta) {
        throw new HttpError(404, 'This invite link is invalid or has expired.', 'INVITE_NOT_FOUND');
      }
      if (meta.status !== 'OPEN') {
        throw new HttpError(
          409,
          'This exchange has already been drawn and is closed to new participants.',
          'EXCHANGE_CLOSED'
        );
      }

      const body = parseJsonBody<{ name?: unknown; wishlist?: unknown }>(event);
      const name = requireString(body.name, 'Your name', 60);
      const wishlistRaw = typeof body.wishlist === 'string' ? body.wishlist.trim() : '';
      if (wishlistRaw.length > 1200) {
        throw new HttpError(
          400,
          'Wishlist must be 1,200 characters or fewer.',
          'VALIDATION_ERROR'
        );
      }

      const token = generateParticipantToken();
      const participant = await createParticipant({
        groupId: meta.groupId,
        name,
        wishlist: wishlistRaw,
        token,
      });

      const forbiddenPairs = await listForbiddenPairs(meta.groupId);
      const updatedInvite = toPublicInvite(
        {
          ...meta,
          participantCount: (meta.participantCount ?? 0) + 1,
          activeCount: (meta.activeCount ?? 0) + 1,
        },
        forbiddenPairs.length
      );

      const response: JoinGroupResponse = {
        participantId: participant.participantId,
        name: participant.name,
        token,
        personalPath: `/waiting/${token}`,
        group: updatedInvite,
      };
      return jsonResponse(201, response);
    }

    // Participant token-authenticated routes: /p/{token}*
    const token = params.token?.trim();
    if (!token || token.length < 24) {
      throw new HttpError(404, 'This personal link is invalid.', 'INVALID_TOKEN');
    }

    const participant = await getParticipantByToken(token);
    if (!participant) {
      throw new HttpError(
        404,
        'We could not find a participant for this personal link.',
        'INVALID_TOKEN'
      );
    }

    const meta = await getGroupMeta(participant.groupId);
    if (!meta) {
      throw new HttpError(404, 'Exchange group no longer exists.', 'GROUP_NOT_FOUND');
    }

    // GET /p/{token}
    if (routeKey === 'GET /p/{token}') {
      const forbiddenPairs = await listForbiddenPairs(meta.groupId);
      let recipient: ParticipantStateResponse['recipient'];

      // Only reveal recipient details once the draw is complete AND caller has flipped/revealed
      if (meta.status === 'DRAWN' && participant.status === 'ACTIVE' && participant.revealedAt) {
        const assignment = await getOwnAssignment(meta.groupId, participant.participantId);
        if (assignment) {
          const receiver = await getParticipantById(meta.groupId, assignment.receiverId);
          if (receiver) {
            recipient = { name: receiver.name, wishlist: receiver.wishlist };
          }
        }
      }

      const response: ParticipantStateResponse = {
        participantId: participant.participantId,
        name: participant.name,
        wishlist: participant.wishlist,
        status: participant.status,
        hasRevealed: Boolean(participant.revealedAt),
        revealedAt: participant.revealedAt,
        notificationNote: participant.notificationNote,
        group: {
          ...toPublicInvite(meta, forbiddenPairs.length),
          drawnAt: meta.drawnAt,
        },
        ...(recipient ? { recipient } : {}),
      };
      return jsonResponse(200, response);
    }

    // PUT /p/{token}/wishlist
    if (routeKey === 'PUT /p/{token}/wishlist') {
      if (participant.status === 'DROPPED') {
        throw new HttpError(409, 'You are no longer active in this exchange.', 'DROPPED');
      }
      const body = parseJsonBody<{ wishlist?: unknown }>(event);
      const wishlist = typeof body.wishlist === 'string' ? body.wishlist.trim() : '';
      if (wishlist.length > 1200) {
        throw new HttpError(
          400,
          'Wishlist must be 1,200 characters or fewer.',
          'VALIDATION_ERROR'
        );
      }

      await updateParticipantWishlist(participant.groupId, participant.participantId, wishlist);
      return jsonResponse(200, { wishlist, updatedAt: new Date().toISOString() });
    }

    // POST /p/{token}/reveal
    if (routeKey === 'POST /p/{token}/reveal') {
      if (participant.status === 'DROPPED') {
        throw new HttpError(409, 'You have been removed from this exchange.', 'DROPPED');
      }
      if (meta.status !== 'DRAWN') {
        throw new HttpError(
          409,
          'The draw has not been run yet. Sit tight!',
          'NOT_DRAWN'
        );
      }

      const assignment = await getOwnAssignment(meta.groupId, participant.participantId);
      if (!assignment) {
        throw new HttpError(404, 'No assignment found for your link.', 'ASSIGNMENT_NOT_FOUND');
      }

      const receiver = await getParticipantById(meta.groupId, assignment.receiverId);
      if (!receiver) {
        throw new HttpError(404, 'Recipient details are unavailable.', 'RECIPIENT_NOT_FOUND');
      }

      const firstReveal = !participant.revealedAt;
      const revealedAt = participant.revealedAt ?? new Date().toISOString();
      if (firstReveal) {
        await markParticipantRevealed(participant.groupId, participant.participantId, revealedAt);
      }

      const response: RevealResponse = {
        firstReveal,
        revealedAt,
        recipient: {
          name: receiver.name,
          wishlist: receiver.wishlist,
        },
      };
      return jsonResponse(200, response);
    }

    // POST /p/{token}/ack-notification
    if (routeKey === 'POST /p/{token}/ack-notification') {
      await clearParticipantNotification(participant.groupId, participant.participantId);
      return jsonResponse(200, { cleared: true });
    }

    throw new HttpError(404, 'Route not found.', 'NOT_FOUND');
  } catch (err) {
    return handleError(err);
  }
}

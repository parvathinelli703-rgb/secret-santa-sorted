import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { handleDropout, resolveForbiddenEdges, runDraw } from '@sss/shared';
import type {
  DrawActionResponse,
  DropoutActionResponse,
  GroupDetailResponse,
} from '@sss/shared';
import { getOrganiserSub } from '../lib/auth.js';
import {
  addForbiddenPair,
  commitDraw,
  commitDropoutRepair,
  createGroup,
  deleteForbiddenPair,
  getGroupMeta,
  listAssignmentsInternal,
  listForbiddenPairs,
  listGroupsByOrganiser,
  listParticipantsInternal,
  toGroupSummary,
  toOrganiserParticipantView,
} from '../lib/db.js';
import {
  HttpError,
  corsHeaders,
  handleError,
  jsonResponse,
  parseJsonBody,
  requireString,
} from '../lib/http.js';
import { emitAffectedNotifications } from '../lib/notify.js';

function assertOwnership(organiserSub: string, groupOwnerSub: string): void {
  if (organiserSub !== groupOwnerSub) {
    throw new HttpError(403, 'You do not have access to this exchange.', 'FORBIDDEN');
  }
}

export async function handler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> {
  const method = event.requestContext.http.method.toUpperCase();
  if (method === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders(), body: '' };
  }

  try {
    const organiserSub = getOrganiserSub(event);
    const routeKey = event.routeKey;
    const params = event.pathParameters ?? {};

    // POST /groups
    if (routeKey === 'POST /groups') {
      const body = parseJsonBody<{
        name?: unknown;
        budgetInr?: unknown;
        exchangeDate?: unknown;
        forbiddenNamePairs?: Array<{ a?: unknown; b?: unknown }>;
      }>(event);

      const name = requireString(body.name, 'Group name', 80);
      const budgetNum = Number(body.budgetInr);
      if (!Number.isFinite(budgetNum) || budgetNum < 100 || budgetNum > 100000) {
        throw new HttpError(400, 'Budget must be between ₹100 and ₹1,00,000.', 'VALIDATION_ERROR');
      }
      const exchangeDate = requireString(body.exchangeDate, 'Exchange date', 32);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(exchangeDate)) {
        throw new HttpError(400, 'Exchange date must use YYYY-MM-DD format.', 'VALIDATION_ERROR');
      }

      const pairs: Array<{ a: string; b: string }> = [];
      if (Array.isArray(body.forbiddenNamePairs)) {
        for (const p of body.forbiddenNamePairs.slice(0, 25)) {
          if (typeof p?.a === 'string' && typeof p?.b === 'string') {
            const a = p.a.trim();
            const b = p.b.trim();
            if (a && b && a.toLowerCase() !== b.toLowerCase()) {
              pairs.push({ a, b });
            }
          }
        }
      }

      const group = await createGroup({
        organiserSub,
        name,
        budgetInr: Math.round(budgetNum),
        exchangeDate,
        initialForbiddenNamePairs: pairs,
      });

      return jsonResponse(201, { group });
    }

    // GET /groups
    if (routeKey === 'GET /groups') {
      const groups = await listGroupsByOrganiser(organiserSub);
      return jsonResponse(200, { groups });
    }

    const groupId = params.groupId;
    if (!groupId) {
      throw new HttpError(404, 'Route not found.', 'NOT_FOUND');
    }

    const meta = await getGroupMeta(groupId);
    if (!meta) {
      throw new HttpError(404, 'Exchange group not found.', 'GROUP_NOT_FOUND');
    }
    assertOwnership(organiserSub, meta.organiserSub);

    // GET /groups/{groupId}
    // Privacy guarantee: NEVER queries ASSIGN#*, NEVER returns wishlists or tokens.
    if (routeKey === 'GET /groups/{groupId}') {
      const [participants, forbiddenPairs] = await Promise.all([
        listParticipantsInternal(groupId),
        listForbiddenPairs(groupId),
      ]);

      const payload: GroupDetailResponse = {
        group: toGroupSummary(meta),
        participants: participants.map(toOrganiserParticipantView),
        forbiddenPairs: forbiddenPairs.map((f) => ({
          pairId: f.pairId,
          a: f.a,
          b: f.b,
          kind: f.kind,
          createdAt: f.createdAt,
        })),
      };
      return jsonResponse(200, payload);
    }

    // POST /groups/{groupId}/forbidden-pairs
    if (routeKey === 'POST /groups/{groupId}/forbidden-pairs') {
      if (meta.status !== 'OPEN') {
        throw new HttpError(
          409,
          'Forbidden pairs cannot be changed after the draw has been run.',
          'ALREADY_DRAWN'
        );
      }

      const body = parseJsonBody<{ a?: unknown; b?: unknown; kind?: unknown }>(event);
      const a = requireString(body.a, 'First person', 80);
      const b = requireString(body.b, 'Second person', 80);
      const kind = body.kind === 'ID' ? 'ID' : 'NAME';

      if (a.toLowerCase() === b.toLowerCase()) {
        throw new HttpError(400, 'Please pick two different participants.', 'VALIDATION_ERROR');
      }

      const pair = await addForbiddenPair({ groupId, a, b, kind });
      return jsonResponse(201, { pair });
    }

    // DELETE /groups/{groupId}/forbidden-pairs/{pairId}
    if (routeKey === 'DELETE /groups/{groupId}/forbidden-pairs/{pairId}') {
      if (meta.status !== 'OPEN') {
        throw new HttpError(
          409,
          'Forbidden pairs cannot be changed after the draw has been run.',
          'ALREADY_DRAWN'
        );
      }
      const pairId = params.pairId;
      if (!pairId) throw new HttpError(400, 'Pair ID is required.');
      await deleteForbiddenPair(groupId, pairId);
      return jsonResponse(200, { deleted: true });
    }

    // POST /groups/{groupId}/draw
    // Runs single-cycle draw atomically; NEVER returns assignment pairs.
    if (routeKey === 'POST /groups/{groupId}/draw') {
      if (meta.status !== 'OPEN') {
        throw new HttpError(409, 'This exchange has already been drawn.', 'ALREADY_DRAWN');
      }

      const [participants, forbiddenRecords] = await Promise.all([
        listParticipantsInternal(groupId),
        listForbiddenPairs(groupId),
      ]);

      const active = participants.filter((p) => p.status === 'ACTIVE');
      if (active.length > 90) {
        throw new HttpError(
          400,
          'Atomic draws currently support up to 90 participants per group.',
          'GROUP_TOO_LARGE'
        );
      }

      const names: Record<string, string> = {};
      for (const p of active) names[p.participantId] = p.name;

      const edges = resolveForbiddenEdges(active, forbiddenRecords);
      const drawResult = runDraw(
        active.map((p) => p.participantId),
        edges,
        { names }
      );

      if (!drawResult.ok) {
        throw new HttpError(422, drawResult.error, drawResult.code);
      }

      const drawnAt = new Date().toISOString();
      await commitDraw({
        groupId,
        assignments: drawResult.assignments,
        drawnAt,
      });

      const response: DrawActionResponse = {
        status: 'DRAWN',
        drawnAt,
        participantCount: active.length,
      };
      return jsonResponse(200, response);
    }

    // POST /groups/{groupId}/participants/{participantId}/dropout
    // Splices/repairs single cycle atomically; returns only aggregate affectedCount
    // so the organiser cannot infer who drew the dropped participant.
    if (routeKey === 'POST /groups/{groupId}/participants/{participantId}/dropout') {
      if (meta.status !== 'DRAWN') {
        throw new HttpError(
          409,
          'Dropout repair is available only after the draw has been run.',
          'NOT_DRAWN'
        );
      }
      const participantId = params.participantId;
      if (!participantId) {
        throw new HttpError(400, 'Participant ID is required.');
      }

      const [participants, forbiddenRecords, assignmentItems] = await Promise.all([
        listParticipantsInternal(groupId),
        listForbiddenPairs(groupId),
        listAssignmentsInternal(groupId),
      ]);

      const target = participants.find((p) => p.participantId === participantId);
      if (!target || target.status === 'DROPPED') {
        throw new HttpError(404, 'Active participant not found in this draw.', 'NOT_FOUND');
      }

      const currentAssignments: Record<string, string> = {};
      for (const item of assignmentItems) {
        currentAssignments[item.giverId] = item.receiverId;
      }

      const activeAfterDrop = participants.filter(
        (p) => p.status === 'ACTIVE' && p.participantId !== participantId
      );
      const edges = resolveForbiddenEdges(activeAfterDrop, forbiddenRecords);

      const repair = handleDropout(currentAssignments, participantId, edges);
      if (!repair.ok) {
        throw new HttpError(422, repair.error, repair.code);
      }

      const now = new Date().toISOString();
      const reason = repair.strategy === 'SPLICE' ? 'DROPOUT_SPLICE' : 'DROPOUT_REPAIR';
      const notificationMessage =
        'Someone in your exchange had to step out, so your match has been quietly updated. Open your gift card again to reveal your new recipient.';

      await commitDropoutRepair({
        groupId,
        droppedId: participantId,
        newAssignments: repair.assignments,
        affectedParticipantIds: repair.affectedParticipantIds,
        reason,
        remainingCount: activeAfterDrop.length,
        now,
        notificationMessage,
      });

      emitAffectedNotifications(
        repair.affectedParticipantIds.map((pid) => ({
          groupId,
          participantId: pid,
          reason,
          message: notificationMessage,
          createdAt: now,
        }))
      );

      const response: DropoutActionResponse = {
        status: 'DRAWN',
        remainingCount: activeAfterDrop.length,
        affectedCount: repair.affectedParticipantIds.length,
      };
      return jsonResponse(200, response);
    }

    throw new HttpError(404, 'Route not found.', 'NOT_FOUND');
  } catch (err) {
    return handleError(err);
  }
}

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  TransactWriteCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import type {
  ForbiddenPairKind,
  ForbiddenPairRecord,
  GroupStatus,
  GroupSummary,
  OrganiserParticipantView,
  ParticipantStatus,
} from '@sss/shared';
import { generateId, generateInviteCode, hashToken } from './auth.js';

const TABLE_NAME = process.env.TABLE_NAME ?? 'secret-santa-sorted-dev';

const ddbClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(ddbClient, {
  marshallOptions: { removeUndefinedValues: true },
});

export interface GroupMetaItem {
  PK: string;
  SK: 'META';
  GSI1PK: string;
  GSI1SK: 'GROUP';
  GSI2PK: string;
  GSI2SK: string;
  entityType: 'GROUP';
  groupId: string;
  organiserSub: string;
  name: string;
  budgetInr: number;
  exchangeDate: string;
  inviteCode: string;
  status: GroupStatus;
  participantCount: number;
  activeCount: number;
  drawnAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ForbiddenPairItem extends ForbiddenPairRecord {
  PK: string;
  SK: string;
  entityType: 'FORBIDDEN';
}

export interface ParticipantItem {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: 'PARTICIPANT';
  entityType: 'PARTICIPANT';
  groupId: string;
  participantId: string;
  name: string;
  wishlist: string;
  status: ParticipantStatus;
  tokenHash: string;
  revealedAt?: string;
  notificationNote?: string;
  joinedAt: string;
  updatedAt: string;
}

export interface AssignmentItem {
  PK: string;
  SK: string;
  entityType: 'ASSIGNMENT';
  groupId: string;
  giverId: string;
  receiverId: string;
  version: number;
  updatedAt: string;
}

export function groupPK(groupId: string): string {
  return `GROUP#${groupId}`;
}

export function toGroupSummary(item: GroupMetaItem): GroupSummary {
  return {
    groupId: item.groupId,
    name: item.name,
    budgetInr: item.budgetInr,
    exchangeDate: item.exchangeDate,
    inviteCode: item.inviteCode,
    status: item.status,
    participantCount: item.participantCount ?? 0,
    activeCount: item.activeCount ?? item.participantCount ?? 0,
    drawnAt: item.drawnAt,
    createdAt: item.createdAt,
  };
}

/** Strictly excludes wishlist contents, tokens, and assignments from organiser responses. */
export function toOrganiserParticipantView(item: ParticipantItem): OrganiserParticipantView {
  return {
    participantId: item.participantId,
    name: item.name,
    status: item.status,
    hasWishlist: item.wishlist.trim().length > 0,
    hasRevealed: Boolean(item.revealedAt),
    joinedAt: item.joinedAt,
  };
}

export async function createGroup(params: {
  organiserSub: string;
  name: string;
  budgetInr: number;
  exchangeDate: string;
  initialForbiddenNamePairs?: Array<{ a: string; b: string }>;
}): Promise<GroupSummary> {
  const now = new Date().toISOString();
  const groupId = generateId('grp');
  const inviteCode = generateInviteCode(8);

  const meta: GroupMetaItem = {
    PK: groupPK(groupId),
    SK: 'META',
    GSI1PK: `INVITE#${inviteCode}`,
    GSI1SK: 'GROUP',
    GSI2PK: `ORG#${params.organiserSub}`,
    GSI2SK: `GROUP#${now}#${groupId}`,
    entityType: 'GROUP',
    groupId,
    organiserSub: params.organiserSub,
    name: params.name,
    budgetInr: params.budgetInr,
    exchangeDate: params.exchangeDate,
    inviteCode,
    status: 'OPEN',
    participantCount: 0,
    activeCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  const pairs = params.initialForbiddenNamePairs ?? [];
  if (pairs.length === 0) {
    await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: meta }));
  } else {
    const items = [
      { Put: { TableName: TABLE_NAME, Item: meta } },
      ...pairs.slice(0, 25).map((pair) => {
        const pairId = generateId('fp');
        const item: ForbiddenPairItem = {
          PK: groupPK(groupId),
          SK: `FORBIDDEN#${pairId}`,
          entityType: 'FORBIDDEN',
          pairId,
          a: pair.a,
          b: pair.b,
          kind: 'NAME',
          createdAt: now,
        };
        return { Put: { TableName: TABLE_NAME, Item: item } };
      }),
    ];
    await docClient.send(new TransactWriteCommand({ TransactItems: items }));
  }

  return toGroupSummary(meta);
}

export async function listGroupsByOrganiser(organiserSub: string): Promise<GroupSummary[]> {
  const res = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'GSI2',
      KeyConditionExpression: 'GSI2PK = :pk AND begins_with(GSI2SK, :sk)',
      ExpressionAttributeValues: {
        ':pk': `ORG#${organiserSub}`,
        ':sk': 'GROUP#',
      },
      ScanIndexForward: false,
    })
  );
  return ((res.Items ?? []) as GroupMetaItem[]).map(toGroupSummary);
}

export async function getGroupMeta(groupId: string): Promise<GroupMetaItem | null> {
  const res = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: groupPK(groupId), SK: 'META' },
    })
  );
  return (res.Item as GroupMetaItem | undefined) ?? null;
}

export async function getGroupByInviteCode(inviteCode: string): Promise<GroupMetaItem | null> {
  const res = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'GSI1',
      KeyConditionExpression: 'GSI1PK = :pk AND GSI1SK = :sk',
      ExpressionAttributeValues: {
        ':pk': `INVITE#${inviteCode.toUpperCase()}`,
        ':sk': 'GROUP',
      },
      Limit: 1,
    })
  );
  return ((res.Items ?? [])[0] as GroupMetaItem | undefined) ?? null;
}

export async function listForbiddenPairs(groupId: string): Promise<ForbiddenPairItem[]> {
  const res = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
      ExpressionAttributeValues: {
        ':pk': groupPK(groupId),
        ':sk': 'FORBIDDEN#',
      },
    })
  );
  return (res.Items ?? []) as ForbiddenPairItem[];
}

export async function listParticipantsInternal(groupId: string): Promise<ParticipantItem[]> {
  const res = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
      ExpressionAttributeValues: {
        ':pk': groupPK(groupId),
        ':sk': 'PART#',
      },
    })
  );
  return ((res.Items ?? []) as ParticipantItem[]).sort((a, b) =>
    a.joinedAt.localeCompare(b.joinedAt)
  );
}

export async function addForbiddenPair(params: {
  groupId: string;
  a: string;
  b: string;
  kind: ForbiddenPairKind;
}): Promise<ForbiddenPairRecord> {
  const pairId = generateId('fp');
  const now = new Date().toISOString();
  const item: ForbiddenPairItem = {
    PK: groupPK(params.groupId),
    SK: `FORBIDDEN#${pairId}`,
    entityType: 'FORBIDDEN',
    pairId,
    a: params.a,
    b: params.b,
    kind: params.kind,
    createdAt: now,
  };
  await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
  return {
    pairId: item.pairId,
    a: item.a,
    b: item.b,
    kind: item.kind,
    createdAt: item.createdAt,
  };
}

export async function deleteForbiddenPair(groupId: string, pairId: string): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { PK: groupPK(groupId), SK: `FORBIDDEN#${pairId}` },
    })
  );
}

export async function createParticipant(params: {
  groupId: string;
  name: string;
  wishlist: string;
  token: string;
}): Promise<ParticipantItem> {
  const now = new Date().toISOString();
  const participantId = generateId('prt');
  const tokenHash = hashToken(params.token);

  const item: ParticipantItem = {
    PK: groupPK(params.groupId),
    SK: `PART#${participantId}`,
    GSI1PK: `TOKEN#${tokenHash}`,
    GSI1SK: 'PARTICIPANT',
    entityType: 'PARTICIPANT',
    groupId: params.groupId,
    participantId,
    name: params.name,
    wishlist: params.wishlist,
    status: 'ACTIVE',
    tokenHash,
    joinedAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new TransactWriteCommand({
      TransactItems: [
        {
          Put: {
            TableName: TABLE_NAME,
            Item: item,
            ConditionExpression: 'attribute_not_exists(PK)',
          },
        },
        {
          Update: {
            TableName: TABLE_NAME,
            Key: { PK: groupPK(params.groupId), SK: 'META' },
            ConditionExpression: '#status = :open',
            UpdateExpression:
              'ADD participantCount :one, activeCount :one SET updatedAt = :now',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: {
              ':open': 'OPEN',
              ':one': 1,
              ':now': now,
            },
          },
        },
      ],
    })
  );

  return item;
}

export async function getParticipantByToken(token: string): Promise<ParticipantItem | null> {
  const tokenHash = hashToken(token);
  const res = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'GSI1',
      KeyConditionExpression: 'GSI1PK = :pk AND GSI1SK = :sk',
      ExpressionAttributeValues: {
        ':pk': `TOKEN#${tokenHash}`,
        ':sk': 'PARTICIPANT',
      },
      Limit: 1,
    })
  );
  return ((res.Items ?? [])[0] as ParticipantItem | undefined) ?? null;
}

export async function getParticipantById(
  groupId: string,
  participantId: string
): Promise<ParticipantItem | null> {
  const res = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: groupPK(groupId), SK: `PART#${participantId}` },
    })
  );
  return (res.Item as ParticipantItem | undefined) ?? null;
}

export async function updateParticipantWishlist(
  groupId: string,
  participantId: string,
  wishlist: string
): Promise<void> {
  await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: groupPK(groupId), SK: `PART#${participantId}` },
      UpdateExpression: 'SET wishlist = :w, updatedAt = :now',
      ExpressionAttributeValues: {
        ':w': wishlist,
        ':now': new Date().toISOString(),
      },
    })
  );
}

export async function markParticipantRevealed(
  groupId: string,
  participantId: string,
  revealedAt: string
): Promise<void> {
  await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: groupPK(groupId), SK: `PART#${participantId}` },
      UpdateExpression: 'SET revealedAt = :r, updatedAt = :r',
      ExpressionAttributeValues: { ':r': revealedAt },
    })
  );
}

export async function clearParticipantNotification(
  groupId: string,
  participantId: string
): Promise<void> {
  await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: groupPK(groupId), SK: `PART#${participantId}` },
      UpdateExpression: 'REMOVE notificationNote SET updatedAt = :now',
      ExpressionAttributeValues: { ':now': new Date().toISOString() },
    })
  );
}

/**
 * Fetches ONLY a single caller's own assignment item — never scans or queries
 * other participants' assignments.
 */
export async function getOwnAssignment(
  groupId: string,
  giverId: string
): Promise<AssignmentItem | null> {
  const res = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: groupPK(groupId), SK: `ASSIGN#${giverId}` },
    })
  );
  return (res.Item as AssignmentItem | undefined) ?? null;
}

/** Internal-only helper used exclusively by the draw/dropout state transition. */
export async function listAssignmentsInternal(groupId: string): Promise<AssignmentItem[]> {
  const res = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
      ExpressionAttributeValues: {
        ':pk': groupPK(groupId),
        ':sk': 'ASSIGN#',
      },
    })
  );
  return (res.Items ?? []) as AssignmentItem[];
}

export async function commitDraw(params: {
  groupId: string;
  assignments: Record<string, string>;
  drawnAt: string;
}): Promise<void> {
  const entries = Object.entries(params.assignments);
  const transactItems = [
    {
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: groupPK(params.groupId), SK: 'META' },
        ConditionExpression: '#status = :open',
        UpdateExpression:
          'SET #status = :drawn, drawnAt = :drawnAt, activeCount = :count, updatedAt = :drawnAt',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: {
          ':open': 'OPEN',
          ':drawn': 'DRAWN',
          ':drawnAt': params.drawnAt,
          ':count': entries.length,
        },
      },
    },
    ...entries.map(([giverId, receiverId]) => {
      const item: AssignmentItem = {
        PK: groupPK(params.groupId),
        SK: `ASSIGN#${giverId}`,
        entityType: 'ASSIGNMENT',
        groupId: params.groupId,
        giverId,
        receiverId,
        version: 1,
        updatedAt: params.drawnAt,
      };
      return {
        Put: { TableName: TABLE_NAME, Item: item },
      };
    }),
  ];

  await docClient.send(new TransactWriteCommand({ TransactItems: transactItems }));
}

export async function commitDropoutRepair(params: {
  groupId: string;
  droppedId: string;
  newAssignments: Record<string, string>;
  affectedParticipantIds: string[];
  reason: 'DROPOUT_SPLICE' | 'DROPOUT_REPAIR';
  remainingCount: number;
  now: string;
  notificationMessage: string;
}): Promise<void> {
  const transactItems: NonNullable<
    ConstructorParameters<typeof TransactWriteCommand>[0]['TransactItems']
  > = [
    {
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: groupPK(params.groupId), SK: 'META' },
        UpdateExpression: 'SET activeCount = :remaining, updatedAt = :now',
        ExpressionAttributeValues: {
          ':remaining': params.remainingCount,
          ':now': params.now,
        },
      },
    },
    {
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: groupPK(params.groupId), SK: `PART#${params.droppedId}` },
        ConditionExpression: '#status = :active',
        UpdateExpression: 'SET #status = :dropped, updatedAt = :now',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: {
          ':active': 'ACTIVE',
          ':dropped': 'DROPPED',
          ':now': params.now,
        },
      },
    },
    {
      Delete: {
        TableName: TABLE_NAME,
        Key: { PK: groupPK(params.groupId), SK: `ASSIGN#${params.droppedId}` },
      },
    },
  ];

  for (const giverId of params.affectedParticipantIds) {
    const receiverId = params.newAssignments[giverId];
    transactItems.push({
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: groupPK(params.groupId), SK: `ASSIGN#${giverId}` },
        UpdateExpression:
          'SET receiverId = :receiver, updatedAt = :now ADD version :one',
        ExpressionAttributeValues: {
          ':receiver': receiverId,
          ':now': params.now,
          ':one': 1,
        },
      },
    });
    transactItems.push({
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: groupPK(params.groupId), SK: `PART#${giverId}` },
        UpdateExpression: 'SET notificationNote = :note, updatedAt = :now REMOVE revealedAt',
        ExpressionAttributeValues: {
          ':note': params.notificationMessage,
          ':now': params.now,
        },
      },
    });
    transactItems.push({
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: groupPK(params.groupId),
          SK: `NOTIF#${params.now}#${giverId}`,
          entityType: 'NOTIFICATION',
          groupId: params.groupId,
          participantId: giverId,
          reason: params.reason,
          message: params.notificationMessage,
          createdAt: params.now,
        },
      },
    });
  }

  await docClient.send(new TransactWriteCommand({ TransactItems: transactItems }));
}

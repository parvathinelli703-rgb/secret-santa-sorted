/**
 * Zero-dependency local development API server mirroring the exact AWS Lambda
 * routes, privacy guarantees, and single-cycle draw/dropout logic using an
 * in-memory store. Use for instant local demos without AWS credentials.
 *
 * Run: npm run dev:api
 */
import http from 'node:http';
import {
  handleDropout,
  resolveForbiddenEdges,
  runDraw,
} from '@sss/shared';
import type {
  ForbiddenPairRecord,
  GroupDetailResponse,
  GroupStatus,
  ParticipantStatus,
} from '@sss/shared';
import {
  generateId,
  generateInviteCode,
  generateParticipantToken,
  hashToken,
} from './lib/auth.js';

interface LocalGroup {
  groupId: string;
  organiserSub: string;
  name: string;
  budgetInr: number;
  exchangeDate: string;
  inviteCode: string;
  status: GroupStatus;
  drawnAt?: string;
  createdAt: string;
}

interface LocalParticipant {
  participantId: string;
  groupId: string;
  name: string;
  wishlist: string;
  status: ParticipantStatus;
  tokenHash: string;
  revealedAt?: string;
  notificationNote?: string;
  joinedAt: string;
}

const PORT = Number(process.env.PORT ?? 4000);
const groups = new Map<string, LocalGroup>();
const forbiddenByGroup = new Map<string, ForbiddenPairRecord[]>();
const participantsByGroup = new Map<string, LocalParticipant[]>();
const participantByTokenHash = new Map<string, LocalParticipant>();
const assignmentsByGroup = new Map<string, Record<string, string>>();

// Seed one inviting demo group for instant exploration (still OPEN so users can join or draw!)
function seedDemo(): void {
  const now = new Date().toISOString();
  const groupId = 'grp_winter_demo';
  const demoGroup: LocalGroup = {
    groupId,
    organiserSub: 'local-demo-organiser',
    name: 'Koramangala Winter Gathering',
    budgetInr: 1500,
    exchangeDate: '2026-12-25',
    inviteCode: 'SNOW2026',
    status: 'OPEN',
    createdAt: now,
  };
  groups.set(groupId, demoGroup);
  forbiddenByGroup.set(groupId, [
    {
      pairId: 'fp_demo_1',
      a: 'Aarav',
      b: 'Meera',
      kind: 'NAME',
      createdAt: now,
    },
  ]);

  const demoPeople = [
    { name: 'Aarav', wishlist: 'Single-origin Darjeeling tea sampler, or a hardcover sci-fi novel.' },
    { name: 'Meera', wishlist: 'Beeswax pillar candles, warm wool socks (UK 6), or dark chocolate.' },
    { name: 'Kabir', wishlist: 'Pour-over coffee gooseneck kettle accessory, ceramic mug, or indie vinyl.' },
    { name: 'Diya', wishlist: 'Fountain pen ink bottle (forest green), dotted journal, or botanical prints.' },
  ];
  const list: LocalParticipant[] = [];
  for (const person of demoPeople) {
    const token = generateParticipantToken();
    const p: LocalParticipant = {
      participantId: generateId('prt'),
      groupId,
      name: person.name,
      wishlist: person.wishlist,
      status: 'ACTIVE',
      tokenHash: hashToken(token),
      joinedAt: now,
    };
    list.push(p);
    participantByTokenHash.set(p.tokenHash, p);
  }
  participantsByGroup.set(groupId, list);
}

seedDemo();

function send(res: http.ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
  });
  res.end(JSON.stringify(body));
}

async function readBody<T = Record<string, unknown>>(req: http.IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  if (chunks.length === 0) return {} as T;
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as T;
}

function getLocalSub(req: http.IncomingMessage): string {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return '';
  }
  const token = auth.slice('Bearer '.length).trim();
  if (token.startsWith('local:')) return token.slice('local:'.length);
  return 'local-demo-organiser';
}

function groupSummary(g: LocalGroup) {
  const parts = participantsByGroup.get(g.groupId) ?? [];
  return {
    groupId: g.groupId,
    name: g.name,
    budgetInr: g.budgetInr,
    exchangeDate: g.exchangeDate,
    inviteCode: g.inviteCode,
    status: g.status,
    participantCount: parts.length,
    activeCount: parts.filter((p) => p.status === 'ACTIVE').length,
    drawnAt: g.drawnAt,
    createdAt: g.createdAt,
  };
}

const server = http.createServer(async (req, res) => {
  const method = req.method?.toUpperCase() ?? 'GET';
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    });
    res.end();
    return;
  }

  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  const path = url.pathname;

  try {
    if (method === 'GET' && path === '/health') {
      return send(res, 200, { ok: true, mode: 'local-memory' });
    }

    // ---- Public Invite Routes ----
    let m = path.match(/^\/invite\/([^/]+)$/);
    if (method === 'GET' && m) {
      const code = decodeURIComponent(m[1]).toUpperCase();
      const g = [...groups.values()].find((x) => x.inviteCode === code);
      if (!g) return send(res, 404, { error: 'This invite link is invalid or has expired.' });
      const parts = participantsByGroup.get(g.groupId) ?? [];
      return send(res, 200, {
        group: {
          groupId: g.groupId,
          name: g.name,
          budgetInr: g.budgetInr,
          exchangeDate: g.exchangeDate,
          status: g.status,
          participantCount: parts.filter((p) => p.status === 'ACTIVE').length,
          forbiddenHintCount: (forbiddenByGroup.get(g.groupId) ?? []).length,
        },
      });
    }

    m = path.match(/^\/invite\/([^/]+)\/join$/);
    if (method === 'POST' && m) {
      const code = decodeURIComponent(m[1]).toUpperCase();
      const g = [...groups.values()].find((x) => x.inviteCode === code);
      if (!g) return send(res, 404, { error: 'This invite link is invalid or has expired.' });
      if (g.status !== 'OPEN') {
        return send(res, 409, {
          error: 'This exchange has already been drawn and is closed to new participants.',
        });
      }
      const body = await readBody<{ name?: string; wishlist?: string }>(req);
      const name = (body.name ?? '').trim();
      const wishlist = (body.wishlist ?? '').trim();
      if (!name) return send(res, 400, { error: 'Your name is required.' });
      const token = generateParticipantToken();
      const p: LocalParticipant = {
        participantId: generateId('prt'),
        groupId: g.groupId,
        name,
        wishlist,
        status: 'ACTIVE',
        tokenHash: hashToken(token),
        joinedAt: new Date().toISOString(),
      };
      const list = participantsByGroup.get(g.groupId) ?? [];
      list.push(p);
      participantsByGroup.set(g.groupId, list);
      participantByTokenHash.set(p.tokenHash, p);

      return send(res, 201, {
        participantId: p.participantId,
        name: p.name,
        token,
        personalPath: `/waiting/${token}`,
        group: {
          groupId: g.groupId,
          name: g.name,
          budgetInr: g.budgetInr,
          exchangeDate: g.exchangeDate,
          status: g.status,
          participantCount: list.filter((x) => x.status === 'ACTIVE').length,
          forbiddenHintCount: (forbiddenByGroup.get(g.groupId) ?? []).length,
        },
      });
    }

    // ---- Participant Token Routes ----
    m = path.match(/^\/p\/([^/]+)$/);
    if (method === 'GET' && m) {
      const token = decodeURIComponent(m[1]);
      const p = participantByTokenHash.get(hashToken(token));
      if (!p) return send(res, 404, { error: 'We could not find a participant for this link.' });
      const g = groups.get(p.groupId)!;
      const parts = participantsByGroup.get(g.groupId) ?? [];
      let recipient: { name: string; wishlist: string } | undefined;
      if (g.status === 'DRAWN' && p.status === 'ACTIVE' && p.revealedAt) {
        const receiverId = assignmentsByGroup.get(g.groupId)?.[p.participantId];
        const receiver = parts.find((x) => x.participantId === receiverId);
        if (receiver) recipient = { name: receiver.name, wishlist: receiver.wishlist };
      }
      return send(res, 200, {
        participantId: p.participantId,
        name: p.name,
        wishlist: p.wishlist,
        status: p.status,
        hasRevealed: Boolean(p.revealedAt),
        revealedAt: p.revealedAt,
        notificationNote: p.notificationNote,
        group: {
          groupId: g.groupId,
          name: g.name,
          budgetInr: g.budgetInr,
          exchangeDate: g.exchangeDate,
          status: g.status,
          drawnAt: g.drawnAt,
          participantCount: parts.filter((x) => x.status === 'ACTIVE').length,
          forbiddenHintCount: (forbiddenByGroup.get(g.groupId) ?? []).length,
        },
        ...(recipient ? { recipient } : {}),
      });
    }

    m = path.match(/^\/p\/([^/]+)\/wishlist$/);
    if (method === 'PUT' && m) {
      const p = participantByTokenHash.get(hashToken(decodeURIComponent(m[1])));
      if (!p) return send(res, 404, { error: 'Invalid personal link.' });
      const body = await readBody<{ wishlist?: string }>(req);
      p.wishlist = (body.wishlist ?? '').trim().slice(0, 1200);
      return send(res, 200, { wishlist: p.wishlist, updatedAt: new Date().toISOString() });
    }

    m = path.match(/^\/p\/([^/]+)\/reveal$/);
    if (method === 'POST' && m) {
      const p = participantByTokenHash.get(hashToken(decodeURIComponent(m[1])));
      if (!p) return send(res, 404, { error: 'Invalid personal link.' });
      const g = groups.get(p.groupId)!;
      if (g.status !== 'DRAWN') return send(res, 409, { error: 'The draw has not been run yet.' });
      const receiverId = assignmentsByGroup.get(g.groupId)?.[p.participantId];
      const receiver = (participantsByGroup.get(g.groupId) ?? []).find(
        (x) => x.participantId === receiverId
      );
      if (!receiver) return send(res, 404, { error: 'No assignment found.' });
      const firstReveal = !p.revealedAt;
      if (firstReveal) p.revealedAt = new Date().toISOString();
      return send(res, 200, {
        firstReveal,
        revealedAt: p.revealedAt,
        recipient: { name: receiver.name, wishlist: receiver.wishlist },
      });
    }

    m = path.match(/^\/p\/([^/]+)\/ack-notification$/);
    if (method === 'POST' && m) {
      const p = participantByTokenHash.get(hashToken(decodeURIComponent(m[1])));
      if (!p) return send(res, 404, { error: 'Invalid personal link.' });
      delete p.notificationNote;
      return send(res, 200, { cleared: true });
    }

    // ---- Organiser Routes ----
    const sub = getLocalSub(req);
    if (!sub) return send(res, 401, { error: 'Organiser sign-in required.' });

    if (method === 'GET' && path === '/groups') {
      const list = [...groups.values()]
        .filter((g) => g.organiserSub === sub)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(groupSummary);
      return send(res, 200, { groups: list });
    }

    if (method === 'POST' && path === '/groups') {
      const body = await readBody<{
        name?: string;
        budgetInr?: number;
        exchangeDate?: string;
        forbiddenNamePairs?: Array<{ a?: string; b?: string }>;
      }>(req);
      const name = (body.name ?? '').trim();
      if (!name) return send(res, 400, { error: 'Group name is required.' });
      const budgetInr = Math.round(Number(body.budgetInr ?? 1000));
      const exchangeDate = (body.exchangeDate ?? '').trim();
      const groupId = generateId('grp');
      const now = new Date().toISOString();
      const g: LocalGroup = {
        groupId,
        organiserSub: sub,
        name,
        budgetInr,
        exchangeDate,
        inviteCode: generateInviteCode(8),
        status: 'OPEN',
        createdAt: now,
      };
      groups.set(groupId, g);
      participantsByGroup.set(groupId, []);
      const fp: ForbiddenPairRecord[] = [];
      for (const pair of body.forbiddenNamePairs ?? []) {
        const a = (pair.a ?? '').trim();
        const b = (pair.b ?? '').trim();
        if (a && b && a.toLowerCase() !== b.toLowerCase()) {
          fp.push({ pairId: generateId('fp'), a, b, kind: 'NAME', createdAt: now });
        }
      }
      forbiddenByGroup.set(groupId, fp);
      return send(res, 201, { group: groupSummary(g) });
    }

    m = path.match(/^\/groups\/([^/]+)$/);
    if (method === 'GET' && m) {
      const g = groups.get(m[1]);
      if (!g) return send(res, 404, { error: 'Exchange group not found.' });
      if (g.organiserSub !== sub) return send(res, 403, { error: 'Forbidden.' });
      const parts = participantsByGroup.get(g.groupId) ?? [];
      const payload: GroupDetailResponse = {
        group: groupSummary(g),
        participants: parts.map((p) => ({
          participantId: p.participantId,
          name: p.name,
          status: p.status,
          hasWishlist: p.wishlist.trim().length > 0,
          hasRevealed: Boolean(p.revealedAt),
          joinedAt: p.joinedAt,
        })),
        forbiddenPairs: forbiddenByGroup.get(g.groupId) ?? [],
      };
      return send(res, 200, payload);
    }

    m = path.match(/^\/groups\/([^/]+)\/forbidden-pairs$/);
    if (method === 'POST' && m) {
      const g = groups.get(m[1]);
      if (!g || g.organiserSub !== sub) return send(res, 404, { error: 'Group not found.' });
      if (g.status !== 'OPEN') return send(res, 409, { error: 'Already drawn.' });
      const body = await readBody<{ a?: string; b?: string; kind?: 'ID' | 'NAME' }>(req);
      const a = (body.a ?? '').trim();
      const b = (body.b ?? '').trim();
      if (!a || !b || a.toLowerCase() === b.toLowerCase()) {
        return send(res, 400, { error: 'Please pick two different participants.' });
      }
      const pair: ForbiddenPairRecord = {
        pairId: generateId('fp'),
        a,
        b,
        kind: body.kind === 'ID' ? 'ID' : 'NAME',
        createdAt: new Date().toISOString(),
      };
      const list = forbiddenByGroup.get(g.groupId) ?? [];
      list.push(pair);
      forbiddenByGroup.set(g.groupId, list);
      return send(res, 201, { pair });
    }

    m = path.match(/^\/groups\/([^/]+)\/forbidden-pairs\/([^/]+)$/);
    if (method === 'DELETE' && m) {
      const g = groups.get(m[1]);
      if (!g || g.organiserSub !== sub) return send(res, 404, { error: 'Group not found.' });
      if (g.status !== 'OPEN') return send(res, 409, { error: 'Already drawn.' });
      const list = (forbiddenByGroup.get(g.groupId) ?? []).filter((x) => x.pairId !== m![2]);
      forbiddenByGroup.set(g.groupId, list);
      return send(res, 200, { deleted: true });
    }

    m = path.match(/^\/groups\/([^/]+)\/draw$/);
    if (method === 'POST' && m) {
      const g = groups.get(m[1]);
      if (!g || g.organiserSub !== sub) return send(res, 404, { error: 'Group not found.' });
      if (g.status !== 'OPEN') return send(res, 409, { error: 'Already drawn.' });
      const active = (participantsByGroup.get(g.groupId) ?? []).filter((p) => p.status === 'ACTIVE');
      const names: Record<string, string> = {};
      for (const p of active) names[p.participantId] = p.name;
      const edges = resolveForbiddenEdges(active, forbiddenByGroup.get(g.groupId) ?? []);
      const drawResult = runDraw(active.map((p) => p.participantId), edges, { names });
      if (!drawResult.ok) return send(res, 422, { error: drawResult.error, code: drawResult.code });
      assignmentsByGroup.set(g.groupId, drawResult.assignments);
      g.status = 'DRAWN';
      g.drawnAt = new Date().toISOString();
      return send(res, 200, {
        status: 'DRAWN',
        drawnAt: g.drawnAt,
        participantCount: active.length,
      });
    }

    m = path.match(/^\/groups\/([^/]+)\/participants\/([^/]+)\/dropout$/);
    if (method === 'POST' && m) {
      const g = groups.get(m[1]);
      if (!g || g.organiserSub !== sub) return send(res, 404, { error: 'Group not found.' });
      if (g.status !== 'DRAWN') return send(res, 409, { error: 'Not drawn yet.' });
      const pid = m[2];
      const parts = participantsByGroup.get(g.groupId) ?? [];
      const target = parts.find((p) => p.participantId === pid);
      if (!target || target.status === 'DROPPED') {
        return send(res, 404, { error: 'Active participant not found.' });
      }
      const current = assignmentsByGroup.get(g.groupId) ?? {};
      const activeAfter = parts.filter((p) => p.status === 'ACTIVE' && p.participantId !== pid);
      const edges = resolveForbiddenEdges(activeAfter, forbiddenByGroup.get(g.groupId) ?? []);
      const repair = handleDropout(current, pid, edges);
      if (!repair.ok) return send(res, 422, { error: repair.error, code: repair.code });

      target.status = 'DROPPED';
      assignmentsByGroup.set(g.groupId, repair.assignments);
      for (const affId of repair.affectedParticipantIds) {
        const aff = parts.find((p) => p.participantId === affId);
        if (aff) {
          aff.notificationNote =
            'Someone in your exchange had to step out, so your match has been quietly updated. Open your gift card again to reveal your new recipient.';
          delete aff.revealedAt;
        }
      }
      return send(res, 200, {
        status: 'DRAWN',
        remainingCount: activeAfter.length,
        affectedCount: repair.affectedParticipantIds.length,
      });
    }

    return send(res, 404, { error: 'Route not found.' });
  } catch (err) {
    console.error(err);
    return send(res, 500, { error: 'Internal server error.' });
  }
});

server.listen(PORT, () => {
  console.log(`Secret Santa, Sorted local API listening on http://localhost:${PORT}`);
  console.log(`Seeded demo invite code: SNOW2026`);
});

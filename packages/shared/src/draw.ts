import type { ForbiddenEdge, ForbiddenPairRecord } from './types.js';

export type DrawErrorCode =
  | 'INVALID_INPUT'
  | 'IMPOSSIBLE_DRAW'
  | 'IMPOSSIBLE_REPAIR'
  | 'SEARCH_LIMIT';

export interface DrawOptions {
  /**
   * Returns a uniformly random integer in [0, max).
   * Defaults to cryptographically strong randomness via Web Crypto when available.
   */
  randomInt?: (max: number) => number;
  /** Maximum backtracking node visits before aborting pathological graphs. */
  maxSteps?: number;
  /** Optional display names used to make impossible-draw errors easier to read. */
  names?: Record<string, string>;
}

export type DrawResult =
  | {
      ok: true;
      assignments: Record<string, string>;
      cycle: string[];
    }
  | {
      ok: false;
      code: DrawErrorCode;
      error: string;
    };

export type DropoutStrategy = 'SPLICE' | 'SWAP_REPAIR' | 'BACKTRACK_REPAIR';

export type DropoutResult =
  | {
      ok: true;
      assignments: Record<string, string>;
      cycle: string[];
      affectedParticipantIds: string[];
      strategy: DropoutStrategy;
      previousGiverId: string;
      previousReceiverId: string;
    }
  | {
      ok: false;
      code: DrawErrorCode;
      error: string;
    };

export function defaultRandomInt(max: number): number {
  if (max <= 1) return 0;
  const g = globalThis as typeof globalThis & {
    crypto?: { getRandomValues?: (arr: Uint32Array) => Uint32Array };
  };
  if (g.crypto?.getRandomValues) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let value = 0;
    do {
      g.crypto.getRandomValues(buf);
      value = buf[0] ?? 0;
    } while (value >= limit);
    return value % max;
  }
  return Math.floor(Math.random() * max);
}

function shuffle<T>(arr: T[], randomInt: (max: number) => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function edgeKey(a: string, b: string): string {
  return `${a}\0${b}`;
}

export function buildForbiddenSet(forbiddenPairs: ForbiddenEdge[]): Set<string> {
  const set = new Set<string>();
  for (const pair of forbiddenPairs) {
    if (!pair.a || !pair.b) continue;
    set.add(edgeKey(pair.a, pair.b));
    if ((pair.direction ?? 'both') === 'both') {
      set.add(edgeKey(pair.b, pair.a));
    }
  }
  return set;
}

export function resolveForbiddenEdges(
  participants: Array<{ participantId: string; name: string }>,
  records: ForbiddenPairRecord[]
): ForbiddenEdge[] {
  const edges: ForbiddenEdge[] = [];
  const activeById = new Set(participants.map((p) => p.participantId));
  const byName = new Map<string, string[]>();

  for (const p of participants) {
    const norm = p.name.trim().toLowerCase();
    const list = byName.get(norm) ?? [];
    list.push(p.participantId);
    byName.set(norm, list);
  }

  for (const rec of records) {
    if (rec.kind === 'ID') {
      if (activeById.has(rec.a) && activeById.has(rec.b)) {
        edges.push({ a: rec.a, b: rec.b, direction: 'both' });
      }
    } else {
      const aMatches = byName.get(rec.a.trim().toLowerCase()) ?? [];
      const bMatches = byName.get(rec.b.trim().toLowerCase()) ?? [];
      for (const aId of aMatches) {
        for (const bId of bMatches) {
          if (aId !== bId) {
            edges.push({ a: aId, b: bId, direction: 'both' });
          }
        }
      }
    }
  }

  return edges;
}

export function verifyCycle(
  assignments: Record<string, string>,
  expectedIds: string[],
  forbiddenPairs: ForbiddenEdge[] = []
): { valid: boolean; reason?: string; cycle?: string[] } {
  const expectedSet = new Set(expectedIds);
  if (expectedSet.size !== expectedIds.length) {
    return { valid: false, reason: 'Duplicate participant IDs provided.' };
  }
  const keys = Object.keys(assignments);
  if (keys.length !== expectedIds.length) {
    return {
      valid: false,
      reason: `Expected ${expectedIds.length} assignments, found ${keys.length}.`,
    };
  }

  const forbidden = buildForbiddenSet(forbiddenPairs);
  const seenReceivers = new Set<string>();

  for (const giver of expectedIds) {
    const receiver = assignments[giver];
    if (!receiver || !expectedSet.has(receiver)) {
      return { valid: false, reason: `Invalid receiver for ${giver}.` };
    }
    if (receiver === giver) {
      return { valid: false, reason: `Self-draw detected for ${giver}.` };
    }
    if (forbidden.has(edgeKey(giver, receiver))) {
      return { valid: false, reason: `Forbidden edge detected: ${giver} -> ${receiver}.` };
    }
    if (seenReceivers.has(receiver)) {
      return { valid: false, reason: `Receiver ${receiver} assigned more than once.` };
    }
    seenReceivers.add(receiver);
  }

  // Confirm single cycle covering every expected participant
  const cycle: string[] = [];
  const visited = new Set<string>();
  let curr = expectedIds[0];
  while (curr !== undefined && !visited.has(curr)) {
    visited.add(curr);
    cycle.push(curr);
    curr = assignments[curr];
  }

  if (cycle.length !== expectedIds.length || curr !== expectedIds[0]) {
    return {
      valid: false,
      reason: `Assignments split into multiple cycles (first cycle covers ${cycle.length} of ${expectedIds.length}).`,
    };
  }

  return { valid: true, cycle };
}

function labelFor(id: string, names?: Record<string, string>): string {
  return names?.[id] ?? id;
}

function extractCycleFromStart(assignments: Record<string, string>, start: string): string[] {
  const cycle: string[] = [];
  const visited = new Set<string>();
  let curr = start;
  while (curr && !visited.has(curr)) {
    visited.add(curr);
    cycle.push(curr);
    curr = assignments[curr];
  }
  return cycle;
}

/**
 * Finds a single Hamiltonian cycle covering all participants using randomised
 * backtracking with MRV start selection and forward-checking pruning.
 */
export function runDraw(
  participantIds: string[],
  forbiddenPairs: ForbiddenEdge[] = [],
  options: DrawOptions = {}
): DrawResult {
  const randomInt = options.randomInt ?? defaultRandomInt;
  const maxSteps = options.maxSteps ?? 250_000;
  const names = options.names;

  if (participantIds.length < 2) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: 'At least 2 participants are required to run a draw.',
    };
  }

  const idSet = new Set(participantIds);
  if (idSet.size !== participantIds.length) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: 'Participant list contains duplicate IDs.',
    };
  }

  const n = participantIds.length;
  const forbidden = buildForbiddenSet(forbiddenPairs);

  const outMap = new Map<string, string[]>();
  const inCount = new Map<string, number>();

  for (const id of participantIds) {
    outMap.set(id, []);
    inCount.set(id, 0);
  }

  for (const u of participantIds) {
    for (const v of participantIds) {
      if (u === v) continue;
      if (forbidden.has(edgeKey(u, v))) continue;
      outMap.get(u)!.push(v);
      inCount.set(v, (inCount.get(v) ?? 0) + 1);
    }
  }

  // Fast degree feasibility check with specific human-readable errors
  for (const id of participantIds) {
    const outDeg = outMap.get(id)!.length;
    if (outDeg === 0) {
      return {
        ok: false,
        code: 'IMPOSSIBLE_DRAW',
        error: `Draw is impossible: ${labelFor(id, names)} has no one left they are allowed to draw. Remove a forbidden pair or invite another participant.`,
      };
    }
    if ((inCount.get(id) ?? 0) === 0) {
      return {
        ok: false,
        code: 'IMPOSSIBLE_DRAW',
        error: `Draw is impossible: nobody is allowed to draw ${labelFor(id, names)}. Remove a forbidden pair or invite another participant.`,
      };
    }
  }

  // Pick the most constrained node as the start of the cycle (ties randomised)
  const shuffledIds = shuffle(participantIds, randomInt);
  shuffledIds.sort((a, b) => outMap.get(a)!.length - outMap.get(b)!.length);
  const start = shuffledIds[0];

  const path: string[] = [start];
  const visited = new Set<string>([start]);
  let steps = 0;
  let hitLimit = false;

  const isAllowed = (u: string, v: string) => u !== v && !forbidden.has(edgeKey(u, v));

  function forwardCheck(current: string): boolean {
    // Every unvisited vertex must still have at least one valid outgoing edge
    // (either to another unvisited vertex or back to start) and at least one
    // valid incoming edge (either from current or another unvisited vertex).
    for (const node of participantIds) {
      if (visited.has(node)) continue;
      let hasOut = isAllowed(node, start);
      if (!hasOut) {
        for (const next of outMap.get(node)!) {
          if (!visited.has(next)) {
            hasOut = true;
            break;
          }
        }
      }
      if (!hasOut) return false;

      let hasIn = isAllowed(current, node);
      if (!hasIn) {
        for (const prev of participantIds) {
          if (!visited.has(prev) && isAllowed(prev, node)) {
            hasIn = true;
            break;
          }
        }
      }
      if (!hasIn) return false;
    }

    // Start must still be reachable from at least one unvisited vertex
    for (const node of participantIds) {
      if (!visited.has(node) && isAllowed(node, start)) {
        return true;
      }
    }
    return false;
  }

  function backtrack(current: string): boolean {
    if (steps++ > maxSteps) {
      hitLimit = true;
      return false;
    }

    if (path.length === n) {
      return isAllowed(current, start);
    }

    const candidates = shuffle(
      outMap.get(current)!.filter((next) => !visited.has(next)),
      randomInt
    );

    for (const next of candidates) {
      visited.add(next);
      path.push(next);

      if (path.length === n || forwardCheck(next)) {
        if (backtrack(next)) return true;
      }

      path.pop();
      visited.delete(next);
      if (hitLimit) return false;
    }

    return false;
  }

  const found = backtrack(start);

  if (!found) {
    if (hitLimit) {
      return {
        ok: false,
        code: 'SEARCH_LIMIT',
        error:
          'Could not find a valid single-cycle draw within the search limit. Try relaxing one or two forbidden pairs.',
      };
    }
    return {
      ok: false,
      code: 'IMPOSSIBLE_DRAW',
      error:
        'No valid single gift-exchange cycle exists with the current forbidden pairs. Remove a restriction or invite another participant.',
    };
  }

  const assignments: Record<string, string> = {};
  for (let i = 0; i < path.length; i++) {
    assignments[path[i]] = path[(i + 1) % path.length];
  }

  const check = verifyCycle(assignments, participantIds, forbiddenPairs);
  if (!check.valid) {
    return {
      ok: false,
      code: 'IMPOSSIBLE_DRAW',
      error: check.reason ?? 'Generated draw failed cycle verification.',
    };
  }

  return { ok: true, assignments, cycle: check.cycle ?? path };
}

/**
 * Min-change fallback backtracking when neither direct splice nor a 3-segment
 * swap satisfies a tightly constrained graph after a dropout.
 * Orders candidate outgoing edges with existing assignments first so unaffected
 * participants are preserved wherever possible.
 */
function repairWithMinChangeBacktrack(
  remainingIds: string[],
  existingAssignments: Record<string, string>,
  forbiddenPairs: ForbiddenEdge[],
  maxSteps: number,
  randomInt: (max: number) => number
): { assignments: Record<string, string>; cycle: string[] } | null {
  const forbidden = buildForbiddenSet(forbiddenPairs);
  const n = remainingIds.length;
  const start = remainingIds[0];

  const orderedOut = new Map<string, string[]>();
  for (const u of remainingIds) {
    const preferred = existingAssignments[u];
    const others = shuffle(
      remainingIds.filter((v) => v !== u && v !== preferred && !forbidden.has(edgeKey(u, v))),
      randomInt
    );
    const list: string[] = [];
    if (preferred && preferred !== u && remainingIds.includes(preferred) && !forbidden.has(edgeKey(u, preferred))) {
      list.push(preferred);
    }
    list.push(...others);
    orderedOut.set(u, list);
  }

  const path: string[] = [start];
  const visited = new Set<string>([start]);
  let steps = 0;

  function dfs(curr: string): boolean {
    if (steps++ > maxSteps) return false;
    if (path.length === n) {
      return curr !== start && !forbidden.has(edgeKey(curr, start));
    }
    for (const next of orderedOut.get(curr)!) {
      if (visited.has(next)) continue;
      visited.add(next);
      path.push(next);
      if (dfs(next)) return true;
      path.pop();
      visited.delete(next);
    }
    return false;
  }

  if (!dfs(start)) return null;

  const assignments: Record<string, string> = {};
  for (let i = 0; i < path.length; i++) {
    assignments[path[i]] = path[(i + 1) % path.length];
  }

  return { assignments, cycle: path };
}

/**
 * Removes participant B from an active single-cycle draw.
 * 1. Splices giver(A) -> B -> receiver(C) into A -> C if allowed (only A affected).
 * 2. If A -> C is forbidden, performs a minimal 3-segment swap keeping every
 *    other edge in the cycle completely unchanged (3 givers affected: A, X, W).
 *    Single-node relocations are preferred first.
 * 3. If no 3-segment swap is feasible, runs a min-change backtracking repair
 *    that preserves as many existing assignments as possible.
 */
export function handleDropout(
  assignments: Record<string, string>,
  droppedId: string,
  forbiddenPairs: ForbiddenEdge[] = [],
  options: DrawOptions = {}
): DropoutResult {
  const randomInt = options.randomInt ?? defaultRandomInt;
  const maxSteps = options.maxSteps ?? 150_000;
  const allIds = Object.keys(assignments);

  if (!(droppedId in assignments)) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: 'Participant is not part of the current draw.',
    };
  }

  if (allIds.length <= 2) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: 'Cannot remove participant: fewer than 2 participants would remain.',
    };
  }

  const cycleCheck = verifyCycle(assignments, allIds, []);
  if (!cycleCheck.valid) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: `Current assignments are not a valid single cycle: ${cycleCheck.reason}`,
    };
  }

  const forbidden = buildForbiddenSet(forbiddenPairs);
  const isAllowed = (u: string, v: string) => u !== v && !forbidden.has(edgeKey(u, v));

  // Locate A -> B -> C
  const receiverC = assignments[droppedId];
  const giverA = allIds.find((g) => assignments[g] === droppedId);
  if (!giverA || !receiverC) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: 'Could not locate adjacent participants in the cycle.',
    };
  }

  const remainingIds = allIds.filter((id) => id !== droppedId);
  const baseAssignments: Record<string, string> = {};
  for (const id of remainingIds) {
    baseAssignments[id] = assignments[id];
  }

  // Case 1: Direct splice A -> C
  if (isAllowed(giverA, receiverC)) {
    baseAssignments[giverA] = receiverC;
    const verification = verifyCycle(baseAssignments, remainingIds, forbiddenPairs);
    if (verification.valid) {
      return {
        ok: true,
        assignments: baseAssignments,
        cycle: verification.cycle ?? extractCycleFromStart(baseAssignments, receiverC),
        affectedParticipantIds: [giverA],
        strategy: 'SPLICE',
        previousGiverId: giverA,
        previousReceiverId: receiverC,
      };
    }
  }

  // Path after removing B: v_0 (C) -> v_1 -> ... -> v_k (A), length = n - 1
  const path: string[] = [];
  let curr = receiverC;
  while (curr !== droppedId) {
    path.push(curr);
    if (curr === giverA) break;
    curr = assignments[curr];
  }

  const k = path.length - 1;

  // Case 2: 3-segment swap (preserves EVERY other directed edge in the cycle!)
  // Split path into S1=[0..i], S2=[i+1..j], S3=[j+1..k] with 0 <= i < j < k.
  // Replace (X=v_i -> Y=v_{i+1}), (W=v_j -> Z=v_{j+1}), and broken (A=v_k -> C=v_0)
  // with: A -> Y, W -> C, X -> Z.
  // Single-node relocations (j === i + 1) are collected first for minimal surprise.
  const singleNodeCandidates: Array<{ i: number; j: number }> = [];
  const segmentCandidates: Array<{ i: number; j: number }> = [];

  for (let i = 0; i < k - 1; i++) {
    const X = path[i];
    const Y = path[i + 1];
    if (!isAllowed(giverA, Y)) continue;

    for (let j = i + 1; j < k; j++) {
      const W = path[j];
      const Z = path[j + 1];
      if (!isAllowed(W, receiverC)) continue;
      if (!isAllowed(X, Z)) continue;

      if (j === i + 1) {
        singleNodeCandidates.push({ i, j });
      } else {
        segmentCandidates.push({ i, j });
      }
    }
  }

  const orderedSwaps = [
    ...shuffle(singleNodeCandidates, randomInt),
    ...shuffle(segmentCandidates, randomInt),
  ];

  for (const { i, j } of orderedSwaps) {
    const X = path[i];
    const Y = path[i + 1];
    const W = path[j];
    const Z = path[j + 1];

    const repaired: Record<string, string> = { ...baseAssignments };
    repaired[giverA] = Y;
    repaired[W] = receiverC;
    repaired[X] = Z;

    const verification = verifyCycle(repaired, remainingIds, forbiddenPairs);
    if (verification.valid) {
      const affected = Array.from(new Set([giverA, X, W]));
      return {
        ok: true,
        assignments: repaired,
        cycle: verification.cycle ?? extractCycleFromStart(repaired, receiverC),
        affectedParticipantIds: affected,
        strategy: 'SWAP_REPAIR',
        previousGiverId: giverA,
        previousReceiverId: receiverC,
      };
    }
  }

  // Case 3: Min-change backtracking fallback for heavily constrained graphs
  const repairedBt = repairWithMinChangeBacktrack(
    remainingIds,
    baseAssignments,
    forbiddenPairs,
    maxSteps,
    randomInt
  );

  if (repairedBt) {
    const verification = verifyCycle(repairedBt.assignments, remainingIds, forbiddenPairs);
    if (verification.valid) {
      const affected = remainingIds.filter(
        (id) => repairedBt.assignments[id] !== assignments[id]
      );
      return {
        ok: true,
        assignments: repairedBt.assignments,
        cycle: verification.cycle ?? repairedBt.cycle,
        affectedParticipantIds: affected,
        strategy: 'BACKTRACK_REPAIR',
        previousGiverId: giverA,
        previousReceiverId: receiverC,
      };
    }
  }

  return {
    ok: false,
    code: 'IMPOSSIBLE_REPAIR',
    error:
      'Removing this participant leaves no valid single gift-exchange cycle under the current forbidden pairs. Relax a restriction or adjust the group.',
  };
}

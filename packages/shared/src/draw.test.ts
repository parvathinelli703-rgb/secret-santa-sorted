import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  handleDropout,
  resolveForbiddenEdges,
  runDraw,
  verifyCycle,
} from './draw.js';
import type { ForbiddenEdge, ForbiddenPairRecord } from './types.js';

/** Deterministic mulberry32 PRNG for reproducible tests. */
function makeSeededRandomInt(seed: number): (max: number) => number {
  let state = seed >>> 0;
  return (max: number) => {
    if (max <= 1) return 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const u = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return Math.floor(u * max);
  };
}

describe('runDraw', () => {
  it('produces a valid single cycle covering all participants with no self-draws', () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
    const result = runDraw(ids, [], { randomInt: makeSeededRandomInt(42) });

    assert.equal(result.ok, true);
    if (!result.ok) return;

    assert.equal(result.cycle.length, ids.length);
    const check = verifyCycle(result.assignments, ids, []);
    assert.equal(check.valid, true);
  });

  it('handles the minimal 2-participant group', () => {
    const result = runDraw(['a', 'b'], [], { randomInt: makeSeededRandomInt(1) });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.deepEqual(result.assignments, { a: 'b', b: 'a' });
  });

  it('fails clearly when fewer than 2 participants or duplicate IDs are provided', () => {
    const single = runDraw(['only-one']);
    assert.equal(single.ok, false);
    if (!single.ok) {
      assert.equal(single.code, 'INVALID_INPUT');
      assert.match(single.error, /at least 2/i);
    }

    const dup = runDraw(['a', 'b', 'a']);
    assert.equal(dup.ok, false);
    if (!dup.ok) {
      assert.equal(dup.code, 'INVALID_INPUT');
      assert.match(dup.error, /duplicate/i);
    }
  });

  it('honours symmetric forbidden pairs across many seeds', () => {
    const ids = ['aarav', 'meera', 'kabir', 'diya', 'rohan', 'ananya'];
    const forbidden: ForbiddenEdge[] = [
      { a: 'aarav', b: 'meera' },
      { a: 'kabir', b: 'diya' },
      { a: 'rohan', b: 'ananya' },
    ];

    for (let seed = 1; seed <= 50; seed++) {
      const result = runDraw(ids, forbidden, {
        randomInt: makeSeededRandomInt(seed),
      });
      assert.equal(result.ok, true, `seed ${seed} failed`);
      if (!result.ok) continue;

      const check = verifyCycle(result.assignments, ids, forbidden);
      assert.equal(check.valid, true, `seed ${seed}: ${check.reason}`);
      assert.notEqual(result.assignments.aarav, 'meera');
      assert.notEqual(result.assignments.meera, 'aarav');
    }
  });

  it('produces randomised cycles across different seeds', () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    const seen = new Set<string>();
    for (let seed = 1; seed <= 25; seed++) {
      const res = runDraw(ids, [], { randomInt: makeSeededRandomInt(seed * 97) });
      assert.equal(res.ok, true);
      if (res.ok) {
        seen.add(JSON.stringify(res.assignments));
      }
    }
    assert.ok(seen.size > 5, `expected varied draws, got only ${seen.size}`);
  });

  it('fails clearly when a participant has no allowed recipients', () => {
    const ids = ['a', 'b', 'c'];
    const forbidden: ForbiddenEdge[] = [
      { a: 'a', b: 'b' },
      { a: 'a', b: 'c' },
    ];
    const result = runDraw(ids, forbidden, {
      names: { a: 'Priya', b: 'Vikram', c: 'Neha' },
    });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.code, 'IMPOSSIBLE_DRAW');
      assert.match(result.error, /Priya/);
    }
  });

  it('detects impossible Hamiltonian cycles even when every node has degree >= 1', () => {
    // 2 disjoint couples with a bridge only one way / triangle+isolated pair:
    // Complete bipartite graph K_{2,3} has NO Hamiltonian cycle even though all
    // vertices have degree >= 2!
    const left = ['l1', 'l2'];
    const right = ['r1', 'r2', 'r3'];
    const ids = [...left, ...right];
    const forbidden: ForbiddenEdge[] = [
      { a: 'l1', b: 'l2' },
      { a: 'r1', b: 'r2' },
      { a: 'r1', b: 'r3' },
      { a: 'r2', b: 'r3' },
    ];
    const result = runDraw(ids, forbidden, { randomInt: makeSeededRandomInt(7) });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.code, 'IMPOSSIBLE_DRAW');
      assert.match(result.error, /no valid single/i);
    }
  });
});

describe('handleDropout', () => {
  it('splices A -> B -> C into A -> C and affects ONLY A when allowed', () => {
    const initial: Record<string, string> = {
      a: 'b',
      b: 'c',
      c: 'd',
      d: 'e',
      e: 'a',
    };
    const result = handleDropout(initial, 'b', []);
    assert.equal(result.ok, true);
    if (!result.ok) return;

    assert.equal(result.strategy, 'SPLICE');
    assert.deepEqual(result.affectedParticipantIds, ['a']);
    assert.equal(result.assignments.a, 'c');
    assert.equal(result.assignments.c, 'd');
    assert.equal(result.assignments.d, 'e');
    assert.equal(result.assignments.e, 'a');
    assert.equal('b' in result.assignments, false);

    const check = verifyCycle(result.assignments, ['a', 'c', 'd', 'e'], []);
    assert.equal(check.valid, true);
  });

  it('repairs via minimal 3-segment swap when A -> C is forbidden, leaving all other edges unchanged', () => {
    // Cycle: c -> d -> e -> f -> a -> b -> c
    // B drops out, so A='a', C='c'. Forbidden: a <-> c.
    const initial: Record<string, string> = {
      c: 'd',
      d: 'e',
      e: 'f',
      f: 'a',
      a: 'b',
      b: 'c',
    };
    const forbidden: ForbiddenEdge[] = [{ a: 'a', b: 'c' }];

    const result = handleDropout(initial, 'b', forbidden, {
      randomInt: makeSeededRandomInt(11),
    });

    assert.equal(result.ok, true);
    if (!result.ok) return;

    assert.equal(result.strategy, 'SWAP_REPAIR');
    assert.equal(result.affectedParticipantIds.length, 3);
    assert.ok(result.affectedParticipantIds.includes('a'));

    const remaining = ['a', 'c', 'd', 'e', 'f'];
    const check = verifyCycle(result.assignments, remaining, forbidden);
    assert.equal(check.valid, true, check.reason);

    // Every unaffected participant MUST keep their exact previous assignment
    for (const id of remaining) {
      if (!result.affectedParticipantIds.includes(id)) {
        assert.equal(result.assignments[id], initial[id]);
      }
    }
  });

  it('falls back to backtracking repair when no 3-segment swap exists', () => {
    // Cycle: a -> b -> c -> d -> e -> a. Drop b => remaining a, c, d, e.
    // Force a very tight valid cycle: c -> e -> d -> a -> c? No, forbid a-c:
    // Allow only: a -> d, d -> c, c -> e, e -> a (single unique cycle!)
    const initial: Record<string, string> = {
      a: 'b',
      b: 'c',
      c: 'd',
      d: 'e',
      e: 'a',
    };
    const forbidden: ForbiddenEdge[] = [
      { a: 'a', b: 'c', direction: 'a-to-b' },
      { a: 'a', b: 'e', direction: 'a-to-b' },
      { a: 'c', b: 'd', direction: 'a-to-b' },
      { a: 'd', b: 'e', direction: 'a-to-b' },
    ];
    const result = handleDropout(initial, 'b', forbidden, {
      randomInt: makeSeededRandomInt(3),
    });
    assert.equal(result.ok, true);
    if (!result.ok) return;

    const remaining = ['a', 'c', 'd', 'e'];
    const check = verifyCycle(result.assignments, remaining, forbidden);
    assert.equal(check.valid, true, check.reason);
    assert.ok(result.affectedParticipantIds.includes('a'));
  });

  it('returns clear error when dropout makes a 3-person group impossible', () => {
    const initial: Record<string, string> = { a: 'b', b: 'c', c: 'a' };
    const forbidden: ForbiddenEdge[] = [{ a: 'a', b: 'c' }];
    const result = handleDropout(initial, 'b', forbidden);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.code, 'IMPOSSIBLE_REPAIR');
    }
  });

  it('returns clear error when only 2 participants remain before dropout', () => {
    const result = handleDropout({ a: 'b', b: 'a' }, 'b', []);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.code, 'INVALID_INPUT');
      assert.match(result.error, /fewer than 2/i);
    }
  });
});

describe('resolveForbiddenEdges', () => {
  it('resolves both NAME and ID rules case-insensitively', () => {
    const participants = [
      { participantId: 'p1', name: 'Aarav' },
      { participantId: 'p2', name: 'Meera' },
      { participantId: 'p3', name: 'Kabir' },
    ];
    const rules: ForbiddenPairRecord[] = [
      { pairId: 'r1', a: 'aarav', b: 'MEERA', kind: 'NAME', createdAt: '' },
      { pairId: 'r2', a: 'p2', b: 'p3', kind: 'ID', createdAt: '' },
    ];
    const edges = resolveForbiddenEdges(participants, rules);
    assert.equal(edges.length, 2);
    assert.deepEqual(edges[0], { a: 'p1', b: 'p2', direction: 'both' });
    assert.deepEqual(edges[1], { a: 'p2', b: 'p3', direction: 'both' });
  });
});

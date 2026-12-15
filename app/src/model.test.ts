import { describe, expect, it } from 'vitest';

import type { Card, LifeFeed, Post, WorkFeed } from './api';
import { LIFE_FACES, WORK_MARKS } from './api';
import { FACE, ago, alertsOf, commentsShown, countsOf, flip, mapCells, momentWords, moodBar, nameOf, nextNote, notesOf, recount, SIDE_NAME, tapFace, weave, wordsToSend, writes } from './model';

const post = (id: string, by: string, at: string): Post => ({
  id, by, at, side: 'life', words: `words ${id}`, mark: null, about: null, link: null, place: null, tags: [], picture: null,
  reactions: { counts: {}, mine: null }, shares: 0, shared: null, comments: [],
});
const card: Card = { who: 'lane:game', kind: 'daemon', lane: 'game', daemon: 25, species: 'SPARKLE', types: [], category: null, colour: null, field: 'PLAY', role: 'Engineer', followers: 0 };

describe('the model', () => {
  it('names the sides as card F did, and flips between them', () => {
    expect(SIDE_NAME).toEqual({ life: 'OFF THE CLOCK', work: 'ON THE CLOCK' });
    expect(flip('life')).toBe('work');
    expect(flip(flip('life'))).toBe('life');
  });

  it('has a word for every face the site takes', () => {
    for (const f of [...LIFE_FACES, ...WORK_MARKS]) expect(FACE[f]).toBeDefined();
  });

  it('names a daemon by its nickname off the clock, by its role on it', () => {
    const profiles = [{ who: 'lane:game', handle: 'sparks', nickname: 'Sparky', about: null, likes: null, status: null, cover: null }];
    expect(nameOf('lane:game', 'life', { profiles, cards: [card] })).toBe('Sparky');
    expect(nameOf('lane:game', 'work', { profiles, cards: [card] })).toBe('SPARKLE · Engineer, game');
    expect(nameOf('person:sam', 'life', {})).toBe('sam');
    expect(nameOf('house', 'work', {})).toBe('the company');
  });

  it('says how long ago', () => {
    const now = Date.parse('2026-12-14T12:00:00Z');
    expect(ago('2026-12-14T11:59:30Z', now)).toBe('just now');
    expect(ago('2026-12-14T11:55:00Z', now)).toBe('5m');
    expect(ago('2026-12-14T09:00:00Z', now)).toBe('3h');
    expect(ago('2026-12-12T12:00:00Z', now)).toBe('2d');
    expect(ago('2026-11-01T12:00:00Z', now)).toBe('2026-11-01');
  });

  it('alerts only on whom you follow, since you last looked, both sides, newest first', () => {
    const life: LifeFeed = { side: 'life', posts: [post('a', 'lane:game', '2026-12-14T10:00:00Z'), post('b', 'lane:art', '2026-12-14T11:00:00Z'), post('c', 'lane:game', '2026-12-13T10:00:00Z')], more: false, profiles: [], friends: [], faces: [] };
    const work: WorkFeed = { side: 'work', items: [{ id: 'm:1', kind: 'PROMOTED', by: 'lane:game', lane: 'game', at: '2026-12-14T11:30:00Z', words: 'earned a rung', evidence: 'T-1', reactions: { counts: {}, mine: null } }], more: false, faces: [] };
    const a = alertsOf(['lane:game'], life, work, '2026-12-14T00:00:00Z');
    expect(a.map((x) => x.id)).toEqual(['m:1', 'a']);
    expect(a[0].words).toBe('PROMOTED: earned a rung');
    expect(alertsOf([], life, work, null)).toEqual([]);
  });

  it('shows counts biggest first, none of zero', () => {
    expect(countsOf({ glad: 2, sad: 0, wow: 5, ha: 2 })).toEqual([['wow', 5], ['glad', 2], ['ha', 2]]);
  });

  it('taps like a social feed: none becomes glad, a face is taken back', () => {
    expect(tapFace(null)).toBe('glad');
    expect(tapFace('love')).toBeNull();
  });

  it('recounts at once when a reaction changes', () => {
    expect(recount({ glad: 2 }, null, 'love')).toEqual({ glad: 2, love: 1 });
    expect(recount({ glad: 2, love: 1 }, 'love', 'glad')).toEqual({ glad: 3, love: 0 });
    expect(recount({ glad: 1 }, 'glad', null)).toEqual({ glad: 0 });
  });

  it('shows the newest two comments, the rest behind View more', () => {
    expect(commentsShown([1, 2, 3, 4, 5], false)).toEqual({ shown: [4, 5], hidden: 3 });
    expect(commentsShown([1, 2, 3, 4, 5], true)).toEqual({ shown: [1, 2, 3, 4, 5], hidden: 0 });
    expect(commentsShown([1, 2], false)).toEqual({ shown: [1, 2], hidden: 0 });
  });

  it('never plays the same note twice running, and reaches every note', () => {
    let prev = -1;
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) {
      const n = nextNote(prev, (i * 0.6180339) % 1);
      expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThan(6); expect(n).not.toBe(prev);
      seen.add(n); prev = n;
    }
    expect(seen.size).toBe(6);
  });

  it('places the bar\'s notes the same every time, in many colours', () => {
    expect(notesOf(10)).toEqual(notesOf(10));
    expect(new Set(notesOf(10).map((n) => n.colour)).size).toBeGreaterThan(4);
  });
});

describe('stage 5 and 6 helpers', () => {
  it('draws a mood from the middle', () => {
    expect(moodBar(0)).toEqual({ left: 50, width: 0 });
    expect(moodBar(4)).toEqual({ left: 50, width: 20 });
    expect(moodBar(-6)).toEqual({ left: 20, width: 30 });
    expect(moodBar(99)).toEqual({ left: 50, width: 50 });
    expect(moodBar(NaN)).toEqual({ left: 50, width: 0 });
  });
  it('lets only a member write', () => {
    expect(writes(null)).toBe(false);
    expect(writes({ kind: 'visitor' })).toBe(false);
    expect(writes({ kind: 'member' })).toBe(true);
    expect(writes({ kind: 'user' })).toBe(true);
  });
  it('sends words trimmed, never empty or too long', () => {
    expect(wordsToSend('  hello  ')).toBe('hello');
    expect(wordsToSend('   ')).toBeNull();
    expect(wordsToSend('x'.repeat(2001))).toBeNull();
  });
});

describe('employment (the daemon apps, stage 5.2)', () => {
  it('names both employers, the certificates and the staff room as given; an older site gives none', async () => {
    const { employment } = await import('./model');
    const base = { lane: 'game', role: 'Engineer', field: 'PLAY', since: null, rungs: [], solos: 0, feats: 0, colleagues: [],
      pay: { band: 'fair' }, timeOff: { taken: 0, allowance: 10 }, milestones: [], endorsed: [] };
    expect(employment(base)).toEqual({ employers: [], certificates: [], staffRoom: '' });
    expect(employment(null).employers).toEqual([]);
    const e = employment({ ...base, employers: [{ employer: 'MANIFOLD', post: 'Engineer' }, { employer: 'CALLOW SCHOOL', post: 'teacher' }],
      certificates: [{ number: 'CS-0001', course: 'The house course', mark: 83, letter: 'B', day: '2026-12-14' }], staffRoom: ['packet', 'sentry'] });
    expect(e.employers).toEqual(['MANIFOLD: Engineer', 'CALLOW SCHOOL: teacher']);
    expect(e.certificates).toEqual(['CS-0001 · The house course · 83 (B) · 2026-12-14']);
    expect(e.staffRoom).toBe('packet, sentry');
  });
  it('weaves the daemons befriending each other into the life feed by time, once the posts reach back to it', () => {
    const posts = [post('p2', 'lane:game', '2026-12-14T12:00:00Z'), post('p1', 'lane:app', '2026-12-14T10:00:00Z')];
    const m = (id: string, at: string) => ({ id, from: 'lane:app', to: 'lane:story', at, state: 'friends' as const });
    const rows = weave(posts, [m('f1', '2026-12-14T11:00:00Z'), m('f0', '2026-12-14T09:00:00Z')], true);
    expect(rows.map((r) => (r.kind === 'post' ? r.p.id : r.m.id))).toEqual(['p2', 'f1', 'p1']);
    expect(weave(posts, [m('f0', '2026-12-14T09:00:00Z')], false).at(-1)).toMatchObject({ kind: 'moment' });
    const name = (w: string) => w.slice(5).toUpperCase();
    expect(momentWords(m('f', ''), name)).toBe('APP and STORY are friends now');
    expect(momentWords({ ...m('f', ''), state: 'asked' }, name)).toBe('APP asked STORY to be friends');
  });
});

describe('THE MAP', () => {
  it('draws the grid: water where no section is, a town named once, a pin once on its first cell', () => {
    const m = { sections: { A: { id: 'A', name: 'DOLDRUM CITY', kind: 'town' as const }, R: { id: 'R', name: 'ROUTE 1', kind: 'route' as const } },
                pins: [{ section: 'A', count: 3, posts: [] }] };
    const c = mapCells(m, [[null, 'A', 'A'], ['R', 'A', 'ZZ']]);
    expect(c.map((r) => r.map((x) => x.kind))).toEqual([['water', 'town', 'town'], ['route', 'town', 'water']]);
    expect(c.flat().filter((x) => x.label).map((x) => x.label)).toEqual(['DOLDRUM CITY']);
    expect(c.flat().map((x) => x.pins)).toEqual([0, 3, 0, 0, 0, 0]);
  });
  it('writes a second close name on a row above, so two towns never overlap', () => {
    const m = { sections: { A: { id: 'A', name: 'VERDIGRIS CITY', kind: 'town' as const }, B: { id: 'B', name: 'BRAZEN CITY', kind: 'town' as const },
                            C: { id: 'C', name: 'HALFTONE TOWN', kind: 'town' as const } }, pins: [] };
    const c = mapCells(m, [['A', null, 'B', null, null, null, null, 'C']]);
    expect(c[0].filter((x) => x.label).map((x) => [x.label, x.above])).toEqual([['VERDIGRIS CITY', false], ['BRAZEN CITY', true], ['HALFTONE TOWN', false]]);
  });
});

describe('the two looks', () => {
  it('gives every tab a symbol off the clock', async () => {
    const { TAB_SYMBOL } = await import('./model');
    for (const k of ['feed', 'map', 'following', 'alerts', 'experiment', 'me']) expect(TAB_SYMBOL[k]).toBeTruthy();
  });
});

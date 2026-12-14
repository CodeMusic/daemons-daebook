import { describe, expect, it } from 'vitest';

import type { Card, LifeFeed, Post, WorkFeed } from './api';
import { LIFE_FACES, WORK_MARKS } from './api';
import { FACE, ago, alertsOf, countsOf, flip, nameOf, SIDE_NAME } from './model';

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
});

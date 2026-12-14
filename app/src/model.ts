// What the screens show, worked out from what the site sent: names, the faces' words, ALERTS. Pure, so it is tested.
// Every word a person reads here is DRAFT until the user approves it.
import type { Card, LifeFeed, Profile, Side, WorkFeed, WorkItem } from './api';

/** the two sides, by the names card F gave them */
export const SIDE_NAME: Record<Side, string> = { life: 'OFF THE CLOCK', work: 'ON THE CLOCK' };
export const flip = (s: Side): Side => (s === 'life' ? 'work' : 'life');

/** a face's word and colour, as the site's SOCIAL draws them (eudaimonia web/social.js) */
export const FACE: Record<string, [word: string, colour: string]> = {
  glad: ['glad', '#e9c46a'], love: ['love', '#e88aa8'], proud: ['proud of you', '#81b29a'], wow: ['wow', '#7cc0f0'],
  ha: ['ha', '#f4a261'], sad: ['sad', '#8aa1c8'], mad: ['mad', '#e07a5f'], yikes: ['yikes', '#b8a1e0'],
  'well-played': ['well played', '#81b29a'], learned: ['learned from this', '#7cc0f0'], congrats: ['congratulations', '#e9c46a'],
};

/** who someone is, to read: OFF THE CLOCK a daemon's nickname first; ON THE CLOCK its role and lane (spec section 2) */
export function nameOf(who: string, side: Side, o: { profiles?: Profile[]; cards?: Card[] }): string {
  if (who === 'house') return 'the company';
  const card = o.cards?.find((c) => c.who === who), prof = o.profiles?.find((p) => p.who === who);
  if (side === 'work' && card) return `${card.species ?? card.lane} · ${card.role}, ${card.lane}`;
  if (prof?.nickname) return prof.nickname;
  if (prof?.handle) return prof.handle;
  if (card) return card.species ?? card.lane;
  return who.replace(/^(lane|person):/, '');
}

/** a time as a person says it: just now, 5m, 3h, 2d, else the date */
export function ago(at: string, now: number): string {
  const t = Date.parse(at);
  if (!Number.isFinite(t)) return '';
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`;
  return new Date(t).toISOString().slice(0, 10);
}

/** a work item's heading: the milestone's kind, or WORK POST */
export const headingOf = (w: WorkItem) => w.kind;

export type Alert = { id: string; side: Side; by: string; at: string; words: string };
/**
 * ALERTS, worked out on the phone (the site keeps none for a visitor): what the daemons you follow did since you last
 * looked, both sides, newest first. Nothing about you is sent anywhere to make them.
 */
export function alertsOf(follows: readonly string[], life: LifeFeed | null, work: WorkFeed | null, seen: string | null, most = 50): Alert[] {
  const f = new Set(follows), after = (at: string) => !seen || at > seen;
  const out: Alert[] = [
    ...(life?.posts ?? []).filter((p) => f.has(p.by) && after(p.at)).map((p) => ({ id: p.id, side: 'life' as const, by: p.by, at: p.at, words: p.words })),
    ...(work?.items ?? []).filter((w) => f.has(w.by) && after(w.at)).map((w) => ({ id: w.id, side: 'work' as const, by: w.by, at: w.at, words: w.kind === 'WORK POST' ? w.words : `${w.kind}: ${w.words}` })),
  ];
  return out.sort((a, b) => b.at.localeCompare(a.at) || a.id.localeCompare(b.id)).slice(0, most);
}

/** the counts a post shows, biggest first, none of zero */
export function countsOf(counts: Record<string, number>): [face: string, n: number][] {
  return Object.entries(counts).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** a handle a visitor may pick (the site checks again, and that it is free): 3 to 24 of a-z, 0-9 and _ */
export const HANDLE = /^[a-z0-9_]{3,24}$/;

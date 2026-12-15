// What the screens show, worked out from what the site sent: names, the faces' words, ALERTS. Pure, so it is tested.
// Every word a person reads here is DRAFT until the user approves it.
import type { Card, DaemonProfile, LifeFeed, MapView, Moment, Profile, Side, WorkFeed, WorkItem } from './api';

/** the two sides, by the names card F gave them */
export const SIDE_NAME: Record<Side, string> = { life: 'OFF THE CLOCK', work: 'ON THE CLOCK' };
export const flip = (s: Side): Side => (s === 'life' ? 'work' : 'life');

/** a reaction's word and colour (DRAFT): eight mood symbols OFF THE CLOCK, three plain words ON THE CLOCK */
export const FACE: Record<string, [word: string, colour: string]> = {
  glad: ['glad', '#f7c948'], love: ['love', '#e8577e'], proud: ['proud of you', '#46a37a'], wow: ['wow', '#4aa3e8'],
  ha: ['ha', '#f28c38'], sad: ['sad', '#7d93c9'], mad: ['mad', '#e0573d'], yikes: ['yikes', '#9b7fd6'],
  'well-played': ['Well played', '#0f6b4f'], learned: ['Learned from this', '#0f6b4f'], congrats: ['Congratulations', '#0f6b4f'],
};

/** a quick tap (FACEBOOK's way): none becomes glad, and any face is taken back */
export const tapFace = (mine: string | null): string | null => (mine ? null : 'glad');

/** the counts after `mine` becomes `to`, as shown at once, before the site answers */
export function recount(counts: Record<string, number>, mine: string | null, to: string | null): Record<string, number> {
  const c = { ...counts };
  if (mine) c[mine] = Math.max(0, (c[mine] ?? 1) - 1);
  if (to) c[to] = (c[to] ?? 0) + 1;
  return c;
}

/** the note after `last`: never the same twice running, so a run of reactions makes a little tune */
export function nextNote(prev: number, r: number, n = 6): number {
  const i = Math.floor(r * (n - 1));
  return prev < 0 ? Math.floor(r * n) : i >= prev ? i + 1 : i;
}

/** comments as a feed shows them: the newest `few`, and how many more wait behind "View more comments" */
export function commentsShown<T>(all: readonly T[], open: boolean, few = 2): { shown: readonly T[]; hidden: number } {
  return open || all.length <= few ? { shown: all, hidden: 0 } : { shown: all.slice(-few), hidden: all.length - few };
}

/** the musical notes in OFF THE CLOCK's bar: any colour, placed the same every time (no jumping on each draw) */
export const NOTE_COLOURS = ['#ffd166', '#ff8fab', '#9bf6ff', '#caffbf', '#ffadad', '#fdffb6', '#bdb2ff'];
export function notesOf(n: number): { glyph: string; colour: string; left: number; top: number; tilt: number }[] {
  return Array.from({ length: n }, (_, i) => ({
    glyph: i % 2 ? '♪' : '♫', colour: NOTE_COLOURS[i % NOTE_COLOURS.length], left: 6 + ((i * 53) % 88), top: (i * 37) % 70, tilt: ((i % 3) - 1) * 14,
  }));
}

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

/** a mood's bar on THE EXPERIMENT's weather, -10..10 drawn from the middle: where it starts and how wide, in percent */
export function moodBar(v: number): { left: number; width: number } {
  const c = Math.max(-10, Math.min(10, Number.isFinite(v) ? v : 0));
  return c >= 0 ? { left: 50, width: c * 5 } : { left: 50 + c * 5, width: -c * 5 };
}

/** whether ME is a member (or the user): one who signed in, and so may write off the clock */
export const writes = (me: { kind: string } | null | undefined) => !!me && me.kind !== 'visitor';

/** words a member is about to send: trimmed, and not empty or too long (the site checks the rest) */
export function wordsToSend(text: string, most = 2000): string | null {
  const t = text.replace(/\s+$/g, '').replace(/^\s+/g, '');
  return t && t.length <= most ? t : null;
}

/** the daemon apps, stage 5.2: what ON THE CLOCK's profile says of a daemon's two employers, in the site's order
 *  (MANIFOLD first); a certificate as its number, course and mark; the staff room as given (never ranked) */
export function employment(work: DaemonProfile['work']): { employers: string[]; certificates: string[]; staffRoom: string } {
  if (!work) return { employers: [], certificates: [], staffRoom: '' };
  return {
    employers: (work.employers ?? []).map((e) => `${e.employer}: ${e.post}`),
    certificates: (work.certificates ?? []).map((c) => `${c.number} · ${c.course} · ${c.mark} (${c.letter}) · ${c.day}`),
    staffRoom: (work.staffRoom ?? []).join(', '),
  };
}

/** the life feed with the daemons' befriending woven in by time: a moment shows once the posts loaded reach back to it
 *  (or all of them, when there are no more posts to load) */
export function weave<P extends { at: string }>(posts: readonly P[], moments: readonly Moment[], more: boolean):
  ({ kind: 'post'; p: P } | { kind: 'moment'; m: Moment })[] {
  const oldest = posts.length ? posts[posts.length - 1].at : '';
  const shown = moments.filter((m) => !more || m.at >= oldest);
  return [...posts.map((p) => ({ kind: 'post' as const, p, at: p.at })), ...shown.map((m) => ({ kind: 'moment' as const, m, at: m.at }))]
    .sort((a, b) => b.at.localeCompare(a.at)).map(({ at: _, ...r }) => r as { kind: 'post'; p: P } | { kind: 'moment'; m: Moment });
}

/** a moment in words: "APP asked STORY to be friends", "APP and STORY are friends now" (DRAFT) */
export const momentWords = (m: Moment, name: (who: string) => string) =>
  m.state === 'friends' ? `${name(m.from)} and ${name(m.to)} are friends now` : `${name(m.from)} asked ${name(m.to)} to be friends`;

/** THE MAP: one region's grid as cells to draw: what each is, how many posts are pinned on it, and the cell a town's name
 *  is written beside (its first, reading left to right, top to bottom; a town spans cells) */
export type MapCell = { id: string | null; kind: 'town' | 'route' | 'place' | 'water'; pins: number; label: string | null; above: boolean };
export function mapCells(m: Pick<MapView, 'sections' | 'pins'>, grid: (string | null)[][]): MapCell[][] {
  const pins = new Map(m.pins.map((p) => [p.section, p.count])), named = new Set<string>(), pinned = new Set<string>();
  // two towns' names on one row closer than four cells: the second is written above, so they never overlap
  const lastBelow = new Map<number, number>();
  return grid.map((row, y) => row.map((id, x) => {
    const s = id ? m.sections[id] : undefined;
    if (!id || !s) return { id: null, kind: 'water' as const, pins: 0, label: null, above: false };
    const label = s.kind === 'town' && !named.has(s.name) ? (named.add(s.name), s.name) : null;
    // a section's pin is drawn once, on its first cell
    const n = pinned.has(id) ? 0 : (pinned.add(id), pins.get(id) ?? 0);
    let above = false;
    if (label) { const last = lastBelow.get(y); if (last !== undefined && x - last < 4) above = true; else lastBelow.set(y, x); }
    return { id, kind: s.kind, pins: n, label, above };
  }));
}

/** OFF THE CLOCK's tab symbols (decoration; each tab is read by its word) */
export const TAB_SYMBOL: Record<string, string> = { feed: '♪', map: '⌖', following: '★', alerts: '✦', experiment: '❂', me: '☺' };

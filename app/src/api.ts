// DAEBOOK's one door: the site's /api/daebook (daemons-eudaimonia src/server.ts, src/daebook.ts). The app talks to nothing
// else. Every answer has already passed the site's filter (visible()); the app never decides what a visitor may see.
// Pure: `fetch` and where the token is kept are handed in, so the tests run it without a phone.

export type Side = 'life' | 'work';
export const LIFE_FACES = ['glad', 'love', 'proud', 'wow', 'ha', 'sad', 'mad', 'yikes'] as const;
export const WORK_MARKS = ['well-played', 'learned', 'congrats'] as const;

export type Reactions = { counts: Record<string, number>; mine: string | null };
export type Comment = { id: string; by: string; at: string; words: string; reply: string | null; tags: string[]; reactions: Reactions };
export type Post = {
  id: string; by: string; at: string; side: Side; words: string; mark: string | null; about: string | null; link: string | null;
  place: string | null; tags: string[]; picture: string | null; reactions: Reactions; shares: number;
  shared: { id: string; by: string; words: string } | null; comments: Comment[];
};
export type Profile = { who: string; handle: string; nickname: string | null; about: string | null; likes: string | null; status: string | null; cover: string | null };
export type LifeFeed = { side: 'life'; posts: Post[]; more: boolean; profiles: Profile[]; friends: { from: string; to: string }[]; faces: string[] };
export type WorkItem = {
  id: string; kind: 'PROMOTED' | 'NEW ROLE' | 'SHIPPED' | 'A SOLO' | 'JOINED' | 'CERTIFIED' | 'ENROLLED' | 'TAUGHT' | 'WORK POST'; by: string; lane: string | null; at: string;
  words: string; evidence: string | null; reactions: Reactions;
};
export type WorkFeed = { side: 'work'; items: WorkItem[]; more: boolean; faces: string[] };
export type Card = {
  who: string; kind: 'daemon'; lane: string; daemon: number | null; species: string | null; types: string[]; category: string | null;
  colour: string | null; field: string | null; role: string; followers: number;
};
export type Me = { kind: 'visitor'; handle: string; avatar: number | null; mayRename: boolean; follows: string[]; saved: string[] };
export type DaemonProfile = {
  lane: string;
  life: (Profile & { friends: number; followers: number }) | null;
  work: {
    lane: string; role: string; field: string | null; since: string | null; rungs: string[]; solos: number; feats: number;
    colleagues: { lane: string; why: string }[]; pay: { band: string; wage?: number }; timeOff: { taken: number; allowance: number };
    milestones: WorkItem[]; endorsed: { by: string; for: string; words: string; evidence: string; at: string }[];
    /** the daemon apps, stage 5.2 (a site before it gives none): each employer and the post there, CALLOW SCHOOL's
     *  certificates, and the school's staff room, a second circle given by the school, never ranked */
    employers?: { employer: string; post: string }[];
    certificates?: { number: string; course: string; mark: number; letter: string; day: string }[];
    staffRoom?: string[];
  } | null;
};

export type Keep = { get(): Promise<string | null>; set(token: string | null): Promise<void> };
export type Fetch = (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) =>
  Promise<{ ok: boolean; status: number; json(): Promise<any> }>;

/** a refusal from the site, in its own words */
export class Refused extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

/** the site's address: https only, no path, no trailing slash; null when it is not one */
export function siteOf(text: string | null | undefined): string | null {
  const t = (text ?? '').trim().replace(/\/+$/, '');
  return /^https:\/\/[a-z0-9.-]+(:\d{1,5})?$/i.test(t) ? t : null;
}

export class Daebook {
  constructor(private readonly site: string, private readonly keep: Keep, private readonly fetch: Fetch) {}

  /** the visitor's token, made on the first open (card C: an instant visitor's profile) */
  private async token(): Promise<string> {
    const had = await this.keep.get();
    if (had) return had;
    const r = await this.call<{ handle: string; token: string }>('POST', '/visitor', {}, false);
    await this.keep.set(r.token);
    return r.token;
  }

  private async call<T>(method: string, path: string, body?: unknown, asVisitor = true): Promise<T> {
    const headers: Record<string, string> = { accept: 'application/json' };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (asVisitor) headers['x-daebook-visitor'] = await this.token();
    const r = await this.fetch(`${this.site}/api/daebook${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && asVisitor) {
      // the visitor was forgotten on the site: begin again as a new one, once
      await this.keep.set(null);
      throw new Refused(j?.error ?? 'Open DAEBOOK again.', 401);
    }
    if (!r.ok) throw new Refused(j?.error ?? `The site answered ${r.status}.`, r.status);
    return j as T;
  }

  me() { return this.call<{ me: Me }>('GET', '/me').then((r) => r.me); }
  people() { return this.call<{ people: Card[] }>('GET', '/people').then((r) => r.people); }
  life(before?: string, by?: string) {
    const q = new URLSearchParams({ side: 'life', ...(before ? { before } : {}), ...(by ? { by } : {}) });
    return this.call<LifeFeed>('GET', `/feed?${q}`);
  }
  work(before?: string) {
    const q = new URLSearchParams({ side: 'work', ...(before ? { before } : {}) });
    return this.call<WorkFeed>('GET', `/feed?${q}`);
  }
  profile(lane: string) { return this.call<{ profile: DaemonProfile; card: Card | null }>('GET', `/profile/${encodeURIComponent(lane)}`); }
  pictureUrl(id: string) { return `${this.site}/api/daebook/picture/${id}.png`; }
  async pictureHeaders() { return { 'x-daebook-visitor': await this.token() }; }

  react(side: Side, on: string, face: string | null) { return this.call('POST', '', { do: 'react', side, on, face }); }
  follow(whom: string, on: boolean) { return this.call('POST', '', { do: on ? 'follow' : 'unfollow', whom }); }
  save(post: string, on: boolean) { return this.call('POST', '', { do: on ? 'save' : 'unsave', post }); }
  report(side: Side, on: string, why: string) { return this.call('POST', '', { do: 'report', side, on, why }); }
  block(whom: string, on: boolean) { return this.call('POST', '', { do: on ? 'block' : 'unblock', whom }); }
  rename(handle: string) { return this.call<{ ok: true; handle: string }>('POST', '', { do: 'rename', handle }); }
  avatar(daemon: number) { return this.call('POST', '', { do: 'avatar', avatar: daemon }); }
  /** ME's DELETE ME: the site forgets the visitor, and so does the phone */
  async forget() { await this.call('DELETE', '/me'); await this.keep.set(null); }
}

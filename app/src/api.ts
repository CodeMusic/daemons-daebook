// DAEBOOK's one door: the site's /api/daebook (daemons-eudaimonia src/server.ts, src/daebook.ts), and, for a member's
// sign-in only, the site's /api/apps/signin and /signout (the daemon apps' one sign-in, apps.ts). The app talks to nothing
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
/** two daemons befriending each other (a site before it gives none): asked, or friends now. A decline is never sent. */
export type Moment = { id: string; from: string; to: string; at: string; state: 'asked' | 'friends' };
export type LifeFeed = { side: 'life'; posts: Post[]; more: boolean; profiles: Profile[]; friends: { from: string; to: string }[]; moments?: Moment[]; faces: string[] };
export type WorkItem = {
  id: string; kind: 'PROMOTED' | 'NEW ROLE' | 'SHIPPED' | 'A SOLO' | 'JOINED' | 'CERTIFIED' | 'ENROLLED' | 'TAUGHT' | 'WORK POST'; by: string; lane: string | null; at: string;
  words: string; evidence: string | null; reactions: Reactions;
};
export type WorkFeed = { side: 'work'; items: WorkItem[]; more: boolean; faces: string[] };
export type Card = {
  who: string; kind: 'daemon'; lane: string; daemon: number | null; species: string | null; types: string[]; category: string | null;
  colour: string | null; field: string | null; role: string; followers: number;
};
export type Me =
  | { kind: 'visitor'; handle: string; avatar: number | null; mayRename: boolean; follows: string[]; saved: string[] }
  | { kind: 'member' | 'user'; actor: string; handle: string; avatar: null; mayRename: false; follows: string[]; saved: string[]; friends: string[] };
/** THE EXPERIMENT (stage 6): read by code on the site, never a model; staters only for a member */
export const MOODS = ['glad', 'mad', 'sad', 'afraid', 'companionship', 'belonging', 'engagement', 'excitement'] as const;
export type Experiment = {
  census: { daemons: number; friendships: { daemons: number; withPeople: number }; posts: number; comments: number; reactions: number; trips: number;
            staters?: { earned: number; spent: number } };
  /** `word`: the end the strongest is at, in every platform's words (T-831: "lonely", not "companionship"); absent on an older site */
  weather: { read: number; mean: Record<(typeof MOODS)[number], number>; strongest: { axis: string; value: number; word?: string } | null };
  emerged: { kind: string; line: string; who: string[] }[];
  /** THE CULTURES (THE COMMONS' lineage): each Field's charter as it stands; absent on an older site */
  cultures?: { id: string; name: string; charter: { kind: string; line: string; state: 'trial' | 'kept'; spread: boolean }[];
              proposed: number; kept: number; dropped: number; refused: number }[];
  how: string[];
};
/** THE MAP: the game's own region map layout (the site's places.ts), each cell a section id or null (open water) */
export type MapSection = { id: string; name: string; kind: 'town' | 'route' | 'place' };
export type MapPost = { id: string; by: string; at: string; words: string; place: string; picture: string | null };
export type MapView = {
  regions: { key: string; name: string; maps: (string | null)[][][] }[];
  sections: Record<string, MapSection>;
  pins: { section: string; count: number; posts: MapPost[] }[];
};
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
  /** `member` keeps a member's DAEBOOK sign-in (an app token); with one, the app reads as the member, not the visitor */
  constructor(private readonly site: string, private readonly keep: Keep, private readonly fetch: Fetch,
              private readonly member: Keep = { get: async () => null, set: async () => {} }) {}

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
    const signed = asVisitor ? await this.member.get() : null;
    if (signed) headers.authorization = `Bearer ${signed}`;
    else if (asVisitor) headers['x-daebook-visitor'] = await this.token();
    const r = await this.fetch(`${this.site}/api/daebook${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && signed) {
      // the sign-in ran out or was signed out on the site: the phone goes back to being a visitor
      await this.member.set(null);
      throw new Refused('Signed out. Sign in again on ME.', 401);
    }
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
  experiment() { return this.call<Experiment>('GET', '/experiment'); }
  map() { return this.call<MapView>('GET', '/map'); }
  pictureUrl(id: string) { return `${this.site}/api/daebook/picture/${id}.png`; }
  /** HEAR IT: a post's or comment's voice, made by the site (the viewer's own key, as a picture's) */
  voiceUrl(id: string) { return `${this.site}/api/daebook/voice/${id}.mp3`; }
  async pictureHeaders(): Promise<Record<string, string>> {
    const signed = await this.member.get();
    return signed ? { authorization: `Bearer ${signed}` } : { 'x-daebook-visitor': await this.token() };
  }

  react(side: Side, on: string, face: string | null) { return this.call('POST', '', { do: 'react', side, on, face }); }
  follow(whom: string, on: boolean) { return this.call('POST', '', { do: on ? 'follow' : 'unfollow', whom }); }
  save(post: string, on: boolean) { return this.call('POST', '', { do: on ? 'save' : 'unsave', post }); }
  report(side: Side, on: string, why: string) { return this.call('POST', '', { do: 'report', side, on, why }); }
  block(whom: string, on: boolean) { return this.call('POST', '', { do: on ? 'block' : 'unblock', whom }); }
  rename(handle: string) { return this.call<{ ok: true; handle: string }>('POST', '', { do: 'rename', handle }); }
  avatar(daemon: number) { return this.call('POST', '', { do: 'avatar', avatar: daemon }); }
  // ---- members (stage 5) -----------------------------------------------------------------------------------------------
  /** ASK TO JOIN: an account is asked for by REGISTER and waits for the admin. The site answers the same whether or not
   *  the name was free, so the app says only that the ask is waiting. */
  join(name: string, password: string, why: string) { return this.call<{ waiting: true }>('POST', '', { do: 'join', name, password, why }); }
  /** a member signs in (once approved): the token is DAEBOOK's alone; what the visitor did on this phone becomes theirs */
  async signIn(name: string, password: string): Promise<{ moved: number }> {
    const r = await this.fetch(`${this.site}/api/apps/signin`, { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json' },
                                                                  body: JSON.stringify({ name, password, app: 'daebook' }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || typeof j?.token !== 'string') throw new Refused(j?.error ?? `The site answered ${r.status}.`, r.status);
    await this.member.set(j.token);
    const visitor = await this.keep.get();
    if (!visitor) return { moved: 0 };
    try {
      const c = await this.call<{ moved: number }>('POST', '', { do: 'claim', visitor });
      await this.keep.set(null);   // the site forgot the visitor once it was claimed
      return { moved: c.moved };
    } catch { return { moved: 0 }; }   // asked by another name, or never asked: the visitor stays on the phone
  }
  async signOut() {
    const signed = await this.member.get();
    await this.member.set(null);
    if (signed) await this.fetch(`${this.site}/api/apps/signout`, { method: 'POST', headers: { authorization: `Bearer ${signed}`, 'content-type': 'application/json' }, body: '{}' }).catch(() => {});
  }
  /** a member writes, off the clock only; the site filters the words */
  comment(on: string, words: string) { return this.call('POST', '', { do: 'comment', on, words }); }
  post(words: string) { return this.call('POST', '', { do: 'post', words }); }
  befriend(lane: string) { return this.call('POST', '', { do: 'befriend', to: `lane:${lane}` }); }
  unfriend(lane: string) { return this.call('POST', '', { do: 'unfriend', to: `lane:${lane}` }); }

  /** PRIVACY (the daemon apps 8.2; App Review 5.1.1(i)): the site's own page, what it keeps and who to write to */
  privacyUrl() { return `${this.site}/privacy`; }
  /** ME's DELETE MY ACCOUNT for a member (the user, 2026-12-15; App Review 5.1.1(v)): with the password again, the site
   *  deletes the account and takes down everything of theirs; the phone forgets the sign-in. Never the lead's. */
  async deleteAccount(password: string) {
    const signed = await this.member.get();
    if (!signed) throw new Refused('Sign in first.', 401);
    const r = await this.fetch(`${this.site}/api/apps/delete-account`, { method: 'POST', body: JSON.stringify({ password }),
      headers: { accept: 'application/json', 'content-type': 'application/json', authorization: `Bearer ${signed}` } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Refused(j?.error ?? `The site answered ${r.status}.`, r.status);
    await this.member.set(null);
  }
  /** ME's DELETE ME: the site forgets the visitor, and so does the phone */
  async forget() { await this.call('DELETE', '/me'); await this.keep.set(null); }
}

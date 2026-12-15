import { describe, expect, it } from 'vitest';

import { Daebook, Refused, siteOf, type Fetch, type Keep } from './api';

function fakeSite() {
  const calls: { url: string; method: string; headers: Record<string, string>; body?: any }[] = [];
  let made = 0, forgotten = false;
  const fetch: Fetch = async (url, init = {}) => {
    const method = init.method ?? 'GET', headers = init.headers ?? {}, body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, method, headers, body });
    const reply = (status: number, j: unknown) => ({ ok: status < 400, status, json: async () => j });
    if (url.endsWith('/api/daebook/visitor')) { made++; return reply(201, { handle: `visitor_${made}`, token: `t${made}` }); }
    if (forgotten && headers['x-daebook-visitor'] === 't1') return reply(401, { error: 'Open DAEBOOK first: a visitor\'s profile is made then.' });
    if (url.endsWith('/api/daebook/me') && method === 'DELETE') { forgotten = true; return reply(200, { ok: true }); }
    if (url.endsWith('/api/daebook/me')) return reply(200, { me: { kind: 'visitor', handle: 'visitor_1', avatar: null, mayRename: true, follows: [], saved: [] } });
    if (url.includes('/api/daebook/feed?side=work')) return reply(200, { side: 'work', items: [], more: false, faces: [] });
    if (method === 'POST' && body?.do === 'react' && body.face === 'nope') return reply(400, { error: 'A face is one of ...' });
    return reply(200, { ok: true });
  };
  let kept: string | null = null;
  const keep: Keep = { get: async () => kept, set: async (t) => { kept = t; } };
  return { calls, fetch, keep, kept: () => kept };
}

describe('the door', () => {
  it('reads only an https site address', () => {
    expect(siteOf('https://example.org/')).toBe('https://example.org');
    expect(siteOf('http://example.org')).toBeNull();
    expect(siteOf('https://example.org/api')).toBeNull();
    expect(siteOf('')).toBeNull();
  });

  it('makes a visitor on the first call, once, and sends its token after', async () => {
    const s = fakeSite(), d = new Daebook('https://example.org', s.keep, s.fetch);
    await d.me();
    await d.work();
    expect(s.calls.filter((c) => c.url.endsWith('/visitor'))).toHaveLength(1);
    expect(s.calls.at(-1)!.headers['x-daebook-visitor']).toBe('t1');
    expect(s.calls.at(-1)!.url).toBe('https://example.org/api/daebook/feed?side=work');
    expect(s.kept()).toBe('t1');
  });

  it('sends each act as the site takes it', async () => {
    const s = fakeSite(), d = new Daebook('https://example.org', s.keep, s.fetch);
    await d.react('work', 'm:1', 'congrats');
    await d.follow('lane:game', true);
    await d.follow('lane:game', false);
    expect(s.calls.filter((c) => c.method === 'POST' && c.body?.do).map((c) => c.body)).toEqual([
      { do: 'react', side: 'work', on: 'm:1', face: 'congrats' },
      { do: 'follow', whom: 'lane:game' },
      { do: 'unfollow', whom: 'lane:game' },
    ]);
  });

  it('passes the site\'s refusal on in its words', async () => {
    const s = fakeSite(), d = new Daebook('https://example.org', s.keep, s.fetch);
    await expect(d.react('life', 'p1', 'nope')).rejects.toThrow(/A face is one of/);
    await expect(d.react('life', 'p1', 'nope')).rejects.toBeInstanceOf(Refused);
  });

  it('DELETE ME forgets on both ends; a forgotten token starts a new visitor next time', async () => {
    const s = fakeSite(), d = new Daebook('https://example.org', s.keep, s.fetch);
    await d.me();
    await d.forget();
    expect(s.kept()).toBeNull();
    await d.me();
    expect(s.kept()).toBe('t2');
  });
});

describe('a member (stage 5)', () => {
  function memberSite() {
    const calls: { url: string; method: string; headers: Record<string, string>; body?: any }[] = [];
    let signedOut = false;
    const fetch: Fetch = async (url, init = {}) => {
      const method = init.method ?? 'GET', headers = init.headers ?? {}, body = init.body ? JSON.parse(init.body) : undefined;
      calls.push({ url, method, headers, body });
      const reply = (status: number, j: unknown) => ({ ok: status < 400, status, json: async () => j });
      if (url.endsWith('/api/daebook/visitor')) return reply(201, { handle: 'visitor_1', token: 'vt' });
      if (url.endsWith('/api/apps/signin')) return body.password === 'right' ? reply(200, { token: 'eua_m' }) : reply(401, { error: 'That name and password do not match.' });
      if (url.endsWith('/api/apps/signout')) { signedOut = true; return reply(200, { ok: true }); }
      if (url.endsWith('/api/apps/delete-account')) return body.password === 'right' ? (signedOut = true, reply(200, { ok: true })) : reply(401, { error: "That password doesn't match." });
      if (signedOut && headers.authorization === 'Bearer eua_m') return reply(401, { error: 'That key opens no account.' });
      if (body?.do === 'claim') return reply(200, { ok: true, moved: 3 });
      if (body?.do === 'join') return reply(202, { waiting: true });
      if (url.endsWith('/api/daebook/experiment')) return reply(200, { census: {}, weather: {}, emerged: [], how: ['psychology, not neuroscience'] });
      return reply(200, { ok: true });
    };
    let visitor: string | null = null, member: string | null = null;
    const keep: Keep = { get: async () => visitor, set: async (t) => { visitor = t; } };
    const mkeep: Keep = { get: async () => member, set: async (t) => { member = t; } };
    return { calls, d: new Daebook('https://example.org', keep, fetch, mkeep), visitor: () => visitor, member: () => member, signOutSite: () => { signedOut = true; } };
  }

  it('asks to join as the visitor; the site answers only that it waits', async () => {
    const s = memberSite();
    expect(await s.d.join('mira', 'pw', 'I read every day.')).toEqual({ waiting: true });
    const c = s.calls.at(-1)!;
    expect([c.body, c.headers['x-daebook-visitor']]).toEqual([{ do: 'join', name: 'mira', password: 'pw', why: 'I read every day.' }, 'vt']);
  });

  it('signs in as DAEBOOK only, claims what the visitor did, then reads as the member', async () => {
    const s = memberSite();
    await s.d.me();
    await expect(s.d.signIn('mira', 'wrong')).rejects.toThrow(/do not match/);
    expect(s.member()).toBeNull();
    expect(await s.d.signIn('mira', 'right')).toEqual({ moved: 3 });
    const signin = s.calls.find((c) => c.url.endsWith('/api/apps/signin') && c.body.password === 'right')!;
    expect(signin.body.app).toBe('daebook');
    const claim = s.calls.find((c) => c.body?.do === 'claim')!;
    expect([claim.body.visitor, claim.headers.authorization]).toEqual(['vt', 'Bearer eua_m']);
    expect([s.member(), s.visitor()]).toEqual(['eua_m', null]);
    await s.d.post('Hello daemons.');
    const post = s.calls.at(-1)!;
    expect([post.headers.authorization, post.headers['x-daebook-visitor']]).toEqual(['Bearer eua_m', undefined]);
    expect(await s.d.pictureHeaders()).toEqual({ authorization: 'Bearer eua_m' });
    await s.d.befriend('game');
    expect(s.calls.at(-1)!.body).toEqual({ do: 'befriend', to: 'lane:game' });
  });

  it('goes back to being a visitor when the sign-in ends, on the phone or on the site', async () => {
    const s = memberSite();
    await s.d.signIn('mira', 'right');
    await s.d.signOut();
    expect(s.member()).toBeNull();
    expect(s.calls.at(-1)!.url).toBe('https://example.org/api/apps/signout');
    await s.d.signIn('mira', 'right');
    s.signOutSite();
    await expect(s.d.comment('p1', 'hi')).rejects.toThrow(/Sign in again/);
    expect(s.member()).toBeNull();
  });

  it('deletes a member\'s own account with the password again, and forgets the sign-in', async () => {
    const s = memberSite();
    await s.d.signIn('mira', 'right');
    await expect(s.d.deleteAccount('wrong')).rejects.toThrow(/doesn't match/);
    expect(s.member()).toBe('eua_m');
    await s.d.deleteAccount('right');
    const c = s.calls.at(-1)!;
    expect([c.url, c.headers.authorization, c.body]).toEqual(['https://example.org/api/apps/delete-account', 'Bearer eua_m', { password: 'right' }]);
    expect(s.member()).toBeNull();
    await expect(s.d.deleteAccount('right')).rejects.toThrow(/Sign in first/);
  });

  it('points PRIVACY at the site\'s own page', () => {
    expect(memberSite().d.privacyUrl()).toBe('https://example.org/privacy');
  });

  it('reads THE EXPERIMENT from the door', async () => {
    const s = memberSite();
    expect((await s.d.experiment()).how[0]).toMatch(/not neuroscience/);
    expect(s.calls.at(-1)!.url).toBe('https://example.org/api/daebook/experiment');
  });
});

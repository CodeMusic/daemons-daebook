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

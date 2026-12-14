// HEAR IT (DAEMONS docs/superpowers/specs/2026-12-14-hear-it-design.md; the user, 2026-12-14: "for any daemon post u can
// click to hear them speak it?, like wise with comments, or the whole set"). Pure: which words can be heard, and HEAR ALL's
// order. The site makes every voice (a daemon in its own, a person in the house narrator's) and only it decides who may
// hear what; the app only plays what it is given. Every word DRAFT.

/** a breath between two speakers in HEAR ALL */
export const BREATH_MS = 600;

/** a daemon's or a person's words can be heard; a milestone (the record's, ON THE CLOCK) has no speaker */
export const heard = (x: { id: string; by: string; words: string }) =>
  /^(lane|person):/.test(x.by) && !!x.words.trim() && /^[0-9a-f-]{36}$/.test(x.id);

/** HEAR ALL: the post, then its comments oldest first, each reply straight after the comment it answers */
export function setOf(p: { id: string; by: string; words: string; comments: readonly { id: string; by: string; words: string; at: string; reply: string | null }[] }): string[] {
  const cs = p.comments.filter(heard).slice().sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  const ids = new Set(cs.map((c) => c.id)), out = heard(p) ? [p.id] : [];
  const walk = (c: (typeof cs)[number]) => { out.push(c.id); for (const r of cs) if (r.reply === c.id) walk(r); };
  for (const c of cs) if (!c.reply || !ids.has(c.reply)) walk(c);
  return out;
}

/** what a HEAR button says: idle, or stop when this is what is playing */
export const hearWord = (playing: boolean, count = 1) => (playing ? 'Stop' : count > 1 ? `Hear all (${count})` : 'Hear it');

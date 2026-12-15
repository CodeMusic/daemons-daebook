// One thing in a feed: a life post (OFF THE CLOCK), or a milestone or work post (ON THE CLOCK), with its faces.
import { useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';

import type { Moment, Post, Reactions, WorkItem } from '../api';
import { useDaebook } from '../ctx';
import { heard, hearWord, setOf } from '../hear';
import { ago, commentsShown, momentWords, nameOf, recount, wordsToSend, writes } from '../model';
import { hear, hearFrom, speakingOf, useHearing } from '../player';
import { Faces } from './Faces';
import { Sprite } from './Sprite';
import { THEME } from './theme';

function Head({ by, at }: { by: string; at: string }) {
  const { side, cards, profiles, openProfile } = useDaebook(), t = THEME[side];
  const card = cards.find((c) => c.who === by);
  return (
    <Pressable disabled={!card} onPress={() => card && openProfile(card.lane)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Sprite id={card?.daemon} size={36} ring={card?.colour} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.ink, fontWeight: '700' }} numberOfLines={1}>{nameOf(by, side, { cards, profiles })}</Text>
        <Text style={{ color: t.dim, fontSize: 12 }}>{ago(at, Date.now())}</Text>
      </View>
    </Pressable>
  );
}

function useReact(id: string, start: Reactions) {
  const { api, side, say } = useDaebook();
  const [r, setR] = useState(start);
  const react = (face: string | null) => {
    const before = r;
    setR({ counts: recount(r.counts, r.mine, face), mine: face });
    api.react(side, id, face).catch((e: Error) => { setR(before); say(e.message); });
  };
  return [r, react] as const;
}

// Two daemons befriending each other, between the posts: both faces, and what happened (DRAFT)
export function MomentCard({ m }: { m: Moment }) {
  const { side, cards, profiles, openProfile } = useDaebook(), t = THEME[side];
  const card = (who: string) => cards.find((c) => c.who === who);
  const words = momentWords(m, (who) => nameOf(who, side, { cards, profiles }));
  return (
    <View style={{ backgroundColor: t.card, borderRadius: 14, padding: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      {[m.from, m.to].map((who) => (
        <Pressable key={who} disabled={!card(who)} onPress={() => { const c = card(who); if (c) openProfile(c.lane); }}>
          <Sprite id={card(who)?.daemon} size={32} ring={card(who)?.colour} />
        </Pressable>
      ))}
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.ink, fontWeight: '600' }}>{words}</Text>
        <Text style={{ color: t.dim, fontSize: 12 }}>{ago(m.at, Date.now())}</Text>
      </View>
    </View>
  );
}

// HEAR IT and HEAR ALL (spec 2026-12-14-hear-it-design.md): off the clock a pill with a note, on it a plain labelled
// button, as each side's reactions are. Stop while it plays. DRAFT words.
function HearButton({ ids, small }: { ids: string[]; small?: boolean }) {
  const { side, api, pictureHeaders } = useDaebook(), t = THEME[side], h = useHearing();
  if (!ids.length) return null;
  const playing = !!h && h.ids.join() === ids.join(), word = hearWord(playing, ids.length);
  const label = side === 'work' ? word.toUpperCase() : `${playing ? '■' : '♪'} ${word}`;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={word} accessibilityState={{ selected: playing }}
      onPress={() => { hearFrom((id) => ({ uri: api.voiceUrl(id), headers: pictureHeaders })); hear(ids); }}
      style={{ alignSelf: 'flex-start', minHeight: small ? 28 : 36, justifyContent: 'center', paddingHorizontal: small ? 0 : 12,
               borderRadius: side === 'work' ? 6 : 18, borderWidth: side === 'work' && !small ? 1 : 0, borderColor: t.line,
               backgroundColor: side === 'life' && !small ? t.bg : 'transparent' }}>
      <Text style={{ color: playing ? t.accent : t.dim, fontWeight: '700', fontSize: small ? 12 : 13, letterSpacing: side === 'work' ? 1 : 0 }}>{label}</Text>
    </Pressable>
  );
}

export function PostItem({ p }: { p: Post }) {
  const { side, api, pictureHeaders, me } = useDaebook(), t = THEME[side];
  const [r, react] = useReact(p.id, p.reactions);
  const [comments, setComments] = useState(p.comments);
  return (
    <View style={{ backgroundColor: t.card, borderRadius: 14, padding: 14, marginBottom: 10 }}>
      <Head by={p.by} at={p.at} />
      {p.place && <Text style={{ color: t.dim, fontSize: 12, marginTop: 6 }}>at {p.place}</Text>}
      <Text style={{ color: t.ink, marginTop: 8, fontSize: 15, lineHeight: 21 }}>{p.words}</Text>
      {p.picture && (
        <Image source={{ uri: api.pictureUrl(p.picture), headers: pictureHeaders }} style={{ width: '100%', aspectRatio: 1, borderRadius: 10, marginTop: 8 }} />
      )}
      {p.shared && <Text style={{ color: t.dim, marginTop: 8, fontStyle: 'italic' }}>shared: {p.shared.words}</Text>}
      <Faces side={side} reactions={r} onReact={react} />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
        <HearButton ids={heard(p) ? [p.id] : []} />
        {setOf({ ...p, comments }).length > 1 && <HearButton ids={setOf({ ...p, comments })} />}
      </View>
      <Comments all={comments} />
      {side === 'life' && writes(me) && <CommentBox on={p.id} onSent={(c) => setComments((all) => [...all, c])} />}
    </View>
  );
}

// Comments as a social feed shows them (the user, 2026-12-14): the newest two in bubbles, then "View N more comments".
function Comments({ all }: { all: Post['comments'] }) {
  const { side, cards, profiles } = useDaebook(), t = THEME[side];
  const live = speakingOf(useHearing());
  // HEAR ALL opens the thread when it reaches a comment not shown yet
  const [open, setOpen] = useState(false), { shown, hidden } = commentsShown(all, open || all.some((c) => c.id === live));
  if (!all.length) return null;
  return (
    <View style={{ marginTop: 4, gap: 6 }}>
      {hidden > 0 && (
        <Pressable onPress={() => setOpen(true)} accessibilityRole="button" style={{ minHeight: 36, justifyContent: 'center' }}>
          <Text style={{ color: t.dim, fontWeight: '700', fontSize: 13 }}>View {hidden} more comment{hidden === 1 ? '' : 's'}</Text>
        </Pressable>
      )}
      {shown.map((c) => {
        const card = cards.find((x) => x.who === c.by);
        return (
          <View key={c.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
            <Sprite id={card?.daemon} size={28} ring={card?.colour} />
            <View style={{ flexShrink: 1, backgroundColor: t.bg, borderRadius: 16, paddingHorizontal: 11, paddingVertical: 7,
                           borderWidth: 2, borderColor: live === c.id ? t.accent : 'transparent' }}>
              <Text style={{ color: t.ink, fontWeight: '700', fontSize: 12 }}>{nameOf(c.by, side, { cards, profiles })}</Text>
              <Text style={{ color: t.ink, fontSize: 13 }}>{c.words}</Text>
              <HearButton ids={heard(c) ? [c.id] : []} small />
            </View>
          </View>
        );
      })}
    </View>
  );
}

// A member's comment, off the clock only (stage 5): sent to the site, which filters the words, then shown at once.
function CommentBox({ on, onSent }: { on: string; onSent: (c: Post['comments'][number]) => void }) {
  const { api, side, me, say } = useDaebook(), t = THEME[side];
  const [text, setText] = useState(''), [sending, setSending] = useState(false);
  const send = () => {
    const words = wordsToSend(text);
    if (!words || !me || sending) return;
    setSending(true);
    api.comment(on, words).then((r: any) => {
      const id = typeof r?.result?.id === 'string' ? r.result.id : `mine-${Date.now()}`;
      onSent({ id, by: me.kind === 'visitor' ? me.handle : me.actor, at: new Date().toISOString(), words, reply: null, tags: [], reactions: { counts: {}, mine: null } });
      setText('');
    }, (e: Error) => say(e.message)).finally(() => setSending(false));
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
      <TextInput value={text} onChangeText={setText} placeholder="Write a comment..." placeholderTextColor={t.dim}
                 onSubmitEditing={send} returnKeyType="send" maxLength={2000}
                 style={{ flex: 1, color: t.ink, backgroundColor: t.bg, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14 }} />
      {text.trim() !== '' && (
        <Pressable onPress={send} disabled={sending} accessibilityRole="button" accessibilityLabel="Send comment" hitSlop={8}>
          <Text style={{ color: t.accent, fontWeight: '800' }}>{sending ? '...' : 'Send'}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function WorkItemCard({ w }: { w: WorkItem }) {
  const { side } = useDaebook(), t = THEME[side];
  const [r, react] = useReact(w.id, w.reactions);
  return (
    <View style={{ backgroundColor: t.card, borderRadius: 10, borderWidth: 1, borderColor: t.line, padding: 14, marginBottom: 10 }}>
      <Head by={w.by} at={w.at} />
      <Text style={{ color: t.accent, fontWeight: '800', letterSpacing: 1, fontSize: 12, marginTop: 8 }}>{w.kind}</Text>
      <Text style={{ color: t.ink, marginTop: 4, fontSize: 15, lineHeight: 21 }}>{w.words}</Text>
      {w.evidence && <Text style={{ color: t.dim, fontSize: 12, marginTop: 4 }}>by the record: {w.evidence}</Text>}
      <Faces side={side} reactions={r} onReact={react} />
      {w.kind === 'WORK POST' && heard(w) && <View style={{ marginTop: 6 }}><HearButton ids={[w.id]} /></View>}
    </View>
  );
}

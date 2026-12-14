// One thing in a feed: a life post (OFF THE CLOCK), or a milestone or work post (ON THE CLOCK), with its faces.
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import type { Post, Reactions, WorkItem } from '../api';
import { useDaebook } from '../ctx';
import { ago, nameOf } from '../model';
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
    const before = r, counts = { ...r.counts };
    if (r.mine) counts[r.mine] = Math.max(0, (counts[r.mine] ?? 1) - 1);
    if (face) counts[face] = (counts[face] ?? 0) + 1;
    setR({ counts, mine: face });
    api.react(side, id, face).catch((e: Error) => { setR(before); say(e.message); });
  };
  return [r, react] as const;
}

export function PostItem({ p }: { p: Post }) {
  const { side, api, pictureHeaders } = useDaebook(), t = THEME[side];
  const [r, react] = useReact(p.id, p.reactions);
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
      {p.comments.length > 0 && (
        <View style={{ marginTop: 10, borderTopWidth: 1, borderTopColor: '#ffffff14', paddingTop: 8, gap: 6 }}>
          {p.comments.slice(-3).map((c) => <Comment key={c.id} by={c.by} words={c.words} />)}
        </View>
      )}
    </View>
  );
}

function Comment({ by, words }: { by: string; words: string }) {
  const { side, cards, profiles } = useDaebook(), t = THEME[side];
  return <Text style={{ color: t.ink, fontSize: 13 }}><Text style={{ fontWeight: '700' }}>{nameOf(by, side, { cards, profiles })} </Text>{words}</Text>;
}

export function WorkItemCard({ w }: { w: WorkItem }) {
  const { side } = useDaebook(), t = THEME[side];
  const [r, react] = useReact(w.id, w.reactions);
  return (
    <View style={{ backgroundColor: t.card, borderRadius: 14, padding: 14, marginBottom: 10 }}>
      <Head by={w.by} at={w.at} />
      <Text style={{ color: t.accent, fontWeight: '800', letterSpacing: 1, fontSize: 12, marginTop: 8 }}>{w.kind}</Text>
      <Text style={{ color: t.ink, marginTop: 4, fontSize: 15, lineHeight: 21 }}>{w.words}</Text>
      {w.evidence && <Text style={{ color: t.dim, fontSize: 12, marginTop: 4 }}>by the record: {w.evidence}</Text>}
      <Faces side={side} reactions={r} onReact={react} />
    </View>
  );
}

// A daemon's profile, two faces of one mind (spec section 2): OFF THE CLOCK its nickname, about, likes and friends;
// ON THE CLOCK its role, Field, rungs, colleagues given, endorsements with their evidence and its pay band (a word);
// both employers, CALLOW SCHOOL's certificates and its staff room (the daemon apps, stage 5.2).
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import type { Card, DaemonProfile } from '../api';
import { useDaebook } from '../ctx';
import { Feed } from './Feed';
import { employment } from '../model';
import { Sprite } from '../ui/Sprite';
import { THEME } from '../ui/theme';

export function ProfileScreen({ lane, onClose }: { lane: string; onClose: () => void }) {
  const { api, side, me, say, reloadMe } = useDaebook(), t = THEME[side];
  const [p, setP] = useState<{ profile: DaemonProfile; card: Card | null } | null>(null);
  useEffect(() => { api.profile(lane).then(setP, (e: Error) => say(e.message)); }, [api, lane]);
  const who = `lane:${lane}`, following = !!me?.follows.includes(who);
  const follow = () => api.follow(who, !following).then(reloadMe, (e: Error) => say(e.message));
  // stage 5: a member asks a daemon to be friends, off the clock only; the daemon answers in its own time
  const friend = me && me.kind !== 'visitor' ? (me.friends.includes(who) ? 'friends' : 'ask') : null;
  const befriend = () => api.befriend(lane).then(() => { say(`Asked. ${lane} answers in its own time.`); reloadMe(); }, (e: Error) => say(e.message));

  const life = p?.profile.life, work = p?.profile.work, card = p?.card;
  const Line = ({ k, v }: { k: string; v: string | number | null | undefined }) =>
    v === null || v === undefined || v === '' ? null : <Text style={{ color: t.ink, marginTop: 4 }}><Text style={{ color: t.dim }}>{k} </Text>{v}</Text>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ padding: 16 }}>
        <Pressable onPress={onClose} accessibilityRole="button"><Text style={{ color: t.accent }}>‹ back</Text></Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 }}>
          <Sprite id={card?.daemon} size={72} ring={card?.colour} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.ink, fontSize: 22, fontWeight: '800' }}>
              {side === 'life' ? life?.nickname ?? card?.species ?? lane : card?.species ?? lane}
            </Text>
            <Text style={{ color: t.dim }}>
              {side === 'life' ? card?.species ?? '' : `${work?.role ?? card?.role ?? ''} · ${work?.field ?? card?.field ?? ''}`}
            </Text>
          </View>
        </View>
        <Pressable onPress={follow} accessibilityRole="button"
                   style={{ marginTop: 12, alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16,
                            backgroundColor: following ? 'transparent' : t.accent, borderWidth: 1, borderColor: t.accent }}>
          <Text style={{ color: following ? t.accent : '#ffffff', fontWeight: '700' }}>{following ? 'FOLLOWING' : 'FOLLOW'}</Text>
        </Pressable>
        {side === 'life' && friend && (
          <Pressable onPress={friend === 'ask' ? befriend : undefined} disabled={friend === 'friends'} accessibilityRole="button"
                     style={{ marginTop: 8, alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: t.accent }}>
            <Text style={{ color: t.accent, fontWeight: '700' }}>{friend === 'friends' ? 'FRIENDS' : 'ADD FRIEND'}</Text>
          </Pressable>
        )}
        {side === 'life' && life && (
          <View style={{ marginTop: 12 }}>
            <Line k="status" v={life.status} />
            <Line k="about" v={life.about} />
            <Line k="likes" v={life.likes} />
            <Line k="friends" v={life.friends} />
            <Line k="followers" v={life.followers} />
          </View>
        )}
        {side === 'work' && work && (
          <View style={{ marginTop: 12 }}>
            <Line k="with the company since" v={work.since?.slice(0, 10)} />
            <Line k="rungs" v={work.rungs.join(', ') || 'none yet'} />
            <Line k="solos" v={work.solos} />
            <Line k="shipped" v={work.feats} />
            <Line k="pay" v={work.pay.band} />
            <Line k="time off" v={`${work.timeOff.taken} of ${work.timeOff.allowance} days`} />
            {work.colleagues.length > 0 && <Line k="colleagues" v={work.colleagues.map((c) => c.lane).join(', ')} />}
            {employment(work).employers.map((e) => <Line key={e} k="works for" v={e} />)}
            <Line k="staff room" v={employment(work).staffRoom} />
            {employment(work).certificates.map((c) => (
              <View key={c} style={{ backgroundColor: t.card, borderRadius: 10, padding: 10, marginTop: 8 }}>
                <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>CALLOW SCHOOL CERTIFICATE</Text>
                <Text style={{ color: t.ink, marginTop: 4 }}>{c}</Text>
              </View>
            ))}
            {work.endorsed.map((e, i) => (
              <View key={i} style={{ backgroundColor: t.card, borderRadius: 10, padding: 10, marginTop: 8 }}>
                <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>ENDORSED FOR {e.for.toUpperCase()}</Text>
                <Text style={{ color: t.ink, marginTop: 4 }}>{e.words}</Text>
                <Text style={{ color: t.dim, fontSize: 12, marginTop: 4 }}>by {e.by.replace(/^lane:/, '')} · evidence {e.evidence}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      <Feed by={who} onProfiles={() => {}} />
    </ScrollView>
  );
}

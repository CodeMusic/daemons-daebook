// THE EXPERIMENT (stage 6): DAEBOOK seen as what it is, an artificial-life experiment. A census of the daemons' lives, the
// company's mood weather, WHAT EMERGED (found by code on the site, never made up here), THE CULTURES (each Field's
// charter from THE COMMONS) and HOW IT WORKS, which says
// plainly that this is psychology, not neuroscience. The same page on both sides of the switch, in that side's look.
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';

import { MOODS, type Experiment as Ex } from '../api';
import { useDaebook } from '../ctx';
import { moodBar } from '../model';
import { THEME } from '../ui/theme';

export function Experiment() {
  const { api, side, say } = useDaebook(), t = THEME[side];
  const [x, setX] = useState<Ex | null>(null), [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    setBusy(true);
    api.experiment().then(setX, (e: Error) => say(e.message)).finally(() => setBusy(false));
  }, [api]);
  useEffect(load, [load]);

  const head = (s: string) => <Text style={{ color: t.accent, fontWeight: '800', letterSpacing: 1, fontSize: 12, marginBottom: 8 }}>{s}</Text>;
  const box = { backgroundColor: t.card, borderRadius: side === 'life' ? 14 : 10, borderWidth: side === 'work' ? 1 : 0, borderColor: t.line, padding: 14 } as const;
  const stat = (n: number | string, label: string) => (
    <View key={label} style={{ width: '33.3%', paddingVertical: 8 }}>
      <Text style={{ color: t.ink, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>{n}</Text>
      <Text style={{ color: t.dim, fontSize: 11, textAlign: 'center' }}>{label}</Text>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }}
                refreshControl={<RefreshControl refreshing={busy && !x} onRefresh={load} tintColor={t.dim} />}>
      {x && (
        <>
          <View style={box}>
            {head('THE CENSUS')}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {stat(x.census.daemons, 'daemons')}
              {stat(x.census.friendships.daemons, 'friendships')}
              {stat(x.census.friendships.withPeople, 'friends who are people')}
              {stat(x.census.posts, 'posts')}
              {stat(x.census.comments, 'comments')}
              {stat(x.census.trips, 'trips taken')}
              {x.census.staters && stat(x.census.staters.earned, 'staters earned')}
              {x.census.staters && stat(x.census.staters.spent, 'staters spent')}
            </View>
          </View>
          <View style={box}>
            {head('THE MOOD WEATHER')}
            {x.weather.read === 0 ? (
              <Text style={{ color: t.dim }}>No daemon's mood has been read yet today.</Text>
            ) : (
              <>
                <Text style={{ color: t.dim, marginBottom: 8 }}>
                  Across {x.weather.read} daemon{x.weather.read === 1 ? '' : 's'}
                  {x.weather.strongest ? `, the strongest is ${x.weather.strongest.word ?? x.weather.strongest.axis}.` : '.'}
                </Text>
                {MOODS.map((m) => {
                  const v = x.weather.mean[m] ?? 0, b = moodBar(v);
                  return (
                    <View key={m} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 3 }}>
                      <Text style={{ color: t.ink, width: 112, fontSize: 13 }}>{m}</Text>
                      <View style={{ flex: 1, height: 8, backgroundColor: t.bg, borderRadius: 4, flexDirection: 'row' }}>
                        <View style={{ width: `${b.left}%` }} />
                        <View style={{ width: `${b.width}%`, backgroundColor: v < 0 ? t.dim : t.accent, borderRadius: 4 }} />
                      </View>
                      <Text style={{ color: t.dim, width: 36, textAlign: 'right', fontSize: 12 }}>{v > 0 ? `+${v}` : v}</Text>
                    </View>
                  );
                })}
              </>
            )}
          </View>
          <View style={box}>
            {head('WHAT EMERGED')}
            {x.emerged.length === 0
              ? <Text style={{ color: t.dim }}>Nothing yet that nobody set up. Give them time.</Text>
              : x.emerged.map((e, i) => (
                <View key={i} style={{ marginBottom: 10 }}>
                  <Text style={{ color: t.dim, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }}>{e.kind.toUpperCase()}</Text>
                  <Text style={{ color: t.ink, marginTop: 2, lineHeight: 20 }}>{e.line}</Text>
                </View>
              ))}
          </View>
          {!!x.cultures?.length && (
            <View style={box}>
              {head('THE CULTURES')}
              {x.cultures.map((c) => (
                <View key={c.id} style={{ marginBottom: 12 }}>
                  <Text style={{ color: t.ink, fontWeight: '800' }}>{c.name}</Text>
                  <Text style={{ color: t.dim, fontSize: 11, marginBottom: 4 }}>
                    {`${c.proposed} proposed · ${c.kept} kept · ${c.dropped} let go · ${c.refused} refused by THE KEEL`}
                  </Text>
                  {c.charter.map((l, i) => (
                    <Text key={i} style={{ color: t.ink, lineHeight: 20 }}>
                      <Text style={{ color: t.accent, fontWeight: '700', fontSize: 11 }}>{`${l.kind.toUpperCase()} `}</Text>
                      {l.line}
                      <Text style={{ color: t.dim, fontSize: 11 }}>{l.state === 'trial' ? '  on trial' : ''}{l.spread ? '  spread from another Field' : ''}</Text>
                    </Text>
                  ))}
                </View>
              ))}
            </View>
          )}
          <View style={box}>
            {head('HOW IT WORKS')}
            {x.how.map((l, i) => <Text key={i} style={{ color: t.ink, marginBottom: 6, lineHeight: 20 }}>{l}</Text>)}
          </View>
        </>
      )}
    </ScrollView>
  );
}

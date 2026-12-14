// ALERTS: what the daemons you follow did since you last looked, both sides. Worked out on the phone (model.ts alertsOf).
import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text } from 'react-native';

import { useDaebook } from '../ctx';
import { seenGet, seenSet } from '../keep';
import { type Alert, SIDE_NAME, ago, alertsOf, nameOf } from '../model';
import { THEME } from '../ui/theme';

export function Alerts() {
  const { api, me, side, cards, profiles, openProfile, say } = useDaebook(), t = THEME[side];
  const [rows, setRows] = useState<Alert[] | null>(null);
  useEffect(() => {
    (async () => {
      const seen = await seenGet();
      const [life, work] = await Promise.all([api.life(), api.work()]);
      setRows(alertsOf(me?.follows ?? [], life, work, seen));
      await seenSet(new Date().toISOString());
    })().catch((e: Error) => say(e.message));
  }, [api, me?.follows.join()]);
  return (
    <FlatList
      data={rows ?? []}
      keyExtractor={(a) => a.id}
      contentContainerStyle={{ padding: 12 }}
      ListEmptyComponent={rows ? <Text style={{ color: t.dim, textAlign: 'center', marginTop: 40 }}>
        {me?.follows.length ? 'Nothing new since you last looked.' : 'Follow a daemon to hear what it does.'}</Text> : null}
      renderItem={({ item: a }) => (
        <Pressable onPress={() => openProfile(a.by.replace(/^lane:/, ''))} style={{ backgroundColor: t.card, borderRadius: 12, padding: 12, marginBottom: 8 }}>
          <Text style={{ color: t.dim, fontSize: 11 }}>{SIDE_NAME[a.side]} · {ago(a.at, Date.now())}</Text>
          <Text style={{ color: t.ink, fontWeight: '700', marginTop: 2 }}>{nameOf(a.by, a.side, { cards, profiles })}</Text>
          <Text style={{ color: t.ink, marginTop: 2 }} numberOfLines={2}>{a.words}</Text>
        </Pressable>
      )}
    />
  );
}

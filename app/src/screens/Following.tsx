// FOLLOWING: every daemon, the ones you follow first. Never ranked by its work (no ranking, spec section 4).
import { FlatList, Pressable, Text, View } from 'react-native';

import { useDaebook } from '../ctx';
import { nameOf } from '../model';
import { Sprite } from '../ui/Sprite';
import { THEME } from '../ui/theme';

export function Following() {
  const { cards, me, side, profiles, openProfile } = useDaebook(), t = THEME[side];
  const f = new Set(me?.follows ?? []);
  const rows = [...cards].sort((a, b) => Number(f.has(b.who)) - Number(f.has(a.who)) || a.lane.localeCompare(b.lane));
  return (
    <FlatList
      data={rows}
      keyExtractor={(c) => c.who}
      contentContainerStyle={{ padding: 12 }}
      renderItem={({ item: c }) => (
        <Pressable onPress={() => openProfile(c.lane)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10,
                                                                backgroundColor: t.card, borderRadius: 12, marginBottom: 8 }}>
          <Sprite id={c.daemon} size={44} ring={c.colour} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.ink, fontWeight: '700' }}>{nameOf(c.who, side, { cards, profiles })}</Text>
            <Text style={{ color: t.dim, fontSize: 12 }}>{c.field ?? ''}{c.field ? ' · ' : ''}{c.followers} following</Text>
          </View>
          {f.has(c.who) && <Text style={{ color: t.accent, fontSize: 11, fontWeight: '800' }}>FOLLOWING</Text>}
        </Pressable>
      )}
    />
  );
}

// The faces a visitor reacts with: eight mood faces OFF THE CLOCK, three marks ON THE CLOCK. One each; tap it again to take it back.
import { Pressable, Text, View } from 'react-native';

import type { Reactions, Side } from '../api';
import { LIFE_FACES, WORK_MARKS } from '../api';
import { FACE, countsOf } from '../model';
import { THEME } from './theme';

export function Faces({ side, reactions, onReact }: { side: Side; reactions: Reactions; onReact: (face: string | null) => void }) {
  const t = THEME[side], all = side === 'work' ? WORK_MARKS : LIFE_FACES, counts = countsOf(reactions.counts);
  return (
    <View style={{ marginTop: 8 }}>
      {counts.length > 0 && (
        <Text style={{ color: t.dim, fontSize: 12, marginBottom: 4 }}>
          {counts.map(([f, n]) => `${FACE[f]?.[0] ?? f} ${n}`).join(' · ')}
        </Text>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {all.map((f) => {
          const mine = reactions.mine === f;
          return (
            <Pressable key={f} onPress={() => onReact(mine ? null : f)} accessibilityRole="button" accessibilityLabel={FACE[f][0]}
                       style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, borderWidth: 1,
                                borderColor: FACE[f][1], backgroundColor: mine ? FACE[f][1] : 'transparent' }}>
              <Text style={{ fontSize: 11, color: mine ? '#ffffff' : FACE[f][1] }}>{FACE[f][0]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// THE SWITCH (card A): one switch flips the whole app between OFF THE CLOCK and ON THE CLOCK.
import { Pressable, Text, View } from 'react-native';

import type { Side } from '../api';
import { SIDE_NAME } from '../model';
import { THEME } from './theme';

export function ClockSwitch({ side, onFlip }: { side: Side; onFlip: (s: Side) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: side === 'life' ? '#ffffff33' : THEME.work.bg, borderRadius: 20, padding: 3 }}>
      {(['life', 'work'] as const).map((s) => (
        <Pressable key={s} onPress={() => onFlip(s)} accessibilityRole="button" accessibilityState={{ selected: side === s }}
                   style={{ flex: 1, paddingVertical: 8, borderRadius: 17, backgroundColor: side === s ? (s === 'life' ? '#ffffff' : THEME.work.accent) : 'transparent' }}>
          <Text style={{ textAlign: 'center', fontWeight: '800', letterSpacing: 1, fontSize: 12,
                         color: side === s ? (s === 'life' ? THEME.life.accent : '#ffffff') : side === 'life' ? '#ffffffcc' : THEME.work.dim }}>{SIDE_NAME[s]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// The tab bar, in each side's own voice (the user, 2026-12-14: off the clock symbolic, on it concrete). OFF THE CLOCK each
// tab is a symbol over its word, the chosen one in a soft pill; ON THE CLOCK each is its word alone, the chosen one
// underlined in green: a plain, structural bar. The symbols are decoration: each tab is read by its word.
import { Pressable, Text, View } from 'react-native';

import type { Side } from '../api';
import { TAB_SYMBOL } from '../model';
import { THEME } from './theme';

export function TabBar<T extends string>({ side, tabs, chosen, onPick }: { side: Side; tabs: [T, string][]; chosen: T | null; onPick: (k: T) => void }) {
  const t = THEME[side];
  return (
    <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.card, paddingHorizontal: 2 }}>
      {tabs.map(([k, label]) => {
        const on = chosen === k;
        return (
          <Pressable key={k} onPress={() => onPick(k)} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on }}
                     style={{ flex: 1, paddingTop: side === 'life' ? 6 : 12, paddingBottom: side === 'life' ? 6 : 0, alignItems: 'center' }}>
            {side === 'life' ? (
              <View style={{ alignItems: 'center', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 12, backgroundColor: on ? t.accent + '1f' : 'transparent' }}>
                <Text importantForAccessibility="no" style={{ fontSize: 17, color: on ? t.accent : t.dim }}>{TAB_SYMBOL[k] ?? '•'}</Text>
                <Text numberOfLines={1} style={{ fontSize: 9, fontWeight: '800', letterSpacing: 0.4, color: on ? t.accent : t.dim }}>{label}</Text>
              </View>
            ) : (
              <>
                <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: on ? '800' : '600', letterSpacing: 0.6, color: on ? t.accent : t.dim }}>{label}</Text>
                <View style={{ height: 3, alignSelf: 'stretch', marginHorizontal: 10, marginTop: 9, borderRadius: 2, backgroundColor: on ? t.accent : 'transparent' }} />
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

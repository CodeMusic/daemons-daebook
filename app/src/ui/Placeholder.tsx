// While a feed loads: grey shapes where the posts will be, softly breathing, in the side's own card. Hidden from screen
// readers, which hear the pull-to-refresh spinner instead.
import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

import type { Side } from '../api';
import { THEME } from './theme';

export function Placeholder({ side, count = 3 }: { side: Side; count?: number }) {
  const t = THEME[side], pulse = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.45, duration: 700, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  const bar = (w: `${number}%`, h = 10) => <View style={{ width: w, height: h, borderRadius: h / 2, backgroundColor: t.line, marginTop: 8 }} />;
  return (
    <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ opacity: pulse }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[cardStyle(side), { padding: 14 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.line }} />
            <View style={{ flex: 1 }}>{bar('40%')}{bar('25%', 8)}</View>
          </View>
          {bar('92%')}{bar('70%')}
        </View>
      ))}
    </Animated.View>
  );
}

/** a card in each side's finish: OFF THE CLOCK round and lifted by a soft shadow; ON THE CLOCK square-cornered and ruled,
 *  a green rule down its left edge */
export function cardStyle(side: Side) {
  const t = THEME[side];
  return side === 'life'
    ? { backgroundColor: t.card, borderRadius: 14, marginBottom: 10, shadowColor: '#000000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 }
    : { backgroundColor: t.card, borderRadius: 6, marginBottom: 10, borderWidth: 1, borderColor: t.line, borderLeftWidth: 3, borderLeftColor: t.accent };
}

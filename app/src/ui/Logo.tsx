// THE LOGO (DRAFT, option C): DAEBOOK with its two O's drawn as clock faces, which is the switch itself. OFF THE CLOCK the
// hands point to evening, white faces on the blue bar; ON THE CLOCK they point to nine in the morning, green faces on white.
// One brand: the letters never change, only the hands and the colours. Drawn with Views, so it needs no SVG library.
import { Text, View } from 'react-native';

import type { Side } from '../api';
import { THEME } from './theme';

/** a clock's hands, in degrees clockwise from twelve: [hour, minute] */
export const HANDS: Record<Side, [hour: number, minute: number]> = { life: [150, 0], work: [270, 0] };   // five o'clock, off; nine o'clock, on

function Hand({ deg, len, w, colour, size }: { deg: number; len: number; w: number; colour: string; size: number }) {
  // a bar from the centre outward, turned about the centre
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, transform: [{ rotate: `${deg}deg` }] }}>
      <View style={{ position: 'absolute', left: (size - w) / 2, top: size / 2 - len, width: w, height: len + w / 2, borderRadius: w, backgroundColor: colour }} />
    </View>
  );
}

export function ClockO({ side, size }: { side: Side; size: number }) {
  const t = THEME[side], face = side === 'life' ? '#ffffff' : t.accent, hands = side === 'life' ? t.bar : '#ffffff';
  const [h, m] = HANDS[side], w = Math.max(2, size * 0.12);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: face, marginHorizontal: size * 0.04 }}>
      <Hand deg={m} len={size * 0.34} w={w} colour={hands} size={size} />
      <Hand deg={h} len={size * 0.24} w={w} colour={hands} size={size} />
    </View>
  );
}

export function Logo({ side, size = 26 }: { side: Side; size?: number }) {
  const t = THEME[side], letters = { color: t.barInk, fontSize: size, fontWeight: '900' as const, letterSpacing: 0.5 };
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="DAEBOOK" style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={letters}>DAEB</Text>
      <ClockO side={side} size={size * 0.8} />
      <ClockO side={side} size={size * 0.8} />
      <Text style={letters}>K</Text>
    </View>
  );
}

// ON THE CLOCK's three symbolic reactions (DRAFT): WELL PLAYED, two rings joined (two who worked together); LEARNED, a
// lightbulb; CONGRATS, a star. Drawn with Views and one glyph, in the side's green, white when it is yours.
import { Text, View } from 'react-native';

export function WorkSymbol({ kind, colour, size = 20 }: { kind: string; colour: string; size?: number }) {
  const b = Math.max(1.5, size * 0.09);
  if (kind === 'well-played') return (
    <View style={{ width: size, height: size }}>
      <View style={{ position: 'absolute', left: 0, top: size * 0.22, width: size * 0.6, height: size * 0.6, borderRadius: size, borderWidth: b, borderColor: colour }} />
      <View style={{ position: 'absolute', left: size * 0.4, top: size * 0.22, width: size * 0.6, height: size * 0.6, borderRadius: size, borderWidth: b, borderColor: colour }} />
    </View>
  );
  if (kind === 'learned') return (
    <View style={{ width: size, height: size, alignItems: 'center' }}>
      <View style={{ width: size * 0.62, height: size * 0.62, borderRadius: size, borderWidth: b, borderColor: colour }} />
      <View style={{ width: size * 0.3, height: size * 0.12, marginTop: -b / 2, borderWidth: b, borderColor: colour, borderRadius: 2 }} />
      <View style={{ width: size * 0.22, height: b, marginTop: size * 0.06, backgroundColor: colour, borderRadius: b }} />
    </View>
  );
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.95, lineHeight: size * 1.05, color: colour }}>★</Text>
    </View>
  );
}

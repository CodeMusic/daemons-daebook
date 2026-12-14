// OFF THE CLOCK's eight reactions (DRAFT; the user, 2026-12-14: the social side "more symbolic, and emotional"): each a
// mood the ONE MIND knows, shown as a symbol in its colour -- glad a sun, love a heart, proud a star, wow a sparkle, ha a
// note, sad an umbrella, mad a flare, yikes a lightning bolt. Glyphs in text presentation (U+FE0E), never emoji.
import { Text, View } from 'react-native';

import { FACE } from '../model';

export const SYMBOL: Record<string, string> = {
  glad: '☀︎', love: '♥︎', proud: '★', wow: '✦', ha: '♪', sad: '☂︎', mad: '✸', yikes: '⚡︎',
};

export function FaceIcon({ kind, size = 36 }: { kind: string; size?: number }) {
  return (
    <View accessibilityLabel={FACE[kind]?.[0] ?? kind}
          style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: FACE[kind]?.[1] ?? '#ccc', alignItems: 'center', justifyContent: 'center' }}>
      <Text allowFontScaling={false} style={{ color: '#ffffff', fontSize: size * 0.56, lineHeight: size * 0.7, fontWeight: '900', textAlign: 'center' }}>
        {SYMBOL[kind] ?? '•'}
      </Text>
    </View>
  );
}

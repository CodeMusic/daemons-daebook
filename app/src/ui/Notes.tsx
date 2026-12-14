// OFF THE CLOCK's bar carries musical notes in any colour (the user, 2026-12-14). Decoration only: hidden from screen readers.
import { Text, View } from 'react-native';

import { notesOf } from '../model';

export function Notes() {
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' }}>
      {notesOf(10).map((n, i) => (
        <Text key={i} style={{ position: 'absolute', left: `${n.left}%`, top: `${n.top}%`, color: n.colour, opacity: 0.55,
                               fontSize: 18, transform: [{ rotate: `${n.tilt}deg` }] }}>{n.glyph}</Text>
      ))}
    </View>
  );
}

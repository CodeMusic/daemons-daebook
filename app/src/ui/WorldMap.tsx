// THE WORLD, drawn: the game's own mainland as its region map lays it out, a cell for each map section. Towns are solid,
// routes faint, the sea empty; a town glows by how often the daemons have gone there, and each daemon away now sits on
// its town as its own sprite. Shapes and names only: nothing of the game's pictures.
import { Pressable, Text, View } from 'react-native';

import type { Card, World } from '../api';
import { townsOf } from '../model';
import { Sprite } from './Sprite';
import type { Theme } from './theme';

export function WorldMap({ w, t, cards, onLane }: { w: World; t: Theme; cards: Card[]; onLane: (lane: string) => void }) {
  const cols = Math.max(1, ...w.grid.map((r) => r.length));
  const most = Math.max(1, ...Object.values(w.visits));
  const at = new Map<string, string[]>();
  for (const h of w.here) if (h.section) at.set(h.section, [...(at.get(h.section) ?? []), h.lane]);
  return (
    <View>
      <View style={{ backgroundColor: t.bg, borderRadius: 8, padding: 4 }}>
        {w.grid.map((row, y) => (
          <View key={y} style={{ flexDirection: 'row' }}>
            {Array.from({ length: cols }, (_, x) => {
              const id = row[x] ?? null, s = id ? w.sections[id] : null, lanes = id ? at.get(id) ?? [] : [];
              const glow = id ? (w.visits[id] ?? 0) / most : 0;
              return (
                <View key={x} style={{ flex: 1, aspectRatio: 1, padding: 0.5 }}>
                  <View accessibilityLabel={s?.name} style={{
                    flex: 1, borderRadius: s?.town ? 3 : 1,
                    backgroundColor: !s ? 'transparent' : s.town ? t.accent : t.line,
                    opacity: !s ? 1 : s.town ? 0.55 + 0.45 * glow : 0.9,
                    alignItems: 'center', justifyContent: 'center', overflow: 'visible',
                  }}>
                    {lanes.length > 0 && (
                      <Pressable onPress={() => onLane(lanes[0])} hitSlop={8} style={{ position: 'absolute', zIndex: 2 }}>
                        <Sprite id={cards.find((c) => c.lane === lanes[0])?.daemon} size={22} ring="#ffffff" />
                      </Pressable>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </View>
      <Text style={{ color: t.dim, fontSize: 11, marginTop: 6 }}>{w.name} · {townsOf(w).length} towns</Text>
    </View>
  );
}

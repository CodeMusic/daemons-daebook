// Reacting, two ways (DRAFT; the user, 2026-12-14).
// OFF THE CLOCK, symbolic and emotional, the way a social feed does it: a quick tap on LIKE gives glad (tap again to
// take it back); holding it opens a tray of the eight mood symbols, which spring up one after another and bob; the one
// you pick bursts in, and a note plays. ON THE CLOCK, concrete, structural and direct: three plain labelled buttons in
// a row, each with its count, and a soft chime.
// One reaction each; the site keeps it, and the counts change at once, before it answers.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';

import type { Reactions, Side } from '../api';
import { LIFE_FACES, WORK_MARKS } from '../api';
import { FACE, countsOf, tapFace } from '../model';
import { reactSound } from '../sounds';
import { FaceIcon } from './FaceIcon';
import { THEME } from './theme';

export function Faces({ side, reactions, onReact }: { side: Side; reactions: Reactions; onReact: (face: string | null) => void }) {
  const react = (f: string | null) => { if (f) reactSound(side); onReact(f); };
  return side === 'work' ? <WorkReactions reactions={reactions} onReact={react} /> : <LifeReactions reactions={reactions} onReact={react} />;
}

function Bobbing({ children, delay, open }: { children: ReactNode; delay: number; open: boolean }) {
  const up = useRef(new Animated.Value(0)).current, bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!open) { up.setValue(0); return; }
    Animated.spring(up, { toValue: 1, delay, friction: 5, tension: 160, useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [open]);
  const translateY = Animated.add(up.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }), bob.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }));
  return <Animated.View style={{ opacity: up, transform: [{ translateY }, { scale: up }] }}>{children}</Animated.View>;
}

function LifeReactions({ reactions, onReact }: { reactions: Reactions; onReact: (f: string | null) => void }) {
  const t = THEME.life, [open, setOpen] = useState(false), burst = useRef(new Animated.Value(1)).current;
  const counts = countsOf(reactions.counts), total = counts.reduce((n, [, c]) => n + c, 0), mine = reactions.mine;
  const pick = (f: string | null) => {
    setOpen(false);
    if (f) { burst.setValue(0.3); Animated.spring(burst, { toValue: 1, friction: 3, tension: 200, useNativeDriver: true }).start(); }
    onReact(f);
  };
  return (
    <View style={{ marginTop: 8 }}>
      {total > 0 && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: t.line }}>
          <View style={{ flexDirection: 'row' }}>
            {counts.slice(0, 3).map(([f], i) => (
              <View key={f} style={{ marginLeft: i ? -5 : 0, borderWidth: 2, borderColor: t.card, borderRadius: 12 }}><FaceIcon kind={f} size={18} /></View>
            ))}
          </View>
          <Text style={{ color: t.dim, fontSize: 13 }}>{total}</Text>
        </View>
      )}
      <View>
        {open && (
          <View style={{ position: 'absolute', bottom: 48, left: 0, zIndex: 2, flexDirection: 'row', gap: 4, padding: 6, borderRadius: 30, backgroundColor: t.card,
                         shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 6 }}>
            {LIFE_FACES.map((f, i) => (
              <Bobbing key={f} delay={i * 35} open={open}>
                <Pressable onPress={() => pick(mine === f ? null : f)} accessibilityRole="button" accessibilityLabel={FACE[f][0]} hitSlop={4}>
                  <FaceIcon kind={f} size={34} />
                </Pressable>
              </Bobbing>
            ))}
          </View>
        )}
        <Pressable onPress={() => (open ? setOpen(false) : pick(tapFace(mine)))} onLongPress={() => setOpen(true)} delayLongPress={300}
                   accessibilityRole="button" accessibilityLabel={mine ? `${FACE[mine][0]}, tap to take back` : 'like, hold for more faces'}
                   style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 6 }}>
          {mine ? (
            <Animated.View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, transform: [{ scale: burst }] }}>
              <FaceIcon kind={mine} size={20} />
              <Text style={{ color: FACE[mine][1], fontWeight: '800' }}>{FACE[mine][0].toUpperCase()}</Text>
            </Animated.View>
          ) : <Text style={{ color: t.dim, fontWeight: '800' }}>LIKE</Text>}
        </Pressable>
      </View>
    </View>
  );
}

function WorkReactions({ reactions, onReact }: { reactions: Reactions; onReact: (f: string | null) => void }) {
  const t = THEME.work;
  return (
    <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
      {WORK_MARKS.map((m) => {
        const mine = reactions.mine === m, n = reactions.counts[m] ?? 0;
        return (
          <Pressable key={m} onPress={() => onReact(mine ? null : m)} accessibilityRole="button" accessibilityState={{ selected: mine }}
                     accessibilityLabel={`${FACE[m][0]}${n ? `, ${n}` : ''}`}
                     style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 4, borderWidth: 1,
                              borderColor: mine ? t.accent : t.line, backgroundColor: mine ? t.accent : t.card }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: mine ? '#ffffff' : t.accent }}>{mine ? '✓ ' : ''}{FACE[m][0]}</Text>
            <Text style={{ fontSize: 12, fontWeight: '600', color: mine ? '#ffffffcc' : t.dim }}>{n}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

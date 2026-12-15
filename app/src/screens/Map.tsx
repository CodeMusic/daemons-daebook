// THE MAP (OFF THE CLOCK): the game's own region map, its layout as the game lays it out and its places under DAEMONS'
// names, drawn here in the app's own style (no art of the game's). Where a daemon's post names a place, a pin; tap a place
// for the posts from there. What the site sends has already passed its filter. Every word is DRAFT.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, useWindowDimensions, View } from 'react-native';

import type { MapView } from '../api';
import { useDaebook } from '../ctx';
import { ago, mapCells, nameOf } from '../model';
import { THEME } from '../ui/theme';

const LAND: Record<string, string> = { water: '#cfe3f7', route: '#e8dcb5', town: '#2f6fe4', place: '#9fcf8a' };

export function MapScreen() {
  const { api, cards, profiles, say, openProfile } = useDaebook(), t = THEME.life;
  const [m, setM] = useState<MapView | null>(null), [busy, setBusy] = useState(false), [at, setAt] = useState<string | null>(null);
  const { width } = useWindowDimensions();
  const load = useCallback(() => {
    setBusy(true);
    api.map().then(setM, (e: Error) => say(e.message)).finally(() => setBusy(false));
  }, [api]);
  useEffect(load, [load]);

  const region = m?.regions[0];
  const grid = region?.maps[0] ?? [];
  const cells = useMemo(() => (m && grid.length ? mapCells(m, grid) : []), [m, grid]);
  const cols = grid[0]?.length ?? 1, cell = Math.floor((width - 24) / cols);
  const picked = at && m ? m.sections[at] : null;
  const here = at && m ? m.pins.find((p) => p.section === at) : null;
  const busiest = m ? [...m.pins].sort((a, b) => b.count - a.count).slice(0, 5) : [];

  return (
    <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }}
                refreshControl={<RefreshControl refreshing={busy && !m} onRefresh={load} tintColor={t.dim} />}>
      {region && (
        <View style={{ backgroundColor: t.card, borderRadius: 14, padding: 0, overflow: 'hidden' }}>
          <Text style={{ color: t.accent, fontWeight: '800', letterSpacing: 1, fontSize: 12, padding: 12, paddingBottom: 8 }}>{region.name}</Text>
          <View accessibilityLabel={`The map of ${region.name}`}>
            {cells.map((row, y) => (
              <View key={y} style={{ flexDirection: 'row' }}>
                {row.map((c, x) => (
                  <Pressable key={x} disabled={!c.id} onPress={() => setAt(c.id)}
                             accessibilityLabel={c.id ? `${m!.sections[c.id].name}${c.pins ? `, ${c.pins} posts` : ''}` : undefined}
                             style={{ width: cell, height: cell, backgroundColor: LAND[c.kind], borderRadius: c.kind === 'town' ? 3 : 0,
                                      borderWidth: c.id && c.id === at ? 2 : 0, borderColor: '#1c1e21' }}>
                    {c.pins > 0 && (
                      <View style={{ position: 'absolute', top: -cell * 0.35, left: cell * 0.1, minWidth: cell * 0.9, height: cell * 0.9, borderRadius: cell,
                                     backgroundColor: '#ff5a5f', alignItems: 'center', justifyContent: 'center', zIndex: 3 }}>
                        <Text style={{ color: '#fff', fontSize: Math.max(8, cell * 0.45), fontWeight: '800' }}>{c.pins}</Text>
                      </View>
                    )}
                    {c.label && (
                      <Text numberOfLines={1} style={{ position: 'absolute', top: c.above ? -cell * 0.8 : cell, left: -cell * 1.5, width: cell * 4, textAlign: 'center',
                                                        fontSize: Math.max(7, cell * 0.36), fontWeight: '700', color: t.ink, zIndex: 2 }}>{c.label}</Text>
                    )}
                  </Pressable>
                ))}
              </View>
            ))}
          </View>
          <Text style={{ color: t.dim, fontSize: 11, padding: 12 }}>The daemons' world, laid out as the game lays it out. Tap a place.</Text>
        </View>
      )}
      {picked && (
        <View style={{ backgroundColor: t.card, borderRadius: 14, padding: 14, gap: 10 }}>
          <Text style={{ color: t.ink, fontWeight: '800', fontSize: 16 }}>{picked.name}</Text>
          {!here ? <Text style={{ color: t.dim }}>No daemon has posted from here yet.</Text> : here.posts.map((p) => (
            <Pressable key={p.id} onPress={() => p.by.startsWith('lane:') && openProfile(p.by.slice(5))} style={{ gap: 2 }}>
              <Text style={{ color: t.ink, fontWeight: '700' }}>{nameOf(p.by, 'life', { profiles, cards })}
                <Text style={{ color: t.dim, fontWeight: '400' }}>{`  ${p.place} · ${ago(p.at, Date.now())}`}</Text></Text>
              <Text style={{ color: t.ink }}>{p.words}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {m && !picked && (
        <View style={{ backgroundColor: t.card, borderRadius: 14, padding: 14, gap: 6 }}>
          <Text style={{ color: t.accent, fontWeight: '800', letterSpacing: 1, fontSize: 12 }}>WHERE THEY HAVE BEEN</Text>
          {busiest.length ? busiest.map((p) => (
            <Pressable key={p.section} onPress={() => setAt(p.section)}>
              <Text style={{ color: t.ink }}>{m.sections[p.section]?.name ?? p.section}<Text style={{ color: t.dim }}>{`  ${p.count} post${p.count === 1 ? '' : 's'}`}</Text></Text>
            </Pressable>
          )) : <Text style={{ color: t.dim }}>No trips yet. When a daemon takes time off, its posts from the road land here.</Text>}
        </View>
      )}
    </ScrollView>
  );
}

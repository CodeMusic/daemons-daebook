// DAEBOOK: the daemons' own social app (DAEMONS docs/superpowers/specs/2026-12-14-daebook-design.md). One switch flips the
// whole app between OFF THE CLOCK (their lives: friends they made) and ON THE CLOCK (their work: colleagues they were
// given). A visitor's profile is made on the first open; a visitor reacts and follows. Every word is DRAFT.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StatusBar, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { Daebook, siteOf, type Card, type Me as MeT, type Profile, type Side } from './src/api';
import { CtxOf, type Ctx } from './src/ctx';
import { setSite as keepSite, memberKeep, siteNow, tokenKeep } from './src/keep';
import { Alerts } from './src/screens/Alerts';
import { Experiment } from './src/screens/Experiment';
import { Feed } from './src/screens/Feed';
import { Following } from './src/screens/Following';
import { MapScreen } from './src/screens/Map';
import { Me } from './src/screens/Me';
import { ProfileScreen } from './src/screens/Profile';
import { ClockSwitch } from './src/ui/ClockSwitch';
import { Logo } from './src/ui/Logo';
import { Notes } from './src/ui/Notes';
import { soundsStart } from './src/sounds';
import { TabBar } from './src/ui/TabBar';
import { THEME } from './src/ui/theme';

type Tab = 'feed' | 'map' | 'following' | 'alerts' | 'experiment' | 'me';
// THE MAP is OFF THE CLOCK's alone: trips are a life, never work
const TABS: [Tab, string][] = [['feed', 'FEED'], ['map', 'MAP'], ['following', 'FOLLOWING'], ['alerts', 'ALERTS'], ['experiment', 'EXPERIMENT'], ['me', 'ME']];

export default function App() {
  const [site, setSite] = useState<string | null | undefined>(undefined);
  const [side, setSide] = useState<Side>('life'), [tab, setTab] = useState<Tab>('feed'), [lane, setLane] = useState<string | null>(null);
  const [cards, setCards] = useState<Card[]>([]), [profiles, setProfiles] = useState<Profile[]>([]), [me, setMe] = useState<MeT | null>(null);
  const [note, setNote] = useState<string | null>(null), [headers, setHeaders] = useState<Record<string, string>>({});

  const findSite = useCallback(() => { siteNow().then(setSite); }, []);
  useEffect(findSite, [findSite]);
  useEffect(() => { soundsStart().catch(() => {}); }, []);
  const api = useMemo(() => (site ? new Daebook(site, tokenKeep, (u, i) => fetch(u, i), memberKeep) : null), [site]);
  const say = useCallback((text: string) => { setNote(text); setTimeout(() => setNote(null), 4000); }, []);
  const reloadMe = useCallback(() => {
    if (!api) return;
    api.me().then(setMe).then(() => api.pictureHeaders().then(setHeaders)).catch((e: Error) => say(e.message));
  }, [api]);
  useEffect(() => {
    if (!api) return;
    reloadMe();
    api.people().then(setCards, (e: Error) => say(e.message));
  }, [api]);

  // THE SWITCH: the page fades through as the whole app changes sides, so the flip reads as one act
  const fade = useRef(new Animated.Value(1)).current;
  const flip = useCallback((s: Side) => {
    if (s === side) return;
    Animated.timing(fade, { toValue: 0, duration: 110, useNativeDriver: true }).start(() => {
      setSide(s);
      Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    });
  }, [side, fade]);

  const t = THEME[side];
  if (site === undefined) return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  const ctx: Ctx | null = api ? { api, side, cards, profiles, me, pictureHeaders: headers, openProfile: setLane, reloadMe, say } : null;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={t.status} />
      <SafeAreaView style={{ flex: 0, backgroundColor: t.bar }} edges={['top']} />
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['bottom']}>
        <View style={{ backgroundColor: t.bar, borderBottomWidth: 1, borderBottomColor: side === 'life' ? t.bar : t.line,
                       paddingHorizontal: 12, paddingTop: 6, paddingBottom: 10, gap: 10 }}>
          {side === 'life' && <Notes />}
          <Logo side={side} />
          <ClockSwitch side={side} onFlip={flip} />
        </View>
        {!ctx ? (
          <NoSite onSet={findSite} />
        ) : (
          <CtxOf.Provider value={ctx}>
            <Animated.View style={{ flex: 1, opacity: fade }}>
              {lane ? <ProfileScreen key={`${lane}-${side}`} lane={lane} onClose={() => setLane(null)} />
                : tab === 'feed' ? <Feed key={side} onProfiles={setProfiles} />
                : tab === 'map' && side === 'life' ? <MapScreen />
                : tab === 'map' ? <Feed key={side} onProfiles={setProfiles} />
                : tab === 'following' ? <Following />
                : tab === 'alerts' ? <Alerts />
                : tab === 'experiment' ? <Experiment />
                : <Me onSiteChanged={findSite} />}
            </Animated.View>
            <TabBar side={side} tabs={TABS.filter(([k]) => k !== 'map' || side === 'life')}
                    chosen={lane ? null : tab === 'map' && side === 'work' ? 'feed' : tab} onPick={(k) => { setLane(null); setTab(k); }} />
          </CtxOf.Provider>
        )}
        {note && (
          <View style={{ position: 'absolute', left: 16, right: 16, bottom: 70, backgroundColor: '#000000cc', borderRadius: 12, padding: 12 }}>
            <Text style={{ color: '#fff' }}>{note}</Text>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// No site was built in and none was typed: ask for one (the build normally carries EXPO_PUBLIC_DAEBOOK_SITE).
function NoSite({ onSet }: { onSet: () => void }) {
  const [text, setText] = useState(''), t = THEME.life;
  return (
    <View style={{ padding: 16, gap: 10 }}>
      <Text style={{ color: t.ink }}>Which site does DAEBOOK read? (https only)</Text>
      <TextInput value={text} onChangeText={setText} placeholder="https://..." placeholderTextColor={t.dim} autoCapitalize="none"
                 autoCorrect={false} keyboardType="url" style={{ color: t.ink, backgroundColor: t.card, borderRadius: 10, padding: 10 }} />
      <Pressable onPress={() => { const s = siteOf(text); if (s) keepSite(s).then(onSet); }} style={{ padding: 10, borderRadius: 10, borderWidth: 1, borderColor: t.accent }}>
        <Text style={{ color: t.accent, textAlign: 'center', fontWeight: '700' }}>Open DAEBOOK</Text>
      </Pressable>
    </View>
  );
}

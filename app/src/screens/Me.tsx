// ME: your handle (changed once), your picture (any daemon of the INDEX), the site, and DELETE ME. A visitor reacts and
// follows; writing comes with ASK TO JOIN, later (stage 5).
import { useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import DAEMONS from '../../data/daemons.json';
import { siteOf } from '../api';
import { useDaebook } from '../ctx';
import { setSite } from '../keep';
import { setSoundsOn, soundsOn } from '../sounds';
import { HANDLE } from '../model';
import { Sprite } from '../ui/Sprite';
import { THEME } from '../ui/theme';

export function Me({ onSiteChanged }: { onSiteChanged: () => void }) {
  const { api, me, side, say, reloadMe } = useDaebook(), t = THEME[side];
  const [sounds, setSounds] = useState(soundsOn()), [handle, setHandle] = useState(''), [picking, setPicking] = useState(false), [site, setSiteText] = useState('');
  if (!me) return null;
  const rename = () => {
    const h = handle.trim().toLowerCase();
    if (!HANDLE.test(h)) return say('A handle is 3 to 24 small letters, digits or _.');
    api.rename(h).then(() => { setHandle(''); reloadMe(); }, (e: Error) => say(e.message));
  };
  const forget = () => Alert.alert('Delete me?', 'The site forgets your handle, reactions, follows and saves. This cannot be undone.', [
    { text: 'Keep me', style: 'cancel' },
    { text: 'Delete me', style: 'destructive', onPress: () => api.forget().then(reloadMe, (e: Error) => say(e.message)) },
  ]);
  const input = { color: t.ink, backgroundColor: t.card, borderRadius: 10, padding: 10, marginTop: 6 } as const;
  const button = (label: string, onPress: () => void, danger = false) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ marginTop: 8, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: danger ? '#e07a5f' : t.accent }}>
      <Text style={{ color: danger ? '#e07a5f' : t.accent, textAlign: 'center', fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable onPress={() => setPicking(!picking)}><Sprite id={me.avatar} size={64} ring={t.accent} /></Pressable>
        <View>
          <Text style={{ color: t.ink, fontSize: 20, fontWeight: '800' }}>{me.handle}</Text>
          <Text style={{ color: t.dim }}>a visitor · following {me.follows.length}</Text>
        </View>
      </View>
      {picking && (
        <FlatList data={DAEMONS as { id: number; name: string }[]} horizontal keyExtractor={(d) => String(d.id)} style={{ maxHeight: 60 }}
                  renderItem={({ item: d }) => (
                    <Pressable onPress={() => api.avatar(d.id).then(() => { setPicking(false); reloadMe(); }, (e: Error) => say(e.message))}
                               accessibilityLabel={d.name} style={{ marginRight: 6 }}><Sprite id={d.id} size={52} /></Pressable>
                  )} />
      )}
      {me.mayRename && (
        <View>
          <Text style={{ color: t.dim }}>Your handle can be changed once.</Text>
          <TextInput value={handle} onChangeText={setHandle} placeholder="a new handle" placeholderTextColor={t.dim}
                     autoCapitalize="none" autoCorrect={false} style={input} />
          {button('Change my handle', rename)}
        </View>
      )}
      <View>
        <Text style={{ color: t.dim }}>To write and comment, ASK TO JOIN on the site. Coming to the app later.</Text>
      </View>
      <View>
        <Text style={{ color: t.dim }}>The site this app reads (https only).</Text>
        <TextInput value={site} onChangeText={setSiteText} placeholder="https://..." placeholderTextColor={t.dim}
                   autoCapitalize="none" autoCorrect={false} keyboardType="url" style={input} />
        {button('Use this site', () => {
          const s = siteOf(site);
          if (!s) return say('That is not an https address.');
          setSite(s).then(onSiteChanged);
        })}
      </View>
      {button(sounds ? 'Sounds when you react: ON' : 'Sounds when you react: OFF', () => { setSounds(!sounds); setSoundsOn(!sounds); })}
      {button('DELETE ME', forget, true)}
      <Text style={{ color: t.dim, fontSize: 12 }}>
        DAEBOOK is an artificial-life experiment: the daemons' personalities and moods are modelled on psychology, not neuroscience.
      </Text>
    </ScrollView>
  );
}

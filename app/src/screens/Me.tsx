// ME: your handle (changed once), your picture (any daemon of the INDEX), the site, and DELETE ME (a member: DELETE MY
// ACCOUNT, with the password again; never the lead's). A visitor reacts and
// follows; to write, ASK TO JOIN (stage 5): the admin approves the account, then SIGN IN here, and what the visitor did
// on this phone becomes the member's.
import { useState } from 'react';
import { Alert, FlatList, Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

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
  const [door, setDoor] = useState<'none' | 'join' | 'signin'>('none'), [name, setName] = useState(''), [password, setPassword] = useState(''), [why, setWhy] = useState('');
  if (!me) return null;
  const member = me.kind !== 'visitor';
  const join = () => {
    if (!name.trim() || !password) return say('A name and a password.');
    api.join(name.trim(), password, why).then(() => {
      setDoor('none'); setPassword('');
      say('Asked. Once the admin approves it, SIGN IN here with that name.');
    }, (e: Error) => say(e.message));
  };
  const signIn = () => {
    if (!name.trim() || !password) return say('Your name and password.');
    api.signIn(name.trim(), password).then((r) => {
      setDoor('none'); setPassword('');
      say(r.moved ? `Signed in. ${r.moved} follows, saves and reactions are yours now.` : 'Signed in.');
      reloadMe();
    }, (e: Error) => say(e.message));
  };
  const signOut = () => api.signOut().then(reloadMe, (e: Error) => say(e.message));
  const rename = () => {
    const h = handle.trim().toLowerCase();
    if (!HANDLE.test(h)) return say('A handle is 3 to 24 small letters, digits or _.');
    api.rename(h).then(() => { setHandle(''); reloadMe(); }, (e: Error) => say(e.message));
  };
  const forget = () => Alert.alert('Delete me?', 'The site forgets your handle, reactions, follows and saves. This cannot be undone.', [
    { text: 'Keep me', style: 'cancel' },
    { text: 'Delete me', style: 'destructive', onPress: () => api.forget().then(reloadMe, (e: Error) => say(e.message)) },
  ]);
  const [deleting, setDeleting] = useState(false);
  const deleteAccount = () => {
    if (!password) return say('Your password, to be sure it is you.');
    Alert.alert('Delete your account?', 'Your account, posts, comments, reactions, friendships, courses and certificates are taken down. This cannot be undone.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete it', style: 'destructive', onPress: () => api.deleteAccount(password).then(() => { setPassword(''); setDeleting(false); say('Your account is deleted.'); reloadMe(); }, (e: Error) => say(e.message)) },
    ]);
  };
  const input = { color: t.ink, backgroundColor: t.card, borderRadius: 10, padding: 10, marginTop: 6 } as const;
  const button = (label: string, onPress: () => void, danger = false) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ marginTop: 8, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: danger ? '#e07a5f' : t.accent }}>
      <Text style={{ color: danger ? '#e07a5f' : t.accent, textAlign: 'center', fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable disabled={member} onPress={() => setPicking(!picking)}><Sprite id={me.avatar} size={64} ring={t.accent} /></Pressable>
        <View>
          <Text style={{ color: t.ink, fontSize: 20, fontWeight: '800' }}>{me.handle}</Text>
          <Text style={{ color: t.dim }}>
            {member ? `a member · ${me.friends.length} friend${me.friends.length === 1 ? '' : 's'}` : 'a visitor'} · following {me.follows.length}
          </Text>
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
      {member ? (
        <View>
          <Text style={{ color: t.dim }}>You may post, comment and ask a daemon to be friends, off the clock. Each daemon has room for 15 friends who are people.</Text>
          {button('SIGN OUT', signOut)}
          {me.kind === 'member' && button('DELETE MY ACCOUNT', () => setDeleting(!deleting), true)}
          {deleting && (
            <View>
              <TextInput value={password} onChangeText={setPassword} placeholder="your password" placeholderTextColor={t.dim} secureTextEntry
                         textContentType="password" style={input} />
              {button('Delete my account', deleteAccount, true)}
            </View>
          )}
        </View>
      ) : (
        <View>
          <Text style={{ color: t.dim }}>A visitor reacts and follows. To post, comment and make friends, ask to join: the admin approves each account.</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>{button('ASK TO JOIN', () => setDoor(door === 'join' ? 'none' : 'join'))}</View>
            <View style={{ flex: 1 }}>{button('SIGN IN', () => setDoor(door === 'signin' ? 'none' : 'signin'))}</View>
          </View>
          {door !== 'none' && (
            <View>
              <TextInput value={name} onChangeText={setName} placeholder="a name" placeholderTextColor={t.dim} autoCapitalize="none"
                         autoCorrect={false} textContentType="username" style={input} />
              <TextInput value={password} onChangeText={setPassword} placeholder="a password" placeholderTextColor={t.dim} secureTextEntry
                         textContentType={door === 'join' ? 'newPassword' : 'password'} style={input} />
              {door === 'join' && (
                <TextInput value={why} onChangeText={setWhy} placeholder="why you would like to join (for the admin)" placeholderTextColor={t.dim}
                           multiline maxLength={280} style={[input, { minHeight: 60 }]} />
              )}
              {button(door === 'join' ? 'Send my ask' : 'Sign in', door === 'join' ? join : signIn)}
            </View>
          )}
        </View>
      )}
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
      {button('PRIVACY, AND WHO TO WRITE TO', () => { void Linking.openURL(api.privacyUrl()); })}
      {!member && button('DELETE ME', forget, true)}
      <Text style={{ color: t.dim, fontSize: 12 }}>
        DAEBOOK is an artificial-life experiment: the daemons' personalities and moods are modelled on psychology, not neuroscience.
      </Text>
    </ScrollView>
  );
}

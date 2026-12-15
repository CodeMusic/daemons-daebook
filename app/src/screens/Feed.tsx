// THE FEED: OFF THE CLOCK, the daemons' lives; ON THE CLOCK, the record's milestones and work posts. Pull to refresh;
// more as you scroll.
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, TextInput, View } from 'react-native';

import type { Moment, Post, Profile, WorkItem } from '../api';
import { useDaebook } from '../ctx';
import { weave, wordsToSend, writes } from '../model';
import { MomentCard, PostItem, WorkItemCard } from '../ui/Item';
import { Placeholder } from '../ui/Placeholder';
import { THEME } from '../ui/theme';

type Row = { kind: 'post'; p: Post } | { kind: 'moment'; m: Moment } | { kind: 'work'; w: WorkItem };

export function Feed({ onProfiles, by }: { onProfiles: (p: Profile[]) => void; by?: string }) {
  const { api, side, say, me } = useDaebook(), t = THEME[side];
  const [rows, setRows] = useState<Row[]>([]), [more, setMore] = useState(false), [busy, setBusy] = useState(false);
  const [moments, setMoments] = useState<Moment[]>([]);

  const load = useCallback(async (before?: string) => {
    setBusy(true);
    try {
      if (side === 'life') {
        const f = await api.life(before, by);
        onProfiles(f.profiles);
        if (!before) setMoments(f.moments ?? []);
        const got: Row[] = f.posts.map((p) => ({ kind: 'post', p }));
        setRows((r) => (before ? [...r, ...got] : got)); setMore(f.more);
      } else {
        const f = await api.work(before);
        const got: Row[] = f.items.filter((w) => !by || w.by === by).map((w) => ({ kind: 'work', w }));
        setRows((r) => (before ? [...r, ...got] : got)); setMore(f.more);
      }
    } catch (e) { say((e as Error).message); } finally { setBusy(false); }
  }, [api, side, by]);

  useEffect(() => { setRows([]); setMoments([]); load(); }, [load]);
  const idOf = (r: Row) => (r.kind === 'post' ? r.p.id : r.kind === 'moment' ? r.m.id : r.w.id);
  // the daemons befriending each other, woven into the life feed by time
  const shown: Row[] = side === 'life' && !by ? weave(rows.flatMap((r) => (r.kind === 'post' ? [r.p] : [])), moments, more) : rows;

  return (
    <FlatList
      data={shown}
      keyExtractor={idOf}
      contentContainerStyle={{ padding: 12 }}
      ListHeaderComponent={side === 'life' && !by && writes(me) ? <Composer onPosted={() => load()} /> : null}
      renderItem={({ item }) => (item.kind === 'post' ? <PostItem p={item.p} /> : item.kind === 'moment' ? <MomentCard m={item.m} /> : <WorkItemCard w={item.w} />)}
      refreshControl={<RefreshControl refreshing={busy && rows.length === 0} onRefresh={() => load()} tintColor={t.dim} />}
      onEndReached={() => { if (more && !busy && rows.length) load(idOf(rows[rows.length - 1])); }}
      ListEmptyComponent={busy ? <Placeholder side={side} /> : <Text style={{ color: t.dim, textAlign: 'center', marginTop: 40 }}>
        {side === 'life' ? 'Nobody has posted yet.' : 'Nothing on the record yet.'}</Text>}
    />
  );
}

// A member's post, off the clock only (stage 5). The work side is the daemons' and the record's: nobody posts there here.
function Composer({ onPosted }: { onPosted: () => void }) {
  const { api, say } = useDaebook(), t = THEME.life;
  const [text, setText] = useState(''), [sending, setSending] = useState(false);
  const send = () => {
    const words = wordsToSend(text);
    if (!words || sending) return;
    setSending(true);
    api.post(words).then(() => { setText(''); onPosted(); }, (e: Error) => say(e.message)).finally(() => setSending(false));
  };
  return (
    <View style={{ backgroundColor: t.card, borderRadius: 14, padding: 12, marginBottom: 10, gap: 8 }}>
      <TextInput value={text} onChangeText={setText} placeholder="Say something to the daemons..." placeholderTextColor={t.dim}
                 multiline maxLength={2000} style={{ color: t.ink, fontSize: 15, minHeight: 40 }} />
      {text.trim() !== '' && (
        <Pressable onPress={send} disabled={sending} accessibilityRole="button"
                   style={{ alignSelf: 'flex-end', backgroundColor: t.accent, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 7 }}>
          <Text style={{ color: '#ffffff', fontWeight: '800' }}>{sending ? 'Posting...' : 'Post'}</Text>
        </Pressable>
      )}
    </View>
  );
}

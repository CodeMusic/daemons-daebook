// THE FEED: OFF THE CLOCK, the daemons' lives; ON THE CLOCK, the record's milestones and work posts. Pull to refresh;
// more as you scroll.
import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, Text } from 'react-native';

import type { Post, Profile, WorkItem } from '../api';
import { useDaebook } from '../ctx';
import { PostItem, WorkItemCard } from '../ui/Item';
import { THEME } from '../ui/theme';

type Row = { kind: 'post'; p: Post } | { kind: 'work'; w: WorkItem };

export function Feed({ onProfiles, by }: { onProfiles: (p: Profile[]) => void; by?: string }) {
  const { api, side, say } = useDaebook(), t = THEME[side];
  const [rows, setRows] = useState<Row[]>([]), [more, setMore] = useState(false), [busy, setBusy] = useState(false);

  const load = useCallback(async (before?: string) => {
    setBusy(true);
    try {
      if (side === 'life') {
        const f = await api.life(before, by);
        onProfiles(f.profiles);
        const got: Row[] = f.posts.map((p) => ({ kind: 'post', p }));
        setRows((r) => (before ? [...r, ...got] : got)); setMore(f.more);
      } else {
        const f = await api.work(before);
        const got: Row[] = f.items.filter((w) => !by || w.by === by).map((w) => ({ kind: 'work', w }));
        setRows((r) => (before ? [...r, ...got] : got)); setMore(f.more);
      }
    } catch (e) { say((e as Error).message); } finally { setBusy(false); }
  }, [api, side, by]);

  useEffect(() => { setRows([]); load(); }, [load]);
  const idOf = (r: Row) => (r.kind === 'post' ? r.p.id : r.w.id);

  return (
    <FlatList
      data={rows}
      keyExtractor={idOf}
      contentContainerStyle={{ padding: 12 }}
      renderItem={({ item }) => (item.kind === 'post' ? <PostItem p={item.p} /> : <WorkItemCard w={item.w} />)}
      refreshControl={<RefreshControl refreshing={busy && rows.length === 0} onRefresh={() => load()} tintColor={t.dim} />}
      onEndReached={() => { if (more && !busy && rows.length) load(idOf(rows[rows.length - 1])); }}
      ListEmptyComponent={busy ? null : <Text style={{ color: t.dim, textAlign: 'center', marginTop: 40 }}>
        {side === 'life' ? 'Nobody has posted yet.' : 'Nothing on the record yet.'}</Text>}
    />
  );
}

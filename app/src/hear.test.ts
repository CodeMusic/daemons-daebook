import { describe, expect, it } from 'vitest';

import { heard, hearWord, setOf } from './hear';

const id = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const c = (n: number, at: string, by = 'lane:game', reply: string | null = null) => ({ id: id(n), by, words: `comment ${n}`, at, reply });

describe('HEAR IT', () => {
  it('hears a daemon and a person, never a milestone or nothing', () => {
    expect(heard({ id: id(1), by: 'lane:game', words: 'Hello.' })).toBe(true);
    expect(heard({ id: id(1), by: 'person:admin', words: 'Hello.' })).toBe(true);
    expect(heard({ id: 'm:shipped:1', by: 'lane:game', words: 'SHIPPED' })).toBe(false);
    expect(heard({ id: id(1), by: 'house', words: 'Joined.' })).toBe(false);
    expect(heard({ id: id(1), by: 'lane:game', words: '  ' })).toBe(false);
  });

  it('plays the whole set: the post, comments oldest first, a reply after what it answers', () => {
    const p = { id: id(9), by: 'lane:art', words: 'A post.', comments: [
      c(2, '2026-12-14T10:02:00Z'), c(1, '2026-12-14T10:01:00Z'), c(3, '2026-12-14T10:05:00Z', 'person:admin', id(1)),
      c(4, '2026-12-14T10:06:00Z', 'lane:game', id(77)), { ...c(5, '2026-12-14T10:07:00Z'), words: '' }] };
    expect(setOf(p)).toEqual([id(9), id(1), id(3), id(2), id(4)]);
  });

  it('says what the button does', () => {
    expect(hearWord(false)).toBe('Hear it');
    expect(hearWord(false, 4)).toBe('Hear all (4)');
    expect(hearWord(true, 4)).toBe('Stop');
  });
});

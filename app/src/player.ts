// HEAR IT's player (spec 2026-12-14-hear-it-design.md): one queue for the whole app, so one voice plays at a time. A tap on
// HEAR IT plays one; HEAR ALL plays a post and its comments in turn, a breath between them. Each voice is a finished MP3
// from the site's /api/daebook/voice/<id>.mp3, fetched with the viewer's own key; a voice the site cannot make is skipped.
// It plays even on silent (a person asked to hear it), and gives the reaction sounds their quiet mode back after.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useSyncExternalStore } from 'react';

import { BREATH_MS } from './hear';

export type Hearing = { ids: readonly string[]; at: number } | null;

let now: Hearing = null, player: AudioPlayer | null = null, wait: ReturnType<typeof setTimeout> | null = null;
const seen = new Set<() => void>();
const tell = () => { for (const f of seen) f(); };
let source: ((id: string) => { uri: string; headers: Record<string, string> }) | null = null;

/** where the voices come from: set once the door is known */
export function hearFrom(f: (id: string) => { uri: string; headers: Record<string, string> }) { source = f; }

export function stop() {
  if (wait) clearTimeout(wait);
  wait = null; now = null;
  player?.remove(); player = null;
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  tell();
}

function play() {
  player?.remove(); player = null;
  if (!now || now.at >= now.ids.length || !source) return stop();
  const p = createAudioPlayer(source(now.ids[now.at]));
  player = p;
  let started = false;
  p.addListener('playbackStatusUpdate', (s) => {
    if (player !== p || !now) return;
    if (s.isLoaded && !started) { started = true; p.play(); }
    if (s.didJustFinish) { now = { ...now, at: now.at + 1 }; tell(); wait = setTimeout(play, BREATH_MS); }
  });
  // a voice that never loads (the site could not make it) is passed over
  wait = setTimeout(() => { if (player === p && !started && now) { now = { ...now, at: now.at + 1 }; play(); } }, 90_000);
  tell();
}

/** play these, or stop if they are what is playing */
export function hear(ids: readonly string[]) {
  if (!ids.length) return;
  const same = now && now.ids.join() === ids.join();
  stop();
  if (same) return;
  now = { ids, at: 0 };
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'doNotMix' }).catch(() => {});
  play();
}

const subscribe = (f: () => void) => { seen.add(f); return () => { seen.delete(f); }; };
/** what is playing now, for the buttons and the lit bubble */
export const useHearing = (): Hearing => useSyncExternalStore(subscribe, () => now);
/** the id being said now, if any */
export const speakingOf = (h: Hearing) => (h && h.at < h.ids.length ? h.ids[h.at] : null);

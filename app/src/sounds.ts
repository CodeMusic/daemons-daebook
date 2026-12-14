// The reaction sounds (DRAFT; the user, 2026-12-14: "it makes people engage"): OFF THE CLOCK a pluck, one of six notes
// of a happy scale, a different one each time; ON THE CLOCK a soft two-note chime. Made by tools/make_sounds.py. They
// mix with whatever else is playing and keep quiet when the phone is on silent. ME turns them off.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as SecureStore from 'expo-secure-store';

import type { Side } from './api';
import { nextNote } from './model';

const NOTES = [
  require('../assets/sounds/note0.wav'), require('../assets/sounds/note1.wav'), require('../assets/sounds/note2.wav'),
  require('../assets/sounds/note3.wav'), require('../assets/sounds/note4.wav'), require('../assets/sounds/note5.wav'),
];
const CHIME = require('../assets/sounds/chime.wav');
const KEY = 'daebook.sounds';

let players: { notes: AudioPlayer[]; chime: AudioPlayer } | null = null;
let on = true, last = -1;

export async function soundsStart() {
  on = (await SecureStore.getItemAsync(KEY)) !== 'off';
  await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  players = { notes: NOTES.map((n) => createAudioPlayer(n)), chime: createAudioPlayer(CHIME) };
}
export const soundsOn = () => on;
export async function setSoundsOn(v: boolean) { on = v; await SecureStore.setItemAsync(KEY, v ? 'on' : 'off'); }

export function reactSound(side: Side) {
  if (!on || !players) return;
  let p: AudioPlayer;
  if (side === 'work') p = players.chime;
  else { last = nextNote(last, Math.random()); p = players.notes[last]; }
  p.seekTo(0).then(() => p.play(), () => p.play());
}

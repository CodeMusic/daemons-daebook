// DRAFT colours (the user, 2026-12-14: "the off hours style/look/feel of facebook"). OFF THE CLOCK is a friendly
// social feed: a bold blue bar on a soft grey ground, white cards. ON THE CLOCK is a sober work network: a white bar,
// navy, a warm grey ground. Our own colours: the feel of each kind of network, never anyone's logo.
import type { Side } from '../api';

export type Theme = { bg: string; card: string; ink: string; dim: string; accent: string; bar: string; barInk: string; line: string; status: 'light-content' | 'dark-content' };
export const THEME: Record<Side, Theme> = {
  life: { bg: '#f0f2f5', card: '#ffffff', ink: '#1c1e21', dim: '#65676b', accent: '#2f6fe4', bar: '#2f6fe4', barInk: '#ffffff', line: '#dadde1', status: 'light-content' },
  work: { bg: '#f4f2ee', card: '#ffffff', ink: '#1d2226', dim: '#5e6a75', accent: '#0b3d6b', bar: '#ffffff', barInk: '#0b3d6b', line: '#e0dfdc', status: 'dark-content' },
};

// DRAFT colours (the user, 2026-12-14). OFF THE CLOCK is the creative side, a friendly social feed: a bold blue bar
// with musical notes in any colour, a soft grey ground, white cards. ON THE CLOCK is the logical side, an elegant work
// network: a white bar, much green, a pale green-grey ground. Our own colours: the feel of each kind of network, never
// anyone's logo.
import type { Side } from '../api';

export type Theme = { bg: string; card: string; ink: string; dim: string; accent: string; bar: string; barInk: string; line: string; status: 'light-content' | 'dark-content' };
export const THEME: Record<Side, Theme> = {
  life: { bg: '#f0f2f5', card: '#ffffff', ink: '#1c1e21', dim: '#65676b', accent: '#2f6fe4', bar: '#2f6fe4', barInk: '#ffffff', line: '#dadde1', status: 'light-content' },
  work: { bg: '#f3f5f2', card: '#ffffff', ink: '#1b2420', dim: '#5b6762', accent: '#0f6b4f', bar: '#ffffff', barInk: '#0f6b4f', line: '#dfe3df', status: 'dark-content' },
};

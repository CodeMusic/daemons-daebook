// DRAFT colours: OFF THE CLOCK warm and dusky, ON THE CLOCK cool and plain, as the mockup has them.
import type { Side } from '../api';

export const THEME: Record<Side, { bg: string; card: string; ink: string; dim: string; accent: string }> = {
  life: { bg: '#14121f', card: '#1f1b31', ink: '#f2ecff', dim: '#a89cc8', accent: '#e88aa8' },
  work: { bg: '#0f1720', card: '#172433', ink: '#e8f1fa', dim: '#8fa7bf', accent: '#7cc0f0' },
};

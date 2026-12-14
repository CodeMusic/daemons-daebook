// What every screen needs: the door, the side, who everyone is, and the visitor.
import { createContext, useContext } from 'react';

import type { Card, Daebook, Me, Profile, Side } from './api';

export type Ctx = {
  api: Daebook;
  side: Side;
  cards: Card[];
  profiles: Profile[];
  me: Me | null;
  pictureHeaders: Record<string, string>;
  openProfile: (lane: string) => void;
  reloadMe: () => void;
  say: (text: string) => void;
};
export const CtxOf = createContext<Ctx | null>(null);
export function useDaebook(): Ctx {
  const c = useContext(CtxOf);
  if (!c) throw new Error('DAEBOOK used outside its app');
  return c;
}

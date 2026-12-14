// What the phone keeps, in the keychain (expo-secure-store): the visitor's token, a member's DAEBOOK sign-in (never the
// password), the site's address if one was typed on ME, and when ALERTS were last looked at. Nothing else is kept.
import * as SecureStore from 'expo-secure-store';

import { siteOf, type Keep } from './api';

const TOKEN = 'daebook.visitor', MEMBER = 'daebook.member', SITE = 'daebook.site', SEEN = 'daebook.seen';

export const tokenKeep: Keep = {
  get: () => SecureStore.getItemAsync(TOKEN),
  set: async (t) => { if (t) await SecureStore.setItemAsync(TOKEN, t); else await SecureStore.deleteItemAsync(TOKEN); },
};
export const memberKeep: Keep = {
  get: () => SecureStore.getItemAsync(MEMBER),
  set: async (t) => { if (t) await SecureStore.setItemAsync(MEMBER, t); else await SecureStore.deleteItemAsync(MEMBER); },
};

/** the site: the one typed on ME, else the one the build was made with (EXPO_PUBLIC_DAEBOOK_SITE), else none */
export async function siteNow(): Promise<string | null> {
  return siteOf(await SecureStore.getItemAsync(SITE)) ?? siteOf(process.env.EXPO_PUBLIC_DAEBOOK_SITE);
}
export async function setSite(text: string | null) {
  if (text) await SecureStore.setItemAsync(SITE, text); else await SecureStore.deleteItemAsync(SITE);
}
export const seenGet = () => SecureStore.getItemAsync(SEEN);
export const seenSet = (at: string) => SecureStore.setItemAsync(SEEN, at);

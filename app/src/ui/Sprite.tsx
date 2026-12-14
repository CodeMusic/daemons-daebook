// A daemon's picture, from the sprites tools/copy_daemons.py copied from the companion. Pixel art, so never smoothed.
import { Image, View } from 'react-native';

import { SPRITES } from '../../data/sprites';

export function Sprite({ id, size = 40, ring }: { id: number | null | undefined; size?: number; ring?: string | null }) {
  const src = id != null ? SPRITES[id] : undefined;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: '#00000033',
                   borderWidth: ring ? 2 : 0, borderColor: ring ?? 'transparent' }}>
      {src !== undefined && <Image source={src} style={{ width: size, height: size }} resizeMode="contain" />}
    </View>
  );
}

// OFF THE CLOCK's eight mood faces (DRAFT), drawn with Views so no picture or SVG library is needed: a round face in
// its colour, its eyes and its mouth. Each matches a mood the ONE MIND knows, so a reaction is felt as that mood.
import { Text, View } from 'react-native';

import { FACE } from '../model';

const INK = '#2b2b2b';

function Eyes({ s, kind }: { s: number; kind: string }) {
  const e = s * 0.12, y = s * 0.3, l = s * 0.27, r = s * 0.61;
  if (kind === 'love') return (<>
    <Text style={{ position: 'absolute', left: s * 0.18, top: s * 0.14, fontSize: s * 0.3, color: '#fff' }}>♥</Text>
    <Text style={{ position: 'absolute', left: s * 0.54, top: s * 0.14, fontSize: s * 0.3, color: '#fff' }}>♥</Text>
  </>);
  if (kind === 'proud') return (<>
    {[l, r].map((x) => <View key={x} style={{ position: 'absolute', left: x, top: y + e / 2, width: e * 1.2, height: e / 2, borderTopLeftRadius: e, borderTopRightRadius: e, borderWidth: s * 0.05, borderBottomWidth: 0, borderColor: INK }} />)}
  </>);
  return (<>
    {kind === 'mad' && [0, 1].map((i) => (
      <View key={i} style={{ position: 'absolute', left: i ? r - e * 0.3 : l - e * 0.2, top: y - e * 0.9, width: e * 1.6, height: s * 0.05, backgroundColor: INK,
                             transform: [{ rotate: i ? '-25deg' : '25deg' }] }} />
    ))}
    <View style={{ position: 'absolute', left: l, top: y, width: e, height: e, borderRadius: e, backgroundColor: INK }} />
    <View style={{ position: 'absolute', left: r, top: y, width: e, height: e, borderRadius: e, backgroundColor: INK }} />
  </>);
}

function Mouth({ s, kind }: { s: number; kind: string }) {
  const w = s * 0.46, left = (s - w) / 2, line = s * 0.06;
  switch (kind) {
    case 'wow': return <View style={{ position: 'absolute', left: s * 0.41, top: s * 0.56, width: s * 0.18, height: s * 0.22, borderRadius: s, backgroundColor: INK }} />;
    case 'ha': return <View style={{ position: 'absolute', left, top: s * 0.52, width: w, height: w / 2, borderBottomLeftRadius: w, borderBottomRightRadius: w, backgroundColor: INK }} />;
    case 'yikes': return <View style={{ position: 'absolute', left: s * 0.32, top: s * 0.66, width: s * 0.36, height: line, borderRadius: line, backgroundColor: INK }} />;
    case 'sad': case 'mad': return <View style={{ position: 'absolute', left, top: s * 0.64, width: w, height: w / 2, borderTopLeftRadius: w, borderTopRightRadius: w, borderWidth: line, borderBottomWidth: 0, borderColor: INK }} />;
    default: return <View style={{ position: 'absolute', left, top: s * 0.42, width: w, height: w / 2, borderBottomLeftRadius: w, borderBottomRightRadius: w, borderWidth: line, borderTopWidth: 0, borderColor: INK }} />;
  }
}

export function FaceIcon({ kind, size = 36 }: { kind: string; size?: number }) {
  return (
    <View accessibilityLabel={FACE[kind]?.[0] ?? kind} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: FACE[kind]?.[1] ?? '#ccc' }}>
      <Eyes s={size} kind={kind} />
      <Mouth s={size} kind={kind} />
      {kind === 'sad' && <View style={{ position: 'absolute', left: size * 0.66, top: size * 0.44, width: size * 0.1, height: size * 0.16, borderRadius: size, backgroundColor: '#bfe3ff' }} />}
    </View>
  );
}

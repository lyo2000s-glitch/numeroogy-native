import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Spinner from '../../components/Spinner';
import { createClient } from '../../lib/supabase';
import { compatibilityLabel } from '../../lib/numerology';
import { getConnectedFriends } from '../../lib/connections';
import type { Profile, ConnectedFriend } from '../../types';
import { C } from '../../constants/colors';

const SIZE = 300;
const CENTER = SIZE / 2;
const MIN_R = 60;
const MAX_R = 135;

export default function OrbitScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [friends, setFriends] = useState<ConnectedFriend[]>([]);
  const [selected, setSelected] = useState<ConnectedFriend | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/login'); return; }
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (!p) { router.replace('/onboarding'); return; }
      setProfile(p);
      setFriends(await getConnectedFriends(p));
    }
    load();
  }, [router]);

  if (!profile) return <Spinner />;

  const scores = friends.map(f => f.compatibility_score);
  const minScore = scores.length ? Math.min(...scores) : 0;
  const maxScore = scores.length ? Math.max(...scores) : 100;
  const range = maxScore - minScore || 1;

  const positioned = friends.map((f, i) => {
    const angle = (2 * Math.PI * i) / friends.length - Math.PI / 2;
    const radius = MAX_R - ((f.compatibility_score - minScore) / range) * (MAX_R - MIN_R);
    return { friend: f, x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) };
  });

  return (
    <ScrollView style={s.container} contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]}>
      <Text style={s.title}>Your orbit</Text>
      <Text style={s.subtitle}>Closest in are your strongest matches</Text>

      {friends.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyText}>Add friends in the Friends tab to see them here</Text>
        </View>
      ) : (
        <View style={s.orbitContainer}>
          <View style={{ width: SIZE, height: SIZE }}>
            {[MIN_R, (MIN_R + MAX_R) / 2, MAX_R].map(r => (
              <View key={r} style={[s.ring, { width: r * 2, height: r * 2, borderRadius: r, left: CENTER - r, top: CENTER - r }]} />
            ))}
            <View style={[s.selfDot, { left: CENTER - 24, top: CENTER - 24 }]}>
              <Text style={s.selfText}>You</Text>
            </View>
            {positioned.map(({ friend, x, y }) => (
              <TouchableOpacity
                key={friend.connectionId}
                style={[s.friendDot, { left: x - 20, top: y - 20 }]}
                onPress={() => setSelected(friend)}
              >
                <View style={s.friendDotInner}>
                  <Text style={s.friendDotText}>{friend.full_name.slice(0, 2).toUpperCase()}</Text>
                </View>
                <Text style={s.friendDotName}>{friend.full_name.split(' ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {selected && (
        <View style={s.selectedCard}>
          <Text style={s.selectedName}>{selected.full_name}</Text>
          <Text style={s.selectedScore}>{selected.compatibility_score}</Text>
          <Text style={s.selectedScoreLabel}>compatibility score</Text>
          <Text style={s.selectedLabel}>{compatibilityLabel(selected.compatibility_score)}</Text>
          <TouchableOpacity onPress={() => setSelected(null)}>
            <Text style={s.closeBtn}>Close</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '500', color: C.text },
  subtitle: { fontSize: 14, color: C.gray400, marginTop: 4, marginBottom: 24 },
  empty: { borderWidth: 1, borderColor: 'rgba(127,119,221,0.4)', borderStyle: 'dashed', borderRadius: 16, paddingVertical: 40, alignItems: 'center' },
  emptyText: { color: C.purple, fontSize: 14, textAlign: 'center' },
  orbitContainer: { alignItems: 'center' },
  ring: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  selfDot: { position: 'absolute', width: 48, height: 48, borderRadius: 24, backgroundColor: C.purple, alignItems: 'center', justifyContent: 'center' },
  selfText: { color: '#fff', fontSize: 12, fontWeight: '500' },
  friendDot: { position: 'absolute', alignItems: 'center', gap: 4 },
  friendDotInner: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.purpleLight, borderWidth: 1, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  friendDotText: { fontSize: 11, fontWeight: '500', color: C.purpleDark },
  friendDotName: { fontSize: 10, color: C.gray400, maxWidth: 56 },
  selectedCard: { marginTop: 24, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 20, alignItems: 'center' },
  selectedName: { fontSize: 14, fontWeight: '500', color: C.text },
  selectedScore: { fontSize: 48, fontWeight: '500', color: C.purple, lineHeight: 56, marginTop: 8 },
  selectedScoreLabel: { fontSize: 12, color: C.gray500 },
  selectedLabel: { color: C.purpleDark, fontWeight: '500', marginTop: 8 },
  closeBtn: { fontSize: 12, color: C.gray500, marginTop: 16 },
});

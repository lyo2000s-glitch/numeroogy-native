import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NumberModal from '../../components/NumberModal';
import Spinner from '../../components/Spinner';
import { createClient } from '../../lib/supabase';
import { personalDayNumber, getDailyInsight, lifePathMeanings } from '../../lib/numerology';
import { getConnectedFriends } from '../../lib/connections';
import { compatibilityLabel } from '../../lib/numerology';
import type { Profile, ConnectedFriend } from '../../types';
import { C } from '../../constants/colors';

const luckyColors: Record<number, { name: string; hex: string }> = {
  1: { name: 'Red', hex: '#E24B4A' }, 2: { name: 'Orange', hex: '#EF9F27' },
  3: { name: 'Yellow', hex: '#FAC775' }, 4: { name: 'Green', hex: '#639922' },
  5: { name: 'Turquoise', hex: '#1D9E75' }, 6: { name: 'Blue', hex: '#378ADD' },
  7: { name: 'Violet', hex: '#7F77DD' }, 8: { name: 'Pink', hex: '#D4537E' },
  9: { name: 'Gold', hex: '#BA7517' }, 11: { name: 'Silver', hex: '#888780' },
  22: { name: 'Indigo', hex: '#534AB7' }, 33: { name: 'White', hex: '#D3D1C7' },
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [friends, setFriends] = useState<ConnectedFriend[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNum, setSelectedNum] = useState<{ num: number; label: string } | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/login'); return; }
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (!p) { router.replace('/onboarding'); return; }
      setProfile(p);
      const connected = await getConnectedFriends(p);
      setFriends(connected.slice(0, 3));
      setLoading(false);
    }
    load();
  }, [router]);

  if (loading) return <Spinner />;
  if (!profile) return null;

  const today = new Date();
  const personalDay = personalDayNumber(profile.dob, today);
  const insight = getDailyInsight(personalDay);
  const meaning = lifePathMeanings[profile.life_path];
  const color = luckyColors[personalDay] ?? luckyColors[1];
  const firstName = profile.full_name.split(' ')[0];
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const initials = profile.full_name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <ScrollView style={s.container} contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]}>
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>{greeting}</Text>
          <Text style={s.name}>{firstName}</Text>
        </View>
        <TouchableOpacity style={s.avatar} onPress={() => router.push('/settings')}>
          <Text style={s.avatarText}>{initials}</Text>
        </TouchableOpacity>
      </View>

      <Text style={s.sectionLabel}>YOUR NUMBERS TODAY</Text>
      <View style={s.numbersRow}>
        {[
          { num: profile.life_path, label: 'Life path' },
          { num: personalDay, label: 'Today' },
          { num: profile.expression, label: 'Expression' },
        ].map(({ num, label }) => (
          <TouchableOpacity key={label} style={s.numberCard} onPress={() => setSelectedNum({ num, label })}>
            <Text style={s.numberValue}>{num}</Text>
            <Text style={s.numberLabel}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={s.sectionLabel}>DAILY INSIGHT</Text>
      <View style={s.card}>
        <View style={s.insightRow}>
          <Text style={s.insightStar}>✦</Text>
          <View style={s.insightTextBlock}>
            <Text style={s.insightText}>{insight}</Text>
            <Text style={s.insightSub}>Personal day number: <Text style={s.insightSubNum}>{personalDay}</Text></Text>
          </View>
        </View>
      </View>

      <Text style={s.sectionLabel}>LUCKY PICKS</Text>
      <View style={[s.card, s.luckyRow]}>
        <View>
          <Text style={s.luckyKey}>Numbers</Text>
          <Text style={s.luckyVal}>{personalDay} · {profile.life_path} · {personalDay * profile.life_path % 9 + 1}</Text>
        </View>
        <View>
          <Text style={s.luckyKey}>Color</Text>
          <View style={s.colorRow}>
            <View style={[s.colorDot, { backgroundColor: color.hex }]} />
            <Text style={s.luckyVal}>{color.name}</Text>
          </View>
        </View>
        <View>
          <Text style={s.luckyKey}>Energy</Text>
          <Text style={s.luckyVal}>{meaning?.traits[0] ?? 'Powerful'}</Text>
        </View>
      </View>

      {friends.length > 0 && (
        <>
          <Text style={s.sectionLabel}>TOP COMPATIBILITY</Text>
          <View style={s.card}>
            {friends.map((f, i) => (
              <View key={f.connectionId} style={[s.friendRow, i > 0 && s.friendRowBorder]}>
                <View style={s.friendAvatar}><Text style={s.friendAvatarText}>{f.full_name.slice(0, 2).toUpperCase()}</Text></View>
                <View style={s.friendInfo}>
                  <Text style={s.friendName}>{f.full_name}</Text>
                  <View style={s.barBg}><View style={[s.barFill, { width: `${f.compatibility_score}%` }]} /></View>
                </View>
                <Text style={s.friendScore}>{f.compatibility_score}%</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {friends.length === 0 && (
        <TouchableOpacity style={s.addFriendBtn} onPress={() => router.push('/(tabs)/friends')}>
          <Text style={s.addFriendText}>+ Add a friend to check compatibility</Text>
        </TouchableOpacity>
      )}

      {selectedNum && <NumberModal num={selectedNum.num} label={selectedNum.label} onClose={() => setSelectedNum(null)} />}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting: { fontSize: 14, color: C.gray400 },
  name: { fontSize: 26, fontWeight: '500', color: C.text, marginTop: 2 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.purpleLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontWeight: '500', color: C.purpleDark },
  sectionLabel: { fontSize: 11, color: C.gray500, letterSpacing: 1, marginBottom: 10, marginTop: 20 },
  numbersRow: { flexDirection: 'row', gap: 10 },
  numberCard: { flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  numberValue: { fontSize: 30, fontWeight: '500', color: C.purple },
  numberLabel: { fontSize: 11, color: C.gray500, marginTop: 4 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16 },
  insightRow: { flexDirection: 'row', gap: 12 },
  insightStar: { fontSize: 18, marginTop: 2 },
  insightTextBlock: { flex: 1 },
  insightText: { fontSize: 14, color: '#d1d5db', lineHeight: 22 },
  insightSub: { fontSize: 12, color: C.gray500, marginTop: 10 },
  insightSubNum: { color: C.purpleDark, fontWeight: '500' },
  luckyRow: { flexDirection: 'row', gap: 20 },
  luckyKey: { fontSize: 12, color: C.gray500, marginBottom: 4 },
  luckyVal: { fontSize: 14, fontWeight: '500', color: C.text },
  colorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  colorDot: { width: 14, height: 14, borderRadius: 7 },
  friendRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  friendRowBorder: { borderTopWidth: 1, borderTopColor: C.border },
  friendAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.purpleLight, alignItems: 'center', justifyContent: 'center' },
  friendAvatarText: { fontSize: 11, fontWeight: '500', color: C.purpleDark },
  friendInfo: { flex: 1 },
  friendName: { fontSize: 14, fontWeight: '500', color: C.text, marginBottom: 4 },
  barBg: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: C.purple },
  friendScore: { fontSize: 14, fontWeight: '500', color: C.purpleDark },
  addFriendBtn: { borderWidth: 1, borderColor: 'rgba(127,119,221,0.4)', borderStyle: 'dashed', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 20 },
  addFriendText: { color: C.purple, fontSize: 14 },
});

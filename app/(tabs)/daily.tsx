import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NumberModal from '../../components/NumberModal';
import CommentThread from '../../components/CommentThread';
import Spinner from '../../components/Spinner';
import { createClient } from '../../lib/supabase';
import { personalDayNumber, getDailyInsight, lifePathMeanings } from '../../lib/numerology';
import { todayKey } from '../../lib/feed';
import type { Profile } from '../../types';
import { C } from '../../constants/colors';

const moonPhases = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];
function getMoonPhase() {
  const day = Math.floor((Date.now() / 86400000 - 18945) % 29.53);
  return moonPhases[Math.floor(day / 3.69)];
}

const affirmations: Record<number, string> = {
  1: 'I lead with confidence and clarity.',
  2: 'I trust my intuition and embrace harmony.',
  3: 'I express myself with joy and creativity.',
  4: 'I build with patience and purpose.',
  5: 'I embrace change as my greatest teacher.',
  6: 'I nurture with love and give freely.',
  7: 'I trust the wisdom within me.',
  8: 'I manifest abundance through focused action.',
  9: 'I release with grace and welcome new beginnings.',
  11: 'I illuminate the world by being fully myself.',
  22: 'I build a legacy of love and purpose.',
  33: 'I serve the world through unconditional love.',
};

export default function DailyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedNum, setSelectedNum] = useState<{ num: number; label: string } | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/login'); return; }
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (!p) { router.replace('/onboarding'); return; }
      setProfile(p);
    }
    load();
  }, [router]);

  if (!profile) return <Spinner />;

  const today = new Date();
  const personalDay = personalDayNumber(profile.dob, today);
  const insight = getDailyInsight(personalDay);
  const affirmation = affirmations[personalDay] ?? affirmations[1];
  const meaning = lifePathMeanings[profile.life_path];
  const moon = getMoonPhase();
  const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const postDate = todayKey(today);

  const numbers = [
    { num: personalDay, label: 'Personal day' },
    { num: profile.life_path, label: 'Life path' },
    { num: (today.getMonth() + 1 + today.getDate()) % 9 + 1, label: 'Universal day' },
  ];

  return (
    <ScrollView style={s.container} contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]}>
      <Text style={s.date}>{dateStr}</Text>
      <Text style={s.title}>Daily insights</Text>

      <View style={s.numbersRow}>
        {numbers.map(({ num, label }) => (
          <TouchableOpacity key={label} style={s.numberCard} onPress={() => setSelectedNum({ num, label })}>
            <Text style={s.numberValue}>{num}</Text>
            <Text style={s.numberLabel}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={s.energyCard}>
        <Text style={s.energyLabel}>TODAY'S ENERGY</Text>
        <Text style={s.energyText}>{insight}</Text>
        <CommentThread postUserId={profile.id} postDate={postDate} myId={profile.id} />
      </View>

      <View style={s.card}>
        <Text style={s.cardMeta}>Daily affirmation</Text>
        <Text style={s.affirmation}>"{affirmation}"</Text>
      </View>

      <View style={s.twoCol}>
        <View style={[s.card, s.halfCard]}>
          <Text style={s.cardMeta}>Moon phase</Text>
          <Text style={s.moonEmoji}>{moon}</Text>
          <Text style={s.cardSubMeta}>Lunar energy</Text>
        </View>
        <View style={[s.card, s.halfCard]}>
          <Text style={s.cardMeta}>Your strengths</Text>
          {meaning?.traits.slice(0, 2).map(t => (
            <Text key={t} style={s.strengthText}>· {t}</Text>
          ))}
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.cardMeta}>Focus for today</Text>
        <Text style={s.focusText}>
          As a life path {profile.life_path} ({meaning?.title?.toLowerCase()}), today's personal day {personalDay} energy asks you to lean into{' '}
          <Text style={s.focusHighlight}>{meaning?.traits[personalDay % meaning.traits.length]?.toLowerCase()}</Text> energy.{' '}
          Channel this into your most important work.
        </Text>
      </View>

      <Text style={s.disclaimer}>For entertainment purposes only. Not professional, medical, or psychological advice.</Text>

      {selectedNum && <NumberModal num={selectedNum.num} label={selectedNum.label} onClose={() => setSelectedNum(null)} />}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 20, paddingBottom: 40 },
  disclaimer: { fontSize: 11, color: C.gray500, textAlign: 'center', marginTop: 24, lineHeight: 16 },
  date: { fontSize: 14, color: C.gray400 },
  title: { fontSize: 24, fontWeight: '500', color: C.text, marginTop: 4, marginBottom: 20 },
  numbersRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  numberCard: { flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  numberValue: { fontSize: 30, fontWeight: '500', color: C.purple },
  numberLabel: { fontSize: 11, color: C.gray500, marginTop: 4 },
  energyCard: { backgroundColor: C.purpleLight, borderRadius: 16, padding: 20, marginBottom: 12 },
  energyLabel: { fontSize: 11, color: C.purple, letterSpacing: 1, fontWeight: '500', marginBottom: 10 },
  energyText: { fontSize: 14, color: C.text, lineHeight: 22 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16, marginBottom: 12 },
  cardMeta: { fontSize: 12, color: C.gray500, marginBottom: 8 },
  cardSubMeta: { fontSize: 12, color: C.gray400, marginTop: 4 },
  affirmation: { fontSize: 16, fontWeight: '500', color: C.text, lineHeight: 24, fontStyle: 'italic' },
  twoCol: { flexDirection: 'row', gap: 10, marginBottom: 0 },
  halfCard: { flex: 1, marginBottom: 12 },
  moonEmoji: { fontSize: 28 },
  strengthText: { fontSize: 12, color: C.purpleDark, marginTop: 4 },
  focusText: { fontSize: 14, color: '#d1d5db', lineHeight: 22 },
  focusHighlight: { color: C.purpleDark, fontWeight: '500' },
});

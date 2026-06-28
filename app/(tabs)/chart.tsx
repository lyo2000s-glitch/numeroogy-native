import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NumberModal from '../../components/NumberModal';
import Spinner from '../../components/Spinner';
import { createClient } from '../../lib/supabase';
import { lifePathMeanings, bestMatches, reduceToSingle } from '../../lib/numerology';
import type { Profile } from '../../types';
import { C } from '../../constants/colors';

function personalYearNumber(dob: string, year = new Date().getFullYear()): number {
  const [, month, day] = dob.split('-').map(Number);
  return reduceToSingle(String(year).split('').reduce((a, d) => a + Number(d), 0) + month + day);
}

const yearMeanings: Record<number, { theme: string; desc: string }> = {
  1: { theme: 'New beginnings', desc: 'Start fresh, plant seeds, be bold. This is your year to launch something new.' },
  2: { theme: 'Partnership', desc: 'Relationships and cooperation take center stage. Patience leads to breakthroughs.' },
  3: { theme: 'Expression', desc: 'Creativity and socializing flourish. Say yes to creative projects and new connections.' },
  4: { theme: 'Building', desc: 'Hard work and discipline now lay foundations that last decades.' },
  5: { theme: 'Freedom', desc: 'Change, travel, and adventure define this year. Embrace the unexpected.' },
  6: { theme: 'Responsibility', desc: 'Home, family, and service matter most. Nurture your closest relationships.' },
  7: { theme: 'Reflection', desc: 'A year for inner work, study, and spiritual growth. Solitude is restorative.' },
  8: { theme: 'Achievement', desc: 'Career and finances are highlighted. Ambition and effort bring rewards.' },
  9: { theme: 'Completion', desc: 'Release what no longer serves you. This year ends a 9-year cycle.' },
  11: { theme: 'Illumination', desc: 'Heightened intuition and spiritual insight. Pay attention to signs.' },
  22: { theme: 'Mastery', desc: 'Rare and powerful, you can achieve something of lasting significance this year.' },
};

export default function ChartScreen() {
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

  const meaning = lifePathMeanings[profile.life_path];
  const matches = bestMatches[profile.life_path] ?? [];
  const personalYear = personalYearNumber(profile.dob);
  const yearMeaning = yearMeanings[personalYear] ?? yearMeanings[1];

  return (
    <ScrollView style={s.container} contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]}>
      <Text style={s.title}>Your chart</Text>
      <Text style={s.subtitle}>{profile.full_name}</Text>

      <Text style={s.sectionLabel}>CORE NUMBERS</Text>
      <View style={s.grid}>
        {[
          { num: profile.life_path, label: 'Life path', desc: 'Your life purpose' },
          { num: profile.expression, label: 'Expression', desc: 'Your natural talents' },
          { num: profile.soul_urge, label: 'Soul urge', desc: "Your heart's desire" },
          { num: reduceToSingle(profile.life_path + profile.expression), label: 'Maturity', desc: 'Who you become' },
        ].map(({ num, label, desc }) => (
          <TouchableOpacity key={label} style={s.gridCard} onPress={() => setSelectedNum({ num, label })}>
            <Text style={s.gridNum}>{num}</Text>
            <Text style={s.gridLabel}>{label}</Text>
            <Text style={s.gridDesc}>{desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={s.sectionLabel}>LIFE PATH {profile.life_path} · {meaning?.title?.toUpperCase()}</Text>
      <View style={s.card}>
        <Text style={s.cardText}>{meaning?.desc}</Text>
        <View style={s.traits}>
          {meaning?.traits.map(t => (
            <View key={t} style={s.trait}><Text style={s.traitText}>{t}</Text></View>
          ))}
        </View>
      </View>

      <Text style={s.sectionLabel}>BEST MATCHES FOR {profile.life_path}</Text>
      <View style={s.card}>
        <View style={s.matchRow}>
          {matches.map(m => {
            const lm = lifePathMeanings[m];
            return (
              <View key={m} style={s.matchItem}>
                <Text style={s.matchNum}>{m}</Text>
                <Text style={s.matchLabel}>{lm?.title.split(' ').slice(1).join(' ') || lm?.title}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <Text style={s.sectionLabel}>YEARLY FORECAST</Text>
      <View style={s.card}>
        <View style={s.yearHeader}>
          <Text style={s.yearTitle}>{new Date().getFullYear()} · Personal year {personalYear}</Text>
          <View style={s.yearBadge}><Text style={s.yearBadgeText}>{yearMeaning.theme}</Text></View>
        </View>
        <Text style={s.cardText}>{yearMeaning.desc}</Text>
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
  title: { fontSize: 24, fontWeight: '500', color: C.text },
  subtitle: { fontSize: 14, color: C.gray400, marginTop: 4 },
  sectionLabel: { fontSize: 11, color: C.gray500, letterSpacing: 1, marginTop: 24, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridCard: { width: '48%', backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16 },
  gridNum: { fontSize: 30, fontWeight: '500', color: C.purple },
  gridLabel: { fontSize: 14, fontWeight: '500', color: C.text, marginTop: 4 },
  gridDesc: { fontSize: 12, color: C.gray500, marginTop: 2 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16 },
  cardText: { fontSize: 14, color: '#d1d5db', lineHeight: 22 },
  traits: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  trait: { borderWidth: 1, borderColor: C.borderLight, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 },
  traitText: { fontSize: 12, color: C.gray400 },
  matchRow: { flexDirection: 'row', gap: 10 },
  matchItem: { flex: 1, backgroundColor: C.purpleLight, borderRadius: 12, padding: 12, alignItems: 'center' },
  matchNum: { fontSize: 24, fontWeight: '500', color: C.purpleDark },
  matchLabel: { fontSize: 12, color: C.purple, marginTop: 4, textAlign: 'center' },
  yearHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  yearTitle: { fontSize: 14, fontWeight: '500', color: C.text, flex: 1 },
  yearBadge: { backgroundColor: C.purpleLight, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  yearBadgeText: { fontSize: 12, color: C.purpleDark },
});

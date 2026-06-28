import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CommentThread from '../../components/CommentThread';
import Spinner from '../../components/Spinner';
import { createClient } from '../../lib/supabase';
import { lifePathNumber, compatibilityScore, compatibilityLabel, personalDayNumber, getDailyInsight } from '../../lib/numerology';
import { getConnectedFriends, getIncomingRequests, sendFriendRequest, acceptRequest, removeConnection } from '../../lib/connections';
import { todayKey, formatPostDate } from '../../lib/feed';
import type { Profile, ConnectedFriend, IncomingRequest } from '../../types';
import { C } from '../../constants/colors';

const compatDesc: Record<string, string> = {
  'Cosmic match': "Your numbers resonate on a profound level. You naturally support each other's highest potential.",
  'Deeply aligned': 'Natural understanding between you. You communicate well and want similar things in life.',
  'Good harmony': 'Solid compatibility with complementary strengths. You balance each other well.',
  'Growth pairing': 'This connection pushes both of you to grow. Not easy, but deeply rewarding.',
  'Challenging but growth-filled': 'Real tension here, but also real potential for transformation.',
};

export default function FriendsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [friends, setFriends] = useState<ConnectedFriend[]>([]);
  const [requests, setRequests] = useState<IncomingRequest[]>([]);
  const [calcName, setCalcName] = useState('');
  const [calcDob, setCalcDob] = useState('');
  const [result, setResult] = useState<{ score: number; lp1: number; lp2: number; label: string } | null>(null);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [requestMsg, setRequestMsg] = useState<{ text: string; ok: boolean } | null>(null);

  async function refresh(p: Profile) {
    const [f, r] = await Promise.all([getConnectedFriends(p), getIncomingRequests(p.id)]);
    setFriends(f);
    setRequests(r);
  }

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/login'); return; }
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (!p) { router.replace('/onboarding'); return; }
      setProfile(p);
      await refresh(p);
    }
    load();
  }, [router]);

  function calculate() {
    if (!profile || !/^\d{4}-\d{2}-\d{2}$/.test(calcDob) || !calcName.trim()) return;
    const lp2 = lifePathNumber(calcDob);
    const score = compatibilityScore(profile.life_path, lp2);
    setResult({ score, lp1: profile.life_path, lp2, label: compatibilityLabel(score) });
  }

  async function handleSendRequest() {
    if (!profile || !email.trim()) return;
    setSending(true);
    setRequestMsg(null);
    const res = await sendFriendRequest(profile.id, email.trim());
    if (res.error) setRequestMsg({ text: res.error, ok: false });
    else if (res.autoAccepted) { setRequestMsg({ text: "You're now friends!", ok: true }); await refresh(profile); }
    else setRequestMsg({ text: 'Request sent!', ok: true });
    setEmail('');
    setSending(false);
  }

  if (!profile) return <Spinner />;

  const today = new Date();
  const postDate = todayKey(today);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={s.container} contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>Friends</Text>
        <Text style={s.subtitle}>Compatibility, requests, and their energy today</Text>

        <Text style={s.sectionLabel}>QUICK CHECK</Text>
        <View style={s.card}>
          <Text style={s.inputLabel}>Their name</Text>
          <TextInput style={s.input} value={calcName} onChangeText={t => { setCalcName(t); setResult(null); }}
            placeholder="e.g. Sara" placeholderTextColor={C.gray500} autoCapitalize="words" />
          <Text style={[s.inputLabel, { marginTop: 12 }]}>Their date of birth</Text>
          <TextInput style={s.input} value={calcDob} onChangeText={t => { setCalcDob(t); setResult(null); }}
            placeholder="YYYY-MM-DD" placeholderTextColor={C.gray500} keyboardType="numeric" maxLength={10} />
          <TouchableOpacity style={[s.btn, (!calcName.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(calcDob)) && s.btnDisabled]}
            onPress={calculate} disabled={!calcName.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(calcDob)}>
            <Text style={s.btnText}>Check compatibility</Text>
          </TouchableOpacity>
        </View>

        {result && (
          <View style={[s.card, s.resultCard]}>
            <Text style={s.resultMeta}>Compatibility score</Text>
            <Text style={s.resultScore}>{result.score}</Text>
            <Text style={s.resultMeta}>out of 100</Text>
            <View style={s.barBg}><View style={[s.barFill, { width: `${result.score}%` as any }]} /></View>
            <Text style={s.resultLabel}>{result.label}</Text>
            <Text style={s.resultDesc}>{compatDesc[result.label]}</Text>
            <View style={s.lpRow}>
              <View style={s.lpItem}>
                <Text style={s.lpNum}>{result.lp1}</Text>
                <Text style={s.lpMeta}>Your life path</Text>
              </View>
              <Text style={s.heart}>♡</Text>
              <View style={s.lpItem}>
                <Text style={s.lpNum}>{result.lp2}</Text>
                <Text style={s.lpMeta}>Their life path</Text>
              </View>
            </View>
          </View>
        )}

        <Text style={s.sectionLabel}>ADD A FRIEND</Text>
        <View style={s.card}>
          <Text style={s.inputLabel}>Their Numeroogy email</Text>
          <View style={s.addRow}>
            <TextInput style={[s.input, s.addInput]} value={email} onChangeText={setEmail}
              placeholder="friend@example.com" placeholderTextColor={C.gray500}
              keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
            <TouchableOpacity style={[s.sendBtn, (!email.trim() || sending) && s.sendBtnDisabled]}
              onPress={handleSendRequest} disabled={!email.trim() || sending}>
              <Text style={s.sendBtnText}>{sending ? '...' : 'Send'}</Text>
            </TouchableOpacity>
          </View>
          {requestMsg && (
            <Text style={[s.requestMsg, requestMsg.ok ? s.requestMsgOk : s.requestMsgErr]}>{requestMsg.text}</Text>
          )}
        </View>

        {requests.length > 0 && (
          <>
            <Text style={s.sectionLabel}>FRIEND REQUESTS</Text>
            <View style={s.card}>
              {requests.map((r, i) => (
                <View key={r.connectionId} style={[s.friendRow, i > 0 && s.friendRowBorder]}>
                  <View style={s.avatar}><Text style={s.avatarText}>{r.full_name.slice(0, 2).toUpperCase()}</Text></View>
                  <Text style={s.friendName}>{r.full_name}</Text>
                  <TouchableOpacity onPress={async () => { if (!profile) return; await acceptRequest(r.connectionId); await refresh(profile); }}>
                    <Text style={s.acceptBtn}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { removeConnection(r.connectionId); setRequests(prev => prev.filter(x => x.connectionId !== r.connectionId)); }}>
                    <Text style={s.declineBtn}>Decline</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </>
        )}

        {friends.length > 0 && (
          <>
            <Text style={s.sectionLabel}>YOUR FRIENDS</Text>
            <View style={s.card}>
              {friends.map((f, i) => (
                <View key={f.connectionId} style={[s.friendRow, i > 0 && s.friendRowBorder]}>
                  <View style={s.avatar}><Text style={s.avatarText}>{f.full_name.slice(0, 2).toUpperCase()}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.friendName}>{f.full_name}</Text>
                    <Text style={s.friendSub}>Life path {f.life_path} · {compatibilityLabel(f.compatibility_score)}</Text>
                  </View>
                  <Text style={s.friendScore}>{f.compatibility_score}%</Text>
                  <TouchableOpacity onPress={() => { removeConnection(f.connectionId); setFriends(prev => prev.filter(x => x.connectionId !== f.connectionId)); }}>
                    <Text style={s.removeBtn}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            <Text style={s.sectionLabel}>THEIR ENERGY TODAY</Text>
            {friends.map(f => {
              const fDay = personalDayNumber(f.dob, today);
              const fInsight = getDailyInsight(fDay);
              return (
                <View key={f.friendId} style={[s.card, { marginBottom: 12 }]}>
                  <View style={s.feedHeader}>
                    <View style={s.feedLeft}>
                      <View style={s.avatar}><Text style={s.avatarText}>{f.full_name.slice(0, 2).toUpperCase()}</Text></View>
                      <View>
                        <Text style={s.friendName}>{f.full_name}</Text>
                        <Text style={s.feedDay}>Personal day {fDay}</Text>
                      </View>
                    </View>
                    <Text style={s.feedDate}>{formatPostDate(postDate)}</Text>
                  </View>
                  <Text style={s.feedInsight}>{fInsight}</Text>
                  <CommentThread postUserId={f.friendId} postDate={postDate} myId={profile.id} />
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '500', color: C.text },
  subtitle: { fontSize: 14, color: C.gray400, marginTop: 4 },
  sectionLabel: { fontSize: 11, color: C.gray500, letterSpacing: 1, marginTop: 24, marginBottom: 10 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16 },
  inputLabel: { fontSize: 12, color: C.gray500, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: C.borderLight, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: C.text, backgroundColor: C.input },
  btn: { backgroundColor: C.purple, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  resultCard: { marginTop: 12, alignItems: 'center' },
  resultMeta: { fontSize: 12, color: C.gray500 },
  resultScore: { fontSize: 56, fontWeight: '500', color: C.purple, lineHeight: 64, marginVertical: 4 },
  barBg: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden', width: '100%', marginTop: 12 },
  barFill: { height: 8, borderRadius: 4, backgroundColor: C.purple },
  resultLabel: { color: C.purpleDark, fontWeight: '500', marginTop: 12, fontSize: 16 },
  resultDesc: { fontSize: 14, color: C.gray400, marginTop: 8, textAlign: 'left', lineHeight: 20, width: '100%' },
  lpRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', width: '100%', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.border },
  lpItem: { alignItems: 'center' },
  lpNum: { fontSize: 24, fontWeight: '500', color: C.purple },
  lpMeta: { fontSize: 12, color: C.gray500, marginTop: 2 },
  heart: { fontSize: 20, color: '#f9a8d4' },
  addRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  addInput: { flex: 1 },
  sendBtn: { backgroundColor: C.purple, borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  requestMsg: { fontSize: 12, marginTop: 8 },
  requestMsgOk: { color: C.green },
  requestMsgErr: { color: C.red },
  friendRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  friendRowBorder: { borderTopWidth: 1, borderTopColor: C.border },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.purpleLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 11, fontWeight: '500', color: C.purpleDark },
  friendName: { fontSize: 14, fontWeight: '500', color: C.text },
  friendSub: { fontSize: 12, color: C.gray500, marginTop: 2 },
  friendScore: { fontSize: 14, fontWeight: '500', color: C.purpleDark },
  acceptBtn: { fontSize: 12, fontWeight: '500', color: C.green, paddingHorizontal: 8, paddingVertical: 4 },
  declineBtn: { fontSize: 12, fontWeight: '500', color: C.gray500, paddingHorizontal: 8, paddingVertical: 4 },
  removeBtn: { fontSize: 20, color: C.gray500, lineHeight: 24, paddingHorizontal: 4 },
  feedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  feedLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  feedDay: { fontSize: 11, color: C.gray500, marginTop: 2 },
  feedDate: { fontSize: 11, color: C.gray500 },
  feedInsight: { fontSize: 14, color: '#d1d5db', lineHeight: 22 },
});

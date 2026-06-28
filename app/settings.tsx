import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, Share, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createClient } from '../lib/supabase';
import { C } from '../constants/colors';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [deleting, setDeleting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace('/welcome');
  }

  async function handleDeleteAccount() {
    Alert.alert(
      'Delete account',
      'This permanently deletes your profile, all your data, and cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete permanently',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            const supabase = createClient();
            const { error } = await supabase.rpc('delete_my_account');
            if (error) { Alert.alert('Error', error.message); setDeleting(false); return; }
            await supabase.auth.signOut();
            router.replace('/welcome');
          },
        },
      ]
    );
  }

  async function handleDownloadData() {
    setDownloading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [{ data: profile }, { data: connections }, { data: comments }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('connections').select('*').or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`),
        supabase.from('insight_comments').select('*').eq('commenter_id', user.id),
      ]);

      const payload = JSON.stringify({ profile, connections, comments }, null, 2);
      await Share.share({ message: payload, title: 'My Numeroogy data' });
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]}>
      <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
        <Text style={s.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={s.title}>Settings</Text>

      <View style={s.section}>
        <Text style={s.sectionLabel}>ACCOUNT</Text>
        <View style={s.card}>
          <TouchableOpacity style={s.row} onPress={() => router.push('/edit-profile' as any)}>
            <Text style={s.rowText}>Edit profile</Text>
            <Text style={s.rowArrow}>→</Text>
          </TouchableOpacity>
          <View style={s.divider} />
          <TouchableOpacity style={s.row} onPress={handleSignOut}>
            <Text style={s.rowText}>Sign out</Text>
            <Text style={s.rowArrow}>→</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionLabel}>LEGAL</Text>
        <View style={s.card}>
          <TouchableOpacity style={s.row} onPress={() => Linking.openURL('https://numeroogy-pi.vercel.app/privacy')}>
            <Text style={s.rowText}>Privacy Policy</Text>
            <Text style={s.rowArrow}>→</Text>
          </TouchableOpacity>
          <View style={s.divider} />
          <TouchableOpacity style={s.row} onPress={() => Linking.openURL('https://numeroogy-pi.vercel.app/terms')}>
            <Text style={s.rowText}>Terms of Service</Text>
            <Text style={s.rowArrow}>→</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionLabel}>DATA</Text>
        <View style={s.card}>
          <TouchableOpacity style={s.row} onPress={handleDownloadData} disabled={downloading}>
            <View style={{ flex: 1 }}>
              <Text style={s.rowText}>Download my data</Text>
              <Text style={s.rowSub}>Export your profile, connections and comments</Text>
            </View>
            <Text style={s.rowArrow}>{downloading ? '...' : '→'}</Text>
          </TouchableOpacity>
          <View style={s.divider} />
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.rowText}>Delete account</Text>
              <Text style={s.rowSub}>Permanently removes all your data</Text>
            </View>
            <TouchableOpacity onPress={handleDeleteAccount} disabled={deleting}>
              <Text style={s.deleteBtn}>{deleting ? 'Deleting...' : 'Delete'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <Text style={s.disclaimer}>
        Numeroogy is for entertainment purposes only. Numerology readings are not professional, medical, psychological, or financial advice.
      </Text>

      <Text style={s.version}>Version 1.0.0</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 20, paddingBottom: 60 },
  backBtn: { marginBottom: 20 },
  backText: { color: C.purple, fontSize: 16 },
  title: { fontSize: 28, fontWeight: '500', color: C.text, marginBottom: 32 },
  section: { marginBottom: 24 },
  sectionLabel: { fontSize: 11, color: C.gray500, letterSpacing: 1, marginBottom: 8 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  rowText: { flex: 1, fontSize: 16, color: C.text },
  rowSub: { fontSize: 12, color: C.gray500, marginTop: 2 },
  rowArrow: { color: C.gray500, fontSize: 16 },
  divider: { height: 1, backgroundColor: C.border, marginHorizontal: 16 },
  deleteBtn: { color: C.red, fontSize: 14, fontWeight: '500' },
  disclaimer: { fontSize: 12, color: C.gray500, lineHeight: 18, textAlign: 'center', marginTop: 16, paddingHorizontal: 8 },
  version: { fontSize: 12, color: C.gray500, textAlign: 'center', marginTop: 12 },
});

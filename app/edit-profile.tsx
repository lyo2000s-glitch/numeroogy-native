import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createClient } from '../lib/supabase';
import { lifePathNumber, expressionNumber, soulUrgeNumber } from '../lib/numerology';
import { C } from '../constants/colors';

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/welcome'); return; }
      const { data: profile } = await supabase.from('profiles').select('full_name, dob').eq('id', user.id).single();
      if (profile) { setName(profile.full_name ?? ''); setDob(profile.dob ?? ''); }
      setLoading(false);
    }
    load();
  }, []);

  async function handleSave() {
    if (!name.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) { setError('Please enter a valid name and date (YYYY-MM-DD).'); return; }
    const birth = new Date(dob);
    const today = new Date();
    const age = today.getFullYear() - birth.getFullYear() -
      (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0);
    if (age < 16) { setError('You must be at least 16 years old.'); return; }

    setSaving(true);
    setError('');
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error: err } = await supabase.from('profiles').update({
      full_name: name.trim(),
      dob,
      life_path: lifePathNumber(dob),
      expression: expressionNumber(name),
      soul_urge: soulUrgeNumber(name),
    }).eq('id', user.id);
    setSaving(false);
    if (err) { setError(err.message); return; }
    Alert.alert('Saved', 'Your profile has been updated.', [{ text: 'OK', onPress: () => router.back() }]);
  }

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={s.container} contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={s.title}>Edit profile</Text>
        <Text style={s.subtitle}>Updating your name or date of birth will recalculate your numerology numbers.</Text>

        {loading ? <Text style={s.hint}>Loading...</Text> : (
          <View style={s.form}>
            <View style={s.field}>
              <Text style={s.label}>Full name</Text>
              <TextInput style={s.input} value={name} onChangeText={setName} placeholder="As on your birth certificate" placeholderTextColor={C.gray500} autoCapitalize="words" autoCorrect={false} />
            </View>
            <View style={s.field}>
              <Text style={s.label}>Date of birth</Text>
              <TextInput style={s.input} value={dob} onChangeText={setDob} placeholder="YYYY-MM-DD" placeholderTextColor={C.gray500} keyboardType="numeric" maxLength={10} />
            </View>
            {!!error && <Text style={s.error}>{error}</Text>}
            <TouchableOpacity style={[s.btn, saving && s.btnDisabled]} onPress={handleSave} disabled={saving}>
              <Text style={s.btnText}>{saving ? 'Saving...' : 'Save changes'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 20, paddingBottom: 60 },
  backBtn: { marginBottom: 20 },
  backText: { color: C.purple, fontSize: 16 },
  title: { fontSize: 28, fontWeight: '500', color: C.text, marginBottom: 8 },
  subtitle: { fontSize: 14, color: C.gray400, marginBottom: 32, lineHeight: 20 },
  form: { gap: 20 },
  field: { gap: 6 },
  label: { fontSize: 14, color: C.gray400 },
  hint: { fontSize: 14, color: C.gray500 },
  input: { borderWidth: 1, borderColor: C.borderLight, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: C.text, backgroundColor: C.input },
  error: { fontSize: 14, color: C.red },
  btn: { backgroundColor: C.purple, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '500' },
});

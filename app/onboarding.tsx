import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { createClient } from '../lib/supabase';
import { lifePathNumber, expressionNumber, soulUrgeNumber } from '../lib/numerology';
import { C } from '../constants/colors';

export default function OnboardingScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const dobValid = /^\d{4}-\d{2}-\d{2}$/.test(dob);
  const canPreview = name.trim().length > 0 && dobValid;

  async function handleSubmit() {
    if (!canPreview) return;
    setLoading(true);
    setError('');

    // Age gate - requires 16+ (GDPR/AU)
    const birth = new Date(dob);
    const today = new Date();
    const age = today.getFullYear() - birth.getFullYear() -
      (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0);
    if (age < 16) {
      setError('You must be at least 16 years old to use Numeroogy.');
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace('/login'); return; }

    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      full_name: name.trim(),
      dob,
      life_path: lifePathNumber(dob),
      expression: expressionNumber(name),
      soul_urge: soulUrgeNumber(name),
    });

    if (error) { setError(error.message); setLoading(false); return; }
    router.replace('/(tabs)/home');
  }

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={s.container} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={s.welcome}>Welcome</Text>
        <Text style={s.title}>Tell us about yourself</Text>
        <Text style={s.subtitle}>We'll calculate your personal numerology chart</Text>

        <View style={s.form}>
          <View style={s.field}>
            <Text style={s.label}>Full name</Text>
            <TextInput
              style={s.input}
              value={name}
              onChangeText={setName}
              placeholder="As on your birth certificate"
              placeholderTextColor={C.gray500}
              autoCapitalize="words"
              autoCorrect={false}
            />
            <Text style={s.hint}>Used to calculate your Expression and Soul Urge numbers</Text>
          </View>

          <View style={s.field}>
            <Text style={s.label}>Date of birth</Text>
            <TextInput
              style={s.input}
              value={dob}
              onChangeText={setDob}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={C.gray500}
              keyboardType="numeric"
              maxLength={10}
            />
          </View>

          {canPreview && (
            <View style={s.preview}>
              <Text style={s.previewLabel}>Preview</Text>
              <View style={s.previewRow}>
                {[
                  { num: lifePathNumber(dob), label: 'Life path' },
                  { num: expressionNumber(name), label: 'Expression' },
                  { num: soulUrgeNumber(name), label: 'Soul urge' },
                ].map(({ num, label }) => (
                  <View key={label} style={s.previewItem}>
                    <Text style={s.previewNum}>{num}</Text>
                    <Text style={s.previewItemLabel}>{label}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {!!error && <Text style={s.error}>{error}</Text>}

          <TouchableOpacity style={[s.btn, (!canPreview || loading) && s.btnDisabled]} onPress={handleSubmit} disabled={!canPreview || loading}>
            <Text style={s.btnText}>{loading ? 'Calculating...' : 'Build my chart'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 24, paddingTop: 72 },
  welcome: { fontSize: 14, color: C.purple, fontWeight: '500', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '500', color: C.text, marginBottom: 8 },
  subtitle: { fontSize: 14, color: C.gray400, marginBottom: 32 },
  form: { gap: 20 },
  field: { gap: 6 },
  label: { fontSize: 14, color: C.gray400 },
  hint: { fontSize: 12, color: C.gray500, marginTop: 4 },
  input: { borderWidth: 1, borderColor: C.borderLight, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: C.text, backgroundColor: C.input },
  preview: { backgroundColor: C.purpleLight, borderRadius: 16, padding: 16 },
  previewLabel: { fontSize: 12, color: C.purple, fontWeight: '500', marginBottom: 8 },
  previewRow: { flexDirection: 'row', gap: 24 },
  previewItem: { alignItems: 'center' },
  previewNum: { fontSize: 24, fontWeight: '500', color: C.purpleDark },
  previewItemLabel: { fontSize: 12, color: C.purple, marginTop: 2 },
  error: { fontSize: 14, color: C.red },
  btn: { backgroundColor: C.purple, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '500' },
});

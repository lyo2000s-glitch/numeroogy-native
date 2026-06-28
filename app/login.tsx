import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { createClient } from '../lib/supabase';
import { C } from '../constants/colors';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [consent, setConsent] = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !password.trim()) return;
    if (mode === 'signup' && !consent) { setError('Please agree to the Privacy Policy to continue.'); return; }
    setLoading(true);
    setError('');
    const supabase = createClient();

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) { setError(error.message); setLoading(false); return; }
      setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) { setError(error.message); setLoading(false); return; }
      router.replace('/(tabs)/home');
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={s.container} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <View style={s.iconBox}><Text style={s.iconText}>✦</Text></View>
          <Text style={s.title}>Numeroogy</Text>
          <Text style={s.subtitle}>Your personal numerology companion</Text>
        </View>

        {sent ? (
          <View style={s.sentBox}>
            <Text style={s.sentEmoji}>✉️</Text>
            <Text style={s.sentTitle}>Check your email</Text>
            <Text style={s.sentSub}>We sent a confirmation link to {email}</Text>
          </View>
        ) : (
          <View style={s.form}>
            <View style={s.field}>
              <Text style={s.label}>Email</Text>
              <TextInput
                style={s.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={C.gray500}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            <View style={s.field}>
              <Text style={s.label}>Password</Text>
              <TextInput
                style={s.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={C.gray500}
                secureTextEntry
              />
            </View>
            {mode === 'signup' && (
              <TouchableOpacity style={s.consentRow} onPress={() => setConsent(c => !c)} activeOpacity={0.7}>
                <View style={[s.checkbox, consent && s.checkboxChecked]}>
                  {consent && <Text style={s.checkmark}>✓</Text>}
                </View>
                <Text style={s.consentText}>
                  I agree to the{' '}
                  <Text style={s.consentLink} onPress={() => Linking.openURL('https://numeroogy-pi.vercel.app/privacy')}>Privacy Policy</Text>
                  {' '}and consent to Numeroogy processing my name and date of birth for numerology calculations.
                </Text>
              </TouchableOpacity>
            )}
            {!!error && <Text style={s.error}>{error}</Text>}
            <TouchableOpacity style={[s.btn, (loading || (mode === 'signup' && !consent)) && s.btnDisabled]} onPress={handleSubmit} disabled={loading || (mode === 'signup' && !consent)}>
              <Text style={s.btnText}>{loading ? '...' : mode === 'login' ? 'Sign in' : 'Create account'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'signup' : 'login')}>
              <Text style={s.toggle}>
                {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={[s.toggle, { color: C.gray500 }]}>← Back</Text>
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
  content: { padding: 24, paddingTop: 80 },
  header: { marginBottom: 40 },
  iconBox: { width: 48, height: 48, borderRadius: 16, backgroundColor: C.purpleLight, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  iconText: { fontSize: 22, color: C.purple },
  title: { fontSize: 30, fontWeight: '500', color: C.text, marginBottom: 8 },
  subtitle: { fontSize: 16, color: C.gray400 },
  form: { gap: 16 },
  field: { gap: 6 },
  label: { fontSize: 14, color: C.gray400 },
  input: { borderWidth: 1, borderColor: C.borderLight, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: C.text, backgroundColor: C.input },
  error: { fontSize: 14, color: C.red },
  btn: { backgroundColor: C.purple, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '500' },
  toggle: { color: C.purple, fontSize: 14, textAlign: 'center' },
  consentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: C.borderLight, alignItems: 'center', justifyContent: 'center', marginTop: 1, flexShrink: 0 },
  checkboxChecked: { backgroundColor: C.purple, borderColor: C.purple },
  checkmark: { color: '#fff', fontSize: 12, fontWeight: '700' },
  consentText: { flex: 1, fontSize: 12, color: C.gray400, lineHeight: 18 },
  consentLink: { color: C.purple, textDecorationLine: 'underline' },
  sentBox: { backgroundColor: C.purpleLight, borderRadius: 16, padding: 20, alignItems: 'center' },
  sentEmoji: { fontSize: 28, marginBottom: 12 },
  sentTitle: { color: C.purpleDark, fontWeight: '500', fontSize: 16 },
  sentSub: { color: C.purple, fontSize: 14, marginTop: 8, textAlign: 'center' },
});

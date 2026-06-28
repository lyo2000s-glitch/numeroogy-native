import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as WebBrowser from 'expo-web-browser';
import { createClient } from '../lib/supabase';
import { C } from '../constants/colors';

WebBrowser.maybeCompleteAuthSession();

const features = [
  { icon: '✦', title: 'Your numbers', desc: 'Life path, expression, and soul urge numbers calculated from your name and birthdate.' },
  { icon: '◌', title: 'Friend orbit', desc: 'See how your numerology aligns with the people around you. Compatibility scored 0–100.' },
  { icon: '◎', title: 'Daily insights', desc: 'A personalised reading every day based on your personal day number.' },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  async function handleAppleSignIn() {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: credential.identityToken!,
      });
      if (error) { Alert.alert('Sign in failed', error.message); return; }
      const { data: profile } = await supabase.from('profiles').select('id').eq('id', data.user.id).single();
      router.replace(profile ? '/(tabs)/home' : '/onboarding');
    } catch (e: any) {
      if (e.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Sign in failed', e.message);
      }
    }
  }

  async function handleGoogleSignIn() {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: 'numeroogy://auth/callback', skipBrowserRedirect: true },
    });
    if (error) { Alert.alert('Sign in failed', error.message); return; }
    if (!data.url) return;

    const result = await WebBrowser.openAuthSessionAsync(data.url, 'numeroogy://auth/callback');
    if (result.type !== 'success') return;

    const { error: sessionError } = await supabase.auth.exchangeCodeForSession(result.url);
    if (sessionError) { Alert.alert('Sign in failed', sessionError.message); return; }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace('/welcome'); return; }
    const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).single();
    router.replace(profile ? '/(tabs)/home' : '/onboarding');
  }

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={[s.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero */}
      <View style={s.hero}>
        <View style={s.iconBox}><Text style={s.iconText}>✦</Text></View>
        <Text style={s.appName}>Numeroogy</Text>
        <Text style={s.tagline}>Your life, through the lens of numbers</Text>
        <Text style={s.desc}>
          Numerology has been used for thousands of years to find meaning in dates and names.
          Numeroogy brings it into your daily life: your numbers, your energy, your connections.
        </Text>
      </View>

      {/* Feature list */}
      <View style={s.features}>
        {features.map(f => (
          <View key={f.icon} style={s.featureRow}>
            <View style={s.featureIcon}><Text style={s.featureIconText}>{f.icon}</Text></View>
            <View style={s.featureText}>
              <Text style={s.featureTitle}>{f.title}</Text>
              <Text style={s.featureDesc}>{f.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Auth buttons */}
      <View style={s.authSection}>
        {Platform.OS === 'ios' && (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={12}
            style={s.appleBtn}
            onPress={handleAppleSignIn}
          />
        )}

        <TouchableOpacity style={s.googleBtn} onPress={handleGoogleSignIn}>
          <Image source={require('../assets/google-g.png')} style={s.googleIcon} />
          <Text style={s.googleBtnText}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.emailBtn} onPress={() => router.push('/login')}>
          <Text style={s.emailBtnText}>Continue with email</Text>
        </TouchableOpacity>

        <Text style={s.legal}>
          By continuing you agree to our{' '}
          <Text style={s.legalLink} onPress={() => {}}>Terms of Service</Text>
          {' '}and{' '}
          <Text style={s.legalLink} onPress={() => {}}>Privacy Policy</Text>.
          {' '}You must be 16 or older to use this app.
        </Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { paddingHorizontal: 24 },

  hero: { alignItems: 'center', marginBottom: 40 },
  iconBox: { width: 64, height: 64, borderRadius: 20, backgroundColor: C.purpleLight, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  iconText: { fontSize: 28, color: C.purple },
  appName: { fontSize: 36, fontWeight: '600', color: C.text, marginBottom: 8 },
  tagline: { fontSize: 16, color: C.purpleDark, marginBottom: 16, textAlign: 'center' },
  desc: { fontSize: 14, color: C.gray400, textAlign: 'center', lineHeight: 22 },

  features: { gap: 16, marginBottom: 48 },
  featureRow: { flexDirection: 'row', gap: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16 },
  featureIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.purpleLight, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  featureIconText: { fontSize: 16, color: C.purple },
  featureText: { flex: 1 },
  featureTitle: { fontSize: 14, fontWeight: '600', color: C.text, marginBottom: 4 },
  featureDesc: { fontSize: 13, color: C.gray400, lineHeight: 18 },

  authSection: { gap: 12 },
  appleBtn: { width: '100%', height: 50 },
  googleBtn: { backgroundColor: '#fff', borderRadius: 12, height: 50, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  googleIcon: { width: 20, height: 20, resizeMode: 'contain' },
  googleBtnText: { fontSize: 15, fontWeight: '500', color: '#1a1a1a' },
  emailBtn: { backgroundColor: C.purpleLight, borderWidth: 1, borderColor: C.purple, borderRadius: 12, height: 50, alignItems: 'center', justifyContent: 'center' },
  emailBtnText: { fontSize: 15, fontWeight: '500', color: C.purple },
  legal: { fontSize: 11, color: C.gray500, textAlign: 'center', lineHeight: 16, marginTop: 4 },
  legalLink: { color: C.purple, textDecorationLine: 'underline' },
});

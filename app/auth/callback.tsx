import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useURL } from 'expo-linking';
import { createClient } from '../../lib/supabase';

export default function AuthCallback() {
  const url = useURL();
  const router = useRouter();

  useEffect(() => {
    if (!url) return;
    async function handle() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/welcome'); return; }
      const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).single();
      router.replace(profile ? '/(tabs)/home' : '/onboarding');
    }
    handle();
  }, [url, router]);

  return null;
}

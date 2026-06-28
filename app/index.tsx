import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { createClient } from '../lib/supabase';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    async function check() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/welcome'); return; }
      const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).single();
      if (!profile) { router.replace('/onboarding'); return; }
      router.replace('/(tabs)/home');
    }
    check();
  }, [router]);

  return null;
}

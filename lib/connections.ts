import { createClient } from './supabase';
import { compatibilityScore } from './numerology';
import type { ConnectedFriend, IncomingRequest, Profile } from '../types';

export async function getConnectedFriends(myProfile: Profile): Promise<ConnectedFriend[]> {
  const supabase = createClient();
  const { data: conns } = await supabase
    .from('connections')
    .select('*')
    .eq('status', 'accepted')
    .or(`requester_id.eq.${myProfile.id},recipient_id.eq.${myProfile.id}`);

  if (!conns || conns.length === 0) return [];

  const friendIds = conns.map(c => (c.requester_id === myProfile.id ? c.recipient_id : c.requester_id));
  const { data: profiles } = await supabase.from('profiles').select('*').in('id', friendIds);

  return conns
    .map(c => {
      const friendId = c.requester_id === myProfile.id ? c.recipient_id : c.requester_id;
      const friendProfile = profiles?.find(p => p.id === friendId);
      if (!friendProfile) return null;
      return {
        connectionId: c.id,
        friendId,
        full_name: friendProfile.full_name,
        dob: friendProfile.dob,
        life_path: friendProfile.life_path,
        compatibility_score: compatibilityScore(myProfile.life_path, friendProfile.life_path),
      };
    })
    .filter((c): c is ConnectedFriend => c !== null)
    .sort((a, b) => b.compatibility_score - a.compatibility_score);
}

export async function getIncomingRequests(myId: string): Promise<IncomingRequest[]> {
  const supabase = createClient();
  const { data: conns } = await supabase
    .from('connections')
    .select('*')
    .eq('status', 'pending')
    .eq('recipient_id', myId);

  if (!conns || conns.length === 0) return [];

  const requesterIds = conns.map(c => c.requester_id);
  const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', requesterIds);

  return conns.map(c => ({
    connectionId: c.id,
    requesterId: c.requester_id,
    full_name: profiles?.find(p => p.id === c.requester_id)?.full_name ?? 'Someone',
  }));
}

export async function sendFriendRequest(myId: string, email: string): Promise<{ error?: string; sent?: boolean; autoAccepted?: boolean }> {
  const supabase = createClient();

  const { data: found, error: rpcError } = await supabase.rpc('find_user_by_email', { search_email: email.trim() });
  if (rpcError) return { error: rpcError.message };
  const target = found?.[0];
  if (!target) return { error: 'No Numeroogy account found with that email.' };
  if (target.id === myId) return { error: "That's your own email." };

  const { data: existing } = await supabase
    .from('connections')
    .select('*')
    .or(`and(requester_id.eq.${myId},recipient_id.eq.${target.id}),and(requester_id.eq.${target.id},recipient_id.eq.${myId})`)
    .maybeSingle();

  if (existing) {
    if (existing.status === 'accepted') return { error: "You're already friends with this person." };
    if (existing.requester_id === myId) return { error: 'Request already sent, waiting for them to accept.' };
    const { error } = await supabase.from('connections').update({ status: 'accepted' }).eq('id', existing.id);
    if (error) return { error: error.message };
    return { autoAccepted: true };
  }

  const { error } = await supabase.from('connections').insert({ requester_id: myId, recipient_id: target.id, status: 'pending' });
  if (error) return { error: error.message };
  return { sent: true };
}

export async function acceptRequest(connectionId: string) {
  const supabase = createClient();
  return supabase.from('connections').update({ status: 'accepted' }).eq('id', connectionId);
}

export async function removeConnection(connectionId: string) {
  const supabase = createClient();
  return supabase.from('connections').delete().eq('id', connectionId);
}

export async function blockUser(blockerId: string, blockedId: string) {
  const supabase = createClient();
  await supabase.from('blocked_users').insert({ blocker_id: blockerId, blocked_id: blockedId });
  await supabase.from('connections').delete()
    .or(`and(requester_id.eq.${blockerId},recipient_id.eq.${blockedId}),and(requester_id.eq.${blockedId},recipient_id.eq.${blockerId})`);
}

export async function getBlockedIds(myId: string): Promise<string[]> {
  const supabase = createClient();
  const { data } = await supabase.from('blocked_users').select('blocked_id').eq('blocker_id', myId);
  return data?.map(r => r.blocked_id) ?? [];
}

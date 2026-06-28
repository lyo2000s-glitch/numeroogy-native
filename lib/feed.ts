import { createClient } from './supabase';
import type { InsightComment, InsightReaction } from '../types';

export function todayKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function formatPostDate(dateStr: string): string {
  const today = todayKey();
  if (dateStr === today) return 'Today';
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export async function getComments(postUserId: string, postDate: string): Promise<InsightComment[]> {
  const supabase = createClient();
  const { data: comments } = await supabase
    .from('insight_comments')
    .select('*')
    .eq('post_user_id', postUserId)
    .eq('post_date', postDate)
    .order('created_at', { ascending: true });

  if (!comments || comments.length === 0) return [];

  const authorIds = Array.from(new Set(comments.map(c => c.commenter_id)));
  const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', authorIds);
  const nameFor = (id: string) => profiles?.find(p => p.id === id)?.full_name ?? 'Someone';

  const withNames: InsightComment[] = comments.map(c => ({ ...c, author_name: nameFor(c.commenter_id) }));
  const topLevel = withNames.filter(c => !c.parent_id);
  for (const top of topLevel) {
    top.replies = withNames.filter(c => c.parent_id === top.id);
  }
  return topLevel;
}

export async function addComment(postUserId: string, postDate: string, commenterId: string, body: string, parentId: string | null = null) {
  const supabase = createClient();
  return supabase.from('insight_comments').insert({
    post_user_id: postUserId,
    post_date: postDate,
    commenter_id: commenterId,
    body: body.trim(),
    parent_id: parentId,
  });
}

export async function getReactions(postUserId: string, postDate: string): Promise<InsightReaction[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('insight_reactions')
    .select('*')
    .eq('post_user_id', postUserId)
    .eq('post_date', postDate);
  return data ?? [];
}

export async function reportComment(commentId: string, reporterId: string) {
  const supabase = createClient();
  await supabase.from('content_reports').insert({ comment_id: commentId, reporter_id: reporterId });
}

export async function toggleReaction(postUserId: string, postDate: string, reactorId: string, emoji: string) {
  const supabase = createClient();
  const { data: existing } = await supabase
    .from('insight_reactions')
    .select('id')
    .eq('post_user_id', postUserId)
    .eq('post_date', postDate)
    .eq('reactor_id', reactorId)
    .eq('emoji', emoji)
    .maybeSingle();

  if (existing) {
    await supabase.from('insight_reactions').delete().eq('id', existing.id);
    return { reacted: false };
  }
  await supabase.from('insight_reactions').insert({ post_user_id: postUserId, post_date: postDate, reactor_id: reactorId, emoji });
  return { reacted: true };
}

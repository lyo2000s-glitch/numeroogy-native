import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { getComments, addComment, getReactions, toggleReaction, reportComment } from '../lib/feed';
import { blockUser } from '../lib/connections';
import type { InsightComment, InsightReaction } from '../types';
import { C } from '../constants/colors';

const QUICK_EMOJIS = ['❤️', '😂', '😮', '🙏', '🔥'];

export default function CommentThread({ postUserId, postDate, myId }: { postUserId: string; postDate: string; myId: string }) {
  const [comments, setComments] = useState<InsightComment[]>([]);
  const [reactions, setReactions] = useState<InsightReaction[]>([]);
  const [body, setBody] = useState('');
  const [open, setOpen] = useState(false);
  const [posting, setPosting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');

  useEffect(() => {
    getComments(postUserId, postDate).then(setComments);
    getReactions(postUserId, postDate).then(setReactions);
  }, [postUserId, postDate]);

  async function handlePost() {
    if (!body.trim()) return;
    setPosting(true);
    const { error } = await addComment(postUserId, postDate, myId, body);
    if (!error) { setComments(await getComments(postUserId, postDate)); setBody(''); }
    setPosting(false);
  }

  async function handleReply(parentId: string) {
    if (!replyBody.trim()) return;
    const { error } = await addComment(postUserId, postDate, myId, replyBody, parentId);
    if (!error) { setComments(await getComments(postUserId, postDate)); setReplyBody(''); setReplyingTo(null); }
  }

  async function handleReact(emoji: string) {
    setReactions(prev => {
      const mine = prev.find(r => r.reactor_id === myId && r.emoji === emoji);
      if (mine) return prev.filter(r => r !== mine);
      return [...prev, { id: `temp-${Date.now()}`, post_user_id: postUserId, post_date: postDate, reactor_id: myId, emoji, created_at: new Date().toISOString() }];
    });
    await toggleReaction(postUserId, postDate, myId, emoji);
  }

  const grouped = QUICK_EMOJIS.map(e => ({
    emoji: e,
    count: reactions.filter(r => r.emoji === e).length,
    mine: reactions.some(r => r.emoji === e && r.reactor_id === myId),
  }));

  const totalComments = comments.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0);

  return (
    <View style={s.container}>
      <View style={s.reactions}>
        {grouped.map(g => (
          <TouchableOpacity key={g.emoji} onPress={() => handleReact(g.emoji)}
            style={[s.reactionBtn, g.mine && s.reactionBtnActive]}>
            <Text style={s.reactionEmoji}>{g.emoji}</Text>
            {g.count > 0 && <Text style={s.reactionCount}>{g.count}</Text>}
          </TouchableOpacity>
        ))}
      </View>

      {totalComments > 0 && (
        <TouchableOpacity onPress={() => setOpen(o => !o)}>
          <Text style={s.viewComments}>
            {open ? 'Hide' : `View ${totalComments} comment${totalComments > 1 ? 's' : ''}`}
          </Text>
        </TouchableOpacity>
      )}

      {open && (
        <View style={s.commentList}>
          {comments.map(c => (
            <View key={c.id} style={s.comment}>
              <Text style={s.commentText}>
                <Text style={s.commentAuthor}>{c.author_name}</Text>
                <Text style={s.commentBody}> {c.body}</Text>
              </Text>
              <View style={s.commentActions}>
                <TouchableOpacity onPress={() => setReplyingTo(replyingTo === c.id ? null : c.id)}>
                  <Text style={s.replyBtn}>Reply</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Alert.alert('Report comment', 'Report this comment as inappropriate?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Report', style: 'destructive', onPress: async () => {
                    await reportComment(c.id, myId);
                    Alert.alert('Reported', 'Thanks, we\'ll review this comment.');
                  }},
                ])}>
                  <Text style={s.reportBtn}>Report</Text>
                </TouchableOpacity>
                {c.commenter_id !== myId && (
                  <TouchableOpacity onPress={() => Alert.alert('Block user', 'Block this person? They will no longer be able to see your posts or comment, and you will be disconnected.', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Block', style: 'destructive', onPress: async () => {
                      await blockUser(myId, c.commenter_id);
                      setComments(prev => prev.filter(x => x.commenter_id !== c.commenter_id));
                    }},
                  ])}>
                    <Text style={s.blockBtn}>Block</Text>
                  </TouchableOpacity>
                )}
              </View>
              {replyingTo === c.id && (
                <View style={s.replyForm}>
                  <TextInput
                    style={s.replyInput}
                    value={replyBody}
                    onChangeText={setReplyBody}
                    placeholder="Write a reply..."
                    placeholderTextColor={C.gray500}
                    autoFocus
                  />
                  <TouchableOpacity onPress={() => handleReply(c.id)}>
                    <Text style={s.replySubmit}>Reply</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setReplyingTo(null)}>
                    <Text style={s.replyCancel}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              )}
              {c.replies && c.replies.length > 0 && (
                <View style={s.replies}>
                  {c.replies.map(r => (
                    <Text key={r.id} style={s.commentText}>
                      <Text style={s.commentAuthor}>{r.author_name}</Text>
                      <Text style={s.commentBody}> {r.body}</Text>
                    </Text>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      <View style={s.postForm}>
        <TextInput
          style={s.postInput}
          value={body}
          onChangeText={setBody}
          placeholder="Add a comment..."
          placeholderTextColor={C.gray500}
        />
        <TouchableOpacity onPress={handlePost} disabled={posting || !body.trim()}>
          <Text style={[s.postBtn, (posting || !body.trim()) && s.postBtnDisabled]}>Post</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border },
  reactions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  reactionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 99, borderWidth: 1, borderColor: C.border, backgroundColor: 'rgba(255,255,255,0.05)' },
  reactionBtnActive: { borderColor: C.purple, backgroundColor: C.purpleLight },
  reactionEmoji: { fontSize: 14 },
  reactionCount: { fontSize: 12, color: C.gray400 },
  viewComments: { fontSize: 12, color: C.purple, fontWeight: '500', marginBottom: 8 },
  commentList: { gap: 10, marginBottom: 8 },
  comment: { gap: 2 },
  commentText: { fontSize: 14, lineHeight: 20 },
  commentAuthor: { fontWeight: '600', color: C.text },
  commentBody: { color: C.gray400 },
  commentActions: { flexDirection: 'row', gap: 12, marginTop: 2 },
  replyBtn: { fontSize: 11, color: C.gray500 },
  reportBtn: { fontSize: 11, color: C.red },
  blockBtn: { fontSize: 11, color: C.gray500 },
  replyForm: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  replyInput: { flex: 1, borderWidth: 1, borderColor: C.borderLight, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 4, fontSize: 12, color: C.text, backgroundColor: C.input },
  replySubmit: { fontSize: 12, color: C.purple, fontWeight: '500' },
  replyCancel: { fontSize: 12, color: C.gray500 },
  replies: { paddingLeft: 14, borderLeftWidth: 1, borderLeftColor: C.border, marginTop: 6, gap: 6 },
  postForm: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  postInput: { flex: 1, borderWidth: 1, borderColor: C.borderLight, borderRadius: 99, paddingHorizontal: 14, paddingVertical: 6, fontSize: 12, color: C.text, backgroundColor: C.input },
  postBtn: { fontSize: 12, fontWeight: '500', color: C.purple },
  postBtnDisabled: { opacity: 0.4 },
});

import React, { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDemoCommand } from '../demoBus';
import { timeAgo } from '../format';
import { isFollowing, myReaction, selectComments, selectPost } from '../selectors';
import { communityStore } from '../store';
import { palette, radius, space, type } from '../theme';
import { useCommunityState } from '../useCommunity';
import { Icon } from '../ui/Icon';
import { PostCard } from '../ui/PostCard';
import { Avatar, Button, EmptyState } from '../ui/primitives';
import { ScreenHeader } from '../ui/ScreenHeader';

export const PostScreen: React.FC<{ postId: string; onBack: () => void }> = ({
  postId,
  onBack,
}) => {
  const state = useCommunityState();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');
  const post = selectPost(state, postId);
  const comments = useMemo(() => selectComments(state, postId), [state, postId]);

  const send = () => {
    if (!draft.trim()) return;
    communityStore.addComment(postId, draft);
    setDraft('');
  };
  useDemoCommand((c) => {
    if (c.type === 'comment.type') setDraft(c.payload);
    else if (c.type === 'comment.send') send();
  });

  if (!post) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Post" compact onBack={onBack} />
        <EmptyState icon="feed" title="Post not found" body="It may have been removed." />
      </View>
    );
  }

  const canComment = post.status === 'approved';
  const following = isFollowing(state, post.authorId);
  const mine = post.authorId === state.me.id;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title="Post"
        compact
        onBack={onBack}
        right={
          !mine && !post.isOfficial ? (
            <Button
              testID="follow-toggle"
              compact
              tone={following ? 'muted' : 'secondary'}
              label={following ? 'Following' : 'Follow'}
              onPress={() => communityStore.toggleFollow(post.authorId)}
            />
          ) : null
        }
      />
      <FlatList
        testID="comment-list"
        data={comments}
        keyExtractor={(c) => c.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: space.xl }}
        ListHeaderComponent={
          <View>
            <View style={{ height: space.sm }} />
            <PostCard
              post={post}
              detailed
              myReaction={myReaction(state, post.id)?.type}
              onToggleReaction={(t) => communityStore.toggleReaction('post', post.id, t)}
            />
            <Text style={[type.label, styles.sectionLabel]}>
              {`COMMENTS · ${post.commentCount}`}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.noComments}>
            <Text style={type.caption}>
              {canComment ? 'No comments yet. Start the conversation.' : 'Comments open once the post is approved.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const liked = myReaction(state, item.id);
          return (
            <View style={styles.comment} testID={`comment-${item.id}`}>
              <Avatar user={item.author} size={34} />
              <View style={styles.bubble}>
                <View style={styles.bubbleHead}>
                  <Text style={[type.headline, { fontSize: 14 }]} numberOfLines={1}>
                    {item.author.displayName}
                  </Text>
                  <Text style={type.caption}>{timeAgo(item.createdAt)}</Text>
                </View>
                <Text style={[type.body, { fontSize: 14.5, lineHeight: 20 }]}>{item.body}</Text>
                <Pressable
                  testID={`comment-like-${item.id}`}
                  onPress={() => communityStore.toggleReaction('comment', item.id, 'like')}
                  hitSlop={8}
                  style={styles.commentLike}
                >
                  <Icon
                    name="heart"
                    size={14}
                    color={liked ? palette.red : palette.graphite400}
                    filled={!!liked}
                  />
                  <Text style={[type.caption, liked && { color: palette.red }]}>
                    {item.reactionCount > 0 ? item.reactionCount : 'Like'}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        }}
      />
      {canComment ? (
        <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, space.md) }]}>
          <Avatar user={state.me} size={32} />
          <TextInput
            testID="comment-input"
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a comment"
            placeholderTextColor={palette.graphite400}
            style={styles.input}
            returnKeyType="send"
            onSubmitEditing={send}
            blurOnSubmit={false}
          />
          <Pressable
            testID="comment-send"
            accessibilityRole="button"
            accessibilityLabel="Send comment"
            onPress={send}
            disabled={!draft.trim()}
            style={[styles.send, !draft.trim() && { backgroundColor: palette.line }]}
          >
            <Icon name="send" size={18} color={palette.white} strokeWidth={2.2} />
          </Pressable>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ground },
  sectionLabel: { marginHorizontal: space.xl, marginTop: space.md, marginBottom: space.sm },
  noComments: { alignItems: 'center', paddingVertical: space.xl },
  comment: {
    flexDirection: 'row',
    gap: space.md,
    paddingHorizontal: space.lg,
    marginBottom: space.md,
  },
  bubble: {
    flex: 1,
    backgroundColor: palette.card,
    borderRadius: radius.md,
    borderTopLeftRadius: 4,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.line,
  },
  bubbleHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  commentLike: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6, alignSelf: 'flex-start' },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    backgroundColor: palette.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.line,
  },
  input: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    paddingHorizontal: space.lg,
    backgroundColor: palette.ground,
    fontSize: 15,
    color: palette.graphite900,
  },
  send: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: palette.green800,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

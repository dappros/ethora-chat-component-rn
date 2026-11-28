import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { countryName } from '../seed';
import { timeAgo } from '../format';
import { REACTION_ORDER, totalReactions } from '../selectors';
import { palette, radius, shadow, space, type } from '../theme';
import type { Post, ReactionType } from '../types';
import { Icon } from './Icon';
import { Avatar, Badge, MediaView } from './primitives';

export const REACTION_EMOJI: Record<ReactionType, string> = {
  like: '👍',
  love: '❤️',
  fire: '🔥',
};

interface Props {
  post: Post;
  myReaction?: ReactionType;
  onOpen?: () => void;
  onToggleReaction: (type: ReactionType) => void;
  /** Detail view: no tap-through, full reaction bar. */
  detailed?: boolean;
  isMine?: boolean;
}

export const PostCard: React.FC<Props> = ({
  post,
  myReaction,
  onOpen,
  onToggleReaction,
  detailed,
  isMine,
}) => {
  const media = post.media[0];
  const total = totalReactions(post);
  const loved = myReaction === 'love' || myReaction === 'like' || myReaction === 'fire';

  return (
    <Pressable
      testID={`post-${post.id}`}
      disabled={!onOpen}
      onPress={onOpen}
      style={[styles.card, shadow]}
    >
      <View style={styles.head}>
        <Avatar user={post.author} size={42} />
        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={type.headline} numberOfLines={1}>
              {post.author.displayName}
            </Text>
            {post.isOfficial ? (
              <View style={styles.verified}>
                <Icon name="check" size={10} color={palette.white} strokeWidth={3.2} />
              </View>
            ) : null}
          </View>
          <Text style={type.caption} numberOfLines={1}>
            {timeAgo(post.createdAt)}
            {post.author.city ? ` · ${post.author.city}, ${post.country}` : ` · ${countryName(post.country)}`}
          </Text>
        </View>
        {post.pinned ? <Badge label="Pinned" tone="graphite" icon="pin" /> : null}
      </View>

      {post.status === 'pending' ? (
        <View style={styles.pending} testID="pending-banner">
          <Icon name="clock" size={14} color={palette.amber} strokeWidth={2.2} />
          <Text style={styles.pendingText}>Pending review. Only you can see this post for now.</Text>
        </View>
      ) : null}
      {post.status === 'rejected' ? (
        <View style={[styles.pending, { backgroundColor: palette.redBg }]}>
          <Icon name="flag" size={14} color={palette.red} strokeWidth={2.2} />
          <Text style={[styles.pendingText, { color: palette.red }]}>
            {post.rejectionReason || 'This post did not pass review.'}
          </Text>
        </View>
      ) : null}

      {post.body ? (
        <Text style={[type.body, styles.body]} numberOfLines={detailed ? undefined : 5}>
          {post.body}
        </Text>
      ) : null}

      {media ? (
        <MediaView
          item={media}
          aspectRatio={16 / 10}
          style={{ borderRadius: radius.md, marginTop: space.md }}
        />
      ) : null}

      {post.location ? (
        <View style={styles.location}>
          <Icon name="pin" size={14} color={palette.green800} />
          <Text style={[type.caption, { color: palette.green800, fontWeight: '500' }]}>
            {post.location.label}
          </Text>
        </View>
      ) : null}

      {detailed ? (
        <View style={styles.reactionRow}>
          {REACTION_ORDER.map((r) => {
            const active = myReaction === r;
            return (
              <Pressable
                key={r}
                testID={`react-${r}`}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => onToggleReaction(r)}
                style={[styles.reactionChip, active && styles.reactionChipActive]}
              >
                <Text style={{ fontSize: 16 }}>{REACTION_EMOJI[r]}</Text>
                <Text style={[styles.reactionCount, active && { color: palette.green800 }]}>
                  {post.reactionCounts[r]}
                </Text>
              </Pressable>
            );
          })}
          <View style={{ flex: 1 }} />
          <View style={styles.stat}>
            <Icon name="comment" size={18} color={palette.graphite500} />
            <Text style={styles.statText}>{post.commentCount}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.footer}>
          <Pressable
            testID={`like-${post.id}`}
            accessibilityRole="button"
            accessibilityLabel="React"
            hitSlop={8}
            onPress={() => onToggleReaction('love')}
            style={styles.stat}
          >
            <Icon
              name="heart"
              size={20}
              color={loved ? palette.red : palette.graphite500}
              filled={loved}
            />
            <Text style={[styles.statText, loved && { color: palette.red }]}>{total}</Text>
          </Pressable>
          <View style={styles.stat}>
            <Icon name="comment" size={19} color={palette.graphite500} />
            <Text style={styles.statText}>{post.commentCount}</Text>
          </View>
          {isMine ? (
            <View style={{ marginLeft: 'auto' }}>
              <Badge label="You" tone="green" />
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.card,
    borderRadius: radius.lg,
    padding: space.lg,
    marginHorizontal: space.lg,
    marginBottom: space.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.line,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  verified: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: palette.green600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { marginTop: space.md },
  pending: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: space.md,
    paddingHorizontal: space.md,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: palette.amberBg,
  },
  pendingText: { flex: 1, fontSize: 13, lineHeight: 18, color: palette.amber, fontWeight: '500' },
  location: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space.md },
  footer: { flexDirection: 'row', alignItems: 'center', gap: space.xl, marginTop: space.md },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statText: { fontSize: 14, fontWeight: '500', color: palette.graphite500 },
  reactionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: space.lg },
  reactionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: palette.ground,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  reactionChipActive: { backgroundColor: palette.green50, borderColor: palette.green100 },
  reactionCount: { fontSize: 14, fontWeight: '600', color: palette.graphite500 },
});

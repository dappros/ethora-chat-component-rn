import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { eventWhen, timeAgo } from '../format';
import { myPosts, myRegistrations } from '../selectors';
import { palette, radius, space, type } from '../theme';
import type { ModerationStatus } from '../types';
import { useCommunityState } from '../useCommunity';
import { Avatar, Badge, EmptyState } from '../ui/primitives';
import { Pressable } from 'react-native';
import { ScreenHeader } from '../ui/ScreenHeader';

const STATUS: Record<ModerationStatus, { label: string; tone: 'amber' | 'green' | 'red' }> = {
  pending: { label: 'Pending review', tone: 'amber' },
  approved: { label: 'Published', tone: 'green' },
  rejected: { label: 'Rejected', tone: 'red' },
};

export const ActivityScreen: React.FC<{
  onOpenPost: (id: string) => void;
}> = ({ onOpenPost }) => {
  const state = useCommunityState();
  const posts = myPosts(state);
  const regs = myRegistrations(state);

  return (
    <View style={styles.root}>
      <ScreenHeader title="Activity" subtitle="Your posts and registrations" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: space.xxl }}
      >
        <View style={styles.profile}>
          <Avatar user={state.me} size={52} />
          <View style={{ flex: 1 }}>
            <Text style={type.title}>{state.me.displayName}</Text>
            <Text style={type.caption}>{`${state.me.city}, ${state.me.country}`}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={type.title}>{posts.length}</Text>
            <Text style={type.caption}>posts</Text>
          </View>
        </View>

        <Text style={[type.label, styles.section]}>MY POSTS</Text>
        {posts.length === 0 ? (
          <EmptyState icon="feed" title="No posts yet" body="Your posts and their review status will show up here." />
        ) : (
          <View style={styles.group}>
            {posts.map((p, i) => (
              <Pressable
                key={p.id}
                testID={`activity-post-${p.id}`}
                onPress={() => onOpenPost(p.id)}
                style={[styles.item, i > 0 && styles.itemBorder]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[type.body, { color: palette.graphite900 }]} numberOfLines={2}>
                    {p.body}
                  </Text>
                  <Text style={type.caption}>{timeAgo(p.createdAt)}</Text>
                  {p.status === 'rejected' && p.rejectionReason ? (
                    <Text style={[type.caption, { color: palette.red }]}>{p.rejectionReason}</Text>
                  ) : null}
                </View>
                <Badge label={STATUS[p.status].label} tone={STATUS[p.status].tone} />
              </Pressable>
            ))}
          </View>
        )}

        <Text style={[type.label, styles.section]}>MY REGISTRATIONS</Text>
        {regs.length === 0 ? (
          <View style={styles.group}>
            <Text style={[type.caption, { padding: space.lg }]}>
              You have not registered for any event yet.
            </Text>
          </View>
        ) : (
          <View style={styles.group}>
            {regs.map(({ registration, event }, i) => (
              <View key={registration.id} style={[styles.item, i > 0 && styles.itemBorder]}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={type.headline}>{event.title}</Text>
                  <Text style={type.caption}>{eventWhen(event.startsAt, event.endsAt)}</Text>
                  <Text style={type.caption}>{`${event.venue}, ${event.city}`}</Text>
                </View>
                <Badge
                  label={registration.status === 'waitlisted' ? 'Waitlist' : 'Confirmed'}
                  tone={registration.status === 'waitlisted' ? 'amber' : 'green'}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ground },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginHorizontal: space.lg,
    marginBottom: space.sm,
    padding: space.lg,
    backgroundColor: palette.card,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.line,
  },
  section: { marginHorizontal: space.xl, marginTop: space.lg, marginBottom: space.sm },
  group: {
    marginHorizontal: space.lg,
    backgroundColor: palette.card,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.line,
    overflow: 'hidden',
  },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, padding: space.lg },
  itemBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.line },
});

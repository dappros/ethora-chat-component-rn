import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useDemoCommand } from '../demoBus';
import { COUNTRIES } from '../seed';
import { myReaction, selectFeed } from '../selectors';
import { communityStore } from '../store';
import { palette, space } from '../theme';
import type { FeedFilter, FeedScope } from '../types';
import { useCommunityState } from '../useCommunity';
import { Icon } from '../ui/Icon';
import { PostCard } from '../ui/PostCard';
import { Chip, EmptyState, Segmented } from '../ui/primitives';
import { ScreenHeader } from '../ui/ScreenHeader';

const SCOPES = [
  { key: 'all', label: 'All' },
  { key: 'country', label: 'Country' },
  { key: 'following', label: 'Following' },
];

export const FeedScreen: React.FC<{
  onOpenPost: (id: string) => void;
  onCompose: () => void;
}> = ({ onOpenPost, onCompose }) => {
  const state = useCommunityState();
  const [filter, setFilter] = useState<FeedFilter>({
    scope: 'all',
    country: state.me.country,
  });
  const posts = useMemo(() => selectFeed(state, filter), [state, filter]);
  const listRef = useRef<FlatList>(null);
  useDemoCommand((c) => {
    if (c.type === 'feed.filter') {
      setFilter((f) => ({ ...f, ...c.payload }));
    } else if (c.type === 'feed.scroll') {
      listRef.current?.scrollToOffset({ offset: c.payload, animated: true });
    }
  });

  const empty = (() => {
    if (filter.scope === 'following') {
      return {
        icon: 'users' as const,
        title: 'Nothing from people you follow',
        body: 'Follow drivers you like and their posts will show up here.',
        action: { label: 'Browse all posts', onPress: () => setFilter({ ...filter, scope: 'all' }) },
      };
    }
    if (filter.scope === 'country') {
      const name = COUNTRIES.find((c) => c.code === filter.country)?.name ?? filter.country;
      return {
        icon: 'pin' as const,
        title: `No posts from ${name} yet`,
        body: 'Be the first to share something from your part of the world.',
        action: { label: 'Write a post', onPress: onCompose },
      };
    }
    return {
      icon: 'feed' as const,
      title: 'The feed is quiet',
      body: 'New posts appear here once they have been reviewed.',
    };
  })();

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Community"
        subtitle="Drivers, stories and meetups"
        right={
          <Pressable
            testID="compose-open"
            accessibilityRole="button"
            accessibilityLabel="New post"
            onPress={onCompose}
            style={styles.fab}
          >
            <Icon name="plus" size={22} color={palette.white} strokeWidth={2.4} />
          </Pressable>
        }
      />
      <View style={styles.filters}>
        <Segmented
          options={SCOPES}
          value={filter.scope}
          onChange={(k) => setFilter({ ...filter, scope: k as FeedScope })}
        />
        {filter.scope === 'country' ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            {COUNTRIES.map((c) => (
              <Chip
                key={c.code}
                testID={`country-${c.code}`}
                label={c.name}
                active={filter.country === c.code}
                onPress={() => setFilter({ ...filter, country: c.code })}
              />
            ))}
          </ScrollView>
        ) : null}
      </View>
      <FlatList
        ref={listRef}
        testID="feed-list"
        data={posts}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingTop: space.sm, paddingBottom: space.xxl }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<EmptyState {...empty} />}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            isMine={item.authorId === state.me.id}
            myReaction={myReaction(state, item.id)?.type}
            onOpen={() => onOpenPost(item.id)}
            onToggleReaction={(t) => communityStore.toggleReaction('post', item.id, t)}
          />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ground },
  fab: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.green800,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filters: { paddingHorizontal: space.lg, gap: space.md, paddingBottom: space.sm },
  chips: { gap: space.sm, paddingRight: space.lg },
});

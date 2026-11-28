import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { timeAgo } from '../format';
import { InboxItem, selectInbox } from '../selectors';
import { communityStore } from '../store';
import { palette, radius, space, type } from '../theme';
import type { ChatThread, SystemNotification, SystemNotificationType } from '../types';
import { useCommunityState } from '../useCommunity';
import { Icon, IconName } from '../ui/Icon';
import { Chip, EmptyState } from '../ui/primitives';
import { ScreenHeader } from '../ui/ScreenHeader';

type Tab = 'all' | 'chats' | 'system';

const SYSTEM_ICON: Record<SystemNotificationType, { icon: IconName; bg: string; fg: string }> = {
  post_approved: { icon: 'check', bg: palette.green50, fg: palette.green800 },
  post_rejected: { icon: 'flag', bg: palette.redBg, fg: palette.red },
  event_registered: { icon: 'calendar', bg: palette.green50, fg: palette.green800 },
  event_reminder: { icon: 'clock', bg: palette.amberBg, fg: palette.amber },
  announcement: { icon: 'bell', bg: palette.green900, fg: palette.white },
  new_follower: { icon: 'users', bg: palette.ground, fg: palette.graphite700 },
};

const ChatRow: React.FC<{ chat: ChatThread; at: string; onPress: () => void }> = ({
  chat,
  at,
  onPress,
}) => (
  <Pressable testID={`chat-${chat.id}`} onPress={onPress} style={styles.row}>
    <View style={[styles.tile, { backgroundColor: palette.graphite700 }]}>
      <Icon name={chat.isGroup ? 'users' : 'chat'} size={20} color={palette.white} />
    </View>
    <View style={styles.rowBody}>
      <View style={styles.rowTop}>
        <Text style={[type.headline, { flex: 1 }]} numberOfLines={1}>
          {chat.title}
        </Text>
        <Text style={type.caption}>{timeAgo(at)}</Text>
      </View>
      <View style={styles.rowTop}>
        <Text
          style={[type.body, { flex: 1, fontSize: 14, color: palette.graphite500 }]}
          numberOfLines={1}
        >
          {chat.lastMessage}
        </Text>
        {chat.unread > 0 ? (
          <View style={styles.count}>
            <Text style={styles.countText}>{chat.unread}</Text>
          </View>
        ) : null}
      </View>
    </View>
  </Pressable>
);

const SystemRow: React.FC<{
  n: SystemNotification;
  onPress: () => void;
}> = ({ n, onPress }) => {
  const look = SYSTEM_ICON[n.type];
  const unread = !n.readAt;
  return (
    <Pressable testID={`system-${n.id}`} onPress={onPress} style={styles.row}>
      <View style={[styles.tile, { backgroundColor: look.bg }]}>
        <Icon name={look.icon} size={20} color={look.fg} strokeWidth={2} />
      </View>
      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <Text style={[type.label, { color: palette.green800 }]}>COMMUNITY</Text>
          <Text style={type.caption}>{timeAgo(n.createdAt)}</Text>
        </View>
        <View style={styles.rowTop}>
          <Text
            style={[type.headline, { flex: 1, fontSize: 15, fontWeight: unread ? '700' : '600' }]}
            numberOfLines={1}
          >
            {n.title}
          </Text>
          {unread ? <View style={styles.dot} /> : null}
        </View>
        <Text style={[type.body, { fontSize: 14, color: palette.graphite500 }]} numberOfLines={2}>
          {n.body}
        </Text>
      </View>
    </Pressable>
  );
};

export const InboxScreen: React.FC<{
  onOpenRef: (ref: NonNullable<SystemNotification['ref']>) => void;
  onOpenChat: (chat: ChatThread) => void;
}> = ({ onOpenRef, onOpenChat }) => {
  const state = useCommunityState();
  const [tab, setTab] = useState<Tab>('all');
  const items = useMemo(() => selectInbox(state, tab), [state, tab]);
  const unread =
    state.notifications.filter((n) => !n.readAt).length +
    state.chats.reduce((a, c) => a + c.unread, 0);

  const renderItem = ({ item }: { item: InboxItem }) =>
    item.kind === 'chat' ? (
      <ChatRow
        chat={item.chat}
        at={item.at}
        onPress={() => {
          communityStore.markChatRead(item.chat.id);
          onOpenChat(item.chat);
        }}
      />
    ) : (
      <SystemRow
        n={item.notification}
        onPress={() => {
          communityStore.markNotificationRead(item.notification.id);
          if (item.notification.ref) onOpenRef(item.notification.ref);
        }}
      />
    );

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Inbox"
        subtitle={unread > 0 ? `${unread} unread` : 'All caught up'}
        right={
          unread > 0 ? (
            <Pressable testID="mark-all-read" hitSlop={10} onPress={() => communityStore.markAllRead()}>
              <Text style={styles.markAll}>Mark all read</Text>
            </Pressable>
          ) : null
        }
      />
      <View style={styles.chips}>
        <Chip testID="inbox-all" label="All" active={tab === 'all'} onPress={() => setTab('all')} />
        <Chip testID="inbox-chats" label="Chats" active={tab === 'chats'} onPress={() => setTab('chats')} />
        <Chip testID="inbox-system" label="Community" active={tab === 'system'} onPress={() => setTab('system')} />
      </View>
      <FlatList
        testID="inbox-list"
        data={items}
        keyExtractor={(i) => `${i.kind}-${i.id}`}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListEmptyComponent={
          <EmptyState
            icon="bell"
            title={tab === 'chats' ? 'No conversations yet' : 'Nothing here yet'}
            body={
              tab === 'chats'
                ? 'Start a chat from a driver profile or an event.'
                : 'Approvals, event confirmations and announcements will appear here.'
            }
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ground },
  chips: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.md },
  markAll: { fontSize: 14, fontWeight: '600', color: palette.green800 },
  list: {
    marginHorizontal: space.lg,
    marginBottom: space.xxl,
    backgroundColor: palette.card,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.line,
    overflow: 'hidden',
    flexGrow: 0,
  },
  row: { flexDirection: 'row', gap: space.md, padding: space.lg },
  rowBody: { flex: 1, gap: 2 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'space-between' },
  tile: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  count: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: palette.green800,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { color: palette.white, fontSize: 12, fontWeight: '700' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.green600 },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: palette.line, marginLeft: 72 },
});

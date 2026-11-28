import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { runAutoplay } from './autoplay';
import { unreadInboxCount } from './selectors';
import { ActivityScreen } from './screens/ActivityScreen';
import { ComposeScreen } from './screens/ComposeScreen';
import { EventsScreen } from './screens/EventsScreen';
import { FeedScreen } from './screens/FeedScreen';
import { InboxScreen } from './screens/InboxScreen';
import { PostScreen } from './screens/PostScreen';
import { palette, space } from './theme';
import type { ChatThread } from './types';
import { useCommunityState } from './useCommunity';
import { Icon, IconName } from './ui/Icon';

type Tab = 'feed' | 'events' | 'inbox' | 'activity';
type Route = { name: 'post'; id: string } | { name: 'compose' };

const TABS: { key: Tab; label: string; icon: IconName }[] = [
  { key: 'feed', label: 'Feed', icon: 'feed' },
  { key: 'events', label: 'Events', icon: 'calendar' },
  { key: 'inbox', label: 'Inbox', icon: 'bell' },
  { key: 'activity', label: 'Activity', icon: 'user' },
];

const Toast: React.FC<{ message: string | null; nonce: number }> = ({
  message,
  nonce,
}) => {
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!nonce) return;
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(2600),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [nonce, opacity]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, { top: insets.top + 8, opacity }]}
    >
      <Text style={styles.toastText}>{message}</Text>
    </Animated.View>
  );
};

const Shell: React.FC<{
  onOpenChat?: (chat: ChatThread) => void;
  autoplay?: boolean;
}> = ({ onOpenChat, autoplay }) => {
  const insets = useSafeAreaInsets();
  const state = useCommunityState();
  const [tab, setTab] = useState<Tab>('feed');
  const [stack, setStack] = useState<Route[]>([]);
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null);
  const slide = useRef(new Animated.Value(0)).current;

  const say = useCallback((text: string) => setToast((t) => ({ text, n: (t?.n ?? 0) + 1 })), []);

  const push = useCallback(
    (r: Route) => {
      slide.setValue(1);
      setStack((s) => [...s, r]);
      Animated.timing(slide, { toValue: 0, duration: 260, useNativeDriver: true }).start();
    },
    [slide]
  );
  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), []);

  useEffect(() => {
    if (!autoplay) return;
    return runAutoplay({ setTab, push, pop, say });
  }, [autoplay, push, pop, say]);

  const top = stack[stack.length - 1];
  const unread = unreadInboxCount(state);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1 }}>
        {tab === 'feed' ? (
          <FeedScreen
            onOpenPost={(id) => push({ name: 'post', id })}
            onCompose={() => push({ name: 'compose' })}
          />
        ) : null}
        {tab === 'events' ? <EventsScreen /> : null}
        {tab === 'inbox' ? (
          <InboxScreen
            onOpenRef={(ref) => {
              if (ref.kind === 'post') push({ name: 'post', id: ref.id });
              else setTab('events');
            }}
            onOpenChat={(chat) => {
              if (onOpenChat) onOpenChat(chat);
              else say(`Opens "${chat.title}" in the chat component`);
            }}
          />
        ) : null}
        {tab === 'activity' ? (
          <ActivityScreen onOpenPost={(id) => push({ name: 'post', id })} />
        ) : null}
      </View>

      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <Pressable
              key={t.key}
              testID={`tab-${t.key}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(t.key)}
              style={styles.tab}
            >
              <View>
                <Icon
                  name={t.icon}
                  size={23}
                  color={active ? palette.green800 : palette.graphite400}
                  strokeWidth={active ? 2.2 : 1.8}
                />
                {t.key === 'inbox' && unread > 0 ? (
                  <View style={styles.tabBadge} testID="inbox-badge">
                    <Text style={styles.tabBadgeText}>{unread > 9 ? '9+' : unread}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {top ? (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.pushed,
            {
              transform: [
                {
                  translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 420] }),
                },
              ],
            },
          ]}
        >
          {top.name === 'post' ? (
            <PostScreen key={top.id} postId={top.id} onBack={pop} />
          ) : (
            <ComposeScreen
              onClose={pop}
              onSubmitted={() => {
                pop();
                setTab('feed');
                say('Submitted for review. We will notify you when it is live.');
              }}
            />
          )}
        </Animated.View>
      ) : null}

      <Toast message={toast?.text ?? null} nonce={toast?.n ?? 0} />
    </View>
  );
};

/**
 * Community section: feed, events, inbox with system notifications, and
 * the signed-in user's activity. Runs entirely on the local mock layer in
 * `store.ts`.
 */
export const CommunityApp: React.FC<{
  onOpenChat?: (chat: ChatThread) => void;
  /** Scripted walkthrough for screen recordings (see autoplay.ts). */
  autoplay?: boolean;
}> = ({ onOpenChat, autoplay }) => (
  <SafeAreaProvider>
    <Shell onOpenChat={onOpenChat} autoplay={autoplay} />
  </SafeAreaProvider>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ground },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: palette.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.line,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: 'center', gap: 3 },
  tabLabel: { fontSize: 11, fontWeight: '500', color: palette.graphite400 },
  tabLabelActive: { color: palette.green800, fontWeight: '700' },
  tabBadge: {
    position: 'absolute',
    top: -5,
    right: -9,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: palette.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeText: { color: palette.white, fontSize: 10, fontWeight: '700' },
  pushed: { backgroundColor: palette.ground },
  toast: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    padding: space.md,
    borderRadius: 14,
    backgroundColor: palette.graphite900,
  },
  toastText: { color: palette.white, fontSize: 14, fontWeight: '500', textAlign: 'center' },
});

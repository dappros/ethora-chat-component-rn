import type {
  Comment,
  CommunityEvent,
  CommunityState,
  ChatThread,
  FeedFilter,
  Post,
  Reaction,
  ReactionType,
  Registration,
  SystemNotification,
} from './types';

const ts = (iso: string) => new Date(iso).getTime();

export const followingIds = (s: CommunityState): Set<string> =>
  new Set(
    s.follows.filter((f) => f.followerId === s.me.id).map((f) => f.followeeId)
  );

/** Premoderation: others only see approved posts, authors also see their pending ones. */
export const isVisibleInFeed = (s: CommunityState, p: Post): boolean =>
  p.status === 'approved' || (p.status === 'pending' && p.authorId === s.me.id);

export function selectFeed(s: CommunityState, filter: FeedFilter): Post[] {
  const following = followingIds(s);
  return s.posts
    .filter((p) => isVisibleInFeed(s, p))
    .filter((p) => {
      if (filter.scope === 'country') return p.country === filter.country;
      if (filter.scope === 'following') {
        return following.has(p.authorId) || p.authorId === s.me.id;
      }
      return true;
    })
    .sort((a, b) => {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return ts(b.createdAt) - ts(a.createdAt);
    });
}

export const selectPost = (s: CommunityState, id: string): Post | undefined =>
  s.posts.find((p) => p.id === id);

export const selectComments = (s: CommunityState, postId: string): Comment[] =>
  s.comments
    .filter((c) => c.postId === postId)
    .sort((a, b) => ts(a.createdAt) - ts(b.createdAt));

export const myReaction = (
  s: CommunityState,
  targetId: string
): Reaction | undefined =>
  s.reactions.find((r) => r.targetId === targetId && r.userId === s.me.id);

export const totalReactions = (p: Pick<Post, 'reactionCounts'>): number =>
  (Object.values(p.reactionCounts) as number[]).reduce((a, b) => a + b, 0);

export const REACTION_ORDER: ReactionType[] = ['like', 'love', 'fire'];

export const isFollowing = (s: CommunityState, userId: string): boolean =>
  followingIds(s).has(userId);

export type EventAvailability = 'open' | 'sold_out';

export const eventAvailability = (e: CommunityEvent): EventAvailability =>
  e.registeredCount >= e.capacity ? 'sold_out' : 'open';

export const myRegistration = (
  s: CommunityState,
  eventId: string
): Registration | undefined =>
  s.registrations.find(
    (r) =>
      r.eventId === eventId &&
      r.userId === s.me.id &&
      r.status !== 'cancelled'
  );

/** Distinct cities that have at least one event, in order of first date. */
export function eventCities(s: CommunityState): string[] {
  const seen: string[] = [];
  [...s.events]
    .sort((a, b) => ts(a.startsAt) - ts(b.startsAt))
    .forEach((e) => {
      if (!seen.includes(e.city)) seen.push(e.city);
    });
  return seen;
}

export function selectEvents(
  s: CommunityState,
  city: string | null
): CommunityEvent[] {
  return s.events
    .filter((e) => (city ? e.city === city : true))
    .sort((a, b) => ts(a.startsAt) - ts(b.startsAt));
}

export type InboxItem =
  | { kind: 'chat'; id: string; at: string; chat: ChatThread }
  | { kind: 'system'; id: string; at: string; notification: SystemNotification };

export function selectInbox(
  s: CommunityState,
  tab: 'all' | 'chats' | 'system'
): InboxItem[] {
  const items: InboxItem[] = [];
  if (tab !== 'system') {
    s.chats.forEach((chat) =>
      items.push({ kind: 'chat', id: chat.id, at: chat.lastMessageAt, chat })
    );
  }
  if (tab !== 'chats') {
    s.notifications.forEach((notification) =>
      items.push({
        kind: 'system',
        id: notification.id,
        at: notification.createdAt,
        notification,
      })
    );
  }
  return items.sort((a, b) => ts(b.at) - ts(a.at));
}

export const unreadInboxCount = (s: CommunityState): number =>
  s.chats.reduce((n, c) => n + (c.unread > 0 ? 1 : 0), 0) +
  s.notifications.filter((n) => !n.readAt).length;

export const myPosts = (s: CommunityState): Post[] =>
  s.posts
    .filter((p) => p.authorId === s.me.id)
    .sort((a, b) => ts(b.createdAt) - ts(a.createdAt));

export const myRegistrations = (
  s: CommunityState
): { registration: Registration; event: CommunityEvent }[] =>
  s.registrations
    .filter((r) => r.userId === s.me.id && r.status !== 'cancelled')
    .flatMap((registration) => {
      const event = s.events.find((e) => e.id === registration.eventId);
      return event ? [{ registration, event }] : [];
    })
    .sort((a, b) => ts(a.event.startsAt) - ts(b.event.startsAt));

import { buildSeed } from './seed';
import { eventAvailability, myReaction, myRegistration } from './selectors';
import type {
  Comment,
  CommunityState,
  NewPostInput,
  Post,
  ReactionTargetType,
  ReactionType,
  SystemNotification,
} from './types';

/**
 * Local mock "backend" for the community section.
 *
 * The public surface (create/update calls that take plain inputs and
 * mutate normalised collections) mirrors REST resources, so replacing
 * this module with real endpoints should only touch this file.
 */

export interface CommunityStoreOptions {
  now?: () => number;
  /** How long the fake moderator takes to approve a new post. */
  moderationDelayMs?: number;
  /** Fake network latency for one-tap registration. */
  registrationDelayMs?: number;
}

let idSeq = 0;
const nextId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(idSeq++).toString(36)}`;

export function createCommunityStore(opts: CommunityStoreOptions = {}) {
  const now = opts.now ?? Date.now;
  const moderationDelayMs = opts.moderationDelayMs ?? 7000;
  const registrationDelayMs = opts.registrationDelayMs ?? 700;

  let state: CommunityState = buildSeed(now());
  const listeners = new Set<() => void>();
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const set = (next: CommunityState) => {
    state = next;
    listeners.forEach((l) => l());
  };
  const patch = (fn: (s: CommunityState) => CommunityState) => set(fn(state));

  const later = (ms: number, fn: () => void) => {
    const t = setTimeout(() => {
      timers.delete(t);
      fn();
    }, ms);
    timers.add(t);
  };

  const pushNotification = (
    n: Omit<SystemNotification, 'id' | 'createdAt' | 'readAt'>
  ) =>
    patch((s) => ({
      ...s,
      notifications: [
        {
          ...n,
          id: nextId('n'),
          createdAt: new Date(now()).toISOString(),
          readAt: null,
        },
        ...s.notifications,
      ],
    }));

  const bumpCounter = (
    posts: Post[],
    postId: string,
    type: ReactionType,
    delta: number
  ) =>
    posts.map((p) =>
      p.id === postId
        ? {
            ...p,
            reactionCounts: {
              ...p.reactionCounts,
              [type]: Math.max(0, p.reactionCounts[type] + delta),
            },
          }
        : p
    );

  return {
    getState: () => state,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },

    /** Set/replace/clear the signed-in user's reaction on a post or comment. */
    toggleReaction(
      targetType: ReactionTargetType,
      targetId: string,
      type: ReactionType
    ) {
      patch((s) => {
        const existing = myReaction(s, targetId);
        let reactions = s.reactions;
        let posts = s.posts;
        let comments = s.comments;

        if (existing) {
          reactions = reactions.filter((r) => r.id !== existing.id);
          if (targetType === 'post') {
            posts = bumpCounter(posts, targetId, existing.type, -1);
          } else {
            comments = comments.map((c) =>
              c.id === targetId ? { ...c, reactionCount: Math.max(0, c.reactionCount - 1) } : c
            );
          }
        }
        if (!existing || existing.type !== type) {
          reactions = [
            ...reactions,
            {
              id: nextId('r'),
              targetType,
              targetId,
              userId: s.me.id,
              type,
              createdAt: new Date(now()).toISOString(),
            },
          ];
          if (targetType === 'post') {
            posts = bumpCounter(posts, targetId, type, 1);
          } else {
            comments = comments.map((c) =>
              c.id === targetId ? { ...c, reactionCount: c.reactionCount + 1 } : c
            );
          }
        }
        return { ...s, reactions, posts, comments };
      });
    },

    addComment(postId: string, body: string): Comment | null {
      const text = body.trim();
      if (!text) return null;
      const comment: Comment = {
        id: nextId('c'),
        postId,
        authorId: state.me.id,
        author: state.me,
        body: text,
        createdAt: new Date(now()).toISOString(),
        reactionCount: 0,
      };
      patch((s) => ({
        ...s,
        comments: [...s.comments, comment],
        posts: s.posts.map((p) =>
          p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p
        ),
      }));
      return comment;
    },

    toggleFollow(userId: string) {
      patch((s) => {
        const existing = s.follows.find(
          (f) => f.followerId === s.me.id && f.followeeId === userId
        );
        return {
          ...s,
          follows: existing
            ? s.follows.filter((f) => f.id !== existing.id)
            : [
                ...s.follows,
                {
                  id: nextId('f'),
                  followerId: s.me.id,
                  followeeId: userId,
                  createdAt: new Date(now()).toISOString(),
                },
              ],
        };
      });
    },

    /**
     * Premoderated: the post is created `pending`, visible only to its
     * author, and the fake moderator approves it after a short delay.
     */
    createPost(input: NewPostInput): Post | null {
      const body = input.body.trim();
      if (!body && !(input.media && input.media.length)) return null;
      const post: Post = {
        id: nextId('p'),
        authorId: state.me.id,
        author: state.me,
        body,
        media: input.media ?? [],
        location: input.location ?? null,
        country: state.me.country,
        createdAt: new Date(now()).toISOString(),
        status: 'pending',
        commentCount: 0,
        reactionCounts: { like: 0, love: 0, fire: 0 },
      };
      patch((s) => ({ ...s, posts: [post, ...s.posts] }));

      later(moderationDelayMs, () => {
        patch((s) => ({
          ...s,
          posts: s.posts.map((p) =>
            p.id === post.id ? { ...p, status: 'approved' } : p
          ),
        }));
        pushNotification({
          type: 'post_approved',
          title: 'Your post is live',
          body: 'It passed review and is now visible in the community feed.',
          ref: { kind: 'post', id: post.id },
        });
      });
      return post;
    },

    /** One-tap registration; joins the waitlist when the event is full. */
    registerForEvent(eventId: string) {
      const event = state.events.find((e) => e.id === eventId);
      if (!event) return;
      if (myRegistration(state, eventId)) return;
      if (state.pendingRegistrations.includes(eventId)) return;

      patch((s) => ({
        ...s,
        pendingRegistrations: [...s.pendingRegistrations, eventId],
      }));

      later(registrationDelayMs, () => {
        const soldOut = eventAvailability(event) === 'sold_out';
        patch((s) => ({
          ...s,
          pendingRegistrations: s.pendingRegistrations.filter((id) => id !== eventId),
          registrations: [
            ...s.registrations,
            {
              id: nextId('reg'),
              eventId,
              userId: s.me.id,
              status: soldOut ? 'waitlisted' : 'confirmed',
              createdAt: new Date(now()).toISOString(),
            },
          ],
          events: soldOut
            ? s.events
            : s.events.map((e) =>
                e.id === eventId ? { ...e, registeredCount: e.registeredCount + 1 } : e
              ),
        }));
        pushNotification({
          type: 'event_registered',
          title: soldOut ? 'You are on the waitlist' : 'You are registered',
          body: soldOut
            ? `${event.title}: we will tell you if a seat opens up.`
            : `${event.title}, ${event.venue}, ${event.city}.`,
          ref: { kind: 'event', id: eventId },
        });
      });
    },

    cancelRegistration(eventId: string) {
      const reg = myRegistration(state, eventId);
      if (!reg) return;
      patch((s) => ({
        ...s,
        registrations: s.registrations.map((r) =>
          r.id === reg.id ? { ...r, status: 'cancelled' } : r
        ),
        events: s.events.map((e) =>
          e.id === eventId && reg.status === 'confirmed'
            ? { ...e, registeredCount: Math.max(0, e.registeredCount - 1) }
            : e
        ),
      }));
    },

    markNotificationRead(id: string) {
      patch((s) => ({
        ...s,
        notifications: s.notifications.map((n) =>
          n.id === id && !n.readAt ? { ...n, readAt: new Date(now()).toISOString() } : n
        ),
      }));
    },

    markChatRead(id: string) {
      patch((s) => ({
        ...s,
        chats: s.chats.map((c) => (c.id === id ? { ...c, unread: 0 } : c)),
      }));
    },

    markAllRead() {
      patch((s) => ({
        ...s,
        notifications: s.notifications.map((n) =>
          n.readAt ? n : { ...n, readAt: new Date(now()).toISOString() }
        ),
        chats: s.chats.map((c) => ({ ...c, unread: 0 })),
      }));
    },

    /** Restore the seed and cancel any in-flight fake network work. */
    reset() {
      timers.forEach(clearTimeout);
      timers.clear();
      set(buildSeed(now()));
    },
  };
}

export type CommunityStore = ReturnType<typeof createCommunityStore>;

/** App-wide singleton used by the screens. */
export const communityStore: CommunityStore = createCommunityStore();

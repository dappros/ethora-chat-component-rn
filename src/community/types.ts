/**
 * Community domain types.
 *
 * Shapes follow what a REST API would return (ISO-8601 strings, flat ids,
 * embedded author snapshots), so the local mock layer can be swapped for
 * real endpoints without touching the screens.
 */

export type ModerationStatus = 'pending' | 'approved' | 'rejected';
export type ReactionType = 'like' | 'love' | 'fire';
export type ReactionTargetType = 'post' | 'comment';

export interface CommunityUser {
  id: string;
  displayName: string;
  avatarUrl?: string | null;
  /** ISO 3166-1 alpha-2. */
  country: string;
  city?: string;
  /** Official brand / moderation accounts. */
  isOfficial?: boolean;
}

export interface MediaItem {
  id: string;
  type: 'image';
  /** Remote or local file URI. When absent, `scene` is drawn instead. */
  uri?: string;
  /** Bundled illustration id, used by the offline mock data. */
  scene?: SceneId;
  width: number;
  height: number;
}

export type SceneId =
  | 'dusk-road'
  | 'forest-charge'
  | 'city-night'
  | 'alpine'
  | 'coast';

export interface GeoTag {
  label: string;
  latitude: number;
  longitude: number;
}

export interface Post {
  id: string;
  authorId: string;
  /** Snapshot embedded by the API so a feed needs no extra lookups. */
  author: CommunityUser;
  body: string;
  media: MediaItem[];
  location?: GeoTag | null;
  /** Feed country filter key (ISO alpha-2). */
  country: string;
  createdAt: string;
  status: ModerationStatus;
  rejectionReason?: string | null;
  isOfficial?: boolean;
  pinned?: boolean;
  /** Denormalised counters, as a list endpoint would return them. */
  commentCount: number;
  reactionCounts: Record<ReactionType, number>;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  author: CommunityUser;
  body: string;
  createdAt: string;
  reactionCount: number;
}

export interface Reaction {
  id: string;
  targetType: ReactionTargetType;
  targetId: string;
  userId: string;
  type: ReactionType;
  createdAt: string;
}

export interface Follow {
  id: string;
  followerId: string;
  followeeId: string;
  createdAt: string;
}

export type RegistrationOpenState = 'open' | 'sold_out';

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  venue: string;
  city: string;
  country: string;
  scene: SceneId;
  capacity: number;
  registeredCount: number;
  organizer: string;
}

export type RegistrationStatus = 'confirmed' | 'waitlisted' | 'cancelled';

export interface Registration {
  id: string;
  eventId: string;
  userId: string;
  status: RegistrationStatus;
  createdAt: string;
}

export type SystemNotificationType =
  | 'post_approved'
  | 'post_rejected'
  | 'event_registered'
  | 'event_reminder'
  | 'announcement'
  | 'new_follower';

export interface SystemNotification {
  id: string;
  type: SystemNotificationType;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
  /** Deep-link target. */
  ref?: { kind: 'post' | 'event'; id: string };
}

/** A chat room row, as the chat component's room list would supply it. */
export interface ChatThread {
  id: string;
  title: string;
  lastMessage: string;
  lastMessageAt: string;
  unread: number;
  /** A person or group, only changes the avatar. */
  isGroup?: boolean;
}

export type FeedScope = 'all' | 'country' | 'following';

export interface FeedFilter {
  scope: FeedScope;
  /** Used when `scope === 'country'`. */
  country: string;
}

export interface CommunityState {
  me: CommunityUser;
  users: Record<string, CommunityUser>;
  posts: Post[];
  comments: Comment[];
  reactions: Reaction[];
  follows: Follow[];
  events: CommunityEvent[];
  registrations: Registration[];
  notifications: SystemNotification[];
  chats: ChatThread[];
  /** Event ids with a registration request in flight. */
  pendingRegistrations: string[];
}

export interface NewPostInput {
  body: string;
  media?: MediaItem[];
  location?: GeoTag | null;
}

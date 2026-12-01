import type { ViewStyle, ImageSourcePropType, TextStyle } from 'react-native';
import type { ChatThemeOverrides } from '../theme/theme';
import type { Iso639_1Codes } from './models/language.model';
import type { IMessage, IReply, LastMessage } from './models/message.model';
import type { RoomMember } from './models/room.model';
import { MODAL_TYPES } from '../helpers/constants/MODAL_TYPES';

export interface IUser extends Partial<User> {
  id: string;
  name?: string | null;
  userJID?: string | null;
  token?: string;
  refreshToken?: string;
}

// IMessage and IReply are re-exported from the canonical model below (see end of file).

export type HistoryPreloadState =
  | 'idle'
  | 'loading'
  | 'partial'
  | 'done'
  | 'error';

export interface IRoom {
  id: string;
  name: string;
  jid: string;
  title: string;
  usersCnt: number;
  messages: IMessage[];
  isLoading: boolean;
  roomBg: string | null;

  /**
   * Seeded from the API's `lastMessage` (see createRoomFromApi) and kept
   * current by reactionsMiddleware; a preview for a room that has no loaded
   * messages yet.
   */
  lastMessage?: LastMessage;
  lastRoomMessage?: RoomLastMessage;
  icon?: string | null;
  composing?: boolean;
  composingList?: string[];
  lastViewedTimestamp?: number;
  /**
   * XEP-0333 read watermark per user: the id of the newest message each other
   * occupant has displayed. Session-only (never persisted). See readReceipts.ts.
   */
  lastDisplayedByUser?: Record<string, string>;
  unreadMessages?: number;
  /**
   * Unread count the server reported for this room in `GET /v1/chats/my`
   * (`unreadCount`) and when it was read (epoch ms). Only present on backends
   * that send it. The unread middleware uses it as a floor while the local
   * message list is too short to count from (history not loaded yet), ignores
   * it once the user has read past the API's last message, and it is cleared
   * when the room is opened. Never persisted: the next /chats/my re-seeds it.
   */
  apiUnreadCount?: number;
  apiUnreadSeededAt?: number;
  noMessages?: boolean;
  muted?: boolean;
  role?: string;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;

  // REST-side metadata populated by `/chats/my` hydration. Surfaced
  // in ChatProfileModal under Description / Chat type fields.
  description?: string;
  type?: string;
  e2ee?: boolean;

  roomMembers?: RoomMember[];
  members?: RoomMember[];

  // QoS / preload state
  historyPreloadState?: HistoryPreloadState;
  historyComplete?: boolean;
  unreadCapped?: boolean;

  // Last-message tracking (driven by newMessageMidlleware).
  lastMessageTimestamp?: number;
  unreadBaselineTimestamp?: number;
  messageStats?: {
    lastMessageTimestamp?: number;
    firstMessageTimestamp?: number;
  };
}

// RoomMember is re-exported from the canonical model below (see end of file).

export interface RoomLastMessage {
  name: string;
  body: string;
}

export interface UserType extends IMessage {
  id: any;
  user: any;
  timestamp: any;
  text: any;
}

export interface ConfigUser {
  email: string;
  password: string;
}

export interface User {
  walletAddress: string;

  description?: string;
  token: string;
  refreshToken: string;

  defaultWallet: {
    walletAddress: string;
  };
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  username?: string;
  profileImage?: string;
  emails?: [
    {
      loginType: string;
      email: string;
      verified: boolean;
      _id: string;
    },
  ];
  appId: string;
  xmppPassword: string;
  fileToken?: string;

  homeScreen?: string;
  registrationChannelType?: string;
  updatedAt?: string;
  authMethod?: string;
  resetPasswordExpires?: string;
  resetPasswordToken?: string;
  xmppUsername?: string;
  roles?: string[];
  tags?: string[];
  __v?: number;

  isProfileOpen?: boolean;
  isAssetsOpen?: boolean;
  isAgreeWithTerms?: boolean;
  isSuperAdmin?: any;
}

export interface XmppState {
  client: any;
  loading: boolean;
}

export interface HistoryQoSConfig {
  maxInFlightHistory?: number;
  softPauseAfterSendMs?: number;
  activeRoomBoostTtlMs?: number;
  activeSendBoostMs?: number;
  alwaysPrioritizeActiveRoom?: boolean;
  backgroundWhileCriticalSend?: boolean;
  preloadTopKRooms?: number;
  presenceFailureBackoffMs?: number;
  stagedPreloadEnabled?: boolean;
  stagedPreloadFirstPassSize?: number;
  stagedPreloadSecondPassSize?: number;
  stagedPreloadConcurrency?: number;
  /**
   * Messages the MUC service replays on every room join, sent as
   * `<history maxstanzas="N"/>`. Default 0: history comes from MAM only, so
   * joining many rooms no longer pulls up to the server default (20) per
   * room. Raise it only if a host relies on the join replay (a room without
   * MAM archiving).
   */
  joinHistoryStanzas?: number;
  /**
   * Rooms joined in parallel by the background join sweep that runs after
   * the room list is shown (active room first, then most recent activity).
   * Default 5.
   */
  joinConcurrency?: number;
}

export interface xmppSettingsInterface {
  devServer?: string;
  host?: string;
  conference?: string;
  disableLastRead?: boolean;
  xmppPingOnSendEnabled?: boolean;
  historyQoS?: HistoryQoSConfig;
  keepAliveInBackground?: boolean;
}

export interface InAppNotificationConfig {
  enabled?: boolean;
  showInContext?: boolean;
  maxNotifications?: number;
  duration?: number;
  position?: {
    horizontal?: 'left' | 'right' | 'center';
    vertical?: 'top' | 'bottom';
    offset?: {
      top?: number;
      bottom?: number;
      left?: number;
      right?: number;
    };
  };
  onClick?: (params: {
    roomJID: string;
    messageId: string;
    message: IMessage;
    roomName: string;
    senderName: string;
  }) => void | Promise<void>;
  customComponent?: React.ComponentType<{
    id: string;
    message: IMessage;
    roomName: string;
    senderName: string;
    roomJID: string;
    timestamp: number;
    onClose: () => void;
    onNavigateToMessage: (
      roomJID: string,
      messageId: string,
      message: IMessage,
      roomName: string,
      senderName: string
    ) => void;
    duration: number;
  }>;
}

export type ProviderBootstrapStatus =
  | 'idle'
  | 'running'
  | 'ready'
  | 'failed';

export interface FBConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export type PushTokenType = 'apns' | 'apns-voip' | 'fcm' | 'expo';

export interface PushTokenRegistration {
  token: string;
  tokenType?: PushTokenType;
  /**
   * Encrypted pushes: base64 of the device's X25519 public key
   * (`ensurePushKeyPair().publicKey`). The service then seals every chat
   * push for it; see README, "Encrypted pushes".
   */
  pushKey?: string;
}

export interface MessageBubble {
  backgroundMessage?: string;
  backgroundMessageUser?: string;
  colorUser?: string;
  color?: string;
}

export interface PartialRoomWithMandatoryKeys {
  jid: string;
  name?: string;
  title?: string;
  icon?: string;
  pinned?: boolean;
}

/**
 * A custom font to register at runtime via `expo-font`. On React Native a
 * font must be loaded before it can be referenced by name — there is no
 * web-style runtime `@font-face`. Each weight is typically its own file and
 * its own family name (RN does not synthesise weights reliably).
 *
 * `source` accepts what `Font.loadAsync` accepts: a remote URL string (e.g. a
 * hosted e-Ukraine `.ttf`), or a bundled asset via `require('./e-Ukraine.ttf')`.
 */
export interface RNFontSource {
  /** Family name used in text styles, e.g. "e-Ukraine" or "e-Ukraine-Medium". */
  family: string;
  /** Remote URL string or `require(...)` module for the font file. */
  source: string | number;
}

/**
 * Font configuration for the chat UI. When omitted, the component keeps the
 * platform's default system font, so existing integrations are unaffected.
 *
 * Provide `fonts` for the SDK to load via expo-font, then set `fontFamily` to
 * the family the chat should render in. If the host already loaded the font
 * itself (e.g. via `@expo-google-fonts/*` or its own `useFonts`), pass only
 * `fontFamily` and leave `fonts` empty.
 */
/**
 * Per-element font size / weight override.
 *
 * `fontWeight` is honoured even with a custom `fontFamily`: when
 * `weightFamilies` is configured, the chat maps the requested weight to the
 * matching family variant at render time (a single font file can't synthesise
 * 500/600 — only fake-bold ~700 — so the variant family is what actually
 * renders medium/semibold). Omit a field to keep the component default.
 */
export interface ChatTextStyle {
  /** Point size. */
  fontSize?: number;
  /** '400' | '500' | '600' | '700' | 'normal' | 'bold' | number. */
  fontWeight?: TextStyle['fontWeight'];
}

export interface TypographyConfig {
  /** Family applied across the chat UI. Must be loaded (via `fonts` or by the host). */
  fontFamily?: string;
  /**
   * Optional per-weight families. REQUIRED for `fontWeight` overrides to take
   * visible effect when a custom `fontFamily` is set — RN can't synthesise
   * intermediate weights from one font file, so each weight needs its own
   * loaded family (and a matching entry in `fonts`).
   */
  weightFamilies?: {
    regular?: string;
    medium?: string;
    semibold?: string;
    bold?: string;
  };
  /** Fonts for the SDK to load with expo-font before applying `fontFamily`. */
  fonts?: RNFontSource[];

  // ----- per-element size / weight overrides -----
  /** Message body text inside chat bubbles. Default 16. */
  messageText?: ChatTextStyle;
  /** Sender name shown above incoming messages. Default 14 / "500". */
  senderName?: ChatTextStyle;
  /** Room title in the chat header. Default 16 / "600". */
  headerTitle?: ChatTextStyle;
  /** Message composer: the input/placeholder text plus its layout sizing. */
  input?: ChatTextStyle & {
    /** Min height of the input box in px. Default 40. */
    minHeight?: number;
    /** Max height before the input scrolls in px. Default 120. */
    maxHeight?: number;
    /** Width & height of the round send button in px. Default 40. */
    sendButtonSize?: number;
  };
  /** Chat profile screen (opens when tapping the room name in the header). */
  profile?: {
    /** The "Chat Profile" bar title at the very top of the profile screen. Default ~system (small). */
    screenTitle?: ChatTextStyle;
    /** Big room-name title at the top of the profile screen. Default 24 / "400". */
    title?: ChatTextStyle;
    /** Member name rows. Default 16 / "600". */
    memberName?: ChatTextStyle;
  };
  /** Attach (photo/document picker) bottom sheet. */
  attachSheet?: {
    /** "Photos & Videos" section header. Default 17 / "700". */
    title?: ChatTextStyle;
    /** "View Library" link next to the section header. Default 15 / "500". */
    viewLibrary?: ChatTextStyle;
    /** Row labels ("Upload a File"). Default 16 / "500". */
    rowLabel?: ChatTextStyle;
    /** @deprecated Rows no longer render a hint line. */
    rowHint?: ChatTextStyle;
    /** @deprecated The sheet has no Cancel button — it closes by tapping
     * the backdrop, dragging it down, or the hardware back gesture. */
    cancelButton?: ChatTextStyle;
  };

  /**
   * Generic per-element font overrides addressed by key, applied via the
   * `getElementFont` helper as the highest-priority style layer. These target
   * smaller text elements that don't have a dedicated key above:
   *   - `headerSubtitle`      — the "N users" / typing line in the chat header
   *   - `inputText`           — the message composer input (overrides `input`)
   *   - `profileStatus`       — the "N members" line on the profile screen
   *   - `profileSectionLabel` — profile field labels ("Description", "Chat
   *                             type") and the member last-active line
   * When both this and a dedicated key target the same element, this wins.
   */
  elements?: Partial<
    Record<
      'headerSubtitle' | 'inputText' | 'profileStatus' | 'profileSectionLabel',
      ChatTextStyle
    >
  >;
}

export interface IConfig {
  // ----- identity / network -----
  appId?: string;
  e2ee?: {
    enabled: boolean;
  };
  baseUrl?: string;
  customAppToken?: string;
  projectName?: string;

  // ----- theming -----
  colors?: {
    primary: string;
    secondary: string;
    /** Tint for chrome icons (attach, mic/send, burger menu, edit banner,
     * scroll-to-bottom FAB). Falls back to `primary`, then `#0052CD`. */
    icon?: string;
    /** Color of the sender's name above incoming message bubbles.
     * Falls back to `primary`, then `#0052CD`. */
    senderName?: string;
    /** Background of initials avatars (message bubbles, chat header,
     * profile modals). When omitted, each user keeps their per-name
     * pastel color from the hash palette (current default). */
    avatar?: string;
    /** Text color of the day-separator pill ("Today", "June 8") in the
     * message list. Falls back to `primary`, then `#0052CD`. */
    dateLabel?: string;
    /** Background of the day-separator / system-message pill. */
    dateLabelBackground?: string;
  };
  /**
   * Dark theme. `true` switches every surface, text and accent to the dark
   * palette (DARK_THEME). Colours can be customised per entry through
   * `darkColors`; anything omitted keeps its dark default. In dark mode the
   * light-only knobs (`colors`, `messageColor`, `backgroundChat.color`) are
   * not applied — pass brand colours via `darkColors` instead.
   *
   *   config: { dark: true, darkColors: { primary: '#7C3AED', surface: '#111' } }
   *
   * `'system'` follows the device appearance (light/dark) automatically.
   */
  dark?: boolean | 'system';
  /** Per-entry overrides of the dark palette; see ChatThemeColors. */
  darkColors?: ChatThemeOverrides;
  /** Configurable font family / weights for the chat UI. See TypographyConfig. */
  typography?: TypographyConfig;
  messageColor?: {
    backgroundMessage: string;
    backgroundMessageUser: string;
    colorUser: string;
    color: string;
  };
  backgroundChat?: {
    color?: string;
    image?: string | ImageSourcePropType;
  };
  bubleMessage?: MessageBubble;
  headerLogo?: string | React.ReactElement;

  // ----- header / nav -----
  /**
   * Sizing for BOTH headers (the in-chat header and the full-screen modal
   * headers like Chat Profile), kept in sync so they render at the same
   * visible height.
   */
  headerLayout?: {
    /**
     * Height in px of the header bar (the band below the status bar).
     * Default 64. Acts as a floor too: values at or below the default are
     * ignored so a too-small number can't collapse the bar — only a larger
     * value takes effect.
     */
    height?: number;
    /**
     * Extend the header cards (room list + chat) under the status bar:
     * each pads its top by the safe-area inset and paints it white, so
     * the card and the status-bar band are one surface. Use this instead
     * of wrapping `<Chat>` in a top-edge SafeAreaView: a host-side white
     * band above the card shows a hairline seam where the card's
     * shadow/elevation starts. Off by default (hosts that already pad the
     * top keep their layout).
     */
    safeAreaTop?: boolean;
  };
  disableHeader?: boolean;
  disableMedia?: boolean;
  /**
   * Limits for files picked in the composer. One message carries up to
   * `maxFiles` files (hard ceiling 10, the default); `maxSizeMB` lowers the
   * per-file cap below the built-in 50 MB upload limit.
   */
  attachments?: {
    maxFiles?: number;
    maxSizeMB?: number;
  };
  /**
   * Enable in-chat voice-message recording. **Opt-in — off by default.**
   * When `true`, an idle input (no text, no attachments) shows a
   * microphone in the send-button slot; tap → start recording → stop &
   * send. iOS apps need `NSMicrophoneUsageDescription` in Info.plist
   * (add via `expo-audio`'s plugin block in `app.json`). Receiving voice
   * messages from other clients (incl. legacy web `.bin` voicemails) is
   * independent of this flag — incoming audio plays regardless.
   */
  enableAudio?: boolean;
  chatHeaderBurgerMenu?: boolean;
  // Hide the burger icon entirely (the icon that opens the chatHeader-
  // BurgerMenu dropdown). `chatHeaderBurgerMenu` controls dropdown
  // visibility only — set this flag when you want neither the icon nor
  // the dropdown to render (e.g. patient-facing apps with a single room).
  disableChatHeaderBurgerMenuIcon?: boolean;
  // ----- granular gates inside the user-profile modal (chat info →
  //       tap a member). Use these to keep the profile section visible
  //       but hide individual actions that aren't appropriate for the
  //       embedding app (e.g. patient-facing apps that don't allow
  //       direct messaging between patients).
  disableMemberProfileActions?: boolean; // hides the whole action block
  hideMemberSendMessageAction?: boolean; // hides only "Message"
  hideMemberCopyIdAction?: boolean;      // hides only "Copy User Id"
  chatHeaderAdditional?: { enabled: boolean; element: any };
  headerMenu?: (() => void) | boolean;
  headerChatMenu?: () => void;
  chatHeaderSettings?: {
    hide?: boolean;
    disableCreate?: boolean;
    disableMenu?: boolean;
    hideSearch?: boolean;
  };

  // ----- auth -----
  googleLogin?: {
    enabled: boolean;
    firebaseConfig: FBConfig;
  };
  // Legacy: exchanges a client JWT via /v1/users/client. Prefer userLogin
  // or customLogin for new integrations.
  jwtLogin?: {
    token: string;
    enabled: boolean;
    handleBadlogin?: React.ReactElement;
  };
  userLogin?: {
    enabled: boolean;
    user: User | null;
  };
  // Preferred embedded integration: provide the final Ethora user/session
  // from your own backend or app auth flow.
  customLogin?: {
    enabled: boolean;
    loginFunction: () => Promise<User | null>;
  };
  defaultLogin?: boolean;
  logout?: {
    enabled: boolean;
    label?: string;
    confirm?:
      | boolean
      | {
          title?: string;
          message?: string;
          confirmText?: string;
          cancelText?: string;
        };
    onBeforeLogout?: () => Promise<boolean | void> | boolean | void;
    onAfterLogout?: () => Promise<void> | void;
  };
  refreshTokens?: {
    enabled: boolean;
    /**
     * Host-owned rotation. When set, the SDK calls this INSTEAD of
     * `/users/login/refresh` — always, including during bootstrap — and
     * never rotates the Ethora refresh token itself. Serialised through
     * the same lock as the built-in path.
     *
     * Return `refreshToken` whenever the host's flow actually rotates an
     * Ethora refresh token: the backend now treats a re-presented one as
     * theft, so omitting it leaves a burned token in storage that ends
     * the session the next time it is used. It stays optional because
     * some hosts re-mint an access token from a different authority
     * (SuperTokens, an owner-session endpoint) and hold no Ethora
     * refresh token at all.
     */
    refreshFunction?: () => Promise<{
      accessToken: string;
      refreshToken?: string;
      fileToken?: string;
      xmppPassword?: string;
    } | null>;
  };

  // ----- bootstrap -----
  initBeforeLoad?: boolean;
  initBeforeLoadAuth?: {
    myEndpoint?: string;
  };
  clearStoreBeforeInit?: boolean;
  newArch?: boolean;
  useStoreConsoleEnabled?: boolean;

  // ----- xmpp / QoS -----
  xmppSettings?: xmppSettingsInterface;
  disableLastRead?: boolean;
  /**
   * Stops this client from sending receipts: both the XEP-0184 delivery
   * receipt and the XEP-0333 read marker, so other members see neither
   * "delivered" nor "seen" for what this reader gets. Default false.
   */
  disableReadReceipts?: boolean;
  historyQoS?: HistoryQoSConfig;
  /**
   * Background history preload for the room list.
   * - `'staged'` (default): the `topRooms` most recently active rooms are
   *   preloaded (a one-message preview pass for rooms the API gave no
   *   `lastMessage` for, then a full page), `concurrency` at a time; every
   *   other room loads when the user opens it.
   * - `'all'`: preload every room (for accounts with few rooms).
   * - `'off'`: no background preload, rooms load when opened.
   * A room the user opens jumps the queue. Falls back to the older
   * `historyQoS.preloadTopKRooms` / `stagedPreloadConcurrency` when the
   * matching field is not set; the new object wins when set.
   */
  historyPreload?: {
    mode?: 'staged' | 'all' | 'off';
    /** Rooms (by recent activity) the background sweep covers. Default 8. */
    topRooms?: number;
    /** Rooms loaded in parallel by the sweep. Default 3. */
    concurrency?: number;
  };
  /**
   * Route for looking up one unknown sender. `'auto'` (default) tries
   * `GET /v1/apps/users/<xmppUsername>` and, when the backend does not accept
   * the user token there (400/401, or a missing route), remembers that for 10
   * minutes and uses `GET /v2/chats/users?xmppUsername=` instead, probing v1
   * again after that. `'v1'` / `'v2'` pin one route with no fallback.
   */
  userLookupRoute?: 'auto' | 'v1' | 'v2';
  /**
   * Who may push `ethora-event` headlines (`urn:ethora:events:1`,
   * user-profile-updated / chat-meta-updated). Default (unset or empty): any
   * bare JID without a resource on the account's own XMPP domain, which is
   * how the server sends them (from its admin account); room occupants,
   * other users and other domains are never trusted. Set it to pin the exact
   * sender(s), as full bare JIDs (`admin@xmpp.example.com`) or local parts
   * (`admin`).
   */
  trustedEventSenders?: string[];

  // ----- room list -----
  disableRooms?: boolean;
  disableRoomMenu?: boolean;
  forceSetRoom?: boolean;
  defaultRooms?: string[] | ConfigRoom[];
  setRoomJidInPath?: boolean; // web-only semantics; no-op on RN
  customRooms?: {
    rooms: PartialRoomWithMandatoryKeys[];
    disableGetRooms?: boolean;
    singleRoom: boolean;
  };
  enableRoomsRetry?: { enabled: boolean; helperText: string };
  disableNewChatButton?: boolean;
  disableRoomConfig?: boolean;
  disableChatInfo?: {
    disableHeader?: boolean;
    disableDescription?: boolean;
    disableType?: boolean;
    disableMembers?: boolean;
    hideMembers?: boolean;
    disableChatHeaderMenu?: boolean;
    disableRoomMenu?: boolean;
    /**
     * Disables uploading / removing the chat icon from the chat-info
     * modal. The avatar stays rendered (initials / current icon) but
     * the press-to-pick / remove affordances are gone — so the room
     * icon becomes read-only regardless of the user's role.
     */
    disableIconEdit?: boolean;
    /**
     * Disables the tap on a member row in the chat-info member list —
     * the popup that would show user-profile + per-member actions
     * (message / copy-id) never opens. `disableMemberProfileActions`
     * only hid the action BLOCK inside that popup; the popup itself
     * still opened on tap. Set this when no per-member interaction is
     * appropriate (e.g. patient-facing apps). Customer-reported #16.
     */
    disableMemberTap?: boolean;
  };
  qrUrl?: string;

  // ----- styling -----
  roomListStyles?: ViewStyle;
  chatRoomStyles?: ViewStyle;

  keyboardVerticalOffset?: number;
  // Opt OUT of the built-in keyboard handling. By default <Chat> mounts
  // its own react-native-keyboard-controller KeyboardProvider +
  // KeyboardAvoidingView (behavior="padding"). If the HOST app already
  // wraps <Chat> in its own KeyboardProvider / KeyboardAvoidingView, the
  // built-in one becomes a SECOND avoider over the same tree — two of them
  // animating padding on keyboard open is the Android flicker in bug #6.
  // Set this so the component renders a plain View instead and drops its
  // KeyboardProvider, leaving the host to own keyboard handling outright.
  disableKeyboardAvoidingView?: boolean;
  // Built-in keyboard strategy: instead of the default KeyboardAvoidingView
  // (which adds bottom padding to the WHOLE chat tree — the message list
  // reflows on keyboard open, the Android "messages jump/flash" in bug #6),
  // wrap ONLY the input dock in a react-native-keyboard-controller
  // KeyboardStickyView so just the input tracks the keyboard and the list
  // is never resized. Best for edge-to-edge Android hosts (where the OS
  // doesn't also resize the window). Ignored when
  // `disableKeyboardAvoidingView` is set. Needs on-device tuning of any
  // `keyboardVerticalOffset`.
  keyboardStickyInput?: boolean;
  // Bottom padding applied to the input dock (the composer's outer
  // wrapper), on both iOS and Android. When a number is provided (0 is
  // allowed) it is used verbatim on both platforms, overriding the
  // built-in default below.
  //
  // Left unset, the default is:
  //  - 0 when `disableKeyboardAvoidingView` is set, since the host owns
  //    layout entirely and typically already places the chat above its
  //    own chrome (e.g. a tab bar) - the built-in padding would just add
  //    an extra gap between the composer and that chrome.
  //  - otherwise unchanged: the iOS safe-area bottom inset, or a fixed
  //    12dp gap on Android (`ANDROID_INPUT_DOCK_GAP`).
  // Customer-reported #44.
  inputDockPaddingBottom?: number;
  // The message list's FlatList uses keyboardDismissMode="interactive" by
  // default, so a drag can be used to pull the keyboard closed. Because
  // the list is `inverted`, an ordinary scroll gesture through history can
  // also be read as a dismiss drag, closing the keyboard mid-scroll. Set
  // this to keep the keyboard open regardless of how the list is scrolled
  // — dismissal then only happens when the user deliberately closes it
  // (tapping outside, back button, etc). Customer-reported #36.
  keepKeyboardOpenOnScroll?: boolean;

  // ----- interactions / messages -----
  disableInteractions?: boolean;
  disableReactions?: boolean;
  /** Hide "Reply" in the long-press menu (threads still open from an
   * existing thread pill or quote). */
  disableReplies?: boolean;
  reactions?: {
    enabled?: boolean;
    quickReactions?: string[];
    picker?: boolean;
  };
  disableProfilesInteractions?: boolean;
  disableUserCount?: boolean;
  /**
   * Opt-in message search (OFF by default). Set to `true` to show the
   * "Search messages" button in the chat header and the chat profile and the
   * search screen behind it. Requires `appId`, since the archive it queries
   * is scoped by app. Without this flag there is no search UI and no search
   * request.
   */
  enableMessageSearch?: boolean;
  /**
   * Opt-in backend features. Each flag turns on client code that calls a route
   * not every backend deployment serves yet, so the default keeps the control
   * hidden rather than showing an action that fails.
   */
  features?: {
    /**
     * Blocking other users (POST/DELETE/GET /v1/chats/blocked): "Block user" on
     * profiles, hidden private chats and messages of blocked users, and the
     * Blocked users screen in Settings. Default false. `disableUserBlock` still
     * hides it when this is true.
     */
    userBlock?: boolean;
    /**
     * Reporting a chat (POST /v1/chats/reports/:chatName): "Report" in the chat
     * header menu, the chat profile and the room-list swipe actions. Default
     * false. Blocking still notifies the moderators without it.
     */
    report?: boolean;
  };
  /** Hide blocking outright, even with `features.userBlock`. */
  disableUserBlock?: boolean;
  /**
   * @deprecated Search is off unless `enableMessageSearch` is set. Kept as a
   * hard off: when `true` message search stays disabled even if
   * `enableMessageSearch` is set.
   */
  disableMessageSearch?: boolean;
  /**
   * Hide the "Discover chats" entry of the room list menu (and its stand-alone
   * button when the host overrides the menu): the directory of the app's
   * public chats (GET /v1/chats/public).
   */
  disablePublicChatsDirectory?: boolean;
  /** No Report / Leave behind a room-list row swiped to the left. */
  disableRoomSwipeActions?: boolean;
  disableSentLogic?: boolean;
  disableTypingIndicator?: boolean;
  // Hide the full-screen "Connection error" overlay (the dark modal with
  // a Retry button shown when bootstrap/connect fails). For patient-facing
  // / kiosk apps where a full-screen error reads as a crash, set this and
  // surface connection state your own way (or let it recover silently —
  // reconnect + re-join now happen automatically). A subtle inline
  // "Connection lost. Retrying…" banner is shown instead.
  disableConnectionErrorOverlay?: boolean;
  // disableChatInfo already declared above (line ~338) — granular gates
  // (disableHeader / disableDescription / disableType / hideMembers /
  // disableMembers / disableChatHeaderMenu). Don't redeclare here.
  botMessageAutoScroll?: boolean;
  blockMessageSendingWhenProcessing?:
    | boolean
    | {
        enabled: boolean;
        timeout?: number;
        onTimeout?: (roomJID: string) => void;
      };
  messageTextFilter?: {
    enabled: boolean;
    filterFunction: (text: string) => string;
  };
  secondarySendButton?: {
    enabled: boolean;
    messageEdit: string;
    buttonText?: string;
    label?: React.ReactNode;
    buttonStyles?: ViewStyle;
    hideInputSendButton?: boolean;
    overwriteEnterClick?: true;
  };
  customTypingIndicator?: {
    enabled: boolean;
    text?: string | ((usersTyping: string[]) => string);
    position?: 'bottom' | 'top' | 'overlay' | 'floating';
    styles?: ViewStyle;
    customComponent?: React.ComponentType<{
      usersTyping: string[];
      text: string;
      isVisible: boolean;
    }>;
  };
  whitelistSystemMessage?: string[];
  customSystemMessage?: React.ComponentType<MessageProps>;

  // ----- translations -----
  translates?: {
    enabled: boolean;
    translations?: Iso639_1Codes;
    /**
     * 'auto' shows the translation inline automatically. 'manual' shows a
     * "Translate" link the reader taps (LinkedIn-style), then renders the
     * result inline with a "Show original" toggle. Default 'auto'.
     *
     * Neither mode calls any translation service, both only ever display
     * `message.translations`, whatever arrived attached to the stanza (see
     * `readerLocale` below for how a message gets translated in the first
     * place). This is purely a display choice: show it immediately, or let
     * the reader ask for it.
     */
    mode?: 'auto' | 'manual';
    /**
     * Pins `mode` as fixed host policy. When true, the language-selector
     * modal's auto/manual switcher does not render at all, and the reader
     * has no way to override `mode`, it's always whatever the host set.
     * Defaults to false: the reader can flip between auto and manual
     * themselves via the switcher, which then wins over `mode` (the host's
     * declared default, used until the reader touches it).
     */
    forceType?: boolean;
    /**
     * Reader's full locale (BCP-47, e.g. "fr-CA"). Falls back to
     * `config.i18n.locale`. The region is passed through to `onTranslate` so
     * the service can distinguish fr-CA vs fr-FR; the Translate button
     * visibility comparison ignores the region (en-US vs en-CA => no button).
     *
     * This is also how a host drives the reader's language from OUTSIDE the
     * chat component: set it (e.g. from your own app's language switcher)
     * and pass the updated config down as a normal prop.
     */
    readerLocale?: string;
    /**
     * Shows/hides the globe-icon language picker in the chat header.
     * Defaults to true whenever `enabled` is true. Set to false when the
     * host manages the reader's language itself (via `readerLocale`) and
     * an in-chat picker would just be a second, redundant control.
     */
    showLanguageSelector?: boolean;
    /**
     * Shows/hides the list of selectable languages INSIDE the picker
     * (English/Espanol/...). Defaults to true. Set to false to keep only
     * the enable/disable-translates toggle.
     */
    showLanguageList?: boolean;
    /**
     * Shows a small "Machine translation · may contain errors" line under
     * every translated message (auto mode: under the translated text; manual
     * mode: between the translation and "Show original"), in the reader's
     * interface language. Defaults to true; set to false to hide it. The
     * text can be overridden per language through `i18n.strings` under the
     * key `translation.machineNotice`.
     */
    showMachineTranslationNotice?: boolean;
    /**
     * The languages the install can translate into: pass the
     * `translateLanguages` field of `GET /v1/apps/get-config` as-is
     * (e.g. ["en-CA", "fr-CA", "es-US"]). It drives every chat-language
     * list (the globe picker, the profile's Language tab, Settings), and
     * the interface-language list narrowed to the languages the component
     * has captions for. An empty array means the install has no
     * translation server: the language lists and the globe picker are
     * hidden. Omitted, the built-in list (en-CA, es-US, fr-CA) is offered.
     */
    languages?: string[];
    /**
     * Host-provided translation function. When set, the manual Translate
     * action calls this, wire it to your own service, instead of reading
     * `message.translations`. Optional; omit to use only what already
     * arrived over XMPP.
     */
    onTranslate?: (
      text: string,
      ctx: { sourceLocale?: string; targetLocale: string; message: IMessage }
    ) => Promise<string>;
    /**
     * Host predicate deciding whether to show the Translate action for a
     * given message. When omitted, the component compares base languages
     * (message source vs reader, region ignored) and shows the action when
     * they differ.
     */
    showTranslateForMessage?: (message: IMessage) => boolean;
  };
  /**
   * Static UI i18n (interface captions like "Search...", "Type message").
   * `locale` is a BCP-47 tag the host passes from the device/user (e.g. "en",
   * "fr-CA", "es-US"); captions resolve to its base language. `strings`
   * overrides or extends any built-in caption by key (see src/i18n/strings.ts).
   * Built-in languages: en, fr, es, pt, ht, zh. Independent from `translates`
   * (dynamic per-message translation).
   */
  i18n?: {
    locale?: string;
    strings?: Record<string, string>;
  };
  enableTranslates?: boolean;

  // ----- notifications -----
  inAppNotifications?: InAppNotificationConfig;
  pushNotifications?: {
    enabled?: boolean;
    /**
     * Base URL of the push subscription service, including the version
     * segment (e.g. "https://push.chat.ethora.com/api/v1"). Set this for
     * self-hosted or enterprise deployments; omit to use Ethora's.
     */
    apiUrl?: string;
    iconPath?: string;
    badgePath?: string;
    /** @deprecated Never called. Hand the tapped notification's data to `handlePushPayload`; the SDK opens the room itself. */
    onClick?: (params: {
      roomJID?: string;
      messageId?: string;
      data?: Record<string, any>;
      notification?: { title?: string; body?: string };
    }) => void | Promise<void>;
    /** @deprecated Never called; see `onClick`. */
    onNotificationPress?: (data: any) => void;
    /**
     * Keep the app icon badge in step with the unread total while the app
     * is in the foreground (0 once everything is read). The backend sets
     * the badge only with a push, so without this an opened app keeps the
     * last push's count. Needs expo-notifications. Default true; set false
     * when the host manages the badge itself.
     */
    syncAppBadge?: boolean;
    getPushTokens?: () => Promise<
      PushTokenRegistration[] | PushTokenRegistration | null | undefined
    >;
    firebaseConfig?: FBConfig;
  };

  /** Settings screen switches. */
  settings?: {
    /** Hide the Light / Dark / System appearance picker (host locks the theme via `dark`). */
    hideAppearance?: boolean;
    /** Hide the push-notifications toggle. */
    hidePushToggle?: boolean;
    /**
     * A "Language" card with two pickers, off by default: the interface
     * language (the backend's `user.appLanguage`) and the language messages
     * are translated into (`user.chatLanguage`). A choice is applied at
     * once, kept on the device, and written to the profile with
     * `PUT /v1/users`, one field per request; the profile's values are
     * applied when a session starts. Translation itself is the server's,
     * per the reader's chat language - so `translates.enabled` is what
     * shows the result. Options default to `translates.languages` (the
     * install's get-config list), else the built-in list (en-CA, es-US,
     * fr-CA); pass BCP-47 tags to offer others.
     */
    languages?: {
      enabled: boolean;
      appLanguages?: string[];
      chatLanguages?: string[];
    };
    /**
     * A "Change password" screen, off by default: the current password and
     * the new one, sent to `PUT /v2/users/me/password`.
     */
    changePassword?: boolean;
  };

  // ----- event hooks -----
  eventHandlers?: {
    /**
     * Fired when the user picks an appearance in Settings (and once on
     * mount with the persisted choice). `isDark` is the resolved value
     * for 'system'. Hosts use it to sync their own chrome (status bar).
     */
    onThemeChange?: (preference: 'light' | 'dark' | 'system', isDark: boolean) => void;
    /**
     * Fired when the user toggles push notifications in Settings. The SDK
     * itself stops delivering: off releases every device-token
     * registration on the backend (tokens are kept), on registers them
     * again. A host that also owns native push should mirror the choice.
     */
    onPushNotificationsToggle?: (enabled: boolean) => void | Promise<void>;
    onMessageSent?: (event: {
      message: string;
      roomJID: string;
      user: any;
      messageType: 'text' | 'media';
      metadata?: any;
    }) => void | Promise<void>;
    onMessageFailed?: (event: {
      message: string;
      roomJID: string;
      error: Error;
      messageType: 'text' | 'media';
    }) => void;
    onMessageEdited?: (event: {
      messageId: string;
      newMessage: string;
      roomJID: string;
      user: any;
    }) => void;
    onMessageRetry?: (event: {
      messageId: string;
      roomJID: string;
      messageType: 'text' | 'media';
    }) => void;
  };

  // ----- audio / video calls -----
  /**
   * Audio and video calls: 1:1 chats over our own WebRTC peer to peer (the
   * server decides per call, with a LiveKit fallback), members-only group
   * chats over LiveKit. Off unless `enabled` is explicitly `true`. Requires
   * the native peer dependencies
   * `@livekit/react-native` and `@livekit/react-native-webrtc`, plus
   * microphone/camera permissions and the background audio modes listed
   * in the README. Expo Go cannot run these, the host app needs a dev
   * build or a prebuilt binary.
   */
  videoCalls?: VideoCallsConfig;

  // ----- scheduled calls -----
  /**
   * Scheduled calls and their deep links. The schedule action, the invite
   * cards and the join flow follow `videoCalls.enabled`; this only tells the
   * SDK which links open the app. See README, "Scheduled calls and deep links".
   */
  scheduledCalls?: ScheduledCallsConfig;
}

export interface ScheduledCallsConfig {
  /**
   * Scheduling and the Join button. On whenever `videoCalls.enabled` is on;
   * `false` hides the Schedule a call action and the Join buttons (an invite
   * already in a room stays readable).
   */
  enabled?: boolean;
  /**
   * Called when a scheduled call opened from a link or a reminder could not
   * be opened (the pre-join screen shows the matching message either way).
   */
  onOpenError?: (error: {
    slug: string;
    reason: 'not-found' | 'not-a-member' | 'cancelled' | 'network';
  }) => void;
  /**
   * Hosts whose `https://<host>/call/<slug>` links open this app, in
   * addition to the hosted web app (`app.chat.ethora.com`). Use the web
   * domain of your Ethora app when it has its own.
   */
  hosts?: string[];
  /**
   * The app's own URL schemes, without `://`. `<scheme>://call/<slug>` opens
   * a scheduled call. Unset: any custom scheme is accepted.
   */
  schemes?: string[];
}

/**
 * Override the icons used by the in-call control bar and the incoming-call
 * ring screen. Each value is any React node. When omitted, the chat's
 * built-in icon is used. The mic/camera/screen-share toggles take separate
 * on/off icons so the host can express active vs muted however they like.
 */
export interface VideoCallIcons {
  micOn?: React.ReactNode;
  micOff?: React.ReactNode;
  cameraOn?: React.ReactNode;
  cameraOff?: React.ReactNode;
  screenShareOn?: React.ReactNode;
  screenShareOff?: React.ReactNode;
  hangup?: React.ReactNode;
  accept?: React.ReactNode;
  decline?: React.ReactNode;
}

export interface VideoCallsConfig {
  enabled: boolean;
  livekitUrl: string;
  /**
   * Room types that can start and receive calls. Defaults to
   * `['private', 'group']`: 1:1 chats plus members-only group chats (group
   * calls always run over LiveKit and need a backend that accepts them; on an
   * older backend the call fails with an error). Pass `['private']` to keep
   * calls 1:1 only. The 1:1 transport (own WebRTC peer to peer, or LiveKit) is
   * chosen by the server per call, not by this config.
   */
  allowedRoomTypes?: Array<'private' | 'group'>;
  /**
   * Show the audio-only call button next to the video-call button. Off by
   * default: it's a separate opt-in feature. An audio call uses the same
   * call backend as video (no server changes needed); the client just
   * starts the session with `kind: 'audio'` so no camera track is
   * published, and the callee learns the kind from the direct
   * `call-invite` signal. Requires `enabled` and a `livekitUrl` like
   * video calls.
   */
  enableAudioCalls?: boolean;
  /** Start a video call with the camera already on. Default true. */
  startWithCameraOn?: boolean;
  /** Start a call with the microphone already on. Default true. */
  startWithMicOn?: boolean;
  /**
   * Show the screen-share control. Default false on React Native: screen
   * capture needs a foreground service on Android and a Broadcast Upload
   * Extension on iOS, neither of which the SDK can add to a host app.
   */
  showScreenShare?: boolean;
  /** Custom icons for the call control bar / ring screen. */
  icons?: VideoCallIcons;
  /**
   * The system "call in progress" surface outside the app, typically an
   * Android ongoing-call notification (a foreground service, which Android
   * also needs to keep the microphone and camera alive in the background).
   * Native code, so the host supplies it; the SDK drives it from the call
   * state and handles its buttons. On iOS the same role is played by
   * CallKit (`react-native-callkeep`), which the SDK uses on its own.
   */
  ongoingCallNotification?: OngoingCallNotification;
}

/** What the ongoing-call notification should show. Sent on every change. */
export interface OngoingCallNotificationState {
  callId: string;
  /** The peer's display name. */
  title: string;
  /** Localized second line, e.g. "Ongoing video call" or "Connecting...". */
  text: string;
  kind: 'audio' | 'video';
  /** Epoch ms the call connected, for a running timer; null before. */
  connectedAt: number | null;
  micOn: boolean;
  cameraOn: boolean;
  /** Localized button labels. */
  labels: {
    hangUp: string;
    mute: string;
    unmute: string;
    cameraOn: string;
    cameraOff: string;
  };
}

export type OngoingCallNotificationAction =
  | 'hangUp'
  | 'toggleMic'
  | 'toggleCamera'
  /** The notification itself was tapped and brought the app forward. */
  | 'open';

export interface OngoingCallNotification {
  /** Create the notification, or update it if it is already shown. */
  show: (state: OngoingCallNotificationState) => void;
  hide: () => void;
  /** Returns the unsubscribe function. */
  addActionListener: (
    listener: (action: OngoingCallNotificationAction) => void
  ) => () => void;
}

interface ConfigRoom {
  jid: string;
  pinned: boolean;
  /** Whether a user may leave this configured app-level room. */
  removable?: boolean;
  _id?: string;
}

export interface StorageUser {
  appId: string;
  company: any[];
  firstName: string;
  homeScreen: string;

  lastName: string;
  referrerId: string;
  refreshToken: string;
  token: string;
  walletAddress: string;
  xmppPassword: string;
  _id: string;

  isAgreeWithTerms?: boolean;
  isAllowedNewAppCreate?: boolean;
  isAssetsOpen?: boolean;
  isProfileOpen?: boolean;
}

export interface MessageProps {
  message: IMessage;
  isUser: boolean;
  isReply: boolean;
}

export interface MediaMessageType {}

export interface DeleteModal {
  isDeleteModal: boolean;
  roomJid?: string;
  messageId?: string;
}

export interface EditAction {
  isEdit: boolean;
  roomJid?: string;
  messageId?: string;
  text?: string;
}

export type ModalType = (typeof MODAL_TYPES)[keyof typeof MODAL_TYPES];

export interface ModalFile {
  fileName: string;
  fileURL: string;
  mimetype: string;
  originalName?: string;
  duration?: number | string;
  waveForm?: string;
  /**
   * The other files of the album this one was opened from, this one
   * included, in order. With `index` it lets the viewer page through them.
   */
  siblings?: ModalFile[];
  /** Position of this file in `siblings`. */
  index?: number;
  /** The message the file came from, for the viewer's Reply and Delete. */
  source?: ModalFileSource;
  /** Poster frame of a video, for grids that show it before it plays. */
  previewURL?: string;
}

export interface ModalFileSource {
  messageId: string;
  roomJid: string;
  /** Sent by the signed-in user: the viewer offers Delete. */
  own?: boolean;
  /** The thread the viewer's Reply opens; absent where replies are off. */
  replyTo?: { id: string; chatJID: string };
  senderName?: string;
  /** When it was sent, ms since epoch. */
  timestamp?: number;
}

// Re-export so middleware/hooks that historically import from `types`
// keep working without reaching into `types/models/...`.
export type { ReactionAction } from './models/action.model';
export type { Iso639_1Codes } from './models/language.model';
export type {
  IMessage,
  IReply,
  LastMessage,
  ReactionMessage,
  IMentionSpan,
} from './models/message.model';
export type { IAttachment } from './models/attachment.model';
export type { RoomMember, ApiRoom, ChatAccessOption } from './models/room.model';
export type { MediaFile } from './models/media.model';
export type { TranslationObject } from '../helpers/transformTranslatations';

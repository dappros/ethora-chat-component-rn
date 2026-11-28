# Community demo (mock data)

Native community section for a recorded demo: feed with filters (all / country / following),
post screen with comments and reactions, post creation (text, photo, optional location) with
premoderation (`pending` / `approved` / `rejected`), events with a city filter and one-tap
registration, a combined inbox (chat rows plus system notifications) and an activity screen.

Everything runs on the local layer in `src/community/store.ts`; entity shapes live in
`src/community/types.ts` (Post, Comment, Reaction, Follow, CommunityEvent, Registration,
SystemNotification) and mirror what a REST API would return.

```bash
# demo instead of the chat testbed; Expo inlines env at bundle time, so use --clear
EXPO_PUBLIC_COMMUNITY_DEMO=1 npx expo start --dev-client --clear

# same, plus the scripted walkthrough used for the recording (src/community/autoplay.ts)
EXPO_PUBLIC_COMMUNITY_DEMO=1 EXPO_PUBLIC_COMMUNITY_AUTOPLAY=1 npx expo start --dev-client --clear
```

Without the flags the app boots the usual chat testbed. The inbox in the demo uses mock chat
rows; in a real integration the system-notification rows would be merged into the chat
component's room list.

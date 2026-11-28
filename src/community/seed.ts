import type {
  ChatThread,
  Comment,
  CommunityEvent,
  CommunityState,
  CommunityUser,
  Follow,
  Post,
  Reaction,
  Registration,
  SystemNotification,
} from './types';

export const COUNTRIES: { code: string; name: string }[] = [
  { code: 'CZ', name: 'Czechia' },
  { code: 'DE', name: 'Germany' },
  { code: 'PL', name: 'Poland' },
  { code: 'SK', name: 'Slovakia' },
  { code: 'AT', name: 'Austria' },
];

export const countryName = (code: string): string =>
  COUNTRIES.find((c) => c.code === code)?.name ?? code;

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const iso = (t: number) => new Date(t).toISOString();

const zeroReactions = { like: 0, love: 0, fire: 0 };

/**
 * Builds the mock dataset. Timestamps are relative to `now` so the demo
 * always reads as fresh ("12 min ago", "in 5 days").
 */
export function buildSeed(now: number = Date.now()): CommunityState {
  const u = (
    id: string,
    displayName: string,
    country: string,
    city?: string,
    isOfficial?: boolean
  ): CommunityUser => ({ id, displayName, country, city, isOfficial });

  const me = u('u_me', 'Jakub Král', 'CZ', 'Prague');
  const team = u('u_team', 'Community Team', 'CZ', 'Mladá Boleslav', true);
  const tomas = u('u_tomas', 'Tomáš Beneš', 'CZ', 'Brno');
  const lena = u('u_lena', 'Lena Fischer', 'DE', 'Berlin');
  const marta = u('u_marta', 'Marta Kowalska', 'PL', 'Warsaw');
  const eva = u('u_eva', 'Eva Horváthová', 'SK', 'Bratislava');
  const petr = u('u_petr', 'Petr Dvořák', 'CZ', 'Prague');
  const anna = u('u_anna', 'Anna Weber', 'DE', 'Munich');

  const users = Object.fromEntries(
    [me, team, tomas, lena, marta, eva, petr, anna].map((x) => [x.id, x])
  );

  const post = (p: Partial<Post> & Pick<Post, 'id' | 'authorId' | 'body'>): Post => {
    const author = users[p.authorId];
    return {
      author,
      media: [],
      location: null,
      country: author.country,
      createdAt: iso(now),
      status: 'approved',
      commentCount: 0,
      reactionCounts: { ...zeroReactions },
      ...p,
    };
  };

  const media = (id: string, scene: Post['media'][number]['scene']) => [
    { id, type: 'image' as const, scene, width: 1600, height: 1000 },
  ];

  const posts: Post[] = [
    post({
      id: 'p_official_1',
      authorId: 'u_team',
      body: 'Meetup season is open. Five cities, one weekend each, and a limited number of seats. Pick your city in the Events tab and register in one tap.',
      media: media('m1', 'alpine'),
      createdAt: iso(now - 35 * MIN),
      isOfficial: true,
      pinned: true,
      commentCount: 2,
      reactionCounts: { like: 48, love: 21, fire: 9 },
    }),
    post({
      id: 'p_tomas_1',
      authorId: 'u_tomas',
      body: 'Sunrise run through the Moravian Karst. 312 km on one charge with the heater on all the way. Not bad for November.',
      media: media('m2', 'dusk-road'),
      location: { label: 'Moravian Karst, CZ', latitude: 49.37, longitude: 16.73 },
      createdAt: iso(now - 2 * HOUR),
      commentCount: 3,
      reactionCounts: { like: 24, love: 11, fire: 6 },
    }),
    post({
      id: 'p_lena_1',
      authorId: 'u_lena',
      body: 'Rest area near Leipzig: seven free chargers, nobody queuing at 8 pm. Worth knowing for the Prague to Berlin route.',
      media: media('m3', 'forest-charge'),
      location: { label: 'A9 rest area, Leipzig', latitude: 51.34, longitude: 12.37 },
      createdAt: iso(now - 5 * HOUR),
      commentCount: 1,
      reactionCounts: { like: 17, love: 4, fire: 2 },
    }),
    post({
      id: 'p_marta_1',
      authorId: 'u_marta',
      body: 'Winter tyres on, roof box off. Has anyone measured the real range difference between the two set-ups? I am seeing roughly 8% here.',
      createdAt: iso(now - 9 * HOUR),
      commentCount: 2,
      reactionCounts: { like: 9, love: 0, fire: 1 },
    }),
    post({
      id: 'p_eva_1',
      authorId: 'u_eva',
      body: 'Bratislava castle at night after the meetup. Thank you to everyone who came, see you at the next one.',
      media: media('m4', 'city-night'),
      location: { label: 'Bratislava Castle, SK', latitude: 48.14, longitude: 17.1 },
      createdAt: iso(now - 1 * DAY - 2 * HOUR),
      commentCount: 0,
      reactionCounts: { like: 31, love: 18, fire: 4 },
    }),
    post({
      id: 'p_petr_1',
      authorId: 'u_petr',
      body: 'Family road trip to the Alps in December: three adults, two kids, four suitcases. Planning two charging stops. Route tips welcome.',
      createdAt: iso(now - 1 * DAY - 7 * HOUR),
      commentCount: 0,
      reactionCounts: { like: 6, love: 1, fire: 0 },
    }),
    post({
      id: 'p_anna_1',
      authorId: 'u_anna',
      body: 'Baltic coast in off-season is underrated. Empty roads, empty chargers, great fish.',
      media: media('m5', 'coast'),
      location: { label: 'Rügen, DE', latitude: 54.42, longitude: 13.42 },
      createdAt: iso(now - 2 * DAY),
      commentCount: 0,
      reactionCounts: { like: 22, love: 9, fire: 3 },
    }),
    post({
      id: 'p_official_2',
      authorId: 'u_team',
      body: 'Community guidelines refreshed: be kind, stay on topic, no advertising. Every post is reviewed before it appears in the feed.',
      createdAt: iso(now - 3 * DAY),
      isOfficial: true,
      commentCount: 0,
      reactionCounts: { like: 14, love: 2, fire: 0 },
    }),
    // The signed-in user's own history, visible under Activity.
    post({
      id: 'p_me_old',
      authorId: 'u_me',
      body: 'First long trip with the new car: Prague to Salzburg without stopping for anything but coffee.',
      media: media('m6', 'alpine'),
      location: { label: 'Salzburg, AT', latitude: 47.8, longitude: 13.04 },
      createdAt: iso(now - 6 * DAY),
      commentCount: 0,
      reactionCounts: { like: 12, love: 3, fire: 1 },
    }),
    post({
      id: 'p_me_rejected',
      authorId: 'u_me',
      body: 'Selling my winter tyres, 4x 215/55 R17, message me for the price.',
      createdAt: iso(now - 4 * DAY),
      status: 'rejected',
      rejectionReason: 'Commercial offers are not allowed in the community feed.',
    }),
  ];

  const c = (
    id: string,
    postId: string,
    authorId: string,
    body: string,
    ago: number,
    reactionCount = 0
  ): Comment => ({
    id,
    postId,
    authorId,
    author: users[authorId],
    body,
    createdAt: iso(now - ago),
    reactionCount,
  });

  const comments: Comment[] = [
    c('c1', 'p_official_1', 'u_lena', 'Berlin date looks perfect, signing up now.', 20 * MIN, 3),
    c('c2', 'p_official_1', 'u_petr', 'Any chance of a second Prague date?', 12 * MIN, 1),
    c('c3', 'p_tomas_1', 'u_petr', 'That is better than my summer numbers. What was the temperature?', 90 * MIN, 2),
    c('c4', 'p_tomas_1', 'u_tomas', '3 degrees at the start, heat pump did the work.', 80 * MIN, 4),
    c('c5', 'p_tomas_1', 'u_eva', 'Beautiful light. Which viewpoint is this?', 45 * MIN, 0),
    c('c6', 'p_lena_1', 'u_marta', 'Saving this for the next trip, thanks.', 3 * HOUR, 2),
    c('c7', 'p_marta_1', 'u_tomas', 'About 10% for me with the box on. Tyres cost another 3 to 4.', 7 * HOUR, 5),
    c('c8', 'p_marta_1', 'u_anna', 'Same here. Pre-heating while plugged in helps a lot.', 6 * HOUR, 2),
  ];

  const follows: Follow[] = [
    { id: 'f1', followerId: 'u_me', followeeId: 'u_tomas', createdAt: iso(now - 30 * DAY) },
    { id: 'f2', followerId: 'u_me', followeeId: 'u_lena', createdAt: iso(now - 20 * DAY) },
    { id: 'f3', followerId: 'u_me', followeeId: 'u_team', createdAt: iso(now - 40 * DAY) },
  ];

  const reactions: Reaction[] = [
    { id: 'r1', targetType: 'post', targetId: 'p_lena_1', userId: 'u_me', type: 'like', createdAt: iso(now - 4 * HOUR) },
  ];

  const ev = (e: Omit<CommunityEvent, 'endsAt'> & { hours?: number }): CommunityEvent => {
    const { hours = 3, ...rest } = e;
    return { ...rest, endsAt: iso(new Date(e.startsAt).getTime() + hours * HOUR) };
  };
  const at = (days: number, hour: number, minute = 0) => {
    const d = new Date(now + days * DAY);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  const events: CommunityEvent[] = [
    ev({
      id: 'e_prague_drive',
      title: 'Sunday Drive: Vltava Valley',
      description: 'A relaxed 90 km loop along the river with a coffee stop. All drivers welcome, any model.',
      startsAt: at(5, 10),
      venue: 'Letná Park, north gate',
      city: 'Prague',
      country: 'CZ',
      scene: 'dusk-road',
      capacity: 60,
      registeredCount: 42,
      organizer: 'Community Team',
      hours: 4,
    }),
    ev({
      id: 'e_prague_photo',
      title: 'Night Photo Walk',
      description: 'Bring a phone or a camera. We shoot the city after dark and share the best frames in the feed.',
      startsAt: at(8, 20),
      venue: 'Old Town Square',
      city: 'Prague',
      country: 'CZ',
      scene: 'city-night',
      capacity: 25,
      registeredCount: 18,
      organizer: 'Petr Dvořák',
      hours: 2,
    }),
    ev({
      id: 'e_brno_workshop',
      title: 'EV Charging Workshop',
      description: 'Home wallbox, public networks and route planning, explained by people who do it daily.',
      startsAt: at(9, 18),
      venue: 'Technology Park Brno',
      city: 'Brno',
      country: 'CZ',
      scene: 'forest-charge',
      capacity: 40,
      registeredCount: 40,
      organizer: 'Tomáš Beneš',
      hours: 2,
    }),
    ev({
      id: 'e_boleslav_evening',
      title: "Owners' Evening",
      description: 'Informal evening with the community team. Questions, feedback and a look at what is coming next.',
      startsAt: at(12, 19),
      venue: 'Museum Café',
      city: 'Mladá Boleslav',
      country: 'CZ',
      scene: 'alpine',
      capacity: 80,
      registeredCount: 51,
      organizer: 'Community Team',
      hours: 3,
    }),
    ev({
      id: 'e_berlin_drive',
      title: 'Berlin to Dresden Drive',
      description: 'A scenic convoy with two planned charging stops and a long lunch in Meissen.',
      startsAt: at(16, 9),
      venue: 'Tempelhofer Feld, main entrance',
      city: 'Berlin',
      country: 'DE',
      scene: 'coast',
      capacity: 50,
      registeredCount: 29,
      organizer: 'Lena Fischer',
      hours: 8,
    }),
    ev({
      id: 'e_warsaw_tyres',
      title: 'Winter Tyres Clinic',
      description: 'Tyre pressure, range in the cold and what really changes on snow. Hands-on, bring your car.',
      startsAt: at(20, 17, 30),
      venue: 'Praga Warehouse',
      city: 'Warsaw',
      country: 'PL',
      scene: 'dusk-road',
      capacity: 30,
      registeredCount: 12,
      organizer: 'Marta Kowalska',
      hours: 2,
    }),
    ev({
      id: 'e_vienna_alpine',
      title: 'Alpine Season Kick-off',
      description: 'Pass conditions, winter driving tips and a group drive to the first viewpoint.',
      startsAt: at(27, 11),
      venue: 'Donauinsel, Reichsbrücke',
      city: 'Vienna',
      country: 'AT',
      scene: 'alpine',
      capacity: 70,
      registeredCount: 70,
      organizer: 'Community Team',
      hours: 5,
    }),
  ];

  const registrations: Registration[] = [];

  const n = (
    id: string,
    type: SystemNotification['type'],
    title: string,
    body: string,
    ago: number,
    unread: boolean,
    ref?: SystemNotification['ref']
  ): SystemNotification => ({
    id,
    type,
    title,
    body,
    createdAt: iso(now - ago),
    readAt: unread ? null : iso(now - ago + MIN),
    ref,
  });

  const notifications: SystemNotification[] = [
    n('n1', 'announcement', 'Meetup season is open', 'Registration is now open in five cities.', 35 * MIN, true, { kind: 'post', id: 'p_official_1' }),
    n('n2', 'new_follower', 'Eva Horváthová followed you', 'You now have 12 followers.', 3 * HOUR, true),
    n('n3', 'post_rejected', 'Your post was not published', 'Commercial offers are not allowed in the community feed.', 4 * DAY, false, { kind: 'post', id: 'p_me_rejected' }),
    n('n4', 'post_approved', 'Your post is live', 'Your trip to Salzburg was approved.', 6 * DAY, false, { kind: 'post', id: 'p_me_old' }),
  ];

  const chats: ChatThread[] = [
    { id: 'chat_1', title: 'Tomáš Beneš', lastMessage: 'See you at the workshop, I will bring the cable.', lastMessageAt: iso(now - 14 * MIN), unread: 2 },
    { id: 'chat_2', title: 'Prague drivers', lastMessage: 'Petr: Sunday route is posted, check the pin.', lastMessageAt: iso(now - 4 * HOUR), unread: 0, isGroup: true },
    { id: 'chat_3', title: 'Lena Fischer', lastMessage: 'Thanks for the tip about the rest area!', lastMessageAt: iso(now - 1 * DAY), unread: 0 },
  ];

  return {
    me,
    users,
    posts,
    comments,
    reactions,
    follows,
    events,
    registrations,
    notifications,
    chats,
    pendingRegistrations: [],
  };
}

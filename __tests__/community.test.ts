import { buildSeed } from '../src/community/seed';
import {
  eventAvailability,
  eventCities,
  myReaction,
  selectEvents,
  selectFeed,
  selectInbox,
  unreadInboxCount,
} from '../src/community/selectors';
import { createCommunityStore } from '../src/community/store';

const NOW = Date.parse('2026-11-29T10:00:00Z');

describe('community selectors', () => {
  const s = buildSeed(NOW);

  it('feed "all" shows only approved posts, pinned first', () => {
    const feed = selectFeed(s, { scope: 'all', country: 'CZ' });
    expect(feed.every((p) => p.status === 'approved')).toBe(true);
    expect(feed[0].pinned).toBe(true);
    expect(feed.find((p) => p.id === 'p_me_rejected')).toBeUndefined();
  });

  it('filters by country', () => {
    const feed = selectFeed(s, { scope: 'country', country: 'DE' });
    expect(feed.length).toBeGreaterThan(0);
    expect(feed.every((p) => p.country === 'DE')).toBe(true);
    expect(selectFeed(s, { scope: 'country', country: 'AT' })).toEqual([]);
  });

  it('filters by follows', () => {
    const feed = selectFeed(s, { scope: 'following', country: 'CZ' });
    const authors = new Set(feed.map((p) => p.authorId));
    expect(authors.has('u_marta')).toBe(false);
    expect(authors.has('u_tomas')).toBe(true);
  });

  it('events: city filter and availability', () => {
    expect(eventCities(s)).toContain('Brno');
    const prague = selectEvents(s, 'Prague');
    expect(prague).toHaveLength(2);
    expect(prague.every((e) => e.city === 'Prague')).toBe(true);
    expect(selectEvents(s, null).length).toBe(s.events.length);
    const brno = s.events.find((e) => e.city === 'Brno')!;
    expect(eventAvailability(brno)).toBe('sold_out');
  });

  it('inbox merges chats and system notifications, newest first', () => {
    const all = selectInbox(s, 'all');
    expect(all.some((i) => i.kind === 'chat')).toBe(true);
    expect(all.some((i) => i.kind === 'system')).toBe(true);
    const times = all.map((i) => Date.parse(i.at));
    expect([...times].sort((a, b) => b - a)).toEqual(times);
    expect(selectInbox(s, 'chats').every((i) => i.kind === 'chat')).toBe(true);
    expect(selectInbox(s, 'system').every((i) => i.kind === 'system')).toBe(true);
  });
});

describe('community store', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const make = () =>
    createCommunityStore({ now: () => NOW, moderationDelayMs: 1000, registrationDelayMs: 100 });

  it('toggles and switches reactions, keeping counters consistent', () => {
    const st = make();
    const before = st.getState().posts.find((p) => p.id === 'p_tomas_1')!.reactionCounts;
    st.toggleReaction('post', 'p_tomas_1', 'love');
    let p = st.getState().posts.find((x) => x.id === 'p_tomas_1')!;
    expect(p.reactionCounts.love).toBe(before.love + 1);
    st.toggleReaction('post', 'p_tomas_1', 'fire');
    p = st.getState().posts.find((x) => x.id === 'p_tomas_1')!;
    expect(p.reactionCounts.love).toBe(before.love);
    expect(p.reactionCounts.fire).toBe(before.fire + 1);
    st.toggleReaction('post', 'p_tomas_1', 'fire');
    expect(myReaction(st.getState(), 'p_tomas_1')).toBeUndefined();
  });

  it('adds comments and bumps the counter; ignores blanks', () => {
    const st = make();
    const n = st.getState().posts.find((p) => p.id === 'p_lena_1')!.commentCount;
    expect(st.addComment('p_lena_1', '   ')).toBeNull();
    st.addComment('p_lena_1', ' Thanks! ');
    const s = st.getState();
    expect(s.posts.find((p) => p.id === 'p_lena_1')!.commentCount).toBe(n + 1);
    expect(s.comments[s.comments.length - 1].body).toBe('Thanks!');
  });

  it('premoderation: new post is pending and author-only, then approved with a notification', () => {
    const st = make();
    const post = st.createPost({ body: 'Hello' })!;
    expect(post.status).toBe('pending');
    expect(selectFeed(st.getState(), { scope: 'all', country: 'CZ' })[1].id).toBe(post.id);
    const others = { ...st.getState(), me: st.getState().users.u_lena };
    expect(selectFeed(others, { scope: 'all', country: 'CZ' }).find((p) => p.id === post.id)).toBeUndefined();

    const unread = unreadInboxCount(st.getState());
    jest.advanceTimersByTime(1000);
    expect(st.getState().posts.find((p) => p.id === post.id)!.status).toBe('approved');
    expect(st.getState().notifications[0].type).toBe('post_approved');
    expect(unreadInboxCount(st.getState())).toBe(unread + 1);
  });

  it('rejects an empty post', () => {
    expect(make().createPost({ body: '  ' })).toBeNull();
  });

  it('one-tap registration confirms, updates counts, notifies, and can be cancelled', () => {
    const st = make();
    const id = 'e_prague_drive';
    const count = st.getState().events.find((e) => e.id === id)!.registeredCount;
    st.registerForEvent(id);
    expect(st.getState().pendingRegistrations).toContain(id);
    jest.advanceTimersByTime(100);
    const s = st.getState();
    expect(s.pendingRegistrations).not.toContain(id);
    expect(s.registrations[0].status).toBe('confirmed');
    expect(s.events.find((e) => e.id === id)!.registeredCount).toBe(count + 1);
    expect(s.notifications[0].type).toBe('event_registered');
    st.cancelRegistration(id);
    expect(st.getState().events.find((e) => e.id === id)!.registeredCount).toBe(count);
  });

  it('sold-out event goes to the waitlist without taking a seat', () => {
    const st = make();
    const id = 'e_brno_workshop';
    st.registerForEvent(id);
    jest.advanceTimersByTime(100);
    expect(st.getState().registrations[0].status).toBe('waitlisted');
    expect(st.getState().events.find((e) => e.id === id)!.registeredCount).toBe(40);
  });

  it('follow toggles', () => {
    const st = make();
    st.toggleFollow('u_marta');
    expect(selectFeed(st.getState(), { scope: 'following', country: 'CZ' }).some((p) => p.authorId === 'u_marta')).toBe(true);
    st.toggleFollow('u_marta');
    expect(selectFeed(st.getState(), { scope: 'following', country: 'CZ' }).some((p) => p.authorId === 'u_marta')).toBe(false);
  });
});

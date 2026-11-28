import { demoBus } from './demoBus';
import { communityStore } from './store';

export interface AutoplayNav {
  setTab: (t: 'feed' | 'events' | 'inbox' | 'activity') => void;
  push: (r: { name: 'post'; id: string } | { name: 'compose' }) => void;
  pop: () => void;
  say: (text: string) => void;
}

const COMMENT = 'Great light. Which viewpoint is this?';
const POST_TEXT = 'Early start from Prague, charging stop in Dresden and lunch by the Elbe. 480 km, no stress.';

/**
 * Scripted walkthrough (~65 s) for screen recordings. It drives navigation
 * and local state with the same calls the UI handlers use. Returns a
 * cancel function.
 */
export function runAutoplay(nav: AutoplayNav): () => void {
  const timers: ReturnType<typeof setTimeout>[] = [];
  const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
  const typeText = (start: number, text: string, event: string, perChar = 55) => {
    for (let i = 1; i <= text.length; i++) {
      at(start + i * perChar, () => demoBus.emit(event, text.slice(0, i)));
    }
    return start + text.length * perChar;
  };

  communityStore.reset();

  // Feed
  at(3500, () => demoBus.emit('feed.scroll', 700));
  at(6500, () => demoBus.emit('feed.scroll', 0));
  at(7500, () => communityStore.toggleReaction('post', 'p_official_1', 'love'));

  // Filters
  at(9000, () => demoBus.emit('feed.filter', { scope: 'country', country: 'CZ' }));
  at(11500, () => demoBus.emit('feed.filter', { scope: 'country', country: 'AT' }));
  at(14000, () => demoBus.emit('feed.filter', { scope: 'following' }));
  at(16500, () => demoBus.emit('feed.filter', { scope: 'all' }));

  // Post + comment + reaction
  at(18500, () => nav.push({ name: 'post', id: 'p_tomas_1' }));
  at(21000, () => communityStore.toggleReaction('post', 'p_tomas_1', 'fire'));
  const typed = typeText(22500, COMMENT, 'comment.type', 45);
  at(typed + 700, () => demoBus.emit('comment.send'));
  at(typed + 3500, () => nav.pop());

  // Create post
  const c0 = typed + 4500;
  at(c0, () => nav.push({ name: 'compose' }));
  const t1 = typeText(c0 + 1500, POST_TEXT, 'compose.type', 28);
  at(t1 + 500, () => demoBus.emit('compose.sheet', 'photo'));
  at(t1 + 2200, () => demoBus.emit('compose.photo', 'forest-charge'));
  at(t1 + 3400, () => demoBus.emit('compose.sheet', 'place'));
  at(t1 + 4800, () => demoBus.emit('compose.place', 3));
  at(t1 + 6800, () => demoBus.emit('compose.submit'));
  const afterPost = t1 + 6800;

  // Events
  const e0 = afterPost + 8500;
  at(e0, () => nav.setTab('events'));
  at(e0 + 2500, () => demoBus.emit('events.city', 'Brno'));
  at(e0 + 5000, () => demoBus.emit('events.city', 'Prague'));
  at(e0 + 7000, () => communityStore.registerForEvent('e_prague_drive'));

  // Inbox
  const i0 = e0 + 11000;
  at(i0, () => nav.setTab('inbox'));
  at(i0 + 5000, () => nav.setTab('activity'));

  return () => timers.forEach(clearTimeout);
}

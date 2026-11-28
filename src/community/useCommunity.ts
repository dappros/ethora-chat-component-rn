import { useSyncExternalStore } from 'react';
import { communityStore } from './store';
import type { CommunityState } from './types';

export const useCommunityState = (): CommunityState =>
  useSyncExternalStore(communityStore.subscribe, communityStore.getState);

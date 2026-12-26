import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  STATE: '@measthri/state_v1',
  QUEUE: '@measthri/pending_queue_v1',
};

export const DEFAULT_PERSISTED_STATE = {
  user: null,
  projects: [],
  dailyLogs: [],
  flaggedIssues: [],
  lastRecovery: null,
  offlineSyncEnabled: true,
};

export async function loadPersistedState() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.STATE);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PERSISTED_STATE,
      ...parsed,
      projects: Array.isArray(parsed?.projects) ? parsed.projects : [],
      dailyLogs: Array.isArray(parsed?.dailyLogs) ? parsed.dailyLogs : [],
      flaggedIssues: Array.isArray(parsed?.flaggedIssues) ? parsed.flaggedIssues : [],
      offlineSyncEnabled:
        typeof parsed?.offlineSyncEnabled === 'boolean'
          ? parsed.offlineSyncEnabled
          : true,
    };
  } catch (error) {
    console.warn('Failed to load Measthri state:', error);
    return DEFAULT_PERSISTED_STATE;
  }
}

export async function savePersistedState(partialOrFullState) {
  try {
    const current = await loadPersistedState();
    const next = { ...current, ...partialOrFullState };
    await AsyncStorage.setItem(KEYS.STATE, JSON.stringify(next));
    return next;
  } catch (error) {
    console.warn('Failed to save Measthri state:', error);
    return null;
  }
}

export async function clearPersistedUser() {
  try {
    await savePersistedState({ user: null });
  } catch (error) {
    console.warn('Failed to clear user state:', error);
  }
}

export async function loadPendingQueue() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.QUEUE);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to load pending queue:', error);
    return [];
  }
}

export async function enqueuePendingAction(item) {
  try {
    const queue = await loadPendingQueue();
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      ...item,
    };
    const nextQueue = [...queue, entry];
    await AsyncStorage.setItem(KEYS.QUEUE, JSON.stringify(nextQueue));
    return nextQueue;
  } catch (error) {
    console.warn('Failed to enqueue offline action:', error);
    return [];
  }
}

export async function removePendingActions(idsToRemove) {
  try {
    const idSet = new Set(idsToRemove);
    const queue = await loadPendingQueue();
    const nextQueue = queue.filter((item) => !idSet.has(item.id));
    await AsyncStorage.setItem(KEYS.QUEUE, JSON.stringify(nextQueue));
    return nextQueue;
  } catch (error) {
    console.warn('Failed to prune pending queue:', error);
    return [];
  }
}
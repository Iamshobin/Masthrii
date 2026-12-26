import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { measthriApi, setAuth } from '../api/measthriApi';

const STORAGE_STATE_KEY = '@measthri/state_v1';
const STORAGE_QUEUE_KEY = '@measthri/queue_v1';

const DEFAULT_STATE = {
  offlineSyncEnabled: true,
  activeProjectsCount: 3,
};

const PersistenceContext = createContext(null);

// One shared store, so every screen sees the same state and offline queue.
export function PersistenceProvider({ children }) {
  const value = usePersistenceStore(measthriApi.syncQueue);
  return createElement(PersistenceContext.Provider, { value }, children);
}

export function useMeasthriPersistence() {
  return useContext(PersistenceContext);
}

function usePersistenceStore(syncFn) {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState(DEFAULT_STATE);
  const [pendingQueue, setPendingQueue] = useState([]);

  const appStateRef = useRef(AppState.currentState);
  const flushingRef = useRef(false);
  const queueRef = useRef(pendingQueue);
  const stateRef = useRef(state);

  queueRef.current = pendingQueue;
  stateRef.current = state;

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const [rawState, rawQueue] = await Promise.all([
          AsyncStorage.getItem(STORAGE_STATE_KEY),
          AsyncStorage.getItem(STORAGE_QUEUE_KEY),
        ]);
        if (!mounted) return;
        if (rawState) {
          setState({ ...DEFAULT_STATE, ...JSON.parse(rawState) });
        }
        if (rawQueue) {
          const parsedQueue = JSON.parse(rawQueue);
          if (Array.isArray(parsedQueue)) {
            setPendingQueue(parsedQueue);
          }
        }
      } finally {
        if (mounted) setHydrated(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const updateState = useCallback(async (patch) => {
    setState((prev) => {
      const next = { ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) };
      AsyncStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const queueOfflineAction = useCallback(async (type, payload) => {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: type.toUpperCase(),
      payload,
      createdAt: new Date().toISOString(),
    };

    setPendingQueue((prev) => {
      const next = [...prev, entry];
      AsyncStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });

    return entry;
  }, []);

  const flushQueueWith = useCallback(
    async (customSyncFn = syncFn) => {
      const currentQueue = queueRef.current;

      if (flushingRef.current) {
        return { count: 0, skipped: true };
      }

      if (!stateRef.current.offlineSyncEnabled) {
        return { count: 0, error: new Error('Offline sync is disabled') };
      }

      if (currentQueue.length === 0) {
        return { count: 0 };
      }

      flushingRef.current = true;
      try {
        const result = await customSyncFn(currentQueue);
        // Keep rejected items, and anything queued while this request was running.
        const synced = new Set(result?.syncedIds || []);
        setPendingQueue((prev) => {
          const next = prev.filter((item) => !synced.has(item.id));
          AsyncStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(next)).catch(() => {});
          return next;
        });
        const failed = result?.failed || [];
        return {
          count: synced.size,
          error: failed.length
            ? new Error(`${failed.length} item(s) rejected: ${failed[0].error}`)
            : undefined,
        };
      } catch (error) {
        return { count: 0, error };
      } finally {
        flushingRef.current = false;
      }
    },
    [syncFn]
  );

  useEffect(() => {
    if (!hydrated) return;

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const prevAppState = appStateRef.current;
      appStateRef.current = nextAppState;

      const returningToForeground =
        prevAppState !== 'active' && nextAppState === 'active';

      if (
        returningToForeground &&
        stateRef.current.offlineSyncEnabled &&
        queueRef.current.length > 0
      ) {
        flushQueueWith();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [hydrated, flushQueueWith]);

  const token = state.user?.token;

  // Set during render so the token is in place before any child or effect makes a request.
  setAuth(token, () => updateState({ user: null }));

  useEffect(() => {
    if (hydrated && token && pendingQueue.length > 0) flushQueueWith();
  }, [hydrated, token, pendingQueue.length, flushQueueWith]);

  return {
    hydrated,
    state,
    pendingQueue,
    updateState,
    queueOfflineAction,
    flushQueueWith,
  };
}
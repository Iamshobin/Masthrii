import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { measthriApi } from '../api/measthriApi';

const STORAGE_STATE_KEY = '@measthri/state_v1';
const STORAGE_QUEUE_KEY = '@measthri/queue_v1';

const DEFAULT_STATE = {
  offlineSyncEnabled: true,
  activeProjectsCount: 3,
};

export function useMeasthriPersistence(syncFn = measthriApi.syncQueue) {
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
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const queueOfflineAction = useCallback(async (type, payload) => {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      payload,
      queuedAt: new Date().toISOString(),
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
        await customSyncFn(currentQueue);
        setPendingQueue([]);
        await AsyncStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify([]));
        return { count: currentQueue.length };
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

  return {
    hydrated,
    state,
    pendingQueue,
    updateState,
    queueOfflineAction,
    flushQueueWith,
  };
}
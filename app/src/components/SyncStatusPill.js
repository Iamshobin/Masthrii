import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMeasthriPersistence } from '../storage/useMeasthriPersistence';

const LAST_SYNCED_KEY = '@measthri/last_synced_at_v1';

function formatShortTime(isoString) {
  if (!isoString) return 'Never';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Never';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function SyncStatusPill({ onPress }) {
  const { hydrated, state, pendingQueue } = useMeasthriPersistence();
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const prevPendingRef = useRef(0);

  const pendingCount = pendingQueue.length;
  const syncEnabled = Boolean(state.offlineSyncEnabled);

  useEffect(() => {
    AsyncStorage.getItem(LAST_SYNCED_KEY)
      .then((saved) => {
        if (saved) setLastSyncedAt(saved);
      })
      .catch(() => {});
  }, []);

  // Refresh the displayed timestamp whenever an auto or manual flush drains the queue
  useEffect(() => {
    if (!hydrated) return;
    const prev = prevPendingRef.current;
    prevPendingRef.current = pendingCount;

    if (prev > 0 && pendingCount === 0 && syncEnabled) {
      AsyncStorage.getItem(LAST_SYNCED_KEY)
        .then((saved) => {
          setLastSyncedAt(saved || new Date().toISOString());
        })
        .catch(() => {});
    }
  }, [hydrated, pendingCount, syncEnabled]);

  const hasPending = pendingCount > 0;
  const iconName = !syncEnabled
    ? 'cloud-offline-outline'
    : hasPending
      ? 'cloud-upload-outline'
      : 'cloud-done-outline';
  const iconColor = !syncEnabled
    ? '#64748B'
    : hasPending
      ? '#B45309'
      : '#15803D';

  const label = !hydrated
    ? 'Sync...'
    : hasPending
      ? `${pendingCount} pending · ${formatShortTime(lastSyncedAt)}`
      : `Synced · ${formatShortTime(lastSyncedAt)}`;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.pill,
        !syncEnabled && styles.pillMuted,
        hasPending && styles.pillPending,
        pressed && onPress && styles.pillPressed,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: iconColor }]} />
      <Ionicons name={iconName} size={14} color={iconColor} />
      <Text style={[styles.text, { color: iconColor }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  pillPending: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  pillMuted: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
  },
  pillPressed: {
    opacity: 0.8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
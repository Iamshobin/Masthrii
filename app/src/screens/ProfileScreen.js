import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMeasthriPersistence } from '../storage/useMeasthriPersistence';

const LAST_SYNCED_KEY = '@measthri/last_synced_at_v1';

function formatLastSynced(isoString) {
  if (!isoString) return 'Never';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Never';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function ProfileScreen({ onLogout }) {
  const { hydrated, state, pendingQueue, updateState, flushQueueWith } =
    useMeasthriPersistence();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const prevPendingCountRef = useRef(0);
  const manualSyncRef = useRef(false);

  const pendingSyncCount = pendingQueue.length;
  const offlineSyncEnabled = Boolean(state.offlineSyncEnabled);

  useEffect(() => {
    AsyncStorage.getItem(LAST_SYNCED_KEY)
      .then((saved) => {
        if (saved) setLastSyncedAt(saved);
      })
      .catch(() => {});
  }, []);

  const recordSyncSuccess = async (message) => {
    const nowIso = new Date().toISOString();
    setLastSyncedAt(nowIso);
    AsyncStorage.setItem(LAST_SYNCED_KEY, nowIso).catch(() => {});
    if (message) {
      setSyncFeedback({ type: 'success', text: message });
    }
  };

  // Detect automatic AppState foreground flushes when the queue drains to 0
  useEffect(() => {
    if (!hydrated) return;

    const prevCount = prevPendingCountRef.current;
    prevPendingCountRef.current = pendingSyncCount;

    if (
      prevCount > 0 &&
      pendingSyncCount === 0 &&
      offlineSyncEnabled &&
      !manualSyncRef.current
    ) {
      recordSyncSuccess(
        `Auto-synced ${prevCount} queued ${prevCount === 1 ? 'item' : 'items'} on return.`
      );
    }
  }, [hydrated, pendingSyncCount, offlineSyncEnabled]);

  const handleToggleOfflineSync = async (value) => {
    setSyncFeedback(null);
    await updateState({ offlineSyncEnabled: value });
  };

  const handleSyncNow = async () => {
    if (isSyncing) return;

    if (!offlineSyncEnabled) {
      setSyncFeedback({
        type: 'error',
        text: 'Enable Offline Sync first to push queued changes.',
      });
      return;
    }

    if (pendingSyncCount === 0) {
      setSyncFeedback({
        type: 'info',
        text: 'Everything is already up to date.',
      });
      return;
    }

    setIsSyncing(true);
    setSyncFeedback(null);
    manualSyncRef.current = true;

    const result = await flushQueueWith();

    manualSyncRef.current = false;
    setIsSyncing(false);

    if (result.error) {
      setSyncFeedback({
        type: 'error',
        text: `Sync failed: ${result.error.message || 'Check server connection'}`,
      });
      return;
    }

    if (result.skipped) {
      setSyncFeedback({
        type: 'info',
        text: 'Sync already in progress.',
      });
      return;
    }

    await recordSyncSuccess(
      `Synced ${result.count} queued ${result.count === 1 ? 'item' : 'items'} to Measthri API.`
    );
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of Measthri?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => onLogout?.(),
      },
    ]);
  };

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.headerTitle}>Profile & Sync</Text>

        {/* KPI Cards */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Ionicons name="folder-open-outline" size={22} color="#2563EB" />
            <Text style={styles.kpiValue}>{state.activeProjectsCount ?? 3}</Text>
            <Text style={styles.kpiLabel}>Active Sites</Text>
          </View>

          <View style={styles.kpiCard}>
            <Ionicons
              name={pendingSyncCount > 0 ? 'cloud-upload-outline' : 'cloud-done-outline'}
              size={22}
              color={pendingSyncCount > 0 ? '#D97706' : '#16A34A'}
            />
            <Text
              style={[
                styles.kpiValue,
                pendingSyncCount > 0 && { color: '#D97706' },
              ]}
            >
              {pendingSyncCount}
            </Text>
            <Text style={styles.kpiLabel}>Pending Sync</Text>
          </View>
        </View>

        {/* Offline Sync Controls */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <Text style={styles.cardTitle}>Offline Sync</Text>
              <Text style={styles.cardSubtitle}>
                Queue logs and inspections locally until connected
              </Text>
            </View>
            <Switch
              value={offlineSyncEnabled}
              onValueChange={handleToggleOfflineSync}
              trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
              thumbColor={offlineSyncEnabled ? '#2563EB' : '#F8FAFC'}
            />
          </View>

          <View style={styles.lastSyncedRow}>
            <Ionicons name="time-outline" size={15} color="#64748B" />
            <Text style={styles.lastSyncedText}>
              Last synced: {formatLastSynced(lastSyncedAt)}
            </Text>
          </View>

          <View style={styles.divider} />

          <Pressable
            onPress={handleSyncNow}
            disabled={isSyncing}
            style={({ pressed }) => [
              styles.syncButton,
              isSyncing && styles.syncButtonDisabled,
              pressed && !isSyncing && styles.buttonPressed,
            ]}
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="sync-outline" size={18} color="#FFFFFF" />
            )}
            <Text style={styles.syncButtonText}>
              {isSyncing
                ? 'Syncing...'
                : pendingSyncCount > 0
                  ? `Sync Now (${pendingSyncCount})`
                  : 'Sync Now'}
            </Text>
          </Pressable>

          {syncFeedback && (
            <View
              style={[
                styles.feedbackBox,
                syncFeedback.type === 'success' && styles.feedbackSuccess,
                syncFeedback.type === 'error' && styles.feedbackError,
                syncFeedback.type === 'info' && styles.feedbackInfo,
              ]}
            >
              <Ionicons
                name={
                  syncFeedback.type === 'success'
                    ? 'checkmark-circle'
                    : syncFeedback.type === 'error'
                      ? 'alert-circle'
                      : 'information-circle'
                }
                size={18}
                color={
                  syncFeedback.type === 'success'
                    ? '#15803D'
                    : syncFeedback.type === 'error'
                      ? '#B91C1C'
                      : '#1D4ED8'
                }
              />
              <Text
                style={[
                  styles.feedbackText,
                  syncFeedback.type === 'success' && { color: '#15803D' },
                  syncFeedback.type === 'error' && { color: '#B91C1C' },
                  syncFeedback.type === 'info' && { color: '#1D4ED8' },
                ]}
              >
                {syncFeedback.text}
              </Text>
            </View>
          )}
        </View>

        {/* High-contrast Log Out */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Ionicons name="log-out-outline" size={18} color="#FFFFFF" />
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    padding: 20,
    gap: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'flex-start',
    gap: 6,
  },
  kpiValue: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
  },
  kpiLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  lastSyncedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  lastSyncedText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 14,
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 10,
  },
  syncButtonDisabled: {
    opacity: 0.7,
  },
  syncButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  feedbackSuccess: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  feedbackError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  feedbackInfo: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  feedbackText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#DC2626',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
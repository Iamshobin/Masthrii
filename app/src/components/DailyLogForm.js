import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { measthriApi } from '../api/measthriApi';
import { useMeasthriPersistence } from '../storage/useMeasthriPersistence';

export default function DailyLogForm({ projectId = 'default-1', onSaved }) {
  const { state, queueOfflineAction } = useMeasthriPersistence();
  const [site, setSite] = useState('Block A');
  const [note, setNote] = useState('');
  const [workersCount, setWorkersCount] = useState('12');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'queued' | 'error', text: string }

  const handleSubmit = async () => {
    if (submitting) return;

    const trimmedNote = note.trim();
    if (!trimmedNote) {
      setStatus({ type: 'error', text: 'Enter a daily log note first.' });
      return;
    }

    const payload = {
      projectId,
      site: site.trim() || 'Block A',
      note: trimmedNote,
      workersCount: Number.parseInt(workersCount, 10) || 0,
      createdAt: new Date().toISOString(),
    };

    setSubmitting(true);
    setStatus(null);

    try {
      const created = await measthriApi.createDailyLog(payload);
      setNote('');
      setStatus({
        type: 'success',
        text: 'Daily log saved to Measthri API.',
      });
      onSaved?.({ mode: 'online', data: created });
    } catch (error) {
      if (state.offlineSyncEnabled === false) {
        setStatus({
          type: 'error',
          text: `API unreachable and Offline Sync is off (${error.message}).`,
        });
      } else {
        await queueOfflineAction('daily_log', payload);
        setNote('');
        setStatus({
          type: 'queued',
          text: 'API unreachable — queued offline. Tap Sync Now in Profile.',
        });
        onSaved?.({ mode: 'queued', data: payload });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Quick Daily Log</Text>

      <TextInput
        value={site}
        onChangeText={setSite}
        placeholder="Site / Block (e.g., Block A)"
        placeholderTextColor="#94A3B8"
        style={styles.input}
      />

      <TextInput
        value={workersCount}
        onChangeText={setWorkersCount}
        placeholder="Workers on site"
        placeholderTextColor="#94A3B8"
        keyboardType="number-pad"
        style={styles.input}
      />

      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Work progress, slab pour, material notes..."
        placeholderTextColor="#94A3B8"
        multiline
        numberOfLines={3}
        style={[styles.input, styles.textArea]}
      />

      <Pressable
        onPress={handleSubmit}
        disabled={submitting}
        style={({ pressed }) => [
          styles.button,
          submitting && styles.buttonDisabled,
          pressed && !submitting && styles.buttonPressed,
        ]}
      >
        {submitting ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Ionicons name="send-outline" size={16} color="#FFFFFF" />
        )}
        <Text style={styles.buttonText}>
          {submitting ? 'Saving...' : 'Save Daily Log'}
        </Text>
      </Pressable>

      {status && (
        <View
          style={[
            styles.banner,
            status.type === 'success' && styles.bannerSuccess,
            status.type === 'queued' && styles.bannerQueued,
            status.type === 'error' && styles.bannerError,
          ]}
        >
          <Ionicons
            name={
              status.type === 'success'
                ? 'checkmark-circle'
                : status.type === 'queued'
                  ? 'cloud-offline'
                  : 'alert-circle'
            }
            size={18}
            color={
              status.type === 'success'
                ? '#15803D'
                : status.type === 'queued'
                  ? '#B45309'
                  : '#B91C1C'
            }
          />
          <Text
            style={[
              styles.bannerText,
              status.type === 'success' && { color: '#15803D' },
              status.type === 'queued' && { color: '#B45309' },
              status.type === 'error' && { color: '#B91C1C' },
            ]}
          >
            {status.text}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
  },
  textArea: {
    minHeight: 76,
    textAlignVertical: 'top',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 2,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  bannerSuccess: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  bannerQueued: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  bannerError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
});
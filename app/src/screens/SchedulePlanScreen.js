import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  BottomNavBar,
  ConfirmDialog,
  PrimaryButton,
  ProgressBar,
  ScreenHeader,
  SectionHeader,
  SyncBanner,
} from '../components';

const BASE_STAGES = [
  { name: 'Foundation', start: 0, duration: 17, status: 'Completed', color: '#36A875' },
  { name: 'Structure', start: 17, duration: 17, status: 'In Progress', color: '#36A875' },
  { name: 'Masonry', start: 34, duration: 17, status: 'Planned', color: '#E9B52E' },
  { name: 'Finishing', start: 51, duration: 25, status: 'Planned', color: '#4C8FE8' },
  { name: 'Handover', start: 82, duration: 16, status: 'Planned', color: '#A8B0BA' },
];

const BASE_MANPOWER = [
  { name: 'Mason', current: 18, required: 20 },
  { name: 'Helper', current: 26, required: 30 },
  { name: 'Carpenter', current: 9, required: 12 },
  { name: 'Electrician', current: 4, required: 6 },
];

export default function SchedulePlanScreen({
  project,
  onBack,
  onDashboard,
  onQuality,
  onReports,
  onProfile,
  onDelayRisk,
  onTabPress,
  lastRecovery = null,
}) {
  const [locked, setLocked] = useState(false);
  const [lockDialogVisible, setLockDialogVisible] = useState(false);
  const [lockedAdjustDialogVisible, setLockedAdjustDialogVisible] = useState(false);

  const projectName = project?.projectName || 'Riverside Apartments';
  const projectMonths = Number(project?.months || project?.monthsNum) || 12;
  const projectFloors = project?.floors ? `${project.floors}F` : null;
  const projectArea = project?.areaNum
    ? `${Number(project.areaNum).toLocaleString()} sqft`
    : project?.area
      ? `${project.area} sqft`
      : null;

  const shiftPct = useMemo(() => {
    if (!lastRecovery) return 0;
    return Math.min(10, Math.round((Number(lastRecovery.recoveryDays) || 0) * 0.6));
  }, [lastRecovery]);

  const manpower = useMemo(() => {
    if (!lastRecovery?.appliedCount) return BASE_MANPOWER;
    const boost = Math.min(4, Number(lastRecovery.appliedCount) || 0);
    return BASE_MANPOWER.map((m, idx) => ({
      ...m,
      current: idx < 2 ? Math.min(m.required, m.current + boost) : m.current,
    }));
  }, [lastRecovery]);

  const handleAdjustSchedule = () => {
    if (locked) {
      setLockedAdjustDialogVisible(true);
      return;
    }

    if (onDelayRisk) {
      onDelayRisk(projectName);
    } else {
      Alert.alert('Adjust Schedule', 'Open Delay Risk to apply recovery shifts.');
    }
  };

  const handleConfirmLockToggle = () => {
    setLockDialogVisible(false);
    if (locked) {
      setLocked(false);
    } else {
      setLocked(true);
      Alert.alert('Locked', `${projectName} baseline plan is now locked.`);
    }
  };

  const handleTabSelection = (tab) => {
    if (tab === 'Schedule') return;
    if (onTabPress) {
      onTabPress(tab);
      return;
    }
    if (tab === 'Dashboard' && onDashboard) onDashboard();
    else if (tab === 'Quality' && onQuality) onQuality();
    else if (tab === 'Reports' && onReports) onReports();
    else if (tab === 'Profile' && onProfile) onProfile();
  };

  const metaParts = [projectName, `${projectMonths} months`, projectFloors, projectArea].filter(
    Boolean
  );

  const recoveryMessage = lastRecovery
    ? `Updated by AI Recovery (${lastRecovery.appliedCount || 1} action(s), ~${Number(
        lastRecovery.recoveryDays || 0
      ).toFixed(1)}d saved)`
    : null;

  const lockedMessage = locked
    ? 'Baseline locked for variance tracking. Tap Lock/Unlock to modify.'
    : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* HEADER */}
      <ScreenHeader
        title="AI Schedule & Manpower"
        subtitle={metaParts.join(' · ')}
        onBack={onBack || onDashboard}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SyncBanner icon="checkmark-circle" message={recoveryMessage} />
        <SyncBanner icon="lock-closed" message={lockedMessage} />

        {/* GANTT TIMELINE */}
        <View style={styles.card}>
          <SectionHeader
            title="Baseline Schedule Plan"
            actionLabel={onDelayRisk ? 'Delay Risk ->' : undefined}
            onActionPress={onDelayRisk ? () => onDelayRisk(projectName) : undefined}
            style={styles.cardHeaderSpacing}
          />

          {BASE_STAGES.map((stage) => {
            const left =
              stage.status === 'Planned' ? Math.max(0, stage.start - shiftPct) : stage.start;
            const clampedWidth = Math.min(100 - left, stage.duration);
            return (
              <View key={stage.name} style={styles.stageRow}>
                <View style={styles.stageMeta}>
                  <Text style={styles.stageName}>{stage.name}</Text>
                  <Text style={styles.stageStatus}>{stage.status}</Text>
                </View>
                <View style={styles.ganttTrack}>
                  <View
                    style={[
                      styles.ganttBar,
                      {
                        marginLeft: `${left}%`,
                        width: `${clampedWidth}%`,
                        backgroundColor: stage.color,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* MANPOWER ESTIMATE */}
        <View style={styles.card}>
          <SectionHeader
            title="Manpower Estimate (Current Stage)"
            style={styles.cardHeaderSpacing}
          />
          {manpower.map((m) => {
            const pct = Math.min(100, Math.round((m.current / m.required) * 100));
            const isShort = m.current < m.required;
            return (
              <View key={m.name} style={styles.manpowerRow}>
                <View style={styles.manpowerTop}>
                  <View style={styles.manpowerLeft}>
                    <MaterialCommunityIcons
                      name="hard-hat"
                      size={16}
                      color={isShort ? '#D6A020' : '#626A73'}
                    />
                    <Text style={styles.manpowerName}>{m.name}</Text>
                  </View>
                  <Text style={[styles.manpowerCount, isShort && styles.manpowerShort]}>
                    {m.current} / {m.required}
                  </Text>
                </View>
                <ProgressBar
                  progress={pct}
                  color={isShort ? '#D6A020' : '#2864DF'}
                  trackColor="#E4E6E9"
                  height={8}
                />
              </View>
            );
          })}
        </View>

        {/* ACTIONS */}
        <View style={styles.actionsRow}>
          <PrimaryButton
            title="Adjust Schedule"
            variant="outline"
            onPress={handleAdjustSchedule}
            style={styles.adjustBtn}
          />

          <PrimaryButton
            title={locked ? 'Baseline Locked' : 'Lock Baseline Plan'}
            icon={locked ? 'lock-closed' : 'lock-open-outline'}
            onPress={() => setLockDialogVisible(true)}
            style={[styles.lockBtn, locked && styles.lockBtnDone]}
          />
        </View>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <BottomNavBar activeTab="Schedule" onTabPress={handleTabSelection} />

      <ConfirmDialog
        visible={lockDialogVisible}
        title={locked ? 'Unlock Baseline Plan' : 'Lock Baseline Plan'}
        message={
          locked
            ? `Allow further edits to ${projectName}'s baseline schedule?`
            : 'Are you sure you want to lock this baseline schedule?'
        }
        confirmText={locked ? 'Unlock' : 'Lock Plan'}
        cancelText={locked ? 'Keep Locked' : 'Cancel'}
        onCancel={() => setLockDialogVisible(false)}
        onConfirm={handleConfirmLockToggle}
      />

      <ConfirmDialog
        visible={lockedAdjustDialogVisible}
        title="Baseline Locked"
        message="Unlock the baseline before adjusting the schedule."
        confirmText="Unlock"
        cancelText="Cancel"
        onCancel={() => setLockedAdjustDialogVisible(false)}
        onConfirm={() => {
          setLockedAdjustDialogVisible(false);
          setLocked(false);
          if (onDelayRisk) onDelayRisk(projectName);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 16, paddingBottom: 24 },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E3E7',
    borderRadius: 12,
    padding: 15,
    marginBottom: 14,
  },
  cardHeaderSpacing: { marginBottom: 12 },
  stageRow: { marginBottom: 12 },
  stageMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  stageName: { fontSize: 13, fontWeight: '600', color: '#171B20' },
  stageStatus: { fontSize: 11, color: '#68717A' },
  ganttTrack: { height: 11, backgroundColor: '#EEF1F4', borderRadius: 6, overflow: 'hidden' },
  ganttBar: { height: '100%', borderRadius: 6 },
  manpowerRow: { marginBottom: 11 },
  manpowerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  manpowerLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  manpowerName: { fontSize: 13, fontWeight: '600', color: '#171B20' },
  manpowerCount: { fontSize: 12, fontWeight: '700', color: '#303840' },
  manpowerShort: { color: '#A77A17' },
  actionsRow: { flexDirection: 'row', gap: 10 },
  adjustBtn: { flex: 1, height: 48, borderRadius: 10, paddingHorizontal: 10 },
  lockBtn: { flex: 1.3, height: 48, borderRadius: 10, paddingHorizontal: 12 },
  lockBtnDone: { backgroundColor: '#36A875' },
});
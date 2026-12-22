import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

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
      Alert.alert(
        'Baseline Locked',
        'Unlock the baseline before adjusting the schedule.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Unlock',
            onPress: () => {
              setLocked(false);
              if (onDelayRisk) onDelayRisk(projectName);
            },
          },
        ]
      );
      return;
    }

    if (onDelayRisk) {
      onDelayRisk(projectName);
    } else {
      Alert.alert('Adjust Schedule', 'Open Delay Risk to apply recovery shifts.');
    }
  };

  const handleLockBaseline = () => {
    if (locked) {
      Alert.alert(
        'Unlock Baseline Plan',
        `Allow further edits to ${projectName}'s baseline schedule?`,
        [
          { text: 'Keep Locked', style: 'cancel' },
          {
            text: 'Unlock',
            onPress: () => setLocked(false),
          },
        ]
      );
      return;
    }

    Alert.alert(
      'Lock Baseline Plan',
      'Are you sure you want to lock this baseline schedule?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Lock Plan',
          onPress: () => {
            setLocked(true);
            Alert.alert('Locked', `${projectName} baseline plan is now locked.`);
          },
        },
      ]
    );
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

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack || onDashboard}>
          <Ionicons name="chevron-back" size={24} color="#171B20" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>AI Schedule & Manpower</Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {metaParts.join(' · ')}
          </Text>
        </View>
        <View style={styles.headerRightSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {lastRecovery && (
          <View style={styles.recoveryBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#25865C" />
            <Text style={styles.recoveryText}>
              Updated by AI Recovery ({lastRecovery.appliedCount || 1} action(s), ~
              {Number(lastRecovery.recoveryDays || 0).toFixed(1)}d saved)
            </Text>
          </View>
        )}

        {locked && (
          <View style={styles.lockedBanner}>
            <Ionicons name="lock-closed" size={16} color="#1E3A8A" />
            <Text style={styles.lockedBannerText}>
              Baseline locked for variance tracking. Tap Lock/Unlock to modify.
            </Text>
          </View>
        )}

        {/* GANTT TIMELINE */}
        <View style={styles.card}>
          <View style={styles.cardTopRow}>
            <Text style={styles.cardTitle}>Baseline Schedule Plan</Text>
            {onDelayRisk && (
              <TouchableOpacity onPress={() => onDelayRisk(projectName)}>
                <Text style={styles.linkText}>Delay Risk →</Text>
              </TouchableOpacity>
            )}
          </View>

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
          <Text style={styles.cardTitle}>Manpower Estimate (Current Stage)</Text>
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
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: isShort ? '#D6A020' : '#2864DF',
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* ACTIONS */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.adjustBtn} onPress={handleAdjustSchedule}>
            <Text style={styles.adjustText}>Adjust Schedule</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.lockBtn, locked && styles.lockBtnDone]}
            onPress={handleLockBaseline}
          >
            <Ionicons
              name={locked ? 'lock-closed' : 'lock-open-outline'}
              size={16}
              color="#FFFFFF"
            />
            <Text style={styles.lockText}>
              {locked ? 'Baseline Locked' : 'Lock Baseline Plan'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        {[
          { name: 'Dashboard', icon: 'grid-outline', activeIcon: 'grid' },
          { name: 'Schedule', icon: 'calendar-outline', activeIcon: 'calendar' },
          { name: 'Quality', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark' },
          { name: 'Reports', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
          { name: 'Profile', icon: 'person-outline', activeIcon: 'person' },
        ].map((item) => {
          const active = item.name === 'Schedule';
          return (
            <TouchableOpacity
              key={item.name}
              style={styles.navItem}
              onPress={() => handleTabSelection(item.name)}
            >
              <Ionicons
                name={active ? item.activeIcon : item.icon}
                size={23}
                color={active ? '#2864DF' : '#68717A'}
              />
              <Text style={[styles.navText, active && styles.activeNavText]}>{item.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    height: 64,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E8EB',
  },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 6 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#171B20' },
  headerSub: { fontSize: 12, color: '#626A73', marginTop: 1 },
  headerRightSpacer: { width: 32 },
  scrollContent: { padding: 16, paddingBottom: 24 },
  recoveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FAF4',
    borderWidth: 1,
    borderColor: '#B9DDC8',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  recoveryText: { flex: 1, fontSize: 12, fontWeight: '600', color: '#25865C' },
  lockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF4FF',
    borderWidth: 1,
    borderColor: '#C7DAFF',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  lockedBannerText: { flex: 1, fontSize: 12, fontWeight: '600', color: '#1E3A8A' },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E3E7',
    borderRadius: 12,
    padding: 15,
    marginBottom: 14,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#171B20' },
  linkText: { fontSize: 12, fontWeight: '700', color: '#2864DF' },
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
    marginBottom: 4,
  },
  manpowerLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  manpowerName: { fontSize: 13, fontWeight: '600', color: '#171B20' },
  manpowerCount: { fontSize: 12, fontWeight: '700', color: '#303840' },
  manpowerShort: { color: '#A77A17' },
  barTrack: { height: 8, backgroundColor: '#E4E6E9', borderRadius: 999, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  adjustBtn: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C9CDD1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustText: { fontSize: 14, fontWeight: '600', color: '#171B20' },
  lockBtn: {
    flex: 1.3,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#2864DF',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBtnDone: { backgroundColor: '#36A875' },
  lockText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  bottomNavigation: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E3E7',
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  navText: { fontSize: 11, color: '#68717A' },
  activeNavText: { color: '#2864DF', fontWeight: '600' },
});
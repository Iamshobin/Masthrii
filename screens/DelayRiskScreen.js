import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const FACTORS = [
  { id: 'rain', label: 'Heavy rainfall forecast (7 days)', pct: 75, icon: 'rainy' },
  { id: 'cement', label: 'Cement stock below threshold', pct: 55, icon: 'cube' },
  { id: 'crew', label: 'Mason crew short by 20%', pct: 42, icon: 'construct' },
];

const RECOMMENDATIONS = [
  {
    id: 'r1',
    title: 'Reschedule concreting to avoid rain window',
    impact: 'Impact: recovery 4-6 days',
    days: 5,
    selected: true,
  },
  {
    id: 'r2',
    title: 'Expedite cement order (+15 tons)',
    impact: 'Impact: recovery 3-4 days',
    days: 3.5,
    selected: true,
  },
  {
    id: 'r3',
    title: 'Redistribute 5 masons from Site B',
    impact: 'Impact: recovery 5 days',
    days: 5,
    selected: true,
  },
];

const BASELINE_SLIP_DAYS = 12;

export default function DelayRiskScreen({
  route,
  navigation,
  projectName: propProjectName,
  onBack,
  onApplyRecommendations,
  onTabPress,
}) {
  const projectName =
    propProjectName || route?.params?.projectName || 'Metro Office Block';
  const [actions, setActions] = useState(RECOMMENDATIONS);
  const [applied, setApplied] = useState(false);

  const toggleAction = (id) => {
    setActions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
    setApplied(false);
  };

  const selectedActions = useMemo(
    () => actions.filter((a) => a.selected),
    [actions]
  );

  const totalRecovery = useMemo(
    () => selectedActions.reduce((sum, a) => sum + a.days, 0),
    [selectedActions]
  );

  const effectiveRecovery = Math.min(BASELINE_SLIP_DAYS, totalRecovery);
  const remainingSlip = Math.max(0, Number((BASELINE_SLIP_DAYS - totalRecovery).toFixed(1)));

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const handleApply = () => {
    if (selectedActions.length === 0) {
      Alert.alert('Select an Action', 'Choose at least one recovery recommendation to apply.');
      return;
    }

    const payload = {
      projectName,
      appliedCount: selectedActions.length,
      recoveryDays: effectiveRecovery,
      rawRecoveryDays: totalRecovery,
      remainingSlip,
    };

    setApplied(true);

    if (onApplyRecommendations) {
      onApplyRecommendations(payload);
    } else if (route?.params?.onApplyRecommendations) {
      route.params.onApplyRecommendations(payload);
    }

    Alert.alert(
      'Baseline Updated',
      `Applied ${selectedActions.length} action(s) (~${effectiveRecovery.toFixed(
        1
      )} days recovery; est. remaining slip: ${remainingSlip}d). Procurement and site team notified.`
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Delay Prediction & Recovery</Text>
          <Text style={styles.headerSub}>{projectName}</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Risk Banner */}
        <View style={styles.alertCard}>
          <View style={styles.alertTop}>
            <Ionicons name="alert-circle" size={20} color="#DC2626" />
            <Text style={styles.alertTitle}>
              {remainingSlip > 0 ? 'High Risk of Delay' : 'Recovery Target Met'}
            </Text>
          </View>
          <Text style={styles.alertSub}>
            Estimated slip: 12–16 days vs. baseline plan · Post-action est.: {remainingSlip}d
          </Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>AI Risk Assessment</Text>
          </View>
        </View>

        {/* Contributing Factors */}
        <Text style={styles.sectionTitle}>Contributing Factors</Text>
        <View style={styles.card}>
          {FACTORS.map((f, idx) => (
            <View key={f.id} style={[styles.factorRow, idx > 0 && styles.factorBorder]}>
              <View style={styles.factorHeader}>
                <View style={styles.factorLeft}>
                  <Ionicons name={f.icon} size={16} color="#475569" />
                  <Text style={styles.factorLabel}>{f.label}</Text>
                </View>
                <Text style={styles.factorPct}>{f.pct}%</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${f.pct}%` }]} />
              </View>
            </View>
          ))}
        </View>

        {/* AI Recommended Actions */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>AI Recommended Actions</Text>
          <Text style={styles.recoverySummary}>
            {selectedActions.length} selected · -{effectiveRecovery.toFixed(1)}d
          </Text>
        </View>

        {actions.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.actionCard, item.selected && styles.actionCardSelected]}
            onPress={() => toggleAction(item.id)}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, item.selected && styles.checkboxChecked]}>
              {item.selected && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
            </View>
            <View style={styles.actionTextWrap}>
              <Text style={styles.actionTitle}>{item.title}</Text>
              <Text style={styles.actionImpact}>{item.impact}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.applyBtn, applied && styles.applyBtnDone]}
          onPress={handleApply}
          activeOpacity={0.85}
        >
          <Text style={styles.applyBtnText}>
            {applied ? 'RECOMMENDATIONS APPLIED' : 'APPLY RECOMMENDATIONS'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.footerNote}>
          This will update schedule baseline and notify procurement & site team.
        </Text>
      </ScrollView>

      {onTabPress && (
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
                onPress={() => onTabPress(item.name)}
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
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  headerSub: { fontSize: 12, color: '#64748B', marginTop: 1 },
  headerSpacer: { width: 32 },
  content: { padding: 16, paddingBottom: 32 },
  alertCard: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
  },
  alertTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  alertTitle: { fontSize: 15, fontWeight: '700', color: '#B91C1C' },
  alertSub: { fontSize: 13, color: '#374151', marginTop: 4 },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#DC2626' },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  recoverySummary: { fontSize: 12, fontWeight: '700', color: '#15803D' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 18,
  },
  factorRow: { paddingVertical: 8 },
  factorBorder: { borderTopWidth: 1, borderTopColor: '#F1F5F9', marginTop: 6, paddingTop: 12 },
  factorHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  factorLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  factorLabel: { fontSize: 13, fontWeight: '600', color: '#111827', flexShrink: 1 },
  factorPct: { fontSize: 13, fontWeight: '700', color: '#EA580C' },
  track: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    marginTop: 8,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: '#F97316', borderRadius: 999 },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  actionCardSelected: { borderColor: '#86EFAC', backgroundColor: '#F8FFF9' },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: '#16A34A', borderColor: '#16A34A' },
  actionTextWrap: { flex: 1 },
  actionTitle: { fontSize: 13, fontWeight: '600', color: '#111827' },
  actionImpact: { fontSize: 12, color: '#64748B', marginTop: 2 },
  applyBtn: {
    marginTop: 10,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyBtnDone: { backgroundColor: '#15803D' },
  applyBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14, letterSpacing: 0.4 },
  footerNote: { fontSize: 12, color: '#64748B', textAlign: 'center', marginTop: 8 },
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
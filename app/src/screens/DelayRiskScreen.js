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
import {
  BottomNavBar,
  PrimaryButton,
  ProgressBar,
  ScreenHeader,
  SectionHeader,
  StatusBadge,
} from '../components';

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
  const remainingSlip = Math.max(
    0,
    Number((BASELINE_SLIP_DAYS - totalRecovery).toFixed(1))
  );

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
      Alert.alert(
        'Select an Action',
        'Choose at least one recovery recommendation to apply.'
      );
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
      <ScreenHeader
        title="Delay Prediction & Recovery"
        subtitle={projectName}
        onBack={handleBack}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Risk Banner */}
        <View style={styles.alertCard}>
          <View style={styles.alertTop}>
            <Ionicons name="alert-circle" size={20} color="#DC2626" />
            <Text style={styles.alertTitle}>
              {remainingSlip > 0 ? 'High Risk of Delay' : 'Recovery Target Met'}
            </Text>
          </View>
          <Text style={styles.alertSub}>
            Estimated slip: 12–16 days vs. baseline plan · Post-action est.:{' '}
            {remainingSlip}d
          </Text>
          <View style={styles.badgeWrap}>
            <StatusBadge
              status="AI Risk Assessment"
              color="#DC2626"
              background="#FEE2E2"
            />
          </View>
        </View>

        {/* Contributing Factors */}
        <SectionHeader title="Contributing Factors" style={styles.sectionSpacing} />
        <View style={styles.card}>
          {FACTORS.map((f, idx) => (
            <View
              key={f.id}
              style={[styles.factorRow, idx > 0 && styles.factorBorder]}
            >
              <View style={styles.factorHeader}>
                <View style={styles.factorLeft}>
                  <Ionicons name={f.icon} size={16} color="#475569" />
                  <Text style={styles.factorLabel}>{f.label}</Text>
                </View>
                <Text style={styles.factorPct}>{f.pct}%</Text>
              </View>
              <View style={styles.barWrap}>
                <ProgressBar
                  progress={f.pct}
                  color="#F97316"
                  trackColor="#E2E8F0"
                  height={8}
                />
              </View>
            </View>
          ))}
        </View>

        {/* AI Recommended Actions */}
        <SectionHeader
          title="AI Recommended Actions"
          actionLabel={`${selectedActions.length} selected · -${effectiveRecovery.toFixed(1)}d`}
          onActionPress={handleApply}
          style={styles.sectionSpacing}
        />

        {actions.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.actionCard, item.selected && styles.actionCardSelected]}
            onPress={() => toggleAction(item.id)}
            activeOpacity={0.8}
          >
            <View
              style={[styles.checkbox, item.selected && styles.checkboxChecked]}
            >
              {item.selected && (
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              )}
            </View>
            <View style={styles.actionTextWrap}>
              <Text style={styles.actionTitle}>{item.title}</Text>
              <Text style={styles.actionImpact}>{item.impact}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <PrimaryButton
          title={
            applied ? 'RECOMMENDATIONS APPLIED' : 'APPLY RECOMMENDATIONS'
          }
          onPress={handleApply}
          style={[styles.applyBtn, applied && styles.applyBtnDone]}
        />
        <Text style={styles.footerNote}>
          This will update schedule baseline and notify procurement & site team.
        </Text>
      </ScrollView>

      {onTabPress && (
        <BottomNavBar activeTab="Schedule" onTabPress={onTabPress} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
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
  badgeWrap: { alignSelf: 'flex-start', marginTop: 8 },
  sectionSpacing: { marginBottom: 10 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 18,
  },
  factorRow: { paddingVertical: 8 },
  factorBorder: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 6,
    paddingTop: 12,
  },
  factorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  factorLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  factorLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    flexShrink: 1,
  },
  factorPct: { fontSize: 13, fontWeight: '700', color: '#EA580C' },
  barWrap: { marginTop: 8 },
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
    borderRadius: 10,
    height: 48,
  },
  applyBtnDone: { backgroundColor: '#15803D' },
  footerNote: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
  },
});
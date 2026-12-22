import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const CHART_DATA = [
  { label: 'W1', planned: 42, actual: 31 },
  { label: 'W2', planned: 56, actual: 46 },
  { label: 'W3', planned: 70, actual: 54 },
  { label: 'W4', planned: 82, actual: 66 },
  { label: 'W5', planned: 94, actual: 78 },
  { label: 'W6', planned: 100, actual: 88 },
];

const CADENCES = ['Weekly Report', 'Monthly Report'];
const PROJECTS = [
  'All Projects',
  'Riverside Apartments',
  'Metro Office Block',
  'Lakeview Villas',
];

const PROJECT_OFFSETS = {
  'All Projects': { plannedDelta: 0, actualDelta: 0, baseIssues: 6, efficiency: 94 },
  'Riverside Apartments': { plannedDelta: 4, actualDelta: 5, baseIssues: 2, efficiency: 96 },
  'Metro Office Block': { plannedDelta: 6, actualDelta: -9, baseIssues: 3, efficiency: 89 },
  'Lakeview Villas': { plannedDelta: -2, actualDelta: 4, baseIssues: 1, efficiency: 97 },
};

export default function ReportsScreen({
  navigation,
  onBack,
  onTabPress,
  flaggedCount = 0,
  lastRecovery = null,
  dailyLogs = [],
}) {
  const [cadenceIdx, setCadenceIdx] = useState(0);
  const [projectIdx, setProjectIdx] = useState(0);
  const [pickerType, setPickerType] = useState(null); // 'cadence' | 'project' | null
  const [exporting, setExporting] = useState(false);

  const cadence = CADENCES[cadenceIdx];
  const selectedProject = PROJECTS[projectIdx];

  const pickerConfig = useMemo(() => {
    if (pickerType === 'cadence') {
      return {
        title: 'Select Report Cadence',
        options: CADENCES,
        selectedIndex: cadenceIdx,
        onSelect: (idx) => setCadenceIdx(idx),
      };
    }
    if (pickerType === 'project') {
      return {
        title: 'Select Project',
        options: PROJECTS,
        selectedIndex: projectIdx,
        onSelect: (idx) => setProjectIdx(idx),
      };
    }
    return null;
  }, [pickerType, cadenceIdx, projectIdx]);

  const chartSeries = useMemo(() => {
    const offset = PROJECT_OFFSETS[selectedProject] || PROJECT_OFFSETS['All Projects'];
    const cadenceBoost = cadence === 'Monthly Report' ? 2 : 0;
    const recoveryBoost =
      lastRecovery &&
      (selectedProject === 'All Projects' ||
        selectedProject.toLowerCase() === String(lastRecovery.projectName || '').toLowerCase())
        ? Math.min(8, Math.round((Number(lastRecovery.recoveryDays) || 0) * 0.6))
        : 0;

    return CHART_DATA.map((d) => ({
      ...d,
      planned: Math.max(10, Math.min(100, d.planned + offset.plannedDelta)),
      actual: Math.max(
        10,
        Math.min(100, d.actual + offset.actualDelta + cadenceBoost + recoveryBoost)
      ),
    }));
  }, [selectedProject, cadence, lastRecovery]);

  const summary = useMemo(() => {
    const offset = PROJECT_OFFSETS[selectedProject] || PROJECT_OFFSETS['All Projects'];
    const basePlanned = 82 + offset.plannedDelta;
    const recoveryBoost =
      lastRecovery &&
      (selectedProject === 'All Projects' ||
        selectedProject.toLowerCase() === String(lastRecovery.projectName || '').toLowerCase())
        ? Math.min(6, Math.round((Number(lastRecovery.recoveryDays) || 0) * 0.5))
        : 0;
    const actual = Math.max(
      10,
      Math.min(100, 74 + offset.actualDelta + recoveryBoost + (dailyLogs.length > 0 ? 1 : 0))
    );
    const delta = actual - basePlanned;
    const totalIssues = offset.baseIssues + flaggedCount;
    const pendingIssues = 2 + flaggedCount;
    const resolvedIssues = Math.max(0, totalIssues - pendingIssues);

    return {
      planned: basePlanned,
      actual,
      delta,
      totalIssues,
      resolvedIssues,
      pendingIssues,
      efficiency: Math.min(99, offset.efficiency + recoveryBoost),
    };
  }, [selectedProject, flaggedCount, lastRecovery, dailyLogs.length]);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };
  const handleExportPdf = async () => {
  if (exporting) return;
  setExporting(true);

  try {
    const Print = require('expo-print');

    const rowsHtml = chartSeries
      .map(
        (d) =>
          `<tr><td style="padding:8px;border:1px solid #cbd5e1;">${d.label}</td><td style="padding:8px;border:1px solid #cbd5e1;">${d.planned}%</td><td style="padding:8px;border:1px solid #cbd5e1;">${d.actual}%</td></tr>`
      )
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
        <head><meta charset="utf-8" /></head>
        <body style="font-family: Arial, sans-serif; padding: 24px; color: #111827;">
          <h1 style="margin: 0 0 6px;">Measthri — ${cadence}</h1>
          <p style="margin: 0 0 16px; color: #475569;">Project: ${selectedProject}</p>
          <p><strong>Planned vs Actual:</strong> ${summary.planned}% / ${summary.actual}% (${
      summary.delta >= 0 ? `+${summary.delta}%` : `${summary.delta}%`
    })</p>
          <p><strong>Quality Issues:</strong> ${summary.totalIssues} total (${summary.resolvedIssues} resolved, ${summary.pendingIssues} pending)</p>
          <p><strong>Avg. Resolution Time:</strong> 2.3 days &nbsp;|&nbsp; <strong>Manpower Efficiency:</strong> ${summary.efficiency}%</p>
          <table style="width:100%;border-collapse:collapse;margin-top:16px;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">Period</th>
                <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">Planned</th>
                <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">Actual</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `;

    await Print.printAsync({ html });
  } catch (error) {
    console.error('PDF Print Error:', error);
    Alert.alert('Export Failed', error?.message || String(error));
  } finally {
    setExporting(false);
  }
};
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Reports & Analytics</Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {cadence} — {selectedProject}
          </Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Dropdown Filter Triggers */}
        <View style={styles.filters}>
          <TouchableOpacity
            style={[styles.filterBtn, pickerType === 'cadence' && styles.filterBtnActive]}
            onPress={() => setPickerType('cadence')}
            activeOpacity={0.8}
          >
            <Text style={styles.filterText} numberOfLines={1}>
              {cadence}
            </Text>
            <Ionicons
              name={pickerType === 'cadence' ? 'chevron-up' : 'chevron-down'}
              size={16}
              color="#475569"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterBtn, pickerType === 'project' && styles.filterBtnActive]}
            onPress={() => setPickerType('project')}
            activeOpacity={0.8}
          >
            <Text style={styles.filterText} numberOfLines={1}>
              {selectedProject}
            </Text>
            <Ionicons
              name={pickerType === 'project' ? 'chevron-up' : 'chevron-down'}
              size={16}
              color="#475569"
            />
          </TouchableOpacity>
        </View>

        {/* Grouped Bar Chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {cadence === 'Weekly Report'
              ? 'Weekly Progress vs Plan (W1 - W6)'
              : 'Monthly Cumulative Progress vs Plan'}
          </Text>
          <View style={styles.chartArea}>
            {chartSeries.map((d) => (
              <View key={d.label} style={styles.barGroup}>
                <View style={styles.barsRow}>
                  <View style={[styles.bar, styles.plannedBar, { height: `${d.planned}%` }]} />
                  <View style={[styles.bar, styles.actualBar, { height: `${d.actual}%` }]} />
                </View>
                <Text style={styles.barLabel}>{d.label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#2563EB' }]} />
              <Text style={styles.legendText}>Planned</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#93C5FD' }]} />
              <Text style={styles.legendText}>Actual</Text>
            </View>
          </View>
        </View>

        {/* Summary Metrics Grid */}
        <View style={styles.metricsCard}>
          <View style={styles.metricsRow}>
            <View style={[styles.metricCell, styles.metricRightBorder]}>
              <Text style={styles.metricLabel}>Planned vs Actual Progress</Text>
              <Text style={styles.metricValue}>
                {summary.planned}% / <Text style={{ color: '#2563EB' }}>{summary.actual}%</Text>
              </Text>
              <Text
                style={[
                  styles.metricDelta,
                  summary.delta >= 0 && styles.metricDeltaPositive,
                ]}
              >
                {summary.delta >= 0 ? `▲ +${summary.delta}% ahead` : `▼ ${summary.delta}% behind`}
              </Text>
            </View>
            <View style={styles.metricCell}>
              <Text style={styles.metricLabel}>Quality Issues Logged</Text>
              <Text style={styles.metricValue}>{summary.totalIssues} Issues</Text>
              <Text style={styles.metricSub}>
                {summary.resolvedIssues} resolved, {summary.pendingIssues} pending
              </Text>
            </View>
          </View>
          <View style={[styles.metricsRow, styles.metricTopBorder]}>
            <View style={[styles.metricCell, styles.metricRightBorder]}>
              <Text style={styles.metricLabel}>Avg. Resolution Time</Text>
              <Text style={styles.metricValue}>2.3 days</Text>
            </View>
            <View style={styles.metricCell}>
              <Text style={styles.metricLabel}>Manpower Efficiency</Text>
              <Text style={styles.metricValue}>{summary.efficiency}%</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.exportBtn, exporting && styles.exportBtnDisabled]}
          onPress={handleExportPdf}
          activeOpacity={0.85}
          disabled={exporting}
        >
          <Ionicons name="download-outline" size={18} color="#FFFFFF" />
          <Text style={styles.exportText}>
            {exporting ? 'GENERATING PDF...' : 'EXPORT PDF REPORT'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.shareNote}>Auto-share with Project Stakeholders</Text>
      </ScrollView>

      {/* Dropdown Picker Modal */}
      <Modal
        visible={Boolean(pickerConfig)}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerType(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerType(null)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{pickerConfig?.title}</Text>
              <TouchableOpacity onPress={() => setPickerType(null)} hitSlop={8}>
                <Ionicons name="close" size={22} color="#475569" />
              </TouchableOpacity>
            </View>

            {pickerConfig?.options.map((option, idx) => {
              const isSelected = idx === pickerConfig.selectedIndex;
              return (
                <TouchableOpacity
                  key={option}
                  style={[styles.optionRow, isSelected && styles.optionRowActive]}
                  onPress={() => {
                    pickerConfig.onSelect(idx);
                    setPickerType(null);
                  }}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.optionText, isSelected && styles.optionTextActive]}>
                    {option}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={20} color="#2563EB" />
                  )}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {onTabPress && (
        <View style={styles.bottomNavigation}>
          {[
            { name: 'Dashboard', icon: 'grid-outline', activeIcon: 'grid' },
            { name: 'Schedule', icon: 'calendar-outline', activeIcon: 'calendar' },
            { name: 'Quality', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark' },
            { name: 'Reports', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
            { name: 'Profile', icon: 'person-outline', activeIcon: 'person' },
          ].map((item) => {
            const active = item.name === 'Reports';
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
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 6 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  headerSub: { fontSize: 12, color: '#64748B', marginTop: 1 },
  headerSpacer: { width: 32 },
  content: { padding: 16, paddingBottom: 32 },
  filters: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  filterBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  filterBtnActive: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  filterText: { fontSize: 13, fontWeight: '600', color: '#111827', flexShrink: 1 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 14,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: '#111827', marginBottom: 14 },
  chartArea: {
    height: 155,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  barGroup: { alignItems: 'center', flex: 1 },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 125,
  },
  bar: { width: 10, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  plannedBar: { backgroundColor: '#2563EB' },
  actualBar: { backgroundColor: '#93C5FD' },
  barLabel: { fontSize: 11, color: '#64748B', marginTop: 6, fontWeight: '600' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 18, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 2 },
  legendText: { fontSize: 12, color: '#475569' },
  metricsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
    overflow: 'hidden',
  },
  metricsRow: { flexDirection: 'row' },
  metricCell: { flex: 1, padding: 14 },
  metricRightBorder: { borderRightWidth: 1, borderRightColor: '#F1F5F9' },
  metricTopBorder: { borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  metricLabel: { fontSize: 12, color: '#64748B', marginBottom: 4 },
  metricValue: { fontSize: 19, fontWeight: '800', color: '#111827' },
  metricDelta: { fontSize: 12, color: '#DC2626', fontWeight: '600', marginTop: 3 },
  metricDeltaPositive: { color: '#15803D' },
  metricSub: { fontSize: 12, color: '#64748B', marginTop: 3 },
  exportBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  exportBtnDisabled: { opacity: 0.7 },
  exportText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14, letterSpacing: 0.4 },
  shareNote: { fontSize: 12, color: '#64748B', textAlign: 'center', marginTop: 8 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  optionRowActive: { backgroundColor: '#EFF6FF' },
  optionText: { fontSize: 14, color: '#334155', fontWeight: '500' },
  optionTextActive: { color: '#1D4ED8', fontWeight: '700' },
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
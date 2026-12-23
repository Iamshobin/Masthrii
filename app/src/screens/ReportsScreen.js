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
  DropdownPickerModal,
  PrimaryButton,
  ScreenHeader,
} from '../components';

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
        selectedValue: cadence,
        onSelect: (val) => {
          const idx = CADENCES.indexOf(val);
          if (idx >= 0) setCadenceIdx(idx);
        },
      };
    }
    if (pickerType === 'project') {
      return {
        title: 'Select Project',
        options: PROJECTS,
        selectedValue: selectedProject,
        onSelect: (val) => {
          const idx = PROJECTS.indexOf(val);
          if (idx >= 0) setProjectIdx(idx);
        },
      };
    }
    return null;
  }, [pickerType, cadence, selectedProject]);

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
      <ScreenHeader
        title="Reports & Analytics"
        subtitle={`${cadence} — ${selectedProject}`}
        onBack={handleBack}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Dropdown Filter Triggers */}
        <View style={styles.filters}>
          <TouchableOpacity
            style={[
              styles.filterBtn,
              pickerType === 'cadence' && styles.filterBtnActive,
            ]}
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
            style={[
              styles.filterBtn,
              pickerType === 'project' && styles.filterBtnActive,
            ]}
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
                  <View
                    style={[
                      styles.bar,
                      styles.plannedBar,
                      { height: `${d.planned}%` },
                    ]}
                  />
                  <View
                    style={[
                      styles.bar,
                      styles.actualBar,
                      { height: `${d.actual}%` },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{d.label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: '#2563EB' }]}
              />
              <Text style={styles.legendText}>Planned</Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: '#93C5FD' }]}
              />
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
                {summary.planned}% /{' '}
                <Text style={{ color: '#2563EB' }}>{summary.actual}%</Text>
              </Text>
              <Text
                style={[
                  styles.metricDelta,
                  summary.delta >= 0 && styles.metricDeltaPositive,
                ]}
              >
                {summary.delta >= 0
                  ? `▲ +${summary.delta}% ahead`
                  : `▼ ${summary.delta}% behind`}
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

        <PrimaryButton
          title={exporting ? 'GENERATING PDF...' : 'EXPORT PDF REPORT'}
          icon="download-outline"
          loading={exporting}
          disabled={exporting}
          onPress={handleExportPdf}
          style={styles.exportBtn}
        />
        <Text style={styles.shareNote}>
          Auto-share with Project Stakeholders
        </Text>
      </ScrollView>

      {/* Dropdown Picker Modal */}
      <DropdownPickerModal
        visible={Boolean(pickerConfig)}
        title={pickerConfig?.title || 'Select Option'}
        options={pickerConfig?.options || []}
        selectedValue={pickerConfig?.selectedValue}
        onSelect={(val) => pickerConfig?.onSelect?.(val)}
        onClose={() => setPickerType(null)}
      />

      {onTabPress && (
        <BottomNavBar
          activeTab="Reports"
          flaggedCount={flaggedCount}
          onTabPress={onTabPress}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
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
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    flexShrink: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },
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
  barLabel: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 6,
    fontWeight: '600',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
    marginTop: 12,
  },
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
  metricDelta: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '600',
    marginTop: 3,
  },
  metricDeltaPositive: { color: '#15803D' },
  metricSub: { fontSize: 12, color: '#64748B', marginTop: 3 },
  exportBtn: {
    borderRadius: 10,
    paddingVertical: 14,
  },
  shareNote: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
  },
});
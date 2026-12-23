import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  BottomNavBar,
  PrimaryButton,
  ScreenHeader,
  SectionHeader,
  StatusBadge,
} from '../components';

const DEFAULT_PHOTO =
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80';

const INITIAL_ISSUES = [
  {
    id: '1',
    severity: 'High',
    title: 'Surface crack — wall panel',
    detail: '(length: 45cm, width: 2.2mm)',
    color: '#DC2626',
    bg: '#FEE2E2',
    boxStyle: { right: '24%', top: '34%', width: 96, height: 82 },
  },
  {
    id: '2',
    severity: 'Medium',
    title: 'Minor surface honeycombing',
    detail: '(area: 0.12 sqm)',
    color: '#D97706',
    bg: '#FEF3C7',
    boxStyle: { left: '14%', top: '48%', width: 88, height: 68 },
  },
  {
    id: '3',
    severity: 'Low',
    title: 'Curing marks — superficial surface discoloration',
    detail: '',
    color: '#16A34A',
    bg: '#DCFCE7',
    boxStyle: { left: '34%', top: '18%', width: 92, height: 54 },
  },
];

export default function QualityCheckScreen({
  route,
  navigation,
  photoUri: propPhotoUri,
  projectName: propProjectName,
  onBack,
  onFlagIssue,
  onTabPress,
}) {
  const projectName =
    propProjectName || route?.params?.projectName || 'Riverside Apartments';
  const panelLabel = route?.params?.panelLabel || 'Wall Panel #14';
  const photoUri = propPhotoUri || route?.params?.photoUri || DEFAULT_PHOTO;

  const [confidence, setConfidence] = useState(94);
  const [issues] = useState(INITIAL_ISSUES);
  const [selectedIssueId, setSelectedIssueId] = useState('1');
  const [flagged, setFlagged] = useState(false);

  useEffect(() => {
    setFlagged(false);
    setConfidence(94);
  }, [photoUri]);

  const selectedIssue =
    issues.find((item) => item.id === selectedIssueId) || issues[0];

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const handleFlagForReview = () => {
    const issuePayload = {
      id: `${Date.now()}`,
      projectName,
      panelLabel,
      issueTitle: selectedIssue.title,
      severity: selectedIssue.severity,
      confidence,
      photoUri,
      highCount: issues.filter((i) => i.severity === 'High').length,
    };

    if (!flagged) {
      setFlagged(true);
      if (onFlagIssue) {
        onFlagIssue(issuePayload);
      } else if (route?.params?.onFlagIssue) {
        route.params.onFlagIssue(issuePayload);
      }
    }

    Alert.alert(
      'Flagged for Review',
      `${panelLabel} defects (${selectedIssue.severity}: ${selectedIssue.title}) have been routed to the Project Manager and logged in the audit trail.`
    );
  };

  const handleReinspect = () => {
    const nextConf = confidence === 94 ? 96 : 94;
    setConfidence(nextConf);
    setFlagged(false);
    Alert.alert('Re-inspection Complete', `CV confidence updated to ${nextConf}%.`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader
        title="AI Quality Inspection"
        subtitle={`${projectName} — ${panelLabel}`}
        onBack={handleBack}
        rightIcon="refresh-outline"
        onRightPress={handleReinspect}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Photo + Bounding Box Overlay */}
        <View style={styles.photoCard}>
          <View style={styles.photoBox}>
            <Image
              source={{ uri: photoUri }}
              style={styles.photo}
              resizeMode="cover"
            />
            <View
              style={[
                styles.crackBox,
                selectedIssue.boxStyle,
                {
                  borderColor: selectedIssue.color,
                  backgroundColor: `${selectedIssue.color}33`,
                },
              ]}
            >
              <View
                style={[
                  styles.crackBadge,
                  { backgroundColor: selectedIssue.color },
                ]}
              >
                <Text style={styles.crackBadgeText} numberOfLines={1}>
                  {selectedIssue.severity} [{confidence}%]
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.enginePill}>
            <Ionicons name="eye-outline" size={14} color="#374151" />
            <Text style={styles.engineText}>
              Detected via Computer Vision Engine
            </Text>
          </View>
        </View>

        {/* Detected Issues */}
        <SectionHeader
          title="Detected Issues"
          actionLabel={`${issues.length} found`}
          style={styles.sectionSpacing}
        />
        {issues.map((issue) => {
          const isSelected = issue.id === selectedIssue.id;
          return (
            <TouchableOpacity
              key={issue.id}
              style={[styles.issueCard, isSelected && styles.issueCardSelected]}
              onPress={() => setSelectedIssueId(issue.id)}
              activeOpacity={0.8}
            >
              <View style={styles.issueLeft}>
                <View style={styles.issueRow}>
                  <StatusBadge
                    status={`[${issue.severity}]`}
                    color={issue.color}
                    background={issue.bg}
                  />
                  <Text style={styles.issueTitle}>{issue.title}</Text>
                </View>
                {issue.detail ? (
                  <Text style={styles.issueDetail}>{issue.detail}</Text>
                ) : null}
              </View>
              <View style={[styles.dot, { backgroundColor: issue.color }]} />
            </TouchableOpacity>
          );
        })}

        {/* Primary Action */}
        <PrimaryButton
          title={flagged ? 'FLAGGED FOR REVIEW' : 'FLAG FOR REVIEW'}
          icon={flagged ? 'checkmark-circle' : 'warning'}
          variant={flagged ? 'primary' : 'danger'}
          onPress={handleFlagForReview}
          style={[styles.flagBtn, flagged && styles.flagBtnDone]}
        />

        <PrimaryButton
          title="Re-inspect Photo"
          variant="outline"
          onPress={handleReinspect}
          style={styles.reinspectBtn}
        />
      </ScrollView>

      {onTabPress && (
        <BottomNavBar activeTab="Quality" onTabPress={onTabPress} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 16, paddingBottom: 32 },
  photoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 18,
  },
  photoBox: {
    height: 195,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  photo: { width: '100%', height: '100%' },
  crackBox: {
    position: 'absolute',
    borderWidth: 2,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  crackBadge: {
    marginTop: -22,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  crackBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  enginePill: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  engineText: { fontSize: 12, color: '#334155', fontWeight: '500' },
  sectionSpacing: { marginBottom: 10 },
  issueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  issueCardSelected: {
    borderColor: '#2864DF',
    backgroundColor: '#F8FAFF',
  },
  issueLeft: { flex: 1, paddingRight: 10 },
  issueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  issueTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    flexShrink: 1,
  },
  issueDetail: { fontSize: 12, color: '#64748B', marginTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  flagBtn: {
    marginTop: 8,
    height: 48,
    borderRadius: 10,
  },
  flagBtnDone: { backgroundColor: '#15803D' },
  reinspectBtn: {
    marginTop: 10,
    height: 46,
    borderRadius: 10,
  },
});
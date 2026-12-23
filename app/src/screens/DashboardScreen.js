import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  AvatarBadge,
  BottomNavBar,
  ConfirmDialog,
  EmptyState,
  FormInput,
  KpiCard,
  ProjectCard,
  SectionHeader,
  SyncBanner,
} from '../components';

const BASE_PROJECTS = [
  {
    id: 1,
    name: 'Riverside Apartments',
    floors: 'G+4',
    area: '42,000 sqft',
    progress: 62,
    status: 'On Track',
    slipDays: 0,
    isAtRisk: false,
    color: '#36A875',
    background: '#E4F7ED',
  },
  {
    id: 2,
    name: 'Metro Office Block',
    floors: 'G+8',
    area: '78,500 sqft',
    progress: 38,
    status: 'At Risk',
    slipDays: 12,
    isAtRisk: true,
    color: '#D6A020',
    background: '#FFF2CD',
  },
  {
    id: 3,
    name: 'Lakeview Villas',
    floors: 'G+2',
    area: '15,200 sqft',
    progress: 81,
    status: 'On Track',
    slipDays: 0,
    isAtRisk: false,
    color: '#36A875',
    background: '#E4F7ED',
  },
];

export default function DashboardScreen({
  user,
  navigation,
  onNewProject,
  onCreateProject,
  onOpenCreateProject,
  onLogout,
  onSchedule,
  onQuality,
  onReports,
  onProfile,
  onDelayRisk,
  onDailyProgress,
  onTabPress,
  flaggedCount = 0,
  lastRecovery = null,
}) {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);

  const loggedInName = useMemo(() => {
    const raw =
      user?.name ||
      user?.fullName ||
      user?.displayName ||
      user?.username ||
      (user?.email ? user.email.split('@')[0] : '') ||
      'there';

    const cleaned = String(raw).replace(/[._-]+/g, ' ').trim();
    if (!cleaned) return 'there';
    return cleaned.split(/\s+/)[0].replace(/\b\w/g, (c) => c.toUpperCase());
  }, [user]);

  const handleNewProjectPress = () => {
    if (typeof onNewProject === 'function') return onNewProject();
    if (typeof onCreateProject === 'function') return onCreateProject();
    if (typeof onOpenCreateProject === 'function') return onOpenCreateProject();
    if (navigation?.navigate) return navigation.navigate('CreateProject');
  };

  const projects = useMemo(() => {
    return BASE_PROJECTS.map((project) => {
      if (
        lastRecovery &&
        project.name.toLowerCase() === String(lastRecovery.projectName || '').toLowerCase()
      ) {
        const remainingSlip = Math.max(
          0,
          Number((project.slipDays - (lastRecovery.recoveryDays || 0)).toFixed(1))
        );
        const stillAtRisk = remainingSlip > 0;
        return {
          ...project,
          slipDays: remainingSlip,
          isAtRisk: stillAtRisk,
          status: stillAtRisk ? 'At Risk' : 'On Track',
          color: stillAtRisk ? '#D6A020' : '#36A875',
          background: stillAtRisk ? '#FFF2CD' : '#E4F7ED',
        };
      }
      return project;
    });
  }, [lastRecovery]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.floors.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  const kpiCounts = useMemo(() => {
    let onTrack = 0;
    let atRisk = 0;
    let delayed = 0;
    for (const p of projects) {
      if (p.slipDays >= 15) delayed += 1;
      else if (p.isAtRisk) atRisk += 1;
      else onTrack += 1;
    }
    return { onTrack, atRisk, delayed };
  }, [projects]);

  const handleTabSelection = (tab) => {
    setActiveTab(tab);

    if (onTabPress) {
      onTabPress(tab);
      return;
    }

    if (tab === 'Schedule' && onSchedule) onSchedule();
    else if (tab === 'Quality' && onQuality) onQuality();
    else if (tab === 'Reports' && onReports) onReports();
    else if (tab === 'Profile') {
      if (onProfile) onProfile();
      else setLogoutDialogVisible(true);
    }
  };

  const syncMessage =
    flaggedCount > 0 || lastRecovery
      ? `${flaggedCount > 0 ? `${flaggedCount} quality issue(s) flagged` : 'Live sync'}${
          lastRecovery
            ? ` · ${lastRecovery.projectName}: -${Number(
                lastRecovery.recoveryDays || 0
              ).toFixed(1)}d slip`
            : ''
        }`
      : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.mainContainer}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.profileSection}>
            <AvatarBadge
              name={loggedInName}
              onPress={() => handleTabSelection('Profile')}
            />
            <View>
              <Text style={styles.greeting}>Hi, {loggedInName}</Text>
              <Text style={styles.projectCount}>
                {projects.length} active projects · Measthri
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerIcon}
              onPress={() =>
                Alert.alert(
                  'Notifications',
                  flaggedCount > 0
                    ? `${flaggedCount} quality issue(s) flagged for review.`
                    : 'No new notifications.'
                )
              }
            >
              <Ionicons name="notifications-outline" size={25} color="#171B20" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.headerIcon}
              onPress={() => setSearchVisible(true)}
            >
              <Ionicons name="search-outline" size={25} color="#171B20" />
            </TouchableOpacity>
          </View>
        </View>

        {/* DASHBOARD CONTENT */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <SyncBanner message={syncMessage} />

          {/* KPI METRICS */}
          <SectionHeader title="KPI metrics banner" />
          <View style={styles.kpiContainer}>
            <KpiCard
              value={kpiCounts.onTrack}
              label="On Track"
              icon="checkmark-circle"
              tone="green"
            />
            <KpiCard
              value={kpiCounts.atRisk}
              label="At Risk"
              icon="warning"
              tone="yellow"
            />
            <KpiCard
              value={kpiCounts.delayed}
              label="Delayed"
              icon="alert-circle"
              tone="red"
            />
          </View>

          {/* ACTIVE PROJECTS */}
          <SectionHeader
            title="Active Projects"
            actionLabel={searchQuery.trim().length > 0 ? 'Clear filter' : undefined}
            onActionPress={() => setSearchQuery('')}
          />

          {filteredProjects.length === 0 ? (
            <EmptyState
              icon="search-outline"
              title="No matching projects"
              message={`No active projects matched "${searchQuery.trim()}".`}
              actionTitle="Reset Filter"
              onActionPress={() => setSearchQuery('')}
            />
          ) : (
            filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onDailyProgress={onDailyProgress}
                onDelayRisk={onDelayRisk}
                onMilestones={(projectName) => {
                  if (onSchedule) {
                    onSchedule(projectName);
                  } else {
                    Alert.alert('Milestones', `View milestones for ${projectName}.`);
                  }
                }}
              />
            ))
          )}

          <View style={{ height: 85 }} />
        </ScrollView>

        {/* NEW PROJECT BUTTON */}
        <TouchableOpacity
          style={styles.newProjectButton}
          onPress={handleNewProjectPress}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={25} color="#FFFFFF" />
          <Text style={styles.newProjectText}>New Project</Text>
        </TouchableOpacity>

        {/* BOTTOM NAVIGATION */}
        <BottomNavBar
          activeTab={activeTab}
          flaggedCount={flaggedCount}
          onTabPress={handleTabSelection}
        />

        {/* SEARCH MODAL */}
        <Modal
          visible={searchVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setSearchVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Search Projects</Text>
              <FormInput
                leftIcon="search-outline"
                placeholder="Name, floors (G+4), or status..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
                style={{ marginBottom: 4 }}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  onPress={() => {
                    setSearchQuery('');
                    setSearchVisible(false);
                  }}
                >
                  <Text style={styles.clearText}>Reset</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.doneBtn}
                  onPress={() => setSearchVisible(false)}
                >
                  <Text style={styles.doneBtnText}>Done</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <ConfirmDialog
          visible={logoutDialogVisible}
          title="Profile"
          message="Manage account or log out."
          confirmText="Log out"
          destructive
          onCancel={() => setLogoutDialogVisible(false)}
          onConfirm={() => {
            setLogoutDialogVisible(false);
            onLogout?.();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  mainContainer: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    height: 75,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E8EB',
  },
  profileSection: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontSize: 18, fontWeight: '700', color: '#171B20' },
  projectCount: { fontSize: 13, color: '#626A73', marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 17 },
  headerIcon: { padding: 3 },
  content: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 15 },
  kpiContainer: { flexDirection: 'row', gap: 10, marginBottom: 27 },
  newProjectButton: {
    position: 'absolute',
    right: 18,
    bottom: 88,
    backgroundColor: '#2864DF',
    height: 60,
    minWidth: 104,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  newProjectText: { color: '#FFFFFF', fontSize: 11, fontWeight: '500', marginTop: -2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 18 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#171B20', marginBottom: 12 },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 14,
    marginTop: 10,
  },
  clearText: { fontSize: 14, color: '#626A73', fontWeight: '600' },
  doneBtn: {
    backgroundColor: '#2864DF',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  doneBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
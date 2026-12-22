import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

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

  const loggedInName = useMemo(() => {
    const raw =
      user?.name ||
      user?.fullName ||
      user?.displayName ||
      user?.username ||
      (user?.email ? user.email.split('@')[0] : '') ||
      'there';

    const cleaned = String(raw)
      .replace(/[._-]+/g, ' ')
      .trim();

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
      else {
        Alert.alert('Profile', 'Manage account or log out.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Log out', onPress: onLogout },
        ]);
      }
    }
  };

  const NavItem = ({ name, icon, activeIcon, badgeCount = 0 }) => {
    const active = activeTab === name;

    return (
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => handleTabSelection(name)}
        activeOpacity={0.7}
      >
        <View style={styles.navIconWrap}>
          <Ionicons
            name={active ? activeIcon : icon}
            size={23}
            color={active ? '#2864DF' : '#68717A'}
          />
          {badgeCount > 0 && (
            <View style={styles.badgeDot}>
              <Text style={styles.badgeDotText}>{badgeCount}</Text>
            </View>
          )}
        </View>
        <Text style={[styles.navText, active && styles.activeNavText]}>{name}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.mainContainer}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.profileSection}>
            <TouchableOpacity
              style={styles.avatar}
              onPress={() => handleTabSelection('Profile')}
              activeOpacity={0.8}
            >
              <Ionicons name="person" size={24} color="#FFFFFF" />
            </TouchableOpacity>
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
          {(flaggedCount > 0 || lastRecovery) && (
            <View style={styles.syncBanner}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#2864DF" />
              <Text style={styles.syncText}>
                {flaggedCount > 0 ? `${flaggedCount} quality issue(s) flagged` : 'Live sync'}
                {lastRecovery
                  ? ` · ${lastRecovery.projectName}: -${Number(
                      lastRecovery.recoveryDays || 0
                    ).toFixed(1)}d slip`
                  : ''}
              </Text>
            </View>
          )}

          {/* KPI METRICS */}
          <Text style={styles.sectionTitle}>KPI metrics banner</Text>
          <View style={styles.kpiContainer}>
            <View style={[styles.kpiCard, styles.greenCard]}>
              <View style={styles.kpiTop}>
                <Text style={styles.greenNumber}>{kpiCounts.onTrack}</Text>
                <Ionicons name="checkmark-circle" size={21} color="#36A875" />
              </View>
              <Text style={styles.kpiLabel}>On Track</Text>
            </View>

            <View style={[styles.kpiCard, styles.yellowCard]}>
              <View style={styles.kpiTop}>
                <Text style={styles.yellowNumber}>{kpiCounts.atRisk}</Text>
                <Ionicons name="warning" size={21} color="#D6A020" />
              </View>
              <Text style={styles.kpiLabel}>At Risk</Text>
            </View>

            <View style={[styles.kpiCard, styles.redCard]}>
              <View style={styles.kpiTop}>
                <Text style={styles.redNumber}>{kpiCounts.delayed}</Text>
                <Ionicons name="alert-circle" size={21} color="#D34A4A" />
              </View>
              <Text style={styles.kpiLabel}>Delayed</Text>
            </View>
          </View>

          {/* ACTIVE PROJECTS */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Active Projects</Text>
            {searchQuery.trim().length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.clearSearchText}>Clear filter</Text>
              </TouchableOpacity>
            )}
          </View>

          {filteredProjects.map((project) => {
            const statusLabel =
              project.slipDays > 0
                ? `${project.status} — ${project.slipDays}d slip`
                : project.status;

            return (
              <View key={project.id} style={styles.projectCard}>
                <View style={styles.projectTop}>
                  <Text style={styles.projectName}>{project.name}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: project.background }]}>
                    <Text style={[styles.statusText, { color: project.color }]}>
                      {statusLabel}
                    </Text>
                  </View>
                </View>

                <View style={styles.projectDetails}>
                  <View style={styles.detailItem}>
                    <MaterialCommunityIcons
                      name="office-building-outline"
                      size={15}
                      color="#68717A"
                    />
                    <Text style={styles.detailText}>{project.floors}</Text>
                  </View>

                  <View style={styles.detailItem}>
                    <MaterialCommunityIcons name="triangle-outline" size={15} color="#68717A" />
                    <Text style={styles.detailText}>{project.area}</Text>
                  </View>
                </View>

                <View style={styles.progressHeader}>
                  <Text style={[styles.progressText, { color: project.color }]}>
                    {project.progress}% complete
                  </Text>

                  <View style={styles.cardActionsRight}>
                    {onDailyProgress && (
                      <TouchableOpacity
                        style={styles.logChip}
                        onPress={() => onDailyProgress(project.name)}
                      >
                        <Ionicons name="checkbox-outline" size={14} color="#2864DF" />
                        <Text style={styles.logChipText}>Daily Log</Text>
                      </TouchableOpacity>
                    )}

                    {project.isAtRisk && onDelayRisk && (
                      <TouchableOpacity
                        style={styles.riskChip}
                        onPress={() => onDelayRisk(project.name)}
                      >
                        <Ionicons name="warning-outline" size={14} color="#C33E3E" />
                        <Text style={styles.riskChipText}>Delay Risk</Text>
                      </TouchableOpacity>
                    )}

                    <TouchableOpacity
                      style={styles.milestoneButton}
                      onPress={() => {
                        if (onSchedule) {
                          onSchedule(project.name);
                        } else {
                          Alert.alert('Milestones', `View milestones for ${project.name}.`);
                        }
                      }}
                    >
                      <Ionicons name="flag-outline" size={16} color="#68717A" />
                      <Text style={styles.milestoneText}>Milestones</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${project.progress}%`, backgroundColor: project.color },
                    ]}
                  />
                </View>
              </View>
            );
          })}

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
        <View style={styles.bottomNavigation}>
          <NavItem name="Dashboard" icon="grid-outline" activeIcon="grid" />
          <NavItem name="Schedule" icon="calendar-outline" activeIcon="calendar" />
          <NavItem
            name="Quality"
            icon="shield-checkmark-outline"
            activeIcon="shield-checkmark"
            badgeCount={flaggedCount}
          />
          <NavItem name="Reports" icon="stats-chart-outline" activeIcon="stats-chart" />
          <NavItem name="Profile" icon="person-outline" activeIcon="person" />
        </View>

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
              <TextInput
                style={styles.searchInput}
                placeholder="Name, floors (G+4), or status..."
                placeholderTextColor="#8A9097"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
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
  avatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: '#647D93',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: { fontSize: 18, fontWeight: '700', color: '#171B20' },
  projectCount: { fontSize: 13, color: '#626A73', marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 17 },
  headerIcon: { padding: 3 },
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF4FF',
    borderColor: '#C7DAFF',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
  },
  syncText: { fontSize: 12, fontWeight: '600', color: '#1E3A8A', flex: 1 },
  content: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 15 },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#171B20' },
  clearSearchText: { fontSize: 12, fontWeight: '600', color: '#2864DF' },
  kpiContainer: { flexDirection: 'row', gap: 10, marginBottom: 27 },
  kpiCard: {
    flex: 1,
    height: 82,
    borderRadius: 11,
    borderWidth: 1,
    padding: 11,
    justifyContent: 'space-between',
  },
  greenCard: { backgroundColor: '#F0FAF4', borderColor: '#B9DDC8' },
  yellowCard: { backgroundColor: '#FFF9E9', borderColor: '#EBD99D' },
  redCard: { backgroundColor: '#FFF0F0', borderColor: '#E8C2C2' },
  kpiTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greenNumber: { fontSize: 25, fontWeight: '700', color: '#25865C' },
  yellowNumber: { fontSize: 25, fontWeight: '700', color: '#A77A17' },
  redNumber: { fontSize: 25, fontWeight: '700', color: '#C33E3E' },
  kpiLabel: { fontSize: 13, color: '#20252B' },
  projectCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E3E7',
    borderRadius: 12,
    padding: 15,
    marginBottom: 13,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  projectTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  projectName: { flex: 1, fontSize: 16, fontWeight: '600', color: '#171B20' },
  statusBadge: { borderRadius: 15, paddingHorizontal: 9, paddingVertical: 5 },
  statusText: { fontSize: 11, fontWeight: '500' },
  projectDetails: { flexDirection: 'row', alignItems: 'center', gap: 15, marginTop: 8 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  detailText: { fontSize: 12, color: '#626A73' },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 17,
    marginBottom: 9,
    gap: 8,
  },
  progressText: { fontSize: 13, fontWeight: '500' },
  cardActionsRight: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  logChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EEF4FF',
    borderWidth: 1,
    borderColor: '#C7DAFF',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  logChipText: { fontSize: 11, fontWeight: '600', color: '#2864DF' },
  riskChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF0F0',
    borderWidth: 1,
    borderColor: '#E8C2C2',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  riskChipText: { fontSize: 11, fontWeight: '600', color: '#C33E3E' },
  milestoneButton: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  milestoneText: { fontSize: 12, color: '#626A73' },
  progressBackground: { height: 10, backgroundColor: '#E4E6E9', borderRadius: 10, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 10 },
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
  navIconWrap: { position: 'relative' },
  badgeDot: {
    position: 'absolute',
    top: -4,
    right: -9,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#D34A4A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeDotText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  navText: { fontSize: 11, color: '#68717A' },
  activeNavText: { color: '#2864DF', fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 18 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#171B20', marginBottom: 12 },
  searchInput: {
    height: 46,
    borderWidth: 1,
    borderColor: '#C9CDD1',
    borderRadius: 9,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#171B20',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 14,
    marginTop: 14,
  },
  clearText: { fontSize: 14, color: '#626A73', fontWeight: '600' },
  doneBtn: { backgroundColor: '#2864DF', paddingHorizontal: 16, paddingVertical: 9, borderRadius: 8 },
  doneBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
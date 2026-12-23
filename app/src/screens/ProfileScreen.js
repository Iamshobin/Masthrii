import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  AvatarBadge,
  BottomNavBar,
  ConfirmDialog,
  KpiCard,
  ScreenHeader,
  SectionHeader,
  StatusBadge,
} from '../components';

export default function ProfileScreen({
  user,
  project,
  stats,
  onBack,
  onDashboard,
  onLogout,
  onTabPress,
}) {
  const [offlineSyncEnabled, setOfflineSyncEnabled] = useState(true);
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);

  const email = user?.email || 'arjun@measthri.com';
  const role = user?.role || 'Project Manager';
  const displayName =
    user?.name ||
    (email.toLowerCase().startsWith('arjun')
      ? 'Arjun Menon'
      : email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase()));
  const employeeId = user?.employeeId || 'EMP-2048';
  const activeSites = stats?.activeSites ?? 3;
  const inspectionsCount = stats?.inspections ?? 12;
  const efficiencyPct = stats?.efficiency ?? 94;
  const projectName = project?.projectName || 'Riverside Apartments';

  const handleRowPress = (key) => {
    if (key === 'account') {
      Alert.alert(
        'Account Details',
        `Name: ${displayName}\nRole: ${role}\nEmail: ${email}\nID: ${employeeId}`
      );
    } else if (key === 'projects') {
      Alert.alert(
        'Assigned Projects',
        `Active focus: ${projectName}\nTotal assigned sites: ${activeSites}`
      );
    } else if (key === 'notifications') {
      Alert.alert(
        'Notification Preferences',
        'Delay alerts, quality flags, and daily log reminders are active.'
      );
    } else if (key === 'sync') {
      setOfflineSyncEnabled((prev) => {
        const next = !prev;
        Alert.alert(
          'Offline Sync Settings',
          next
            ? 'Offline Sync Enabled. Site logs and photos will queue locally.'
            : 'Offline Sync Disabled.'
        );
        return next;
      });
    } else if (key === 'help') {
      Alert.alert(
        'Help & Support',
        'Contact Measthri Site Ops or your administrator for access and calibration support.'
      );
    }
  };

  const handleTabSelection = (tab) => {
    if (tab === 'Profile') return;
    if (onTabPress) onTabPress(tab);
    else if (tab === 'Dashboard' && (onDashboard || onBack)) {
      (onDashboard || onBack)();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* HEADER */}
      <ScreenHeader
        title="Profile"
        onBack={onBack || onDashboard}
        rightIcon="notifications-outline"
        onRightPress={() =>
          Alert.alert('Notifications', `No new alerts for ${projectName}.`)
        }
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* PROFILE CARD */}
        <View style={styles.profileCard}>
          <AvatarBadge
            name={displayName}
            size={64}
            backgroundColor="#1E3A5F"
          />
          <View style={styles.profileMeta}>
            <Text style={styles.nameText}>{displayName}</Text>
            <View style={styles.rolePillWrap}>
              <StatusBadge
                status={role}
                color="#2563EB"
                background="#DCE8FF"
              />
            </View>
            <Text style={styles.subMeta} numberOfLines={1}>
              {email}  •  ID: {employeeId}
            </Text>
          </View>
        </View>

        {/* KPI ROW */}
        <View style={styles.kpiRow}>
          <KpiCard
            value={activeSites}
            label="Active Sites"
            icon="business-outline"
            tone="blue"
          />
          <KpiCard
            value={inspectionsCount}
            label="Inspections"
            icon="clipboard-checkmark-outline"
            tone="green"
          />
          <KpiCard
            value={`${efficiencyPct}%`}
            label="Efficiency"
            icon="trending-up"
            tone="yellow"
          />
        </View>

        {/* ACCOUNT & PREFERENCES */}
        <SectionHeader
          title="Account & Preferences"
          style={styles.sectionSpacing}
        />
        <View style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => handleRowPress('account')}
            activeOpacity={0.75}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="person-outline" size={20} color="#334155" />
              <Text style={styles.menuLabel}>Account Details</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuRow, styles.menuBorder]}
            onPress={() => handleRowPress('projects')}
            activeOpacity={0.75}
          >
            <View style={styles.menuLeft}>
              <MaterialCommunityIcons
                name="office-building-outline"
                size={20}
                color="#334155"
              />
              <Text style={styles.menuLabel}>Assigned Projects</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuRow, styles.menuBorder]}
            onPress={() => handleRowPress('notifications')}
            activeOpacity={0.75}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="notifications-outline" size={20} color="#334155" />
              <Text style={styles.menuLabel}>Notification Preferences</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuRow, styles.menuBorder]}
            onPress={() => handleRowPress('sync')}
            activeOpacity={0.75}
          >
            <View style={styles.menuLeft}>
              <MaterialCommunityIcons
                name="cloud-download-outline"
                size={20}
                color="#334155"
              />
              <Text style={styles.menuLabel}>Offline Sync Settings</Text>
            </View>
            <View style={styles.menuRight}>
              <StatusBadge
                status={offlineSyncEnabled ? 'Enabled' : 'Off'}
                color={offlineSyncEnabled ? '#334155' : '#64748B'}
                background={offlineSyncEnabled ? '#E2E8F0' : '#F1F5F9'}
              />
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuRow, styles.menuBorder]}
            onPress={() => handleRowPress('help')}
            activeOpacity={0.75}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="help-circle-outline" size={20} color="#334155" />
              <Text style={styles.menuLabel}>Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* LOG OUT */}
        <TouchableOpacity
          style={styles.logoutCard}
          onPress={() => setLogoutDialogVisible(true)}
          activeOpacity={0.85}
        >
          <Ionicons name="log-out-outline" size={20} color="#DC2626" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <BottomNavBar activeTab="Profile" onTabPress={handleTabSelection} />

      <ConfirmDialog
        visible={logoutDialogVisible}
        title="Log Out"
        message="Are you sure you want to sign out of Measthri?"
        confirmText="Log Out"
        cancelText="Cancel"
        destructive
        onCancel={() => setLogoutDialogVisible(false)}
        onConfirm={() => {
          setLogoutDialogVisible(false);
          onLogout?.();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 28 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    marginBottom: 14,
  },
  profileMeta: { flex: 1 },
  nameText: { fontSize: 19, fontWeight: '700', color: '#0F172A' },
  rolePillWrap: { alignSelf: 'flex-start', marginTop: 5, marginBottom: 6 },
  subMeta: { fontSize: 12, color: '#475569' },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  sectionSpacing: { marginBottom: 10 },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  menuRow: {
    minHeight: 54,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuBorder: { borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  menuLabel: { fontSize: 15, fontWeight: '500', color: '#0F172A' },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logoutCard: {
    height: 54,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: '#DC2626' },
});
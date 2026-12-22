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

  const handleLogoutPress = () => {
    Alert.alert('Log Out', 'Are you sure you want to sign out of Measthri?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          if (onLogout) onLogout();
        },
      },
    ]);
  };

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

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity
          style={styles.bellButton}
          onPress={() =>
            Alert.alert('Notifications', 'No new alerts for ' + projectName + '.')
          }
          activeOpacity={0.75}
        >
          <Ionicons name="notifications-outline" size={23} color="#1E293B" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* PROFILE CARD */}
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>
              {displayName
                .split(' ')
                .slice(0, 2)
                .map((p) => p[0])
                .join('')
                .toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileMeta}>
            <Text style={styles.nameText}>{displayName}</Text>
            <View style={styles.rolePill}>
              <Text style={styles.rolePillText}>{role}</Text>
            </View>
            <Text style={styles.subMeta} numberOfLines={1}>
              {email}  •  ID: {employeeId}
            </Text>
          </View>
        </View>

        {/* KPI ROW */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <View style={styles.kpiTop}>
              <Text style={styles.kpiValue}>{activeSites}</Text>
              <MaterialCommunityIcons name="office-building-outline" size={20} color="#64748B" />
            </View>
            <Text style={styles.kpiLabel}>Active Sites</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiTop}>
              <Text style={styles.kpiValue}>{inspectionsCount}</Text>
              <Ionicons name="clipboard-checkmark-outline" size={20} color="#64748B" />
            </View>
            <Text style={styles.kpiLabel}>Inspections</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiTop}>
              <Text style={styles.kpiValue}>{efficiencyPct}%</Text>
              <Ionicons name="trending-up" size={20} color="#475569" />
            </View>
            <Text style={styles.kpiLabel}>Efficiency</Text>
          </View>
        </View>

        {/* ACCOUNT & PREFERENCES */}
        <Text style={styles.sectionTitle}>Account & Preferences</Text>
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
              <MaterialCommunityIcons name="office-building-outline" size={20} color="#334155" />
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
              <MaterialCommunityIcons name="cloud-download-outline" size={20} color="#334155" />
              <Text style={styles.menuLabel}>Offline Sync Settings</Text>
            </View>
            <View style={styles.menuRight}>
              <View style={[styles.syncBadge, !offlineSyncEnabled && styles.syncBadgeOff]}>
                <Text style={[styles.syncBadgeText, !offlineSyncEnabled && styles.syncBadgeTextOff]}>
                  {offlineSyncEnabled ? 'Enabled' : 'Off'}
                </Text>
              </View>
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
          onPress={handleLogoutPress}
          activeOpacity={0.85}
        >
          <Ionicons name="log-out-outline" size={20} color="#C2412D" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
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
          const active = item.name === 'Profile';
          return (
            <TouchableOpacity
              key={item.name}
              style={styles.navItem}
              onPress={() => {
                if (active) return;
                if (onTabPress) onTabPress(item.name);
                else if (item.name === 'Dashboard' && (onDashboard || onBack)) {
                  (onDashboard || onBack)();
                }
              }}
            >
              <Ionicons
                name={active ? item.activeIcon : item.icon}
                size={22}
                color={active ? '#2864DF' : '#64748B'}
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
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    height: 58,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#0F172A' },
  bellButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 28 },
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
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1E3A5F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  profileMeta: { flex: 1 },
  nameText: { fontSize: 19, fontWeight: '700', color: '#0F172A' },
  rolePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#DCE8FF',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 5,
    marginBottom: 6,
  },
  rolePillText: { fontSize: 12, fontWeight: '600', color: '#2563EB' },
  subMeta: { fontSize: 12, color: '#475569' },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  kpiValue: { fontSize: 21, fontWeight: '700', color: '#2864DF' },
  kpiLabel: { fontSize: 12, color: '#475569', fontWeight: '500' },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 10,
  },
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
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  syncBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  syncBadgeOff: { backgroundColor: '#F1F5F9' },
  syncBadgeText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  syncBadgeTextOff: { color: '#64748B' },
  logoutCard: {
    height: 54,
    backgroundColor: '#FDF2F0',
    borderWidth: 1,
    borderColor: '#F5D5CE',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { fontSize: 15, fontWeight: '600', color: '#C2412D' },
  bottomNavigation: {
    height: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  navText: { fontSize: 11, color: '#64748B' },
  activeNavText: { color: '#2864DF', fontWeight: '600' },
});
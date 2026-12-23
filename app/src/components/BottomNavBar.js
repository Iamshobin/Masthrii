import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NAV_ITEMS = [
  { name: 'Dashboard', icon: 'grid-outline', activeIcon: 'grid' },
  { name: 'Schedule', icon: 'calendar-outline', activeIcon: 'calendar' },
  { name: 'Quality', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark' },
  { name: 'Reports', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
  { name: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

export default function BottomNavBar({
  activeTab,
  onTabPress,
  flaggedCount = 0,
}) {
  if (typeof onTabPress !== 'function') return null;

  return (
    <View style={styles.bottomNavigation}>
      {NAV_ITEMS.map((item) => {
        const active = activeTab === item.name;
        const badgeCount = item.name === 'Quality' ? flaggedCount : 0;

        return (
          <TouchableOpacity
            key={item.name}
            style={styles.navItem}
            onPress={() => onTabPress(item.name)}
            activeOpacity={0.7}
          >
            <View style={styles.navIconWrap}>
              <Ionicons
                name={active ? item.activeIcon : item.icon}
                size={23}
                color={active ? '#2864DF' : '#68717A'}
              />
              {badgeCount > 0 && (
                <View style={styles.badgeDot}>
                  <Text style={styles.badgeDotText}>{badgeCount}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.navText, active && styles.activeNavText]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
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
});
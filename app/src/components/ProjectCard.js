import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';

export default function ProjectCard({
  project,
  onDailyProgress,
  onDelayRisk,
  onMilestones,
}) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.name}>{project.name}</Text>
        <StatusBadge
          status={project.status}
          slipDays={project.slipDays}
          color={project.color}
          background={project.background}
        />
      </View>

      <View style={styles.details}>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons
            name="office-building-outline"
            size={15}
            color="#68717A"
          />
          <Text style={styles.detailText}>{project.floors}</Text>
        </View>

        <View style={styles.detailItem}>
          <MaterialCommunityIcons
            name="triangle-outline"
            size={15}
            color="#68717A"
          />
          <Text style={styles.detailText}>{project.area}</Text>
        </View>
      </View>

      <View style={styles.progressHeader}>
        <Text style={[styles.progressText, { color: project.color }]}>
          {project.progress}% complete
        </Text>

        <View style={styles.actionsRight}>
          {onDailyProgress ? (
            <TouchableOpacity
              style={styles.logChip}
              onPress={() => onDailyProgress(project.name)}
            >
              <Ionicons name="checkbox-outline" size={14} color="#2864DF" />
              <Text style={styles.logChipText}>Daily Log</Text>
            </TouchableOpacity>
          ) : null}

          {project.isAtRisk && onDelayRisk ? (
            <TouchableOpacity
              style={styles.riskChip}
              onPress={() => onDelayRisk(project.name)}
            >
              <Ionicons name="warning-outline" size={14} color="#C33E3E" />
              <Text style={styles.riskChipText}>Delay Risk</Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={styles.milestoneBtn}
            onPress={() => onMilestones?.(project.name)}
          >
            <Ionicons name="flag-outline" size={16} color="#68717A" />
            <Text style={styles.milestoneText}>Milestones</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ProgressBar progress={project.progress} color={project.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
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
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#171B20',
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginTop: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  detailText: {
    fontSize: 12,
    color: '#626A73',
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 17,
    marginBottom: 9,
    gap: 8,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '500',
  },
  actionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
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
  logChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2864DF',
  },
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
  riskChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#C33E3E',
  },
  milestoneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  milestoneText: {
    fontSize: 12,
    color: '#626A73',
  },
});
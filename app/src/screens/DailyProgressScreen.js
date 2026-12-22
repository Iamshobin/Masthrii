import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  StyleSheet,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function DailyProgressScreen({
  project,
  onDashboard,
  onSchedule,
  onQuality,
  onReports,
  onProfile,
  onPhotoCaptured,
  onInspectPhoto,
  onLogSubmitted,
  onTabPress,
}) {
  const projectName = project?.projectName || 'Riverside Apartments';

  const [tasks, setTasks] = useState([
    { id: '1', title: 'Column casting — Block B', completed: true },
    { id: '2', title: 'Brickwork — 3rd floor', completed: true },
    { id: '3', title: 'Plumbing rough-in — 2nd floor', completed: false },
    { id: '4', title: 'Electrical conduit laying', completed: false },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [customTask, setCustomTask] = useState('');
  const [photos, setPhotos] = useState([]);

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks]
  );

  const syncLatestPhoto = (nextPhotos) => {
    const latestUri = nextPhotos[nextPhotos.length - 1] || null;
    if (onPhotoCaptured) {
      onPhotoCaptured(latestUri);
    }
  };

  const toggleTask = (id) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const addCustomTask = () => {
    if (!customTask.trim()) {
      Alert.alert('Required', 'Please enter a task name.');
      return;
    }

    const newTask = {
      id: Date.now().toString(),
      title: customTask.trim(),
      completed: false,
    };

    setTasks((previousTasks) => [...previousTasks, newTask]);
    setCustomTask('');
    setModalVisible(false);
  };

  const openQualityWithPhoto = (uri) => {
    if (onInspectPhoto) {
      onInspectPhoto({ uri, projectName });
      return;
    }
    if (onQuality) {
      onQuality(uri);
    }
  };

  const pickPhotos = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow gallery access to attach site photos.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: 5,
        quality: 0.8,
      });

      if (!result.canceled) {
        const selectedPhotos = result.assets.map((asset) => asset.uri);
        setPhotos((previousPhotos) => {
          const merged = [...previousPhotos, ...selectedPhotos].slice(0, 5);
          syncLatestPhoto(merged);
          return merged;
        });
      }
    } catch {
      Alert.alert('Error', 'Unable to select photos.');
    }
  };

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Required', 'Please allow camera access.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        setPhotos((previousPhotos) => {
          const merged = [...previousPhotos, uri].slice(0, 5);
          syncLatestPhoto(merged);
          return merged;
        });
      }
    } catch {
      Alert.alert('Camera Error', 'Unable to open camera.');
    }
  };

  const removePhoto = (index) => {
    setPhotos((previousPhotos) => {
      const filtered = previousPhotos.filter((_, photoIndex) => photoIndex !== index);
      syncLatestPhoto(filtered);
      return filtered;
    });
  };

  const handleAddPhoto = () => {
    Alert.alert('Attach Site Photo', 'Choose how you want to add a photo.', [
      { text: 'Camera', onPress: takePhoto },
      { text: 'Gallery', onPress: pickPhotos },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const submitDailyLog = () => {
    if (photos.length === 0) {
      Alert.alert(
        'Attach Photos',
        'Please attach at least one site photo before submitting.'
      );
      return;
    }

    const latestUri = photos[photos.length - 1];
    if (onLogSubmitted) {
      onLogSubmitted({
        id: Date.now().toString(),
        projectName,
        completedCount,
        totalCount: tasks.length,
        photoCount: photos.length,
        latestUri,
        submittedAt: new Date().toISOString(),
      });
    }

    Alert.alert(
      'Daily Log Submitted',
      `Project: ${projectName}\nCompleted Tasks: ${completedCount} / ${tasks.length}\nPhotos Attached: ${photos.length}`,
      [
        { text: 'Stay Here', style: 'cancel' },
        {
          text: 'Run AI Quality Check',
          onPress: () => openQualityWithPhoto(latestUri),
        },
      ]
    );
  };

  const handleTabSelection = (tab) => {
    if (onTabPress) {
      onTabPress(tab);
      return;
    }
    if (tab === 'Dashboard' && onDashboard) onDashboard();
    else if (tab === 'Schedule' && onSchedule) onSchedule();
    else if (tab === 'Quality') {
      if (photos.length > 0) openQualityWithPhoto(photos[photos.length - 1]);
      else if (onQuality) onQuality();
    } else if (tab === 'Reports') {
      if (onReports) onReports();
      else Alert.alert('Reports', 'Reports navigation is not wired yet.');
    } else if (tab === 'Profile') {
      if (onProfile) onProfile();
      else Alert.alert('Profile', 'Profile navigation is not wired yet.');
    }
  };

  const NavItem = ({ name, icon, activeIcon }) => {
    const active = name === 'Quality';

    return (
      <TouchableOpacity style={styles.navItem} onPress={() => handleTabSelection(name)}>
        <Ionicons
          name={active ? activeIcon : icon}
          size={23}
          color={active ? '#2864DF' : '#89929B'}
        />
        <Text style={[styles.navText, active && styles.activeNavText]}>{name}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onDashboard}>
            <Ionicons name="arrow-back" size={24} color="#424B54" />
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Daily Progress Update</Text>
            <Text style={styles.dateText}>Day 142 — Thursday, 06 August 2026</Text>
            <Text style={styles.projectText}>{projectName}</Text>
          </View>

          <View style={styles.headerRight} />
        </View>

        {/* MAIN CONTENT */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* PROGRESS CHECKLIST */}
          <View style={styles.checklistCard}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>Today&apos;s Progress Checklist</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {completedCount}/{tasks.length}
                </Text>
              </View>
            </View>

            {tasks.map((task) => (
              <TouchableOpacity
                key={task.id}
                style={styles.taskRow}
                onPress={() => toggleTask(task.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, task.completed && styles.checkedBox]}>
                  {task.completed && <Ionicons name="checkmark" size={17} color="#FFFFFF" />}
                </View>

                <Text
                  style={[styles.taskText, task.completed && styles.completedTaskText]}
                >
                  {task.title}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.addTaskButton}
              onPress={() => setModalVisible(true)}
            >
              <Ionicons name="add" size={21} color="#555E66" />
              <Text style={styles.addTaskText}>Add Custom Task</Text>
            </TouchableOpacity>
          </View>

          {/* SITE PHOTOS */}
          <View style={styles.photoHeadingRow}>
            <Text style={styles.photoHeading}>Attach Site Photos</Text>
            <Text style={styles.photoLimitText}>{photos.length}/5</Text>
          </View>

          <View style={styles.photoContainer}>
            {photos.map((uri, index) => (
              <TouchableOpacity
                key={`${uri}-${index}`}
                style={styles.photoWrapper}
                activeOpacity={0.85}
                onPress={() => openQualityWithPhoto(uri)}
              >
                <Image source={{ uri }} style={styles.sitePhoto} />

                <TouchableOpacity
                  style={styles.removePhotoButton}
                  onPress={() => removePhoto(index)}
                >
                  <Ionicons name="close-circle" size={23} color="#D94B4B" />
                </TouchableOpacity>

                <View style={styles.photoCheck}>
                  <Ionicons name="checkmark-circle" size={24} color="#35A875" />
                </View>

                <View style={styles.scanTag}>
                  <Text style={styles.scanTagText}>AI Scan</Text>
                </View>
              </TouchableOpacity>
            ))}

            {photos.length < 5 && (
              <TouchableOpacity style={styles.addPhotoBox} onPress={handleAddPhoto}>
                <Ionicons name="add" size={31} color="#69737C" />
                <Text style={styles.addPhotoText}>Add Photo</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* AI VISUAL INSPECTION NOTE */}
          <View style={styles.aiNote}>
            <Ionicons name="scan-outline" size={22} color="#2864DF" />
            <Text style={styles.aiNoteText}>
              Photos will be scanned automatically for visual quality inspection. Tap a photo to
              inspect now.
            </Text>
          </View>

          {/* SUBMIT BUTTON */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={submitDailyLog}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>SUBMIT DAILY LOG</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* BOTTOM NAVIGATION */}
        <View style={styles.bottomNavigation}>
          <NavItem name="Dashboard" icon="grid-outline" activeIcon="grid" />
          <NavItem name="Schedule" icon="calendar-outline" activeIcon="calendar" />
          <NavItem
            name="Quality"
            icon="shield-checkmark-outline"
            activeIcon="shield-checkmark"
          />
          <NavItem name="Reports" icon="document-text-outline" activeIcon="document-text" />
          <NavItem name="Profile" icon="person-outline" activeIcon="person" />
        </View>

        {/* CUSTOM TASK MODAL */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <KeyboardAvoidingView
            style={styles.modalBackground}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Add Custom Task</Text>

              <TextInput
                style={styles.taskInput}
                placeholder="Enter task name"
                placeholderTextColor="#9299A1"
                value={customTask}
                onChangeText={setCustomTask}
                returnKeyType="done"
                onSubmitEditing={addCustomTask}
                autoFocus
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setCustomTask('');
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveTaskButton} onPress={addCustomTask}>
                  <Text style={styles.saveTaskText}>Add Task</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F8FB' },
  container: { flex: 1, backgroundColor: '#F4F8FB' },
  header: {
    height: 116,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#DFE4E8',
  },
  backButton: { width: 35, alignItems: 'flex-start' },
  headerContent: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 21, fontWeight: '700', color: '#171B20', textAlign: 'center' },
  dateText: { fontSize: 15, color: '#555E66', marginTop: 5 },
  projectText: { fontSize: 15, color: '#555E66', marginTop: 7 },
  headerRight: { width: 35 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 17, paddingTop: 23, paddingBottom: 20 },
  checklistCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DFE3E7',
    borderRadius: 12,
    padding: 17,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#171B20' },
  countBadge: {
    backgroundColor: '#E8F0FE',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  countBadgeText: { fontSize: 12, fontWeight: '700', color: '#2864DF' },
  taskRow: { minHeight: 43, flexDirection: 'row', alignItems: 'center' },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderColor: '#AEB7BE',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: '#FFFFFF',
  },
  checkedBox: { backgroundColor: '#36A875', borderColor: '#36A875' },
  taskText: { flex: 1, fontSize: 15, color: '#20252B' },
  completedTaskText: { color: '#4B5563', textDecorationLine: 'line-through' },
  addTaskButton: { flexDirection: 'row', alignItems: 'center', marginTop: 9, paddingVertical: 4 },
  addTaskText: { fontSize: 14, color: '#555E66', marginLeft: 5 },
  photoHeadingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 17,
  },
  photoHeading: { fontSize: 18, fontWeight: '700', color: '#171B20' },
  photoLimitText: { fontSize: 13, fontWeight: '600', color: '#626A73' },
  photoContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  photoWrapper: { width: '30%', aspectRatio: 1, position: 'relative' },
  sitePhoto: { width: '100%', height: '100%', borderRadius: 11 },
  photoCheck: { position: 'absolute', top: 6, right: 5, backgroundColor: '#FFFFFF', borderRadius: 20 },
  removePhotoButton: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    zIndex: 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
  },
  scanTag: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    backgroundColor: 'rgba(23, 27, 32, 0.78)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  scanTagText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  addPhotoBox: {
    width: '30%',
    aspectRatio: 1,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#AEB7BE',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoText: { fontSize: 13, color: '#555E66', marginTop: 3 },
  aiNote: { flexDirection: 'row', alignItems: 'center', marginTop: 22, gap: 10 },
  aiNoteText: { flex: 1, fontSize: 14, lineHeight: 21, color: '#414A53' },
  submitButton: {
    height: 52,
    backgroundColor: '#2864DF',
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    elevation: 3,
  },
  submitButtonText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  bottomNavigation: {
    height: 63,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#DFE4E8',
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  navText: { fontSize: 11, color: '#68717A' },
  activeNavText: { color: '#2864DF', fontWeight: '600' },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  modalCard: { width: '100%', backgroundColor: '#FFFFFF', padding: 22, borderRadius: 13 },
  modalTitle: { fontSize: 19, fontWeight: '700', color: '#171B20', marginBottom: 17 },
  taskInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#C8CED4',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#171B20',
  },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 20 },
  cancelButton: { padding: 11 },
  cancelText: { fontSize: 14, color: '#555E66' },
  saveTaskButton: {
    backgroundColor: '#2864DF',
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 7,
  },
  saveTaskText: { color: '#FFFFFF', fontWeight: '600' },
});
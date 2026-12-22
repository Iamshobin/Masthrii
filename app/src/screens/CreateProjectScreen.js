import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function CreateProjectScreen({ onBack, onGeneratePlan }) {
  const [projectName, setProjectName] = useState('');
  const [buildingType, setBuildingType] = useState('Residential G+4 Apartments');
  const [area, setArea] = useState('');
  const [floors, setFloors] = useState(5);
  const [months, setMonths] = useState('12');
  const [location, setLocation] = useState('');
  const [showBuildingOptions, setShowBuildingOptions] = useState(false);
  const [errors, setErrors] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);

  const buildingOptions = [
    { label: 'Residential G+4 Apartments', defaultFloors: 5 },
    { label: 'Residential Villas', defaultFloors: 2 },
    { label: 'Commercial Building', defaultFloors: 6 },
    { label: 'Office Building', defaultFloors: 8 },
    { label: 'Industrial Building', defaultFloors: 2 },
    { label: 'Hospital', defaultFloors: 5 },
    { label: 'Educational Institution', defaultFloors: 4 },
    { label: 'Other', defaultFloors: 3 },
  ];

  const decreaseFloors = () => {
    if (floors > 1) setFloors(floors - 1);
  };

  const increaseFloors = () => {
    if (floors < 100) setFloors(floors + 1);
  };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleBackPress = () => {
    const hasDraft =
      projectName.trim().length > 0 ||
      area.trim().length > 0 ||
      location.trim().length > 0;

    if (!hasDraft || !onBack) {
      if (onBack) onBack();
      return;
    }

    Alert.alert('Discard Draft?', 'Your unsaved project details will be cleared.', [
      { text: 'Keep Editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: onBack },
    ]);
  };

  const handleGeneratePlan = () => {
    if (isGenerating) return;

    const cleanArea = area.replace(/,/g, '').trim();
    const cleanMonths = months.trim();
    const nextErrors = {};

    if (!projectName.trim()) {
      nextErrors.projectName = 'Project name is required.';
    }
    if (!cleanArea || Number.isNaN(Number(cleanArea)) || Number(cleanArea) <= 0) {
      nextErrors.area = 'Enter a valid built-up area (sqft).';
    }
    if (!cleanMonths || Number.isNaN(Number(cleanMonths)) || Number(cleanMonths) <= 0) {
      nextErrors.months = 'Enter a valid duration in months.';
    }
    if (!location.trim()) {
      nextErrors.location = 'Site location is required.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      Alert.alert('Required', 'Please complete all highlighted project fields.');
      return;
    }

    const projectData = {
      id: Date.now().toString(),
      projectName: projectName.trim(),
      buildingType,
      area: cleanArea,
      areaNum: Number(cleanArea),
      floors,
      months: cleanMonths,
      monthsNum: Number(cleanMonths),
      location: location.trim(),
      createdAt: new Date().toISOString(),
    };

    setIsGenerating(true);
    try {
      if (onGeneratePlan) {
        onGeneratePlan(projectData);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
            <Ionicons name="chevron-back" size={25} color="#525B64" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Create New Project</Text>

          <TouchableOpacity
            style={styles.helpButton}
            onPress={() =>
              Alert.alert(
                'Create New Project',
                'Enter the project details to generate a Measthri stage-wise schedule and manpower plan.'
              )
            }
          >
            <Ionicons name="help-circle-outline" size={23} color="#626A73" />
          </TouchableOpacity>
        </View>

        {/* FORM CONTENT */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Project Name</Text>
            <TextInput
              style={[styles.input, errors.projectName && styles.inputError]}
              placeholder="Enter project name"
              placeholderTextColor="#8A9097"
              value={projectName}
              onChangeText={(text) => {
                setProjectName(text);
                clearError('projectName');
              }}
            />
            {errors.projectName && <Text style={styles.errorText}>{errors.projectName}</Text>}
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Building Type</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowBuildingOptions(true)}
              activeOpacity={0.8}
            >
              <View style={styles.dropdownTextContainer}>
                <Text style={styles.dropdownCategory}>
                  {buildingType.includes('Residential')
                    ? 'Residential / Commercial'
                    : 'Building Category'}
                </Text>
                <Text style={styles.dropdownValue}>{buildingType}</Text>
              </View>
              <Ionicons name="chevron-down" size={20} color="#626A73" />
            </TouchableOpacity>
          </View>

          <Modal
            visible={showBuildingOptions}
            transparent
            animationType="fade"
            onRequestClose={() => setShowBuildingOptions(false)}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setShowBuildingOptions(false)}
            >
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Select Building Type</Text>
                {buildingOptions.map((option) => (
                  <TouchableOpacity
                    key={option.label}
                    style={styles.optionButton}
                    onPress={() => {
                      setBuildingType(option.label);
                      setFloors(option.defaultFloors);
                      setShowBuildingOptions(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        buildingType === option.label && styles.selectedOptionText,
                      ]}
                    >
                      {option.label}
                    </Text>
                    {buildingType === option.label && (
                      <Ionicons name="checkmark" size={20} color="#2864DF" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableOpacity>
          </Modal>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Built-up Area (sqft)</Text>
            <TextInput
              style={[styles.input, errors.area && styles.inputError]}
              placeholder="Enter built-up area"
              placeholderTextColor="#8A9097"
              value={area}
              onChangeText={(text) => {
                setArea(text);
                clearError('area');
              }}
              keyboardType="numeric"
            />
            {errors.area && <Text style={styles.errorText}>{errors.area}</Text>}
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Number of Floors</Text>
            <View style={styles.counterContainer}>
              <TouchableOpacity style={styles.counterButton} onPress={decreaseFloors}>
                <Ionicons name="remove" size={21} color="#525B64" />
              </TouchableOpacity>
              <Text style={styles.floorValue}>{floors} Floors</Text>
              <TouchableOpacity style={styles.counterButton} onPress={increaseFloors}>
                <Ionicons name="add" size={21} color="#525B64" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Target Completion (months)</Text>
            <TextInput
              style={[styles.input, errors.months && styles.inputError]}
              placeholder="Enter months"
              placeholderTextColor="#8A9097"
              value={months}
              onChangeText={(text) => {
                setMonths(text);
                clearError('months');
              }}
              keyboardType="numeric"
            />
            {errors.months && <Text style={styles.errorText}>{errors.months}</Text>}
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Site Location</Text>
            <View style={[styles.locationContainer, errors.location && styles.inputError]}>
              <Ionicons name="location-outline" size={21} color="#626A73" />
              <TextInput
                style={styles.locationInput}
                placeholder="Enter site location"
                placeholderTextColor="#8A9097"
                value={location}
                onChangeText={(text) => {
                  setLocation(text);
                  clearError('location');
                }}
              />
            </View>
            {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
          </View>

          <View style={styles.aiBanner}>
            <Ionicons name="sparkles-outline" size={23} color="#2864A9" />
            <Text style={styles.aiText}>
              AI will propose a stage-wise schedule and manpower plan based on these inputs and
              civil engineering rules.
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.generateButton, isGenerating && styles.generateButtonDisabled]}
            onPress={handleGeneratePlan}
            activeOpacity={0.85}
            disabled={isGenerating}
          >
            <Text style={styles.generateButtonText}>
              {isGenerating ? 'GENERATING PLAN...' : 'GENERATE AI PLAN'}
            </Text>
            <Ionicons name="arrow-forward" size={21} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F8FB' },
  keyboardContainer: { flex: 1 },
  header: {
    height: 60,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E4E7EA',
  },
  backButton: { width: 35, alignItems: 'flex-start', justifyContent: 'center' },
  headerTitle: { fontSize: 19, fontWeight: '700', color: '#171B20' },
  helpButton: { width: 35, alignItems: 'flex-end', justifyContent: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 21, paddingTop: 25, paddingBottom: 20 },
  fieldContainer: { marginBottom: 19 },
  label: { fontSize: 14, fontWeight: '500', color: '#171B20', marginBottom: 8 },
  input: {
    height: 47,
    borderWidth: 1,
    borderColor: '#C9CDD1',
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    fontSize: 15,
    color: '#20252B',
  },
  inputError: { borderColor: '#D34A4A' },
  errorText: { fontSize: 12, color: '#C33E3E', marginTop: 5, fontWeight: '500' },
  dropdown: {
    height: 50,
    borderWidth: 1,
    borderColor: '#C9CDD1',
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownTextContainer: { flex: 1 },
  dropdownCategory: { fontSize: 11, color: '#68717A', marginBottom: 2 },
  dropdownValue: { fontSize: 15, color: '#20252B' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    paddingHorizontal: 25,
  },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 13, padding: 18, maxHeight: '75%' },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#171B20', marginBottom: 12 },
  optionButton: {
    minHeight: 45,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F1F2',
  },
  optionText: { fontSize: 14, color: '#303840' },
  selectedOptionText: { color: '#2864DF', fontWeight: '600' },
  counterContainer: {
    height: 47,
    borderWidth: 1,
    borderColor: '#C9CDD1',
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterButton: { width: 43, height: '100%', alignItems: 'center', justifyContent: 'center' },
  floorValue: { fontSize: 15, color: '#303840' },
  locationContainer: {
    height: 47,
    borderWidth: 1,
    borderColor: '#C9CDD1',
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  locationInput: { flex: 1, height: '100%', paddingLeft: 9, fontSize: 15, color: '#20252B' },
  aiBanner: {
    minHeight: 92,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E4E8',
    borderRadius: 11,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    marginTop: 1,
    marginBottom: 20,
  },
  aiText: { flex: 1, fontSize: 14, color: '#303840', lineHeight: 21 },
  generateButton: {
    height: 50,
    backgroundColor: '#2864DF',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 17,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  generateButtonDisabled: { opacity: 0.7 },
  generateButtonText: {
    flex: 1,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 18,
  },
});
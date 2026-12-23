import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  ConfirmDialog,
  DropdownPickerModal,
  FormInput,
  PrimaryButton,
  ScreenHeader,
  SyncBanner,
} from '../components';

const BUILDING_OPTIONS = [
  { label: 'Residential G+4 Apartments', defaultFloors: 5 },
  { label: 'Residential Villas', defaultFloors: 2 },
  { label: 'Commercial Building', defaultFloors: 6 },
  { label: 'Office Building', defaultFloors: 8 },
  { label: 'Industrial Building', defaultFloors: 2 },
  { label: 'Hospital', defaultFloors: 5 },
  { label: 'Educational Institution', defaultFloors: 4 },
  { label: 'Other', defaultFloors: 3 },
];

export default function CreateProjectScreen({ onBack, onGeneratePlan }) {
  const [projectName, setProjectName] = useState('');
  const [buildingType, setBuildingType] = useState('Residential G+4 Apartments');
  const [area, setArea] = useState('');
  const [floors, setFloors] = useState(5);
  const [months, setMonths] = useState('12');
  const [location, setLocation] = useState('');
  const [showBuildingOptions, setShowBuildingOptions] = useState(false);
  const [discardDialogVisible, setDiscardDialogVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);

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

    setDiscardDialogVisible(true);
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

  const handleBuildingSelect = (selectedLabel) => {
    setBuildingType(selectedLabel);
    const match = BUILDING_OPTIONS.find((opt) => opt.label === selectedLabel);
    if (match) {
      setFloors(match.defaultFloors);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* HEADER */}
        <ScreenHeader
          title="Create New Project"
          onBack={handleBackPress}
          rightIcon="help-circle-outline"
          onRightPress={() =>
            Alert.alert(
              'Create New Project',
              'Enter the project details to generate a Measthri stage-wise schedule and manpower plan.'
            )
          }
        />

        {/* FORM CONTENT */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <FormInput
            label="Project Name"
            placeholder="Enter project name"
            value={projectName}
            onChangeText={(text) => {
              setProjectName(text);
              clearError('projectName');
            }}
            error={errors.projectName}
          />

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

          <DropdownPickerModal
            visible={showBuildingOptions}
            title="Select Building Type"
            options={BUILDING_OPTIONS.map((opt) => opt.label)}
            selectedValue={buildingType}
            onSelect={handleBuildingSelect}
            onClose={() => setShowBuildingOptions(false)}
          />

          <FormInput
            label="Built-up Area (sqft)"
            placeholder="Enter built-up area"
            value={area}
            onChangeText={(text) => {
              setArea(text);
              clearError('area');
            }}
            error={errors.area}
            keyboardType="numeric"
          />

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

          <FormInput
            label="Target Completion (months)"
            placeholder="Enter months"
            value={months}
            onChangeText={(text) => {
              setMonths(text);
              clearError('months');
            }}
            error={errors.months}
            keyboardType="numeric"
          />

          <FormInput
            label="Site Location"
            leftIcon="location-outline"
            placeholder="Enter site location"
            value={location}
            onChangeText={(text) => {
              setLocation(text);
              clearError('location');
            }}
            error={errors.location}
          />

          <SyncBanner
            icon="sparkles-outline"
            message="AI will propose a stage-wise schedule and manpower plan based on these inputs and civil engineering rules."
          />

          <PrimaryButton
            title={isGenerating ? 'GENERATING PLAN...' : 'GENERATE AI PLAN'}
            icon="arrow-forward"
            loading={isGenerating}
            disabled={isGenerating}
            onPress={handleGeneratePlan}
            style={styles.generateButton}
          />

          <View style={{ height: 20 }} />
        </ScrollView>

        <ConfirmDialog
          visible={discardDialogVisible}
          title="Discard Draft?"
          message="Your unsaved project details will be cleared."
          confirmText="Discard"
          cancelText="Keep Editing"
          destructive
          onCancel={() => setDiscardDialogVisible(false)}
          onConfirm={() => {
            setDiscardDialogVisible(false);
            onBack?.();
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F8FB' },
  keyboardContainer: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 21, paddingTop: 25, paddingBottom: 20 },
  fieldContainer: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '500', color: '#171B20', marginBottom: 8 },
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
  generateButton: {
    height: 50,
    borderRadius: 10,
    marginTop: 6,
  },
});
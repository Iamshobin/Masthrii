import React, { useState } from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { measthriApi } from '../api/measthriApi';

import { useMeasthriPersistence } from '../storage/useMeasthriPersistence';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import CreateProjectScreen from '../screens/CreateProjectScreen';
import SchedulePlanScreen from '../screens/SchedulePlanScreen';
import DailyProgressScreen from '../screens/DailyProgressScreen';
import QualityCheckScreen from '../screens/QualityCheckScreen';
import DelayRiskScreen from '../screens/DelayRiskScreen';
import ReportsScreen from '../screens/ReportsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const DEFAULT_PROJECT = {
  id: 'default-1',
  projectName: 'Riverside Apartments',
  buildingType: 'Residential G+4 Apartments',
  area: '24000',
  areaNum: 24000,
  floors: 5,
  months: '12',
  monthsNum: 12,
  location: 'Thrissur, Kerala',
};

export default function AppNavigation() {
  const { hydrated, state, pendingQueue, updateState, queueOfflineAction } =
    useMeasthriPersistence();

  const [screen, setScreen] = useState('Dashboard');
  const [latestPhotoUri, setLatestPhotoUri] = useState(null);

  // Sessions saved before real login have no token and must sign in again.
  const user = state?.user?.token ? state.user : null;
  const activeProject = state?.activeProject || DEFAULT_PROJECT;
  const lastRecovery = state?.lastRecovery || null;
  const flaggedIssues = Array.isArray(state?.flaggedIssues)
    ? state.flaggedIssues
    : [];
  const dailyLogs = Array.isArray(state?.dailyLogs) ? state.dailyLogs : [];

  const setActiveProject = (updater) => {
    updateState((prev) => {
      const base = prev || {};
      const current = base.activeProject || DEFAULT_PROJECT;
      const nextProject =
        typeof updater === 'function' ? updater(current) : updater;
      return { ...base, activeProject: nextProject };
    });
  };

  const handleLogin = async (session) => {
    await updateState({ user: session });

    setScreen('Dashboard');
  };

  const handleLogout = async () => {
    await updateState({ user: null });
    setScreen('Dashboard');
    setLatestPhotoUri(null);
  };

  const openCreateProject = () => {
    if (!user) return;
    setScreen('CreateProject');
  };

  const handleTabPress = (tab) => {
    if (!user) return;
    if (tab === 'Dashboard') setScreen('Dashboard');
    else if (tab === 'Schedule') setScreen('Schedule');
    else if (tab === 'Quality') setScreen('DailyProgress');
    else if (tab === 'Reports') setScreen('Reports');
    else if (tab === 'Profile') setScreen('Profile');
  };

  const navigationShim = {
    navigate: (routeName, params) => {
      if (params?.projectName) {
        setActiveProject((prev) => ({
          ...prev,
          projectName: params.projectName,
        }));
      }

      if (params?.photoUri) {
        setLatestPhotoUri(params.photoUri);
      }

      if (routeName === 'CreateProject') setScreen('CreateProject');
      else if (routeName === 'Dashboard') setScreen('Dashboard');
      else if (routeName === 'Schedule' || routeName === 'SchedulePlan')
        setScreen('Schedule');
      else if (routeName === 'DailyProgress') setScreen('DailyProgress');
      else if (routeName === 'Quality' || routeName === 'QualityCheck')
        setScreen('Quality');
      else if (routeName === 'DelayRisk') setScreen('DelayRisk');
      else if (routeName === 'Reports') setScreen('Reports');
      else if (routeName === 'Profile') setScreen('Profile');
    },

    goBack: () => {
      if (screen === 'CreateProject') setScreen('Dashboard');
      else if (screen === 'Quality') setScreen('DailyProgress');
      else if (screen === 'DelayRisk') setScreen('Schedule');
      else setScreen('Dashboard');
    },

    canGoBack: () => screen !== 'Dashboard',
  };

  if (!hydrated) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
        }}
      >
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <>
      {screen === 'Dashboard' && (
        <DashboardScreen
          user={user}
          project={activeProject}
          navigation={navigationShim}
          flaggedCount={flaggedIssues.length}
          lastRecovery={lastRecovery}
          pendingSyncCount={pendingQueue?.length || 0}
          onNewProject={openCreateProject}
          onCreateProject={openCreateProject}
          onOpenCreateProject={openCreateProject}
          onSchedule={(projectName) => {
            if (projectName) {
              setActiveProject((prev) => ({ ...prev, projectName }));
            }
            setScreen('Schedule');
          }}
          onDailyProgress={(projectName) => {
            if (projectName) {
              setActiveProject((prev) => ({ ...prev, projectName }));
            }
            setScreen('DailyProgress');
          }}
          onQuality={() => setScreen('Quality')}
          onDelayRisk={(projectName) => {
            if (projectName) {
              setActiveProject((prev) => ({ ...prev, projectName }));
            }
            setScreen('DelayRisk');
          }}
          onReports={() => setScreen('Reports')}
          onProfile={() => setScreen('Profile')}
          onLogout={handleLogout}
          onTabPress={handleTabPress}
        />
      )}

      {screen === 'CreateProject' && (
        <CreateProjectScreen
          navigation={navigationShim}
          onBack={() => setScreen('Dashboard')}
          onGeneratePlan={async (projectData) => {
            try {
              const project = await measthriApi.createProject(projectData);
              updateState({ activeProject: project, lastRecovery: null });
              setScreen('Schedule');
            } catch (error) {
              Alert.alert('Project not saved', error.message);
            }
          }}
        />
      )}

      {screen === 'Schedule' && (
        <SchedulePlanScreen
          project={activeProject}
          lastRecovery={lastRecovery}
          navigation={navigationShim}
          onBack={() => setScreen('Dashboard')}
          onDashboard={() => setScreen('Dashboard')}
          onQuality={() => setScreen('Quality')}
          onReports={() => setScreen('Reports')}
          onProfile={() => setScreen('Profile')}
          onDelayRisk={(projectName) => {
            if (projectName) {
              setActiveProject((prev) => ({ ...prev, projectName }));
            }
            setScreen('DelayRisk');
          }}
          onTabPress={handleTabPress}
        />
      )}

      {screen === 'DailyProgress' && (
        <DailyProgressScreen
          project={activeProject}
          navigation={navigationShim}
          onDashboard={() => setScreen('Dashboard')}
          onSchedule={() => setScreen('Schedule')}
          onQuality={(uri) => {
            if (uri) setLatestPhotoUri(uri);
            setScreen('Quality');
          }}
          onReports={() => setScreen('Reports')}
          onProfile={() => setScreen('Profile')}
          onPhotoCaptured={(uri) => setLatestPhotoUri(uri)}
          onInspectPhoto={({ uri }) => {
            setLatestPhotoUri(uri);
            setScreen('Quality');
          }}
          onLogSubmitted={(log) => {
            updateState((prev) => ({
              ...(prev || {}),
              dailyLogs: [log, ...(prev?.dailyLogs || [])],
            }));
            // Queued first, then sent at once if sync is on and the server is reachable.
            queueOfflineAction('DAILY_LOG', log);
          }}
          onTabPress={handleTabPress}
        />
      )}

      {screen === 'Quality' && (
        <QualityCheckScreen
          projectName={activeProject?.projectName}
          photoUri={latestPhotoUri}
          navigation={navigationShim}
          onBack={() => setScreen('DailyProgress')}
          onFlagIssue={(issue) => {
            updateState((prev) => ({
              ...(prev || {}),
              flaggedIssues: [issue, ...(prev?.flaggedIssues || [])],
            }));
            queueOfflineAction('QUALITY_FLAG', issue);
          }}
          onTabPress={handleTabPress}
        />
      )}

      {screen === 'DelayRisk' && (
        <DelayRiskScreen
          projectName={activeProject?.projectName}
          navigation={navigationShim}
          onBack={() => setScreen('Schedule')}
          onApplyRecommendations={async (recovery) => {
            try {
              await measthriApi.generateRecoveryPlan(recovery);
              updateState({ lastRecovery: recovery });
              setScreen('Schedule');
            } catch (error) {
              Alert.alert('Recovery plan not saved', error.message);
            }
          }}
          onTabPress={handleTabPress}
        />
      )}

      {screen === 'Reports' && (
        <ReportsScreen
          flaggedCount={flaggedIssues.length}
          lastRecovery={lastRecovery}
          dailyLogs={dailyLogs}
          navigation={navigationShim}
          onBack={() => setScreen('Dashboard')}
          onTabPress={handleTabPress}
        />
      )}

      {screen === 'Profile' && (
        <ProfileScreen
          user={user}
          project={activeProject}
          stats={{
            activeSites: 3,
            inspections: 12 + flaggedIssues.length + dailyLogs.length,
            efficiency: lastRecovery
              ? Math.min(
                  99,
                  94 + Math.round((lastRecovery.recoveryDays || 0) * 0.4)
                )
              : 94,
          }}
          navigation={navigationShim}
          onBack={() => setScreen('Dashboard')}
          onDashboard={() => setScreen('Dashboard')}
          onLogout={handleLogout}
          onTabPress={handleTabPress}
        />
      )}
    </>
  );
}
import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import CreateProjectScreen from './src/screens/CreateProjectScreen';
import SchedulePlanScreen from './src/screens/SchedulePlanScreen';
import DailyProgressScreen from './src/screens/DailyProgressScreen';
import QualityCheckScreen from './src/screens/QualityCheckScreen';
import DelayRiskScreen from './src/screens/DelayRiskScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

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

export default function App() {
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState('Dashboard');
  const [activeProject, setActiveProject] = useState(DEFAULT_PROJECT);
  const [latestPhotoUri, setLatestPhotoUri] = useState(null);
  const [lastRecovery, setLastRecovery] = useState(null);
  const [flaggedIssues, setFlaggedIssues] = useState([]);
  const [dailyLogs, setDailyLogs] = useState([]);

  const handleLogin = (session) => {
    setUser(session);
    setScreen('Dashboard');
  };

  const handleLogout = () => {
    setUser(null);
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
        setActiveProject((prev) => ({ ...prev, projectName: params.projectName }));
      }
      if (params?.photoUri) {
        setLatestPhotoUri(params.photoUri);
      }

      if (routeName === 'CreateProject') setScreen('CreateProject');
      else if (routeName === 'Dashboard') setScreen('Dashboard');
      else if (routeName === 'Schedule' || routeName === 'SchedulePlan') setScreen('Schedule');
      else if (routeName === 'DailyProgress') setScreen('DailyProgress');
      else if (routeName === 'Quality' || routeName === 'QualityCheck') setScreen('Quality');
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

  if (!user) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <LoginScreen onLogin={handleLogin} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />

      {screen === 'Dashboard' && (
        <DashboardScreen
          user={user}
          project={activeProject}
          navigation={navigationShim}
          flaggedCount={flaggedIssues.length}
          lastRecovery={lastRecovery}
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
          onGeneratePlan={(projectData) => {
            setActiveProject(projectData);
            setLastRecovery(null);
            setScreen('Schedule');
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
          onLogSubmitted={(log) => setDailyLogs((prev) => [log, ...prev])}
          onTabPress={handleTabPress}
        />
      )}

      {screen === 'Quality' && (
        <QualityCheckScreen
          projectName={activeProject?.projectName}
          photoUri={latestPhotoUri}
          navigation={navigationShim}
          onBack={() => setScreen('DailyProgress')}
          onFlagIssue={(issue) => setFlaggedIssues((prev) => [issue, ...prev])}
          onTabPress={handleTabPress}
        />
      )}

      {screen === 'DelayRisk' && (
        <DelayRiskScreen
          projectName={activeProject?.projectName}
          navigation={navigationShim}
          onBack={() => setScreen('Schedule')}
          onApplyRecommendations={(recovery) => {
            setLastRecovery(recovery);
            setScreen('Schedule');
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
              ? Math.min(99, 94 + Math.round((lastRecovery.recoveryDays || 0) * 0.4))
              : 94,
          }}
          navigation={navigationShim}
          onBack={() => setScreen('Dashboard')}
          onDashboard={() => setScreen('Dashboard')}
          onLogout={handleLogout}
          onTabPress={handleTabPress}
        />
      )}
    </SafeAreaProvider>
  );
}
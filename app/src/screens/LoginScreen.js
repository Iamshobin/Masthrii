import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ConfirmDialog, FormInput, PrimaryButton } from '../components';

function formatDisplayName(rawEmail) {
  const localPart = rawEmail.includes('@') ? rawEmail.split('@')[0] : rawEmail;
  const cleaned = localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'Measthri User';
  return cleaned.replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function LoginScreen({ onLogin }) {
  const [role, setRole] = useState('Site Engineer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [forgotDialogVisible, setForgotDialogVisible] = useState(false);

  const handleLogin = () => {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    let valid = true;
    if (!cleanEmail) {
      setEmailError('Please enter your Email or Employee ID.');
      valid = false;
    } else {
      setEmailError('');
    }

    if (!cleanPassword) {
      setPasswordError('Please enter your password.');
      valid = false;
    } else {
      setPasswordError('');
    }

    if (!valid) return;

    const normalizedRole =
      role === 'Project Manager' ? 'Project Manager' : 'Site Engineer';
    const isArjun = cleanEmail.toLowerCase().startsWith('arjun');
    const session = {
      role: normalizedRole,
      email: cleanEmail.toLowerCase(),
      name: isArjun ? 'Arjun Menon' : formatDisplayName(cleanEmail),
      employeeId: 'EMP-2048',
      loggedInAt: new Date().toISOString(),
    };

    console.log('[LOGIN] submit', session.email, session.role);

    if (typeof onLogin === 'function') {
      onLogin(session);
    } else {
      console.warn('[LOGIN] onLogin prop is missing');
    }
  };

  const handleGoogleLogin = () => {
    Alert.alert('Google Login', 'Google authentication will be integrated here.');
  };

  const handleSSO = () => {
    Alert.alert('Company SSO', 'Company SSO authentication will be integrated here.');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* LOGO */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoLetter}>M</Text>
            </View>
            <Text style={styles.appName}>Measthri</Text>
            <Text style={styles.subtitle}>Site Intelligence Platform</Text>
            <Text style={styles.description}>
              AI-Based Construction Planning, Monitoring &{'\n'}Quality Management System
            </Text>
          </View>

          {/* LOGIN CARD */}
          <View style={styles.loginCard}>
            {/* ROLE SELECTION */}
            <View style={styles.roleContainer}>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  role === 'Project Manager' && styles.activeRole,
                ]}
                onPress={() => setRole('Project Manager')}
              >
                <Text
                  style={[
                    styles.roleText,
                    role === 'Project Manager' && styles.activeRoleText,
                  ]}
                >
                  Project Manager
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleButton,
                  role === 'Site Engineer' && styles.activeRole,
                ]}
                onPress={() => setRole('Site Engineer')}
              >
                <Text
                  style={[
                    styles.roleText,
                    role === 'Site Engineer' && styles.activeRoleText,
                  ]}
                >
                  Site Engineer
                </Text>
              </TouchableOpacity>
            </View>

            {/* EMAIL */}
            <FormInput
              label="Email / Employee ID"
              placeholder="engineer@measthri.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) setEmailError('');
              }}
              error={emailError}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              inputStyle={styles.inputText}
            />

            {/* PASSWORD */}
            <FormInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) setPasswordError('');
              }}
              error={passwordError}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              inputStyle={styles.inputText}
              rightElement={
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword((prev) => !prev)}
                >
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={22}
                    color="#7C858B"
                  />
                </TouchableOpacity>
              }
            />

            {/* FORGOT PASSWORD */}
            <TouchableOpacity
              style={styles.forgotButton}
              onPress={() => setForgotDialogVisible(true)}
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            {/* LOGIN */}
            <PrimaryButton
              title="LOG IN"
              onPress={handleLogin}
              style={styles.loginButton}
            />

            {/* DIVIDER */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or continue with</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* GOOGLE AND SSO */}
            <View style={styles.socialContainer}>
              <TouchableOpacity style={styles.socialButton} onPress={handleGoogleLogin}>
                <Text style={styles.googleIcon}>G</Text>
                <Text style={styles.socialText}>Google</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.socialButton} onPress={handleSSO}>
                <MaterialCommunityIcons name="key-outline" size={20} color="#20252B" />
                <Text style={styles.socialText}>Company SSO</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              New site? Contact your administrator to request access.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={forgotDialogVisible}
        title="Forgot Password"
        message="Please contact your administrator to reset your password."
        confirmText="OK"
        cancelText="Close"
        onCancel={() => setForgotDialogVisible(false)}
        onConfirm={() => setForgotDialogVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F8FB' },
  keyboardContainer: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 20 },
  header: { alignItems: 'center', marginTop: 25, marginBottom: 28 },
  logoContainer: {
    width: 65,
    height: 65,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  logoLetter: {
    fontSize: 57,
    fontWeight: '900',
    fontStyle: 'italic',
    color: '#2874DC',
    letterSpacing: -7,
  },
  appName: { fontSize: 31, fontWeight: '800', color: '#17202C', letterSpacing: -0.7 },
  subtitle: { fontSize: 15, color: '#535D68', marginTop: 5 },
  description: {
    fontSize: 14,
    color: '#252B33',
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 13,
  },
  loginCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingHorizontal: 20,
    paddingVertical: 21,
    borderWidth: 1,
    borderColor: '#E0E4E8',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  roleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F0F2F4',
    borderRadius: 10,
    padding: 4,
    marginBottom: 27,
  },
  roleButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  activeRole: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    elevation: 2,
  },
  roleText: { fontSize: 14, color: '#60666D' },
  activeRoleText: { color: '#17202A', fontWeight: '600' },
  inputText: { fontSize: 14, color: '#20252B', paddingVertical: 0 },
  eyeButton: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  forgotButton: { alignSelf: 'flex-end', marginTop: -4, marginBottom: 26 },
  forgotText: { color: '#245B9D', fontSize: 14, fontWeight: '500' },
  loginButton: { height: 44, borderRadius: 9 },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 26,
    marginBottom: 26,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#DDDDDD' },
  dividerText: { color: '#656B72', fontSize: 13, marginHorizontal: 11 },
  socialContainer: { flexDirection: 'row', gap: 12 },
  socialButton: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#C9CDD1',
    borderRadius: 9,
  },
  googleIcon: { fontSize: 19, fontWeight: '800', color: '#4285F4' },
  socialText: { fontSize: 13, color: '#161B20', fontWeight: '500' },
  footer: { alignItems: 'center', marginTop: 25, paddingHorizontal: 5 },
  footerText: { color: '#626A73', fontSize: 12, textAlign: 'center', lineHeight: 19 },
});
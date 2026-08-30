import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/tokens';
import { Text } from '../components/ui/Text';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';

import { settingsRepository } from '../database/repositories/settingsRepository';
import { notificationService } from '../services/notificationService';
import { AppSettings, ThemeMode } from '../types';

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, themeMode, setThemeMode } = useTheme();

  const [settings, setSettings] = useState<AppSettings>({
    dailyGoalHours: 4,
    defaultFocusMinutes: 25,
    breakMinutes: 5,
    themeMode: 'system',
    dailyRemindersEnabled: true,
    reminderTime: '20:00',
    examRemindersEnabled: true,
  });

  const [showThemeModal, setShowThemeModal] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await settingsRepository.getSettings();
      setSettings(data);
    } catch (err) {
      console.error('Error loading settings:', err);
    }
  };

  const handleToggleReminder = async (val: boolean) => {
    setSettings((prev) => ({ ...prev, dailyRemindersEnabled: val }));
    await settingsRepository.updateSetting('dailyRemindersEnabled', val);

    if (val) {
      const scheduled = await notificationService.scheduleDailyReminder(20, 0);
      if (!scheduled) {
        Alert.alert('Notifications Disabled', 'Please enable notification permissions in your Android system settings.');
      }
    }
  };

  const handleSelectTheme = async (mode: ThemeMode) => {
    setThemeMode(mode);
    setSettings((prev) => ({ ...prev, themeMode: mode }));
    await settingsRepository.updateSetting('themeMode', mode);
    setShowThemeModal(false);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Local Data',
      'Are you sure you want to delete all study sessions, flashcards, exams, and attendance records? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All Data',
          style: 'destructive',
          onPress: async () => {
            await settingsRepository.clearAllData();
            Alert.alert('Data Reset', 'All local data has been successfully cleared.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ResponsiveContainer maxWidth={640}>
        {/* Nav Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text variant="heading" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '700' }}>
            Settings
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          {/* STUDY PREFERENCES */}
          <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5, marginBottom: spacing.xs }}>
            STUDY PREFERENCES
          </Text>

          <Card style={styles.sectionGroupCard}>
            <View style={styles.settingRow}>
              <Text variant="bodyBold" style={{ fontWeight: '600' }}>Daily Goal</Text>
              <Text variant="bodySmall" color={colors.textSecondary}>{settings.dailyGoalHours} Hours</Text>
            </View>

            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />

            <View style={styles.settingRow}>
              <Text variant="bodyBold" style={{ fontWeight: '600' }}>Default Focus Duration</Text>
              <Text variant="bodySmall" color={colors.textSecondary}>{settings.defaultFocusMinutes} Min</Text>
            </View>

            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />

            <View style={styles.settingRow}>
              <Text variant="bodyBold" style={{ fontWeight: '600' }}>Break Duration</Text>
              <Text variant="bodySmall" color={colors.textSecondary}>{settings.breakMinutes} Min</Text>
            </View>
          </Card>

          {/* APPEARANCE & NOTIFICATIONS */}
          <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5, marginTop: spacing.lg, marginBottom: spacing.xs }}>
            APPEARANCE & NOTIFICATIONS
          </Text>

          <Card style={styles.sectionGroupCard}>
            <TouchableOpacity onPress={() => setShowThemeModal(true)} style={styles.settingRow}>
              <Text variant="bodyBold" style={{ fontWeight: '600' }}>Theme</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text variant="bodySmall" color={colors.textSecondary} style={{ marginRight: spacing.xs, textTransform: 'capitalize' }}>
                  {themeMode} Mode
                </Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </View>
            </TouchableOpacity>

            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />

            <View style={styles.settingRow}>
              <Text variant="bodyBold" style={{ fontWeight: '600' }}>Daily Reminders</Text>
              <Switch
                value={settings.dailyRemindersEnabled}
                onValueChange={handleToggleReminder}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFF"
              />
            </View>
          </Card>

          {/* DATA STORAGE */}
          <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5, marginTop: spacing.lg, marginBottom: spacing.xs }}>
            DATA STORAGE
          </Text>

          <Card style={styles.sectionGroupCard}>
            <TouchableOpacity
              onPress={() => Alert.alert('Export Data', 'Your local SQLite data is stored on-device in application sandbox.')}
              style={styles.settingRow}
            >
              <Text variant="bodyBold" style={{ fontWeight: '600' }}>Export Study Data</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>

            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />

            <TouchableOpacity onPress={handleClearData} style={styles.settingRow}>
              <Text variant="bodyBold" color={colors.error} style={{ fontWeight: '600' }}>
                Clear All Data
              </Text>
              <Ionicons name="chevron-forward" size={16} color={colors.error} />
            </TouchableOpacity>
          </Card>

          {/* ABOUT */}
          <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5, marginTop: spacing.lg, marginBottom: spacing.xs }}>
            ABOUT
          </Text>

          <Card style={styles.sectionGroupCard}>
            <View style={styles.settingRow}>
              <Text variant="bodyBold" style={{ fontWeight: '600' }}>Version</Text>
              <Text variant="bodySmall" color={colors.textSecondary}>1.0.0</Text>
            </View>

            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />

            <TouchableOpacity
              onPress={() => Alert.alert('StudyVault', 'Thank you for using StudyVault!')}
              style={styles.settingRow}
            >
              <Text variant="bodyBold" style={{ fontWeight: '600' }}>Rate App</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>

            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />

            <TouchableOpacity
              onPress={() => Alert.alert('Privacy Policy', 'StudyVault is 100% offline. No data ever leaves your device.')}
              style={styles.settingRow}
            >
              <Text variant="bodyBold" style={{ fontWeight: '600' }}>Privacy Policy</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          </Card>
        </ScrollView>
      </ResponsiveContainer>

      {/* Select Theme Modal */}
      <Modal
        visible={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        title="Select Theme"
      >
        <TouchableOpacity
          onPress={() => handleSelectTheme('light')}
          style={[styles.themeOptionRow, { backgroundColor: themeMode === 'light' ? colors.primaryLight : 'transparent' }]}
        >
          <Ionicons name="sunny-outline" size={20} color={colors.primary} />
          <Text variant="bodyBold" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '600' }}>
            Light Mode
          </Text>
          {themeMode === 'light' && <Ionicons name="checkmark" size={20} color={colors.primary} />}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleSelectTheme('dark')}
          style={[styles.themeOptionRow, { backgroundColor: themeMode === 'dark' ? colors.primaryLight : 'transparent' }]}
        >
          <Ionicons name="moon-outline" size={20} color={colors.primary} />
          <Text variant="bodyBold" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '600' }}>
            Dark Mode
          </Text>
          {themeMode === 'dark' && <Ionicons name="checkmark" size={20} color={colors.primary} />}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleSelectTheme('system')}
          style={[styles.themeOptionRow, { backgroundColor: themeMode === 'system' ? colors.primaryLight : 'transparent' }]}
        >
          <Ionicons name="phone-portrait-outline" size={20} color={colors.primary} />
          <Text variant="bodyBold" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '600' }}>
            System Default
          </Text>
          {themeMode === 'system' && <Ionicons name="checkmark" size={20} color={colors.primary} />}
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  backBtn: {
    padding: spacing.xs,
  },
  sectionGroupCard: {
    paddingVertical: 0,
    paddingHorizontal: spacing.lg,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
  },
  rowDivider: {
    height: 1,
    width: '100%',
  },
  themeOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.xs,
    borderRadius: spacing.sm,
  },
});

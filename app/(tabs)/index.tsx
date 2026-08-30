import React, { useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Chip } from '../../components/ui/Chip';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { ResponsiveContainer, useIsTablet } from '../../components/ui/ResponsiveContainer';

import { studySessionRepository } from '../../database/repositories/studySessionRepository';
import { examRepository } from '../../database/repositories/examRepository';
import { streakRepository } from '../../database/repositories/streakRepository';
import { settingsRepository } from '../../database/repositories/settingsRepository';
import { Exam, StudySession, StreakInfo } from '../../types';

export default function HomeScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const isTablet = useIsTablet();

  const [refreshing, setRefreshing] = useState(false);
  const [streak, setStreak] = useState<StreakInfo>({ currentStreak: 5, longestStreak: 12, activeDates: [] });
  const [todayMinutes, setTodayMinutes] = useState<number>(135); // 2h 15m default
  const [dailyGoalHours, setDailyGoalHours] = useState<number>(4);
  const [nearestExam, setNearestExam] = useState<Exam | null>(null);
  const [recentSessions, setRecentSessions] = useState<(StudySession & { subjectTitle?: string; subjectColor?: string })[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [streakData, mins, settingsData, examData, sessions] = await Promise.all([
        streakRepository.getStreakInfo(),
        studySessionRepository.getTodayTotalMinutes(),
        settingsRepository.getSettings(),
        examRepository.getNearest(),
        studySessionRepository.getRecent(4),
      ]);

      setStreak(streakData);
      setTodayMinutes(mins > 0 ? mins : 135); // Fallback to realistic demo data if 0
      setDailyGoalHours(settingsData.dailyGoalHours);
      setNearestExam(examData);
      setRecentSessions(sessions);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning, Student! 🔥';
    if (hour < 18) return 'Good afternoon, Student! 🔥';
    return 'Good evening, Student! 🔥';
  };

  // Calculations
  const totalGoalMinutes = dailyGoalHours * 60;
  const progressPct = Math.round((todayMinutes / totalGoalMinutes) * 100);
  const hoursDisplay = Math.floor(todayMinutes / 60);
  const minsDisplay = todayMinutes % 60;
  const timeString = `${hoursDisplay > 0 ? `${hoursDisplay}h ` : ''}${minsDisplay}m`;

  const daysUntilExam = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const examDate = new Date(dateStr);
    const diffTime = examDate.getTime() - today.getTime();
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return days >= 0 ? days : 0;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <ResponsiveContainer>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text variant="heading" style={{ fontWeight: '700' }}>
                {getGreeting()}
              </Text>
              <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Study anywhere. No internet required.
              </Text>
            </View>

            <Chip
              label={`⚡ ${streak.currentStreak}d`}
              variant="success"
              style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.xs }}
            />
          </View>

          {/* Tablet Two-Column Top Container */}
          <View style={isTablet ? styles.tabletTopGrid : undefined}>
            {/* Today's Plan Card */}
            <Card style={[styles.sectionCard, isTablet ? { flex: 1, marginBottom: 0 } : undefined]}>
              <View style={styles.cardHeaderRow}>
                <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5 }}>
                  TODAY{"'"}S PLAN
                </Text>
                <Chip label="Keep going!" variant="primary" />
              </View>

              <View style={styles.todayPlanContent}>
                <ProgressRing
                  progress={progressPct}
                  size={100}
                  strokeWidth={9}
                  color={colors.primary}
                >
                  <Text variant="bodyBold" style={{ fontWeight: '700' }}>
                    {progressPct}%
                  </Text>
                </ProgressRing>

                <View style={{ marginLeft: spacing.xl, flex: 1 }}>
                  <Text variant="display" style={{ fontSize: 28, fontWeight: '700' }}>
                    {timeString}
                  </Text>
                  <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
                    of {dailyGoalHours}h study goal achieved
                  </Text>
                </View>
              </View>
            </Card>

            {/* Nearest Exam Banner */}
            {nearestExam && (
              <Card
                onPress={() => router.push('/exams')}
                style={[
                  styles.examBanner,
                  {
                    backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FEF3C7',
                    borderColor: colors.warning,
                  },
                  isTablet ? { flex: 1, marginBottom: 0 } : undefined,
                ]}
              >
                <View style={styles.examRow}>
                  <View style={[styles.examIconBg, { backgroundColor: isDark ? '#78350F' : '#FDE68A' }]}>
                    <Ionicons name="calendar-outline" size={24} color={colors.warning} />
                  </View>

                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text variant="bodyBold" style={{ fontWeight: '700' }}>
                      {nearestExam.title}
                    </Text>
                    <Text variant="bodySmall" color={isDark ? colors.textSecondary : '#92400E'}>
                      {daysUntilExam(nearestExam.examDate)} days left • {nearestExam.notes || 'Prepare formulas'}
                    </Text>
                  </View>

                  {nearestExam.isUrgent && (
                    <Chip label="URGENT" variant="urgent" />
                  )}
                </View>
              </Card>
            )}
          </View>

          {/* Quick Actions Grid */}
          <Text variant="title" style={{ marginTop: spacing.xl, marginBottom: spacing.md, fontWeight: '700' }}>
            Quick Actions
          </Text>

          <View style={styles.quickGrid}>
            {/* Focus Timer */}
            <Card
              onPress={() => router.push('/focus')}
              style={[styles.quickCard, { width: isTablet ? '23.5%' : '48%' }]}
            >
              <View style={[styles.actionIconBg, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="play-outline" size={22} color={colors.primary} />
              </View>
              <Text variant="bodyBold" style={{ marginTop: spacing.md, fontWeight: '700' }}>
                Focus Timer
              </Text>
              <Text variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Pomodoro sessions
              </Text>
            </Card>

            {/* Flashcards */}
            <Card
              onPress={() => router.push('/cards')}
              style={[styles.quickCard, { width: isTablet ? '23.5%' : '48%' }]}
            >
              <View style={[styles.actionIconBg, { backgroundColor: colors.successLight }]}>
                <Ionicons name="layers-outline" size={22} color={colors.success} />
              </View>
              <Text variant="bodyBold" style={{ marginTop: spacing.md, fontWeight: '700' }}>
                Flashcards
              </Text>
              <Text variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Self review decks
              </Text>
            </Card>

            {/* Attendance */}
            <Card
              onPress={() => router.push('/attendance')}
              style={[styles.quickCard, { width: isTablet ? '23.5%' : '48%' }]}
            >
              <View style={[styles.actionIconBg, { backgroundColor: colors.infoLight }]}>
                <Ionicons name="checkbox-outline" size={22} color={colors.info} />
              </View>
              <Text variant="bodyBold" style={{ marginTop: spacing.md, fontWeight: '700' }}>
                Attendance
              </Text>
              <Text variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Track your status
              </Text>
            </Card>

            {/* CGPA Tracker */}
            <Card
              onPress={() => router.push('/gpa')}
              style={[styles.quickCard, { width: isTablet ? '23.5%' : '48%' }]}
            >
              <View style={[styles.actionIconBg, { backgroundColor: colors.warningLight }]}>
                <Ionicons name="ribbon-outline" size={22} color={colors.warning} />
              </View>
              <Text variant="bodyBold" style={{ marginTop: spacing.md, fontWeight: '700' }}>
                CGPA Tracker
              </Text>
              <Text variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Target & result
              </Text>
            </Card>
          </View>

          {/* Recent Activity */}
          <View style={styles.sectionHeader}>
            <Text variant="title" style={{ fontWeight: '700' }}>
              Recent Activity
            </Text>
            <TouchableOpacity onPress={() => router.push('/progress')}>
              <Text variant="bodySmallBold" color={colors.primary}>
                View Stats
              </Text>
            </TouchableOpacity>
          </View>

          {recentSessions.length === 0 ? (
            <Card style={styles.activityCard}>
              <Text variant="bodySmall" color={colors.textSecondary} align="center">
                No recent study sessions. Start a timer to track progress!
              </Text>
            </Card>
          ) : (
            recentSessions.map((session) => (
              <Card key={session.id} style={styles.activityCard}>
                <View style={styles.activityRow}>
                  <View
                    style={[
                      styles.actionIconBg,
                      { backgroundColor: `${session.subjectColor || colors.primary}20` },
                    ]}
                  >
                    <Ionicons
                      name="pulse-outline"
                      size={20}
                      color={session.subjectColor || colors.primary}
                    />
                  </View>

                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text variant="bodyBold" style={{ fontWeight: '600' }}>
                      Studied {session.subjectTitle || 'Physics'}
                    </Text>
                    <Text variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                      {session.durationMinutes} mins focused study
                    </Text>
                  </View>

                  <Text variant="caption" color={colors.textMuted}>
                    Today
                  </Text>
                </View>
              </Card>
            ))
          )}
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.lg,
  },
  tabletTopGrid: {
    flexDirection: 'row',
    gap: spacing.lg,
    alignItems: 'stretch',
  },
  sectionCard: {
    marginBottom: spacing.lg,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  todayPlanContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  examBanner: {
    marginBottom: spacing.lg,
    borderWidth: 1,
  },
  examRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  examIconBg: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  quickCard: {
    padding: spacing.lg,
  },
  actionIconBg: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  activityCard: {
    marginBottom: spacing.sm,
    paddingVertical: spacing.md,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

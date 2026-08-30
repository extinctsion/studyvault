import React, { useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { spacing, radius } from '../theme/tokens';
import { Text } from '../components/ui/Text';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';

import { studySessionRepository } from '../database/repositories/studySessionRepository';
import { subjectRepository } from '../database/repositories/subjectRepository';
import { streakRepository } from '../database/repositories/streakRepository';
import { Subject, StreakInfo } from '../types';

export default function ProgressScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [totalMins, setTotalMins] = useState<number>(2835); // 47h 15m default
  const [totalSessionsCount, setTotalSessionsCount] = useState<number>(32);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [streakInfo, setStreakInfo] = useState<StreakInfo>({ currentStreak: 12, longestStreak: 15, activeDates: [] });

  const weeklyData = [
    { day: 'M', hours: 1.8, active: false },
    { day: 'T', hours: 2.2, active: false },
    { day: 'W', hours: 1.0, active: false },
    { day: 'T', hours: 3.5, active: true },
    { day: 'F', hours: 1.5, active: false },
    { day: 'S', hours: 4.2, active: false },
    { day: 'S', hours: 2.1, active: false },
  ];

  const loadData = useCallback(async () => {
    try {
      const [allSessions, subList, streak] = await Promise.all([
        studySessionRepository.getAll(),
        subjectRepository.getAll(),
        streakRepository.getStreakInfo(),
      ]);

      if (allSessions.length > 0) {
        const sum = allSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
        setTotalMins(sum);
        setTotalSessionsCount(allSessions.length);
      }
      setSubjects(subList);
      setStreakInfo(streak);
    } catch (err) {
      console.error('Failed to load progress stats:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  const avgPerDay = (totalMins / 60 / 30).toFixed(1);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ResponsiveContainer maxWidth={840}>
        {/* Nav Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text variant="heading" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '700' }}>
            Progress
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          {/* Top Summary Metrics Card */}
          <Card style={styles.summaryCard}>
            <View style={styles.metricItem}>
              <Text variant="caption" color={colors.textSecondary}>
                Total Time
              </Text>
              <Text variant="bodyBold" style={{ fontWeight: '700', marginTop: 4 }}>
                {hours}h {mins}m
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={styles.metricItem}>
              <Text variant="caption" color={colors.textSecondary}>
                Sessions
              </Text>
              <Text variant="bodyBold" style={{ fontWeight: '700', marginTop: 4 }}>
                {totalSessionsCount}
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={styles.metricItem}>
              <Text variant="caption" color={colors.textSecondary}>
                Avg/Day
              </Text>
              <Text variant="bodyBold" style={{ fontWeight: '700', marginTop: 4 }}>
                {avgPerDay}h
              </Text>
            </View>
          </Card>

          {/* Weekly Study Hours Bar Chart */}
          <Card style={styles.chartCard}>
            <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5, marginBottom: spacing.lg }}>
              WEEKLY STUDY HOURS
            </Text>

            <View style={styles.barChartContainer}>
              {weeklyData.map((item, idx) => {
                const maxHours = 5.0;
                const barHeightPct = Math.min(100, Math.round((item.hours / maxHours) * 100));

                return (
                  <View key={idx} style={styles.barColumn}>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            height: `${barHeightPct}%`,
                            backgroundColor: item.active ? colors.primary : (colors.isDark ? colors.border : '#EEF2FF'),
                          },
                        ]}
                      />
                    </View>

                    <Text
                      variant="caption"
                      color={item.active ? colors.primary : colors.textSecondary}
                      style={{ marginTop: spacing.xs, fontWeight: item.active ? '700' : '400' }}
                    >
                      {item.day}
                    </Text>
                  </View>
                );
              })}
            </View>
          </Card>

          {/* Subject Breakdown */}
          <Card style={styles.breakdownCard}>
            <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5, marginBottom: spacing.md }}>
              BY SUBJECT
            </Text>

            {subjects.map((sub) => {
              const subHours = Math.floor(sub.totalStudyTimeMinutes / 60);
              const subMins = sub.totalStudyTimeMinutes % 60;
              const subPct = totalMins > 0 ? Math.round((sub.totalStudyTimeMinutes / totalMins) * 100) : 0;

              return (
                <View key={sub.id} style={styles.subjectBreakdownRow}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text variant="bodyBold" style={{ fontWeight: '600' }}>
                      {sub.title}
                    </Text>
                    <Text variant="bodySmall" color={colors.textSecondary}>
                      {subHours}h {subMins}m
                    </Text>
                  </View>

                  <ProgressBar progress={subPct > 0 ? subPct : 30} color={sub.color} height={6} />
                </View>
              );
            })}
          </Card>

          {/* Streak Matrix Banner */}
          <View style={[styles.streakBanner, { backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#ECFDF5', borderColor: colors.success }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
              <Ionicons name="flash-outline" size={20} color={colors.success} />
              <Text variant="title" color={colors.success} style={{ marginLeft: spacing.xs, fontWeight: '700' }}>
                {streakInfo.currentStreak || 12} Day Streak!
              </Text>
            </View>

            {/* Dot Matrix Grid */}
            <View style={styles.dotGrid}>
              {Array.from({ length: 24 }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.matrixDot,
                    {
                      backgroundColor: i < (streakInfo.currentStreak || 12) ? colors.success : (isDark ? 'rgba(255,255,255,0.1)' : '#D1D5DB'),
                    },
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Recent Badges Grid */}
          <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5, marginTop: spacing.lg, marginBottom: spacing.md }}>
            RECENT BADGES
          </Text>

          <View style={styles.badgeGrid}>
            <Card style={[styles.badgeCard, { backgroundColor: isDark ? colors.cardElevated : '#F5F7FF' }]}>
              <Text style={{ fontSize: 28 }}>🌅</Text>
              <Text variant="bodySmallBold" style={{ marginTop: spacing.xs, fontWeight: '600' }}>
                Early Bird
              </Text>
            </Card>

            <Card style={[styles.badgeCard, { backgroundColor: isDark ? 'rgba(245,158,11,0.15)' : '#FEF3C7' }]}>
              <Text style={{ fontSize: 28 }}>⚔️</Text>
              <Text variant="bodySmallBold" style={{ marginTop: spacing.xs, fontWeight: '600' }}>
                Week Warrior
              </Text>
            </Card>

            <Card style={[styles.badgeCard, { backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#ECFDF5' }]}>
              <Text style={{ fontSize: 28 }}>🧠</Text>
              <Text variant="bodySmallBold" style={{ marginTop: spacing.xs, fontWeight: '600' }}>
                Focus Master
              </Text>
            </Card>
          </View>
        </ScrollView>
      </ResponsiveContainer>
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
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: spacing.md,
  },
  metricItem: {
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 36,
  },
  chartCard: {
    marginBottom: spacing.md,
  },
  barChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barTrack: {
    width: 18,
    height: 110,
    justifyContent: 'flex-end',
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: radius.full,
  },
  breakdownCard: {
    marginBottom: spacing.md,
  },
  subjectBreakdownRow: {
    marginBottom: spacing.md,
  },
  streakBanner: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  dotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  matrixDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  badgeGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  badgeCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
});

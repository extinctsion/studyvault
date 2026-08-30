import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { ResponsiveContainer, useIsTablet } from '../../components/ui/ResponsiveContainer';

export default function MoreScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const isTablet = useIsTablet();

  const menuItems = [
    {
      title: 'Exam Countdown',
      subtitle: 'Track upcoming exams and days left',
      icon: 'calendar-outline',
      color: colors.warning,
      route: '/exams',
    },
    {
      title: 'Attendance Calculator',
      subtitle: 'Classes attended, conducted & safe skips',
      icon: 'checkbox-outline',
      color: colors.info,
      route: '/attendance',
    },
    {
      title: 'GPA & CGPA Calculator',
      subtitle: 'Grade points, credits & predicted scores',
      icon: 'ribbon-outline',
      color: colors.primary,
      route: '/gpa',
    },
    {
      title: 'Progress & Statistics',
      subtitle: 'Weekly study charts, trends & streaks',
      icon: 'stats-chart-outline',
      color: colors.success,
      route: '/progress',
    },
    {
      title: 'Settings',
      subtitle: 'Theme, study goals & notification reminders',
      icon: 'settings-outline',
      color: colors.textSecondary,
      route: '/settings',
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <ResponsiveContainer maxWidth={840}>
          {/* Header */}
          <Text variant="heading" style={{ marginVertical: spacing.lg, fontWeight: '700' }}>
            More Tools
          </Text>

          <View style={isTablet ? styles.tabletGrid : undefined}>
            {menuItems.map((item) => (
              <Card
                key={item.title}
                onPress={() => router.push(item.route as any)}
                style={[styles.menuCard, isTablet ? { width: '48.5%' } : undefined]}
              >
                <View style={styles.menuRow}>
                  <View style={[styles.iconBg, { backgroundColor: `${item.color}20` }]}>
                    <Ionicons name={item.icon as any} size={24} color={item.color} />
                  </View>

                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text variant="title" style={{ fontWeight: '700' }}>
                      {item.title}
                    </Text>
                    <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
                      {item.subtitle}
                    </Text>
                  </View>

                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </View>
              </Card>
            ))}
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabletGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  menuCard: {
    marginBottom: spacing.md,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React, { useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { spacing, radius } from '../theme/tokens';
import { Text } from '../components/ui/Text';
import { Card } from '../components/ui/Card';
import { ProgressRing } from '../components/ui/ProgressRing';
import { Modal } from '../components/ui/Modal';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';

import { attendanceRepository } from '../database/repositories/attendanceRepository';
import { subjectRepository } from '../database/repositories/subjectRepository';
import { Subject } from '../types';

export default function AttendanceScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [showSubjectModal, setShowSubjectModal] = useState(false);

  const [attended, setAttended] = useState<number>(22);
  const [conducted, setConducted] = useState<number>(28);
  const [targetPct, setTargetPct] = useState<number>(75);

  const loadData = useCallback(async () => {
    try {
      const subList = await subjectRepository.getAll();
      setSubjects(subList);
      if (subList.length > 0) {
        const sub = subList[0];
        setSelectedSubject(sub);
        const record = await attendanceRepository.getBySubjectId(sub.id);
        if (record) {
          setAttended(record.classesAttended);
          setConducted(record.classesConducted);
          setTargetPct(record.targetPercentage);
        }
      }
    } catch (err) {
      console.error('Failed to load attendance data:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleSelectSubject = async (sub: Subject) => {
    setSelectedSubject(sub);
    setShowSubjectModal(false);
    const record = await attendanceRepository.getBySubjectId(sub.id);
    if (record) {
      setAttended(record.classesAttended);
      setConducted(record.classesConducted);
      setTargetPct(record.targetPercentage);
    } else {
      setAttended(0);
      setConducted(0);
    }
  };

  const updateRecord = async (newAttended: number, newConducted: number) => {
    if (newAttended < 0 || newConducted < 0) return;
    if (newAttended > newConducted) {
      Alert.alert('Invalid Input', 'Attended classes cannot exceed total conducted classes.');
      return;
    }

    setAttended(newAttended);
    setConducted(newConducted);

    if (selectedSubject) {
      await attendanceRepository.update(selectedSubject.id, newAttended, newConducted, targetPct);
    }
  };

  // Accurate Attendance Calculations
  const currentPercentage = conducted > 0 ? (attended / conducted) * 100 : 100;
  const isAboveTarget = currentPercentage >= targetPct;

  // Calculate safe skip count: floor((attended - (target/100 * conducted)) / (target/100))
  let skippableClasses = 0;
  if (isAboveTarget && conducted > 0) {
    skippableClasses = Math.floor((attended * 100 - targetPct * conducted) / targetPct);
  }

  // Calculate required classes to reach target if below: ceil((target * conducted - 100 * attended) / (100 - target))
  let classesToAttendFor75 = 0;
  if (!isAboveTarget) {
    classesToAttendFor75 = Math.ceil((targetPct * conducted - 100 * attended) / (100 - targetPct));
  }

  // Calculate required classes to reach 85%
  const target85 = 85;
  let classesToAttendFor85 = 0;
  if (currentPercentage < 85) {
    classesToAttendFor85 = Math.ceil((target85 * conducted - 100 * attended) / (100 - target85));
    if (classesToAttendFor85 < 0) classesToAttendFor85 = 0;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ResponsiveContainer maxWidth={640}>
        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text variant="heading" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '700' }}>
            Attendance
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          {/* Subject Dropdown Pill */}
          {selectedSubject && (
            <TouchableOpacity
              onPress={() => setShowSubjectModal(true)}
              activeOpacity={0.7}
              style={[
                styles.subjectPill,
                { backgroundColor: colors.isDark ? colors.cardElevated : colors.card, borderColor: colors.border },
              ]}
            >
              <View style={[styles.colorDot, { backgroundColor: selectedSubject.color }]} />
              <Text variant="bodyBold" style={{ marginHorizontal: spacing.sm, fontWeight: '600' }}>
                {selectedSubject.title} 📚
              </Text>
              <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}

          {/* Classes Attended Counter Card */}
          <Card style={styles.counterCard}>
            <Text variant="bodyBold" style={{ fontWeight: '600' }}>
              Classes Attended
            </Text>

            <View style={styles.counterRow}>
              <TouchableOpacity
                onPress={() => updateRecord(attended - 1, conducted)}
                style={[styles.counterBtn, { borderColor: colors.border }]}
              >
                <Text variant="heading" style={{ fontWeight: '600' }}>-</Text>
              </TouchableOpacity>

              <Text variant="heading" style={{ marginHorizontal: spacing.lg, fontWeight: '700' }}>
                {attended}
              </Text>

              <TouchableOpacity
                onPress={() => updateRecord(attended + 1, conducted < attended + 1 ? attended + 1 : conducted)}
                style={[styles.counterBtn, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
              >
                <Text variant="heading" color={colors.primary} style={{ fontWeight: '600' }}>+</Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* Classes Conducted Counter Card */}
          <Card style={styles.counterCard}>
            <Text variant="bodyBold" style={{ fontWeight: '600' }}>
              Classes Conducted
            </Text>

            <View style={styles.counterRow}>
              <TouchableOpacity
                onPress={() => updateRecord(Math.min(attended, conducted - 1), conducted - 1)}
                style={[styles.counterBtn, { borderColor: colors.border }]}
              >
                <Text variant="heading" style={{ fontWeight: '600' }}>-</Text>
              </TouchableOpacity>

              <Text variant="heading" style={{ marginHorizontal: spacing.lg, fontWeight: '700' }}>
                {conducted}
              </Text>

              <TouchableOpacity
                onPress={() => updateRecord(attended, conducted + 1)}
                style={[styles.counterBtn, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
              >
                <Text variant="heading" color={colors.primary} style={{ fontWeight: '600' }}>+</Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* Overall Status Display */}
          <Card style={styles.statusCard}>
            <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5, marginBottom: spacing.md }}>
              OVERALL STATUS
            </Text>

            <View style={styles.statusContentRow}>
              <ProgressRing
                progress={currentPercentage}
                size={110}
                strokeWidth={10}
                color={isAboveTarget ? colors.success : colors.error}
              >
                <Text variant="bodyBold" style={{ fontWeight: '700' }}>
                  {currentPercentage.toFixed(1)}%
                </Text>
              </ProgressRing>

              <View style={{ flex: 1, marginLeft: spacing.lg }}>
                <Text variant="title" style={{ fontWeight: '700' }}>
                  {isAboveTarget ? 'Attendance Stable' : 'Action Required'}
                </Text>

                <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
                  Target: {targetPct}% Required
                </Text>
              </View>
            </View>
          </Card>

          {/* Smart What-If Scenario Banners */}
          {isAboveTarget ? (
            <View style={[styles.alertBanner, { backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#ECFDF5', borderColor: colors.success }]}>
              <Ionicons name="checkmark-circle-outline" size={22} color={colors.success} />
              <Text variant="bodySmallBold" color={colors.success} style={{ flex: 1, marginLeft: spacing.sm }}>
                {skippableClasses > 0
                  ? `You can skip ${skippableClasses} more class${skippableClasses > 1 ? 'es' : ''} safely.`
                  : 'Your attendance meets the target. Do not skip any classes!'}
              </Text>
            </View>
          ) : (
            <View style={[styles.alertBanner, { backgroundColor: isDark ? 'rgba(239,68,68,0.15)' : '#FEE2E2', borderColor: colors.error }]}>
              <Ionicons name="warning-outline" size={22} color={colors.error} />
              <Text variant="bodySmallBold" color={colors.error} style={{ flex: 1, marginLeft: spacing.sm }}>
                To reach {targetPct}%, attend the next {classesToAttendFor75} classes continuously.
              </Text>
            </View>
          )}

          {classesToAttendFor85 > 0 && (
            <View style={[styles.alertBanner, { backgroundColor: isDark ? 'rgba(245,158,11,0.15)' : '#FEF3C7', borderColor: colors.warning }]}>
              <Ionicons name="alert-circle-outline" size={22} color={colors.warning} />
              <Text variant="bodySmallBold" color={isDark ? colors.warning : '#92400E'} style={{ flex: 1, marginLeft: spacing.sm }}>
                To reach 85%, attend next {classesToAttendFor85} classes.
              </Text>
            </View>
          )}
        </ScrollView>
      </ResponsiveContainer>

      {/* Select Subject Modal */}
      <Modal
        visible={showSubjectModal}
        onClose={() => setShowSubjectModal(false)}
        title="Select Subject"
      >
        {subjects.map((sub) => (
          <TouchableOpacity
            key={sub.id}
            onPress={() => handleSelectSubject(sub)}
            style={[
              styles.modalSubjectRow,
              {
                backgroundColor: selectedSubject?.id === sub.id ? colors.primaryLight : 'transparent',
                borderRadius: radius.md,
              },
            ]}
          >
            <View style={[styles.colorDot, { backgroundColor: sub.color }]} />
            <Text variant="bodyBold" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '600' }}>
              {sub.title}
            </Text>
            {selectedSubject?.id === sub.id && (
              <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
            )}
          </TouchableOpacity>
        ))}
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
  subjectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  counterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusCard: {
    marginVertical: spacing.md,
  },
  statusContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  modalSubjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.xs,
  },
});

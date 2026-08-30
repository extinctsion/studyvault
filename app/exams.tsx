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
import { spacing } from '../theme/tokens';
import { Text } from '../components/ui/Text';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ResponsiveContainer, useIsTablet } from '../components/ui/ResponsiveContainer';

import { examRepository } from '../database/repositories/examRepository';
import { subjectRepository } from '../database/repositories/subjectRepository';
import { notificationService } from '../services/notificationService';
import { Exam, Subject } from '../types';

export default function ExamsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const isTablet = useIsTablet();

  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [daysFromNow, setDaysFromNow] = useState('7');
  const [notes, setNotes] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [isUrgent] = useState(true);

  const loadExams = useCallback(async () => {
    try {
      const [list, subList] = await Promise.all([
        examRepository.getAll(),
        subjectRepository.getAll(),
      ]);
      setExams(list);
      setSubjects(subList);
    } catch (err) {
      console.error('Error loading exams:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadExams();
    }, [loadExams])
  );

  const getDaysLeft = (examDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const examDate = new Date(examDateStr);
    const diffTime = examDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleCreateExam = async () => {
    if (!title.trim()) {
      Alert.alert('Required Field', 'Please enter an exam title.');
      return;
    }

    const days = parseInt(daysFromNow, 10) || 7;
    const targetDate = new Date(Date.now() + days * 86400000).toISOString().split('T')[0];

    try {
      await examRepository.create({
        title: title.trim(),
        subjectId: selectedSubjectId || undefined,
        examDate: targetDate,
        notes: notes.trim() || undefined,
        isUrgent,
      });

      // Schedule local notification
      await notificationService.scheduleExamReminder(title.trim(), targetDate);

      setTitle('');
      setNotes('');
      setShowAddModal(false);
      await loadExams();
    } catch (err) {
      console.error('Failed to create exam:', err);
    }
  };

  const handleDeleteExam = (id: string, examTitle: string) => {
    Alert.alert('Delete Exam', `Delete "${examTitle}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await examRepository.delete(id);
          await loadExams();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ResponsiveContainer maxWidth={840}>
        {/* Navigation TopBar */}
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text variant="heading" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '700' }}>
            Exams
          </Text>

          <Button
            title="+ Add Exam"
            onPress={() => setShowAddModal(true)}
            size="sm"
            variant="secondary"
          />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          {exams.length === 0 ? (
            <EmptyState
              icon={<Ionicons name="calendar-outline" size={32} color={colors.warning} />}
              title="No upcoming exams"
              description="Add an exam date to keep track of remaining days and receive reminders."
              actionTitle="Add Exam"
              onAction={() => setShowAddModal(true)}
            />
          ) : (
            <View style={isTablet ? styles.tabletGrid : undefined}>
              {exams.map((exam) => {
                const daysLeft = getDaysLeft(exam.examDate);
                const isVeryUrgent = daysLeft <= 7;

                return (
                  <Card
                    key={exam.id}
                    style={[styles.examCard, isTablet ? { width: '48.5%' } : undefined]}
                  >
                    <View style={styles.cardHeaderRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {exam.subjectTitle && (
                          <Chip label={exam.subjectTitle} variant="primary" style={{ marginRight: spacing.xs }} />
                        )}
                        <Text variant="caption" color={colors.textSecondary}>
                          {exam.examDate}
                        </Text>
                      </View>

                      <TouchableOpacity onPress={() => handleDeleteExam(exam.id, exam.title)}>
                        <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.examMainRow}>
                      <View style={{ flex: 1 }}>
                        <Text variant="title" style={{ fontWeight: '700' }}>
                          {exam.title}
                        </Text>
                        {exam.notes && (
                          <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
                            {exam.notes}
                          </Text>
                        )}
                      </View>

                      <View style={{ alignItems: 'flex-end' }}>
                        <Text
                          variant="display"
                          color={isVeryUrgent ? colors.warning : colors.success}
                          style={{ fontSize: 32, fontWeight: '700' }}
                        >
                          {daysLeft < 0 ? 'Passed' : daysLeft}
                        </Text>
                        {daysLeft >= 0 && (
                          <Chip
                            label="DAYS LEFT"
                            variant={isVeryUrgent ? 'urgent' : 'success'}
                            style={{ marginTop: 2 }}
                          />
                        )}
                      </View>
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </ScrollView>
      </ResponsiveContainer>

      {/* Add Exam Modal */}
      <Modal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Exam Countdown"
      >
        <Input
          label="Exam Title"
          placeholder="e.g. Physics Midterm"
          value={title}
          onChangeText={setTitle}
        />

        <Input
          label="Days From Today"
          keyboardType="number-pad"
          placeholder="7"
          value={daysFromNow}
          onChangeText={setDaysFromNow}
        />

        <Input
          label="Topics / Notes (Optional)"
          placeholder="e.g. Electro-magnetism formulas"
          value={notes}
          onChangeText={setNotes}
        />

        <Text variant="bodySmallBold" style={{ marginBottom: spacing.xs }}>
          Associated Subject
        </Text>
        <View style={styles.subjectSelectRow}>
          {subjects.map((sub) => (
            <TouchableOpacity
              key={sub.id}
              onPress={() => setSelectedSubjectId(sub.id)}
              style={[
                styles.subjectSelectChip,
                {
                  backgroundColor: selectedSubjectId === sub.id ? colors.primaryLight : colors.card,
                  borderColor: selectedSubjectId === sub.id ? colors.primary : colors.border,
                },
              ]}
            >
              <Text variant="bodySmallBold" color={selectedSubjectId === sub.id ? colors.primary : colors.textPrimary}>
                {sub.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button title="Add Exam" onPress={handleCreateExam} style={{ marginTop: spacing.lg }} />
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
  tabletGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  examCard: {
    marginBottom: spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  examMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subjectSelectRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  subjectSelectChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
  },
});

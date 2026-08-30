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
import { useTheme } from '../../theme/ThemeContext';
import { spacing, palette } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { ResponsiveContainer, useIsTablet } from '../../components/ui/ResponsiveContainer';

import { subjectRepository } from '../../database/repositories/subjectRepository';
import { Subject } from '../../types';

export default function SubjectsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const isTablet = useIsTablet();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newGoalHours, setNewGoalHours] = useState('20');
  const [newCoverage, setNewCoverage] = useState('50');
  const [selectedColor, setSelectedColor] = useState('#6366F1');

  const loadSubjects = useCallback(async () => {
    try {
      const list = await subjectRepository.getAll();
      setSubjects(list);
    } catch (err) {
      console.error('Error loading subjects:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSubjects();
    }, [loadSubjects])
  );

  const handleCreateSubject = async () => {
    if (!newTitle.trim()) {
      Alert.alert('Required Field', 'Please enter a subject title.');
      return;
    }

    try {
      await subjectRepository.create({
        title: newTitle.trim(),
        color: selectedColor,
        goalHours: parseFloat(newGoalHours) || 10,
        syllabusCoverage: parseInt(newCoverage, 10) || 0,
      });

      setNewTitle('');
      setShowAddModal(false);
      await loadSubjects();
    } catch (err) {
      console.error('Failed to create subject:', err);
    }
  };

  const formatHoursMins = (totalMins: number) => {
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${h}h ${m}m`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <ResponsiveContainer maxWidth={840}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Text variant="heading" style={{ fontWeight: '700' }}>
              My Subjects
            </Text>
            <Button
              title="+ Add Subject"
              onPress={() => setShowAddModal(true)}
              size="sm"
              variant="secondary"
            />
          </View>

          {/* Subjects Grid/List */}
          {subjects.length === 0 ? (
            <EmptyState
              icon={<Ionicons name="book-outline" size={32} color={colors.primary} />}
              title="No subjects created yet"
              description="Add your first subject to start tracking syllabus coverage and focus sessions."
              actionTitle="Add Subject"
              onAction={() => setShowAddModal(true)}
            />
          ) : (
            <View style={isTablet ? styles.tabletGrid : undefined}>
              {subjects.map((sub) => (
                <Card
                  key={sub.id}
                  onPress={() => router.push(`/subject/${sub.id}`)}
                  style={[styles.subjectCard, isTablet ? { width: '48.5%' } : undefined]}
                >
                  <View style={styles.cardHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                      <View style={[styles.colorDot, { backgroundColor: sub.color }]} />
                      <Text variant="title" style={{ marginLeft: spacing.sm, fontWeight: '700' }}>
                        {sub.title}
                      </Text>
                    </View>

                    <Text variant="bodyBold" color={colors.primary} style={{ fontWeight: '700' }}>
                      {formatHoursMins(sub.totalStudyTimeMinutes)}
                    </Text>
                  </View>

                  <View style={{ marginTop: spacing.md }}>
                    <ProgressBar
                      progress={sub.syllabusCoverage}
                      color={sub.color}
                      height={6}
                    />

                    <View style={styles.coverageRow}>
                      <Text variant="bodySmall" color={colors.textSecondary}>
                        Syllabus coverage: {sub.syllabusCoverage}%
                      </Text>

                      <Text variant="bodySmall" color={colors.textMuted}>
                        Goal: {sub.goalHours}h
                      </Text>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          )}
        </ResponsiveContainer>
      </ScrollView>

      {/* Add Subject Modal */}
      <Modal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Subject"
      >
        <Input
          label="Subject Name"
          placeholder="e.g. Organic Chemistry"
          value={newTitle}
          onChangeText={setNewTitle}
        />

        <Input
          label="Target Study Goal (Hours)"
          keyboardType="number-pad"
          placeholder="20"
          value={newGoalHours}
          onChangeText={setNewGoalHours}
        />

        <Input
          label="Current Syllabus Coverage (%)"
          keyboardType="number-pad"
          placeholder="50"
          value={newCoverage}
          onChangeText={setNewCoverage}
        />

        <Text variant="bodySmallBold" style={{ marginBottom: spacing.xs }}>
          Select Color Accent
        </Text>
        <View style={styles.colorPaletteRow}>
          {palette.subjectColors.map((c) => (
            <TouchableOpacity
              key={c.hex}
              onPress={() => setSelectedColor(c.hex)}
              style={[
                styles.colorOption,
                { backgroundColor: c.hex },
                selectedColor === c.hex && styles.selectedColorOption,
              ]}
            >
              {selectedColor === c.hex && (
                <Ionicons name="checkmark" size={16} color="#FFF" />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <Button
          title="Create Subject"
          onPress={handleCreateSubject}
          style={{ marginTop: spacing.lg }}
        />
      </Modal>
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
  tabletGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  subjectCard: {
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  coverageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  colorPaletteRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  colorOption: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedColorOption: {
    borderWidth: 2,
    borderColor: '#FFF',
  },
});

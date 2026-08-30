import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { ResponsiveContainer } from '../../components/ui/ResponsiveContainer';

import { subjectRepository } from '../../database/repositories/subjectRepository';
import { Subject } from '../../types';

export default function SubjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();

  const [subject, setSubject] = useState<Subject | null>(null);
  const [title, setTitle] = useState('');
  const [coverage, setCoverage] = useState('50');
  const [goalHours, setGoalHours] = useState('20');
  const [isEditing, setIsEditing] = useState(false);

  const loadSubject = useCallback(async () => {
    try {
      const data = await subjectRepository.getById(id as string);
      if (data) {
        setSubject(data);
        setTitle(data.title);
        setCoverage(data.syllabusCoverage.toString());
        setGoalHours(data.goalHours.toString());
      }
    } catch (err) {
      console.error('Failed to load subject detail:', err);
    }
  }, [id]);

  useEffect(() => {
    if (id) loadSubject();
  }, [id, loadSubject]);

  const handleSave = async () => {
    if (!subject) return;
    try {
      await subjectRepository.update(subject.id, {
        title: title.trim() || subject.title,
        syllabusCoverage: Math.min(100, Math.max(0, parseInt(coverage, 10) || 0)),
        goalHours: parseFloat(goalHours) || 10,
      });
      setIsEditing(false);
      await loadSubject();
    } catch (err) {
      console.error('Failed to update subject:', err);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Subject',
      `Are you sure you want to delete ${subject?.title}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (subject) {
              await subjectRepository.delete(subject.id);
              router.back();
            }
          },
        },
      ]
    );
  };

  if (!subject) return null;

  const hoursDisplay = Math.floor(subject.totalStudyTimeMinutes / 60);
  const minsDisplay = subject.totalStudyTimeMinutes % 60;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ResponsiveContainer maxWidth={640}>
        {/* Top Navbar */}
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text variant="title" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '700' }}>
            {subject.title}
          </Text>

          <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
            <Ionicons name={isEditing ? 'close' : 'create-outline'} size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          {/* Main Info Card */}
          <Card style={styles.infoCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
              <View style={[styles.colorDot, { backgroundColor: subject.color }]} />
              <Text variant="heading" style={{ marginLeft: spacing.sm, fontWeight: '700' }}>
                {subject.title}
              </Text>
            </View>

            <View style={styles.statGrid}>
              <View style={styles.statItem}>
                <Text variant="caption" color={colors.textSecondary}>
                  Total Study Time
                </Text>
                <Text variant="title" style={{ fontWeight: '700', marginTop: 2 }}>
                  {hoursDisplay}h {minsDisplay}m
                </Text>
              </View>

              <View style={styles.statItem}>
                <Text variant="caption" color={colors.textSecondary}>
                  Target Goal
                </Text>
                <Text variant="title" style={{ fontWeight: '700', marginTop: 2 }}>
                  {subject.goalHours} Hours
                </Text>
              </View>
            </View>

            <View style={{ marginTop: spacing.lg }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs }}>
                <Text variant="bodySmallBold">Syllabus Coverage</Text>
                <Text variant="bodySmallBold" color={colors.primary}>
                  {subject.syllabusCoverage}%
                </Text>
              </View>
              <ProgressBar progress={subject.syllabusCoverage} color={subject.color} height={10} />
            </View>
          </Card>

          {/* Edit Form Card */}
          {isEditing && (
            <Card style={styles.editCard}>
              <Text variant="title" style={{ marginBottom: spacing.md, fontWeight: '700' }}>
                Edit Subject Details
              </Text>

              <Input label="Subject Title" value={title} onChangeText={setTitle} />
              <Input
                label="Syllabus Coverage (%)"
                keyboardType="number-pad"
                value={coverage}
                onChangeText={setCoverage}
              />
              <Input
                label="Study Goal (Hours)"
                keyboardType="number-pad"
                value={goalHours}
                onChangeText={setGoalHours}
              />

              <Button title="Save Changes" onPress={handleSave} style={{ marginTop: spacing.md }} />
            </Card>
          )}

          {/* Actions */}
          <View style={{ marginTop: spacing.xl }}>
            <Button
              title="Delete Subject"
              onPress={handleDelete}
              variant="danger"
              size="md"
            />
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
  infoCard: {
    marginVertical: spacing.md,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  statGrid: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  statItem: {
    flex: 1,
  },
  editCard: {
    marginTop: spacing.lg,
  },
});

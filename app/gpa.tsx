import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { spacing, radius } from '../theme/tokens';
import { Text } from '../components/ui/Text';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';

interface SubjectGradeItem {
  id: string;
  name: string;
  credits: number;
  grade: string;
  points: number;
}

const GRADE_SCALE: Record<string, number> = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  F: 0.0,
};

export default function GpaCalculatorScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [activeTab, setActiveTab] = useState<'semester' | 'cgpa'>('semester');
  const [subjectItems, setSubjectItems] = useState<SubjectGradeItem[]>([
    { id: '1', name: 'Physics', credits: 4, grade: 'A', points: 4.0 },
    { id: '2', name: 'Calculus II', credits: 3, grade: 'B+', points: 3.3 },
    { id: '3', name: 'English Lit.', credits: 3, grade: 'A-', points: 3.7 },
  ]);

  const [showGradeModal, setShowGradeModal] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [newCredits, setNewCredits] = useState('3');
  const [newGrade] = useState('A');

  // GPA calculation: sum(points * credits) / sum(credits)
  const calculateGPA = () => {
    let totalPoints = 0;
    let totalCredits = 0;
    subjectItems.forEach((item) => {
      totalPoints += item.points * item.credits;
      totalCredits += item.credits;
    });
    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
  };

  const currentSemesterGPA = calculateGPA();
  // Estimated CGPA demo calculation incorporating previous semesters
  const estimatedCGPA = (parseFloat(currentSemesterGPA) * 0.4 + 3.75 * 0.6).toFixed(2);

  const handleSelectGrade = (gradeKey: string) => {
    if (!selectedItemId) return;
    setSubjectItems((prev) =>
      prev.map((item) =>
        item.id === selectedItemId
          ? { ...item, grade: gradeKey, points: GRADE_SCALE[gradeKey] }
          : item
      )
    );
    setShowGradeModal(false);
  };

  const handleAddSubject = () => {
    if (!newSubName.trim()) {
      Alert.alert('Required Field', 'Please enter a subject name.');
      return;
    }

    const credits = parseInt(newCredits, 10) || 3;
    setSubjectItems((prev) => [
      ...prev,
      {
        id: `gpa-${Date.now()}`,
        name: newSubName.trim(),
        credits,
        grade: newGrade,
        points: GRADE_SCALE[newGrade] || 4.0,
      },
    ]);

    setNewSubName('');
    setShowAddModal(false);
  };

  const handleDeleteItem = (id: string) => {
    setSubjectItems((prev) => prev.filter((item) => item.id !== id));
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
            GPA Calculator
          </Text>
        </View>

        {/* Segmented Tab Controls */}
        <View style={[styles.tabBar, { backgroundColor: isDark ? colors.cardElevated : colors.border }]}>
          <TouchableOpacity
            onPress={() => setActiveTab('semester')}
            style={[
              styles.tabItem,
              activeTab === 'semester' && { backgroundColor: colors.card },
            ]}
          >
            <Text
              variant="bodySmallBold"
              color={activeTab === 'semester' ? colors.textPrimary : colors.textMuted}
            >
              Semester 3
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('cgpa')}
            style={[
              styles.tabItem,
              activeTab === 'cgpa' && { backgroundColor: colors.card },
            ]}
          >
            <Text
              variant="bodySmallBold"
              color={activeTab === 'cgpa' ? colors.textPrimary : colors.textMuted}
            >
              Cumulative CGPA
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          {/* List of Subjects */}
          {subjectItems.map((item) => (
            <Card key={item.id} style={styles.subjectRowCard}>
              <View style={{ flex: 1 }}>
                <Text variant="title" style={{ fontWeight: '700' }}>
                  {item.name}
                </Text>
                <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
                  {item.credits} Credits
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setSelectedItemId(item.id);
                  setShowGradeModal(true);
                }}
                style={[styles.gradeBadge, { backgroundColor: colors.primaryLight }]}
              >
                <Text variant="bodyBold" color={colors.primary} style={{ fontWeight: '700' }}>
                  {item.grade}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleDeleteItem(item.id)}
                style={{ marginLeft: spacing.md, padding: spacing.xs }}
              >
                <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </Card>
          ))}

          {/* Add Subject Dashed Button */}
          <TouchableOpacity
            onPress={() => setShowAddModal(true)}
            activeOpacity={0.7}
            style={[styles.addDashedBtn, { borderColor: colors.primary }]}
          >
            <Text variant="bodyBold" color={colors.primary} style={{ fontWeight: '600' }}>
              + Add Subject
            </Text>
          </TouchableOpacity>

          {/* Predicted Scores Summary Card */}
          <Card style={[styles.predictedCard, { backgroundColor: colors.primaryLight }]}>
            <Text variant="caption" color={colors.primary} style={{ fontWeight: '700', letterSpacing: 0.5, marginBottom: spacing.md }}>
              PREDICTED SCORES
            </Text>

            <View style={styles.scoreRow}>
              <View style={{ flex: 1 }}>
                <Text variant="display" color={colors.primary} style={{ fontSize: 36, fontWeight: '700' }}>
                  {currentSemesterGPA}
                </Text>
                <Text variant="bodySmall" color={colors.textSecondary}>
                  Semester GPA
                </Text>
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <View style={{ flex: 1, paddingLeft: spacing.lg }}>
                <Text variant="display" style={{ fontSize: 36, fontWeight: '700' }}>
                  {estimatedCGPA}
                </Text>
                <Text variant="bodySmall" color={colors.textSecondary}>
                  Estimated CGPA
                </Text>
              </View>
            </View>
          </Card>
        </ScrollView>
      </ResponsiveContainer>

      {/* Select Grade Modal */}
      <Modal
        visible={showGradeModal}
        onClose={() => setShowGradeModal(false)}
        title="Select Grade"
      >
        <View style={styles.gradeGrid}>
          {Object.keys(GRADE_SCALE).map((g) => (
            <TouchableOpacity
              key={g}
              onPress={() => handleSelectGrade(g)}
              style={[styles.gradeGridItem, { backgroundColor: colors.cardElevated, borderColor: colors.border }]}
            >
              <Text variant="title" color={colors.primary} style={{ fontWeight: '700' }}>
                {g}
              </Text>
              <Text variant="caption" color={colors.textSecondary}>
                {GRADE_SCALE[g].toFixed(1)} pts
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Modal>

      {/* Add Subject Modal */}
      <Modal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Subject to GPA"
      >
        <Input
          label="Subject Name"
          placeholder="e.g. Linear Algebra"
          value={newSubName}
          onChangeText={setNewSubName}
        />
        <Input
          label="Credits"
          keyboardType="number-pad"
          placeholder="3"
          value={newCredits}
          onChangeText={setNewCredits}
        />
        <Button title="Add Subject" onPress={handleAddSubject} style={{ marginTop: spacing.md }} />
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
  tabBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  tabItem: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  subjectRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  gradeBadge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  addDashedBtn: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  predictedCard: {
    padding: spacing.lg,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 50,
  },
  gradeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  gradeGridItem: {
    width: '30%',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
});

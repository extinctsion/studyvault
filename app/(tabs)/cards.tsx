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
import { spacing } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { ResponsiveContainer, useIsTablet } from '../../components/ui/ResponsiveContainer';

import { deckRepository } from '../../database/repositories/deckRepository';
import { subjectRepository } from '../../database/repositories/subjectRepository';
import { FlashcardDeck, Subject } from '../../types';

export default function CardsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const isTablet = useIsTablet();

  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');

  const loadDecks = useCallback(async () => {
    try {
      const [deckList, subList] = await Promise.all([
        deckRepository.getAll(),
        subjectRepository.getAll(),
      ]);
      setDecks(deckList);
      setSubjects(subList);
    } catch (err) {
      console.error('Error loading decks:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDecks();
    }, [loadDecks])
  );

  const handleCreateDeck = async () => {
    if (!newTitle.trim()) {
      Alert.alert('Required Field', 'Please enter a deck title.');
      return;
    }

    try {
      await deckRepository.create(newTitle.trim(), selectedSubjectId || undefined);
      setNewTitle('');
      setShowAddModal(false);
      await loadDecks();
    } catch (err) {
      console.error('Failed to create deck:', err);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <ResponsiveContainer maxWidth={840}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Text variant="heading" style={{ fontWeight: '700' }}>
              Flashcards
            </Text>

            <Chip
              label="+ New Deck"
              variant="success"
              onPress={() => setShowAddModal(true)}
              style={{ paddingHorizontal: spacing.md }}
            />
          </View>

          {/* Decks Grid */}
          {decks.length === 0 ? (
            <EmptyState
              icon={<Ionicons name="layers-outline" size={32} color={colors.success} />}
              title="No flashcard decks"
              description="Create a deck to start adding cards and practicing active recall."
              actionTitle="New Deck"
              onAction={() => setShowAddModal(true)}
            />
          ) : (
            <View style={isTablet ? styles.tabletGrid : undefined}>
              {decks.map((deck) => (
                <Card
                  key={deck.id}
                  onPress={() => router.push(`/study/${deck.id}`)}
                  style={[styles.deckCard, isTablet ? { width: '48.5%' } : undefined]}
                >
                  <View style={styles.cardTopRow}>
                    <View style={{ flex: 1 }}>
                      <Text variant="title" style={{ fontWeight: '700' }}>
                        {deck.title}
                      </Text>
                      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
                        {deck.cardCount} cards
                      </Text>
                    </View>

                    {deck.subjectTitle && (
                      <Chip label={deck.subjectTitle} variant="primary" />
                    )}
                  </View>

                  <View style={{ marginTop: spacing.lg }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs }}>
                      <Text variant="caption" color={colors.textSecondary}>
                        Mastery progress
                      </Text>
                      <Text variant="caption" color={colors.success} style={{ fontWeight: '700' }}>
                        {deck.masteryPercentage}% mastered
                      </Text>
                    </View>

                    <ProgressBar
                      progress={deck.masteryPercentage}
                      color={colors.success}
                      height={6}
                    />
                  </View>
                </Card>
              ))}
            </View>
          )}
        </ResponsiveContainer>
      </ScrollView>

      {/* Add Deck Modal */}
      <Modal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Create New Flashcard Deck"
      >
        <Input
          label="Deck Title"
          placeholder="e.g. Physics Formulas"
          value={newTitle}
          onChangeText={setNewTitle}
        />

        <Text variant="bodySmallBold" style={{ marginBottom: spacing.xs }}>
          Associated Subject (Optional)
        </Text>

        <View style={styles.subjectSelectRow}>
          <TouchableOpacity
            onPress={() => setSelectedSubjectId('')}
            style={[
              styles.subjectSelectChip,
              {
                backgroundColor: !selectedSubjectId ? colors.primaryLight : colors.card,
                borderColor: !selectedSubjectId ? colors.primary : colors.border,
              },
            ]}
          >
            <Text variant="bodySmallBold" color={!selectedSubjectId ? colors.primary : colors.textPrimary}>
              None
            </Text>
          </TouchableOpacity>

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

        <Button
          title="Create Deck"
          onPress={handleCreateDeck}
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
  deckCard: {
    marginBottom: spacing.md,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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

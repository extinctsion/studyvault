import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { ResponsiveContainer } from '../../components/ui/ResponsiveContainer';

import { flashcardRepository } from '../../database/repositories/flashcardRepository';
import { deckRepository } from '../../database/repositories/deckRepository';
import { Flashcard, FlashcardDeck } from '../../types';

export default function StudySessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [deck, setDeck] = useState<FlashcardDeck | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);

  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  const loadData = useCallback(async () => {
    try {
      const allDecks = await deckRepository.getAll();
      const targetDeck = allDecks.find((d) => d.id === id);
      if (targetDeck) setDeck(targetDeck);

      const list = await flashcardRepository.getByDeckId(id as string);
      setCards(list);
    } catch (err) {
      console.error('Failed to load flashcard study data:', err);
    }
  }, [id]);

  useEffect(() => {
    if (id) loadData();
  }, [id, loadData]);

  const currentCard = cards[currentIndex];

  const handleRating = async (masteryLevel: number) => {
    if (!currentCard) return;

    try {
      await flashcardRepository.updateReviewStatus(currentCard.id, masteryLevel);
      setIsRevealed(false);

      if (currentIndex + 1 < cards.length) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        Alert.alert(
          'Session Finished! 🎉',
          'You have reviewed all cards in this deck!',
          [{ text: 'Back to Decks', onPress: () => router.back() }]
        );
      }
    } catch (err) {
      console.error('Failed to record review rating:', err);
    }
  };

  const handleAddCard = async () => {
    if (!newQuestion.trim() || !newAnswer.trim()) {
      Alert.alert('Required Fields', 'Please enter both a question and answer.');
      return;
    }

    try {
      await flashcardRepository.create(id as string, newQuestion.trim(), newAnswer.trim());
      setNewQuestion('');
      setNewAnswer('');
      setShowAddCardModal(false);
      await loadData();
    } catch (err) {
      console.error('Failed to add card:', err);
    }
  };

  const handleDeleteDeck = () => {
    Alert.alert(
      'Delete Deck',
      `Are you sure you want to delete "${deck?.title}" and all its cards?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (id) {
              await deckRepository.delete(id as string);
              router.back();
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ResponsiveContainer maxWidth={640} style={{ flex: 1 }}>
        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text variant="title" align="center" style={{ flex: 1, fontWeight: '700' }}>
            {deck?.title || 'Study Session'}
          </Text>

          <TouchableOpacity onPress={() => setShowAddCardModal(true)} style={[styles.iconBtn, { marginRight: spacing.xs }]}>
            <Ionicons name="add" size={26} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleDeleteDeck} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={22} color={colors.error} />
          </TouchableOpacity>
        </View>

        {/* Progress Bar */}
        {cards.length > 0 && (
          <View style={styles.progressSection}>
            <ProgressBar progress={((currentIndex + 1) / cards.length) * 100} height={6} />
            <View style={styles.progressTextRow}>
              <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5 }}>
                STUDY PROGRESS
              </Text>
              <Text variant="bodySmallBold">
                {currentIndex + 1} / {cards.length} cards
              </Text>
            </View>
          </View>
        )}

        {/* Flashcard Area */}
        {cards.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <EmptyState
              icon={<Ionicons name="layers-outline" size={32} color={colors.primary} />}
              title="No cards in this deck"
              description="Tap the '+' button above to add your first question and answer card."
              actionTitle="Add Card"
              onAction={() => setShowAddCardModal(true)}
            />
          </View>
        ) : (
          <View style={{ flex: 1, justifyContent: 'space-between', paddingVertical: spacing.md }}>
            {/* Flashcard Card */}
            <Card
              onPress={() => setIsRevealed(!isRevealed)}
              style={[
                styles.flashCard,
                {
                  borderColor: isRevealed ? colors.primary : colors.border,
                  backgroundColor: colors.isDark ? colors.cardElevated : colors.card,
                },
              ]}
            >
              <Text
                variant="caption"
                color={colors.primary}
                style={{ fontWeight: '700', letterSpacing: 1 }}
              >
                {isRevealed ? 'ANSWER' : 'QUESTION'}
              </Text>

              <Text
                variant="heading"
                align="center"
                style={{ marginVertical: spacing.xl, fontWeight: '600', lineHeight: 32 }}
              >
                {isRevealed ? currentCard.answer : currentCard.question}
              </Text>

              <View style={styles.flipHintRow}>
                <Ionicons name="refresh" size={16} color={colors.textMuted} />
                <Text variant="caption" color={colors.textMuted} style={{ marginLeft: spacing.xs }}>
                  Tap card to reveal {isRevealed ? 'question' : 'answer'}
                </Text>
              </View>
            </Card>

            {/* Rating Buttons */}
            <View style={{ marginBottom: spacing.md }}>
              <Text variant="caption" color={colors.textSecondary} align="center" style={{ fontWeight: '700', letterSpacing: 0.5, marginBottom: spacing.md }}>
                HOW WELL DID YOU KNOW THIS?
              </Text>

              <View style={styles.ratingRow}>
                {/* Again */}
                <TouchableOpacity
                  onPress={() => handleRating(1)}
                  activeOpacity={0.7}
                  style={[styles.ratingBtn, { backgroundColor: isDark ? 'rgba(239,68,68,0.2)' : '#FEE2E2' }]}
                >
                  <Text variant="bodyBold" color={colors.error} style={{ fontWeight: '700' }}>
                    Again
                  </Text>
                  <Text variant="caption" color={colors.error}>
                    &lt;1m
                  </Text>
                </TouchableOpacity>

                {/* Hard */}
                <TouchableOpacity
                  onPress={() => handleRating(2)}
                  activeOpacity={0.7}
                  style={[styles.ratingBtn, { backgroundColor: isDark ? 'rgba(245,158,11,0.2)' : '#FEF3C7' }]}
                >
                  <Text variant="bodyBold" color={colors.warning} style={{ fontWeight: '700' }}>
                    Hard
                  </Text>
                  <Text variant="caption" color={colors.warning}>
                    6m
                  </Text>
                </TouchableOpacity>

                {/* Good */}
                <TouchableOpacity
                  onPress={() => handleRating(3)}
                  activeOpacity={0.7}
                  style={[styles.ratingBtn, { backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5' }]}
                >
                  <Text variant="bodyBold" color={colors.success} style={{ fontWeight: '700' }}>
                    Good
                  </Text>
                  <Text variant="caption" color={colors.success}>
                    1d
                  </Text>
                </TouchableOpacity>

                {/* Easy */}
                <TouchableOpacity
                  onPress={() => handleRating(4)}
                  activeOpacity={0.7}
                  style={[styles.ratingBtn, { backgroundColor: isDark ? 'rgba(59,130,246,0.2)' : '#EFF6FF' }]}
                >
                  <Text variant="bodyBold" color={colors.info} style={{ fontWeight: '700' }}>
                    Easy
                  </Text>
                  <Text variant="caption" color={colors.info}>
                    4d
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </ResponsiveContainer>

      {/* Add Card Modal */}
      <Modal
        visible={showAddCardModal}
        onClose={() => setShowAddCardModal(false)}
        title="Add Card to Deck"
      >
        <Input
          label="Question / Prompt"
          placeholder="e.g. What is Newton's Second Law?"
          multiline
          numberOfLines={3}
          value={newQuestion}
          onChangeText={setNewQuestion}
        />

        <Input
          label="Answer"
          placeholder="e.g. F = m * a"
          multiline
          numberOfLines={3}
          value={newAnswer}
          onChangeText={setNewAnswer}
        />

        <Button title="Save Card" onPress={handleAddCard} style={{ marginTop: spacing.md }} />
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
  iconBtn: {
    padding: spacing.xs,
  },
  progressSection: {
    marginVertical: spacing.xs,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  flashCard: {
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.xxl,
    marginVertical: spacing.lg,
  },
  flipHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ratingBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

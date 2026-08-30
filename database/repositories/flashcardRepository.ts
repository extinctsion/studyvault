import { getDatabase } from '../sqlite';
import { Flashcard } from '../../types';

export const flashcardRepository = {
  async getByDeckId(deckId: string): Promise<Flashcard[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      deck_id: string;
      question: string;
      answer: string;
      mastery_level: number;
      last_reviewed_at: string | null;
      next_review_at: string | null;
    }>(`SELECT * FROM flashcards WHERE deck_id = ? ORDER BY id ASC;`, [deckId]);

    return rows.map((r) => ({
      id: r.id,
      deckId: r.deck_id,
      question: r.question,
      answer: r.answer,
      masteryLevel: r.mastery_level,
      lastReviewedAt: r.last_reviewed_at || undefined,
      nextReviewAt: r.next_review_at || undefined,
    }));
  },

  async create(deckId: string, question: string, answer: string): Promise<Flashcard> {
    const db = await getDatabase();
    const id = `card-${Date.now()}`;

    await db.runAsync(
      `INSERT INTO flashcards (id, deck_id, question, answer, mastery_level)
       VALUES (?, ?, ?, ?, 0);`,
      [id, deckId, question, answer]
    );

    await this.recalculateDeckStats(deckId);

    return {
      id,
      deckId,
      question,
      answer,
      masteryLevel: 0,
    };
  },

  async updateReviewStatus(cardId: string, masteryLevel: number): Promise<void> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    
    // Get card to find deckId
    const card = await db.getFirstAsync<{ deck_id: string }>(
      `SELECT deck_id FROM flashcards WHERE id = ?;`,
      [cardId]
    );

    await db.runAsync(
      `UPDATE flashcards 
       SET mastery_level = ?, last_reviewed_at = ?
       WHERE id = ?;`,
      [masteryLevel, now, cardId]
    );

    if (card?.deck_id) {
      await this.recalculateDeckStats(card.deck_id);
    }
  },

  async delete(cardId: string): Promise<void> {
    const db = await getDatabase();
    const card = await db.getFirstAsync<{ deck_id: string }>(
      `SELECT deck_id FROM flashcards WHERE id = ?;`,
      [cardId]
    );

    await db.runAsync(`DELETE FROM flashcards WHERE id = ?;`, [cardId]);

    if (card?.deck_id) {
      await this.recalculateDeckStats(card.deck_id);
    }
  },

  async recalculateDeckStats(deckId: string): Promise<void> {
    const db = await getDatabase();
    const result = await db.getFirstAsync<{
      total: number;
      mastered: number;
    }>(
      `SELECT COUNT(*) as total, 
              SUM(CASE WHEN mastery_level >= 3 THEN 1 ELSE 0 END) as mastered
       FROM flashcards 
       WHERE deck_id = ?;`,
      [deckId]
    );

    const total = result?.total || 0;
    const mastered = result?.mastered || 0;
    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

    await db.runAsync(
      `UPDATE flashcard_decks 
       SET card_count = ?, mastery_percentage = ? 
       WHERE id = ?;`,
      [total, pct, deckId]
    );
  },
};

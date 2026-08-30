import { getDatabase } from '../sqlite';
import { FlashcardDeck } from '../../types';

export const deckRepository = {
  async getAll(): Promise<FlashcardDeck[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      subject_id: string | null;
      title: string;
      card_count: number;
      mastery_percentage: number;
      created_at: string;
      subject_title: string | null;
    }>(
      `SELECT d.*, sub.title as subject_title
       FROM flashcard_decks d
       LEFT JOIN subjects sub ON d.subject_id = sub.id
       ORDER BY d.created_at DESC;`
    );

    return rows.map((r) => ({
      id: r.id,
      subjectId: r.subject_id || undefined,
      subjectTitle: r.subject_title || undefined,
      title: r.title,
      cardCount: r.card_count,
      masteryPercentage: r.mastery_percentage,
      createdAt: r.created_at,
    }));
  },

  async create(title: string, subjectId?: string): Promise<FlashcardDeck> {
    const db = await getDatabase();
    const id = `deck-${Date.now()}`;
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO flashcard_decks (id, subject_id, title, card_count, mastery_percentage, created_at)
       VALUES (?, ?, ?, 0, 0, ?);`,
      [id, subjectId || null, title, now]
    );

    return {
      id,
      subjectId,
      title,
      cardCount: 0,
      masteryPercentage: 0,
      createdAt: now,
    };
  },

  async update(id: string, title: string, subjectId?: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE flashcard_decks SET title = ?, subject_id = ? WHERE id = ?;`,
      [title, subjectId || null, id]
    );
  },

  async delete(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM flashcard_decks WHERE id = ?;`, [id]);
  },
};

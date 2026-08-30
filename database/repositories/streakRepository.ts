import { getDatabase } from '../sqlite';
import { StreakInfo } from '../../types';

export const streakRepository = {
  async getStreakInfo(): Promise<StreakInfo> {
    const db = await getDatabase();
    const streakRow = await db.getFirstAsync<{
      current_streak: number;
      longest_streak: number;
      last_active_date: string | null;
    }>('SELECT current_streak, longest_streak, last_active_date FROM streaks LIMIT 1;');

    const dateRows = await db.getAllAsync<{ date: string }>(
      'SELECT date FROM streak_dates ORDER BY date DESC LIMIT 30;'
    );

    return {
      currentStreak: streakRow?.current_streak || 0,
      longestStreak: streakRow?.longest_streak || 0,
      lastActiveDate: streakRow?.last_active_date || undefined,
      activeDates: dateRows.map((r) => r.date),
    };
  },

  async recordActivityToday(): Promise<StreakInfo> {
    const db = await getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    await db.runAsync('INSERT OR IGNORE INTO streak_dates (date) VALUES (?);', [today]);

    const streakRow = await db.getFirstAsync<{
      current_streak: number;
      longest_streak: number;
      last_active_date: string | null;
    }>('SELECT current_streak, longest_streak, last_active_date FROM streaks LIMIT 1;');

    let current = streakRow?.current_streak || 0;
    let longest = streakRow?.longest_streak || 0;
    const lastActive = streakRow?.last_active_date;

    if (lastActive === today) {
      // Already recorded today
    } else if (lastActive === yesterday) {
      // Continued streak
      current += 1;
    } else {
      // Reset streak or starting new
      current = 1;
    }

    if (current > longest) {
      longest = current;
    }

    if (!streakRow) {
      await db.runAsync(
        'INSERT INTO streaks (current_streak, longest_streak, last_active_date) VALUES (?, ?, ?);',
        [current, longest, today]
      );
    } else {
      await db.runAsync(
        'UPDATE streaks SET current_streak = ?, longest_streak = ?, last_active_date = ?;',
        [current, longest, today]
      );
    }

    return this.getStreakInfo();
  },
};

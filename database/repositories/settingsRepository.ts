import { getDatabase } from '../sqlite';
import { AppSettings, ThemeMode } from '../../types';

const DEFAULT_SETTINGS: AppSettings = {
  dailyGoalHours: 4,
  defaultFocusMinutes: 25,
  breakMinutes: 5,
  themeMode: 'system',
  dailyRemindersEnabled: true,
  reminderTime: '20:00',
  examRemindersEnabled: true,
};

export const settingsRepository = {
  async getSettings(): Promise<AppSettings> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ key: string; value: string }>(
      'SELECT key, value FROM settings;'
    );

    if (rows.length === 0) {
      return DEFAULT_SETTINGS;
    }

    const settingsMap: Record<string, string> = {};
    rows.forEach((r) => {
      settingsMap[r.key] = r.value;
    });

    return {
      dailyGoalHours: settingsMap.dailyGoalHours ? parseFloat(settingsMap.dailyGoalHours) : DEFAULT_SETTINGS.dailyGoalHours,
      defaultFocusMinutes: settingsMap.defaultFocusMinutes ? parseInt(settingsMap.defaultFocusMinutes, 10) : DEFAULT_SETTINGS.defaultFocusMinutes,
      breakMinutes: settingsMap.breakMinutes ? parseInt(settingsMap.breakMinutes, 10) : DEFAULT_SETTINGS.breakMinutes,
      themeMode: (settingsMap.themeMode as ThemeMode) || DEFAULT_SETTINGS.themeMode,
      dailyRemindersEnabled: settingsMap.dailyRemindersEnabled ? settingsMap.dailyRemindersEnabled === '1' : DEFAULT_SETTINGS.dailyRemindersEnabled,
      reminderTime: settingsMap.reminderTime || DEFAULT_SETTINGS.reminderTime,
      examRemindersEnabled: settingsMap.examRemindersEnabled ? settingsMap.examRemindersEnabled === '1' : DEFAULT_SETTINGS.examRemindersEnabled,
    };
  },

  async updateSetting(key: keyof AppSettings, value: any): Promise<void> {
    const db = await getDatabase();
    let strVal = String(value);
    if (typeof value === 'boolean') {
      strVal = value ? '1' : '0';
    }

    await db.runAsync(
      `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?);`,
      [key, strVal]
    );
  },

  async clearAllData(): Promise<void> {
    const db = await getDatabase();
    await db.execAsync(`
      DELETE FROM study_sessions;
      DELETE FROM flashcards;
      DELETE FROM flashcard_decks;
      DELETE FROM exams;
      DELETE FROM attendance;
      DELETE FROM subjects;
      DELETE FROM streak_dates;
      UPDATE streaks SET current_streak = 0, last_active_date = NULL;
    `);
  },
};

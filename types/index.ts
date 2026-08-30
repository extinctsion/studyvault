export type ThemeMode = 'light' | 'dark' | 'system';

export interface Subject {
  id: string;
  title: string;
  color: string;
  icon?: string;
  syllabusCoverage: number; // 0 to 100
  goalHours: number;
  totalStudyTimeMinutes: number;
  lastStudiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  durationMinutes: number;
  startedAt: string;
  endedAt: string;
  completed: boolean;
  notes?: string;
}

export interface FlashcardDeck {
  id: string;
  subjectId?: string;
  subjectTitle?: string;
  title: string;
  cardCount: number;
  masteryPercentage: number;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  masteryLevel: number; // 0: new, 1: again, 2: hard, 3: good, 4: easy
  lastReviewedAt?: string;
  nextReviewAt?: string;
}

export interface Exam {
  id: string;
  subjectId?: string;
  subjectTitle?: string;
  subjectColor?: string;
  title: string;
  examDate: string; // YYYY-MM-DD
  notes?: string;
  isUrgent?: boolean;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  subjectTitle?: string;
  classesAttended: number;
  classesConducted: number;
  targetPercentage: number; // Default 75
}

export interface DailyGoal {
  date: string; // YYYY-MM-DD
  targetMinutes: number;
  achievedMinutes: number;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate?: string;
  activeDates: string[]; // YYYY-MM-DD list for dot matrix grid
}

export interface AppSettings {
  dailyGoalHours: number;
  defaultFocusMinutes: number;
  breakMinutes: number;
  themeMode: ThemeMode;
  dailyRemindersEnabled: boolean;
  reminderTime: string; // HH:mm
  examRemindersEnabled: boolean;
}

export interface Badge {
  id: string;
  title: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

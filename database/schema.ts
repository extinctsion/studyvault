export const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  color TEXT NOT NULL,
  icon TEXT,
  syllabus_coverage INTEGER DEFAULT 0,
  goal_hours REAL DEFAULT 10,
  total_study_time_minutes INTEGER DEFAULT 0,
  last_studied_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS study_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  subject_id TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  started_at TEXT NOT NULL,
  ended_at TEXT NOT NULL,
  completed INTEGER DEFAULT 1,
  notes TEXT,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS flashcard_decks (
  id TEXT PRIMARY KEY NOT NULL,
  subject_id TEXT,
  title TEXT NOT NULL,
  card_count INTEGER DEFAULT 0,
  mastery_percentage REAL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS flashcards (
  id TEXT PRIMARY KEY NOT NULL,
  deck_id TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  mastery_level INTEGER DEFAULT 0,
  last_reviewed_at TEXT,
  next_review_at TEXT,
  FOREIGN KEY (deck_id) REFERENCES flashcard_decks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS exams (
  id TEXT PRIMARY KEY NOT NULL,
  subject_id TEXT,
  title TEXT NOT NULL,
  exam_date TEXT NOT NULL,
  notes TEXT,
  is_urgent INTEGER DEFAULT 0,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS attendance (
  id TEXT PRIMARY KEY NOT NULL,
  subject_id TEXT UNIQUE NOT NULL,
  classes_attended INTEGER DEFAULT 0,
  classes_conducted INTEGER DEFAULT 0,
  target_percentage REAL DEFAULT 75.0,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS daily_goals (
  date TEXT PRIMARY KEY NOT NULL,
  target_minutes INTEGER DEFAULT 240,
  achieved_minutes INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS streaks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  current_streak INTEGER DEFAULT 5,
  longest_streak INTEGER DEFAULT 12,
  last_active_date TEXT
);

CREATE TABLE IF NOT EXISTS streak_dates (
  date TEXT PRIMARY KEY NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
`;

export const SEED_DATA_SQL = `
INSERT OR IGNORE INTO subjects (id, title, color, icon, syllabus_coverage, goal_hours, total_study_time_minutes, created_at, updated_at) VALUES
('sub-1', 'Physics', '#3B82F6', 'book', 80, 25, 1455, datetime('now'), datetime('now')),
('sub-2', 'Calculus II', '#F59E0B', 'calculator', 65, 20, 750, datetime('now'), datetime('now')),
('sub-3', 'Data Structures', '#06B6D4', 'code', 42, 30, 1125, datetime('now'), datetime('now')),
('sub-4', 'Linear Algebra', '#10B981', 'layers', 90, 15, 490, datetime('now'), datetime('now')),
('sub-5', 'English Literature', '#F43F5E', 'feather', 30, 10, 260, datetime('now'), datetime('now'));

INSERT OR IGNORE INTO flashcard_decks (id, subject_id, title, card_count, mastery_percentage, created_at) VALUES
('deck-1', 'sub-1', 'Physics Formulas', 42, 68.0, datetime('now')),
('deck-2', 'sub-2', 'Calculus Theorems', 28, 45.0, datetime('now')),
('deck-3', 'sub-3', 'Data Structures', 35, 82.0, datetime('now'));

INSERT OR IGNORE INTO flashcards (id, deck_id, question, answer, mastery_level) VALUES
('card-1', 'deck-1', 'What is Newton''s Second Law of Motion?', 'F = m * a (Force equals mass times acceleration)', 3),
('card-2', 'deck-1', 'What is the speed of light in a vacuum?', 'c = 3.00 × 10^8 m/s', 4),
('card-3', 'deck-1', 'State the formula for Kinetic Energy', 'KE = 1/2 * m * v^2', 3),
('card-4', 'deck-1', 'What is Ohm''s Law?', 'V = I * R (Voltage = Current × Resistance)', 2),
('card-5', 'deck-2', 'State the Fundamental Theorem of Calculus (Part 1)', 'If f is continuous on [a,b] and F(x) = ∫[a,x] f(t)dt, then F''(x) = f(x).', 3),
('card-6', 'deck-2', 'What is L''Hôpital''s Rule?', 'If lim f(x)/g(x) yields 0/0 or ∞/∞, lim f(x)/g(x) = lim f''(x)/g''(x).', 2);

-- Set sample exam dates dynamically in future
INSERT OR IGNORE INTO exams (id, subject_id, title, exam_date, notes, is_urgent) VALUES
('exam-1', 'sub-2', 'Calculus II Exam', date('now', '+12 days'), 'Prepare formulas and past papers', 1),
('exam-2', 'sub-1', 'Physics Midterm', date('now', '+5 days'), 'Electro-magnetism and wave mechanics', 1),
('exam-3', 'sub-3', 'Data Structures Quiz', date('now', '+17 days'), 'Trees, Graphs and Sorting algorithms', 0);

INSERT OR IGNORE INTO attendance (id, subject_id, classes_attended, classes_conducted, target_percentage) VALUES
('att-1', 'sub-1', 22, 28, 75.0),
('att-2', 'sub-2', 18, 20, 75.0),
('att-3', 'sub-3', 25, 30, 75.0);

INSERT OR IGNORE INTO streak_dates (date) VALUES
(date('now')),
(date('now', '-1 day')),
(date('now', '-2 days')),
(date('now', '-3 days')),
(date('now', '-4 days'));

INSERT OR IGNORE INTO settings (key, value) VALUES
('dailyGoalHours', '4'),
('defaultFocusMinutes', '25'),
('breakMinutes', '5'),
('themeMode', 'system'),
('dailyRemindersEnabled', '1'),
('reminderTime', '20:00'),
('examRemindersEnabled', '1');
`;

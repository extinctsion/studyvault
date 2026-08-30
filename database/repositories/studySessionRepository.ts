import { getDatabase } from '../sqlite';
import { StudySession } from '../../types';

export const studySessionRepository = {
  async getAll(): Promise<StudySession[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      subject_id: string;
      duration_minutes: number;
      started_at: string;
      ended_at: string;
      completed: number;
      notes: string | null;
    }>('SELECT * FROM study_sessions ORDER BY ended_at DESC;');

    return rows.map((r) => ({
      id: r.id,
      subjectId: r.subject_id,
      durationMinutes: r.duration_minutes,
      startedAt: r.started_at,
      endedAt: r.ended_at,
      completed: Boolean(r.completed),
      notes: r.notes || undefined,
    }));
  },

  async getRecent(limit: number = 5): Promise<(StudySession & { subjectTitle?: string; subjectColor?: string })[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      subject_id: string;
      duration_minutes: number;
      started_at: string;
      ended_at: string;
      completed: number;
      notes: string | null;
      subject_title: string | null;
      subject_color: string | null;
    }>(
      `SELECT s.*, sub.title as subject_title, sub.color as subject_color
       FROM study_sessions s
       LEFT JOIN subjects sub ON s.subject_id = sub.id
       ORDER BY s.ended_at DESC
       LIMIT ?;`,
      [limit]
    );

    return rows.map((r) => ({
      id: r.id,
      subjectId: r.subject_id,
      durationMinutes: r.duration_minutes,
      startedAt: r.started_at,
      endedAt: r.ended_at,
      completed: Boolean(r.completed),
      notes: r.notes || undefined,
      subjectTitle: r.subject_title || 'General Focus',
      subjectColor: r.subject_color || '#6366F1',
    }));
  },

  async create(session: Omit<StudySession, 'id'>): Promise<StudySession> {
    const db = await getDatabase();
    const id = `session-${Date.now()}`;

    await db.runAsync(
      `INSERT INTO study_sessions (id, subject_id, duration_minutes, started_at, ended_at, completed, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        session.subjectId,
        session.durationMinutes,
        session.startedAt,
        session.endedAt,
        session.completed ? 1 : 0,
        session.notes || null,
      ]
    );

    return { ...session, id };
  },

  async getTodayTotalMinutes(): Promise<number> {
    const db = await getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const result = await db.getFirstAsync<{ total: number }>(
      `SELECT SUM(duration_minutes) as total 
       FROM study_sessions 
       WHERE DATE(ended_at) = ? AND completed = 1;`,
      [today]
    );

    return result?.total || 0;
  },
};

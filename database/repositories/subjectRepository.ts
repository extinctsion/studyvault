import { getDatabase } from '../sqlite';
import { Subject } from '../../types';

export const subjectRepository = {
  async getAll(): Promise<Subject[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      title: string;
      color: string;
      icon: string | null;
      syllabus_coverage: number;
      goal_hours: number;
      total_study_time_minutes: number;
      last_studied_at: string | null;
      created_at: string;
      updated_at: string;
    }>('SELECT * FROM subjects ORDER BY title ASC;');

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      color: r.color,
      icon: r.icon || undefined,
      syllabusCoverage: r.syllabus_coverage,
      goalHours: r.goal_hours,
      totalStudyTimeMinutes: r.total_study_time_minutes,
      lastStudiedAt: r.last_studied_at || undefined,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  },

  async getById(id: string): Promise<Subject | null> {
    const db = await getDatabase();
    const r = await db.getFirstAsync<{
      id: string;
      title: string;
      color: string;
      icon: string | null;
      syllabus_coverage: number;
      goal_hours: number;
      total_study_time_minutes: number;
      last_studied_at: string | null;
      created_at: string;
      updated_at: string;
    }>('SELECT * FROM subjects WHERE id = ?;', [id]);

    if (!r) return null;
    return {
      id: r.id,
      title: r.title,
      color: r.color,
      icon: r.icon || undefined,
      syllabusCoverage: r.syllabus_coverage,
      goalHours: r.goal_hours,
      totalStudyTimeMinutes: r.total_study_time_minutes,
      lastStudiedAt: r.last_studied_at || undefined,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },

  async create(subject: Omit<Subject, 'id' | 'createdAt' | 'updatedAt' | 'totalStudyTimeMinutes'>): Promise<Subject> {
    const db = await getDatabase();
    const id = `sub-${Date.now()}`;
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO subjects (id, title, color, icon, syllabus_coverage, goal_hours, total_study_time_minutes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?);`,
      [id, subject.title, subject.color, subject.icon || null, subject.syllabusCoverage || 0, subject.goalHours || 10, now, now]
    );

    return {
      id,
      title: subject.title,
      color: subject.color,
      icon: subject.icon,
      syllabusCoverage: subject.syllabusCoverage || 0,
      goalHours: subject.goalHours || 10,
      totalStudyTimeMinutes: 0,
      createdAt: now,
      updatedAt: now,
    };
  },

  async update(id: string, updates: Partial<Omit<Subject, 'id' | 'createdAt'>>): Promise<void> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const existing = await this.getById(id);
    if (!existing) return;

    const title = updates.title ?? existing.title;
    const color = updates.color ?? existing.color;
    const icon = updates.icon !== undefined ? updates.icon : existing.icon;
    const syllabusCoverage = updates.syllabusCoverage ?? existing.syllabusCoverage;
    const goalHours = updates.goalHours ?? existing.goalHours;
    const totalStudyTimeMinutes = updates.totalStudyTimeMinutes ?? existing.totalStudyTimeMinutes;

    await db.runAsync(
      `UPDATE subjects 
       SET title = ?, color = ?, icon = ?, syllabus_coverage = ?, goal_hours = ?, total_study_time_minutes = ?, updated_at = ?
       WHERE id = ?;`,
      [title, color, icon || null, syllabusCoverage, goalHours, totalStudyTimeMinutes, now, id]
    );
  },

  async addStudyTime(subjectId: string, minutes: number): Promise<void> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE subjects 
       SET total_study_time_minutes = total_study_time_minutes + ?, last_studied_at = ?, updated_at = ?
       WHERE id = ?;`,
      [minutes, now, now, subjectId]
    );
  },

  async delete(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM subjects WHERE id = ?;', [id]);
  },
};

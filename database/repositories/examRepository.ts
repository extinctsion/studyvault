import { getDatabase } from '../sqlite';
import { Exam } from '../../types';

export const examRepository = {
  async getAll(): Promise<Exam[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      subject_id: string | null;
      title: string;
      exam_date: string;
      notes: string | null;
      is_urgent: number;
      subject_title: string | null;
      subject_color: string | null;
    }>(
      `SELECT e.*, sub.title as subject_title, sub.color as subject_color
       FROM exams e
       LEFT JOIN subjects sub ON e.subject_id = sub.id
       ORDER BY e.exam_date ASC;`
    );

    return rows.map((r) => ({
      id: r.id,
      subjectId: r.subject_id || undefined,
      subjectTitle: r.subject_title || undefined,
      subjectColor: r.subject_color || '#F59E0B',
      title: r.title,
      examDate: r.exam_date,
      notes: r.notes || undefined,
      isUrgent: Boolean(r.is_urgent),
    }));
  },

  async getNearest(): Promise<Exam | null> {
    const db = await getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const r = await db.getFirstAsync<{
      id: string;
      subject_id: string | null;
      title: string;
      exam_date: string;
      notes: string | null;
      is_urgent: number;
      subject_title: string | null;
      subject_color: string | null;
    }>(
      `SELECT e.*, sub.title as subject_title, sub.color as subject_color
       FROM exams e
       LEFT JOIN subjects sub ON e.subject_id = sub.id
       WHERE e.exam_date >= ?
       ORDER BY e.exam_date ASC
       LIMIT 1;`,
      [today]
    );

    if (!r) return null;
    return {
      id: r.id,
      subjectId: r.subject_id || undefined,
      subjectTitle: r.subject_title || undefined,
      subjectColor: r.subject_color || '#F59E0B',
      title: r.title,
      examDate: r.exam_date,
      notes: r.notes || undefined,
      isUrgent: Boolean(r.is_urgent),
    };
  },

  async create(exam: Omit<Exam, 'id'>): Promise<Exam> {
    const db = await getDatabase();
    const id = `exam-${Date.now()}`;

    await db.runAsync(
      `INSERT INTO exams (id, subject_id, title, exam_date, notes, is_urgent)
       VALUES (?, ?, ?, ?, ?, ?);`,
      [
        id,
        exam.subjectId || null,
        exam.title,
        exam.examDate,
        exam.notes || null,
        exam.isUrgent ? 1 : 0,
      ]
    );

    return { ...exam, id };
  },

  async update(id: string, exam: Partial<Omit<Exam, 'id'>>): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<{
      subject_id: string | null;
      title: string;
      exam_date: string;
      notes: string | null;
      is_urgent: number;
    }>(`SELECT * FROM exams WHERE id = ?;`, [id]);

    if (!existing) return;

    await db.runAsync(
      `UPDATE exams 
       SET subject_id = ?, title = ?, exam_date = ?, notes = ?, is_urgent = ?
       WHERE id = ?;`,
      [
        exam.subjectId !== undefined ? exam.subjectId : existing.subject_id,
        exam.title ?? existing.title,
        exam.examDate ?? existing.exam_date,
        exam.notes !== undefined ? exam.notes : existing.notes,
        exam.isUrgent !== undefined ? (exam.isUrgent ? 1 : 0) : existing.is_urgent,
        id,
      ]
    );
  },

  async delete(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM exams WHERE id = ?;`, [id]);
  },
};

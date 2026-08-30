import { getDatabase } from '../sqlite';
import { AttendanceRecord } from '../../types';

export const attendanceRepository = {
  async getAll(): Promise<AttendanceRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: string;
      subject_id: string;
      classes_attended: number;
      classes_conducted: number;
      target_percentage: number;
      subject_title: string | null;
    }>(
      `SELECT a.*, sub.title as subject_title
       FROM attendance a
       JOIN subjects sub ON a.subject_id = sub.id
       ORDER BY sub.title ASC;`
    );

    return rows.map((r) => ({
      id: r.id,
      subjectId: r.subject_id,
      subjectTitle: r.subject_title || 'Subject',
      classesAttended: r.classes_attended,
      classesConducted: r.classes_conducted,
      targetPercentage: r.target_percentage,
    }));
  },

  async getBySubjectId(subjectId: string): Promise<AttendanceRecord | null> {
    const db = await getDatabase();
    const r = await db.getFirstAsync<{
      id: string;
      subject_id: string;
      classes_attended: number;
      classes_conducted: number;
      target_percentage: number;
      subject_title: string | null;
    }>(
      `SELECT a.*, sub.title as subject_title
       FROM attendance a
       JOIN subjects sub ON a.subject_id = sub.id
       WHERE a.subject_id = ?;`,
      [subjectId]
    );

    if (!r) return null;
    return {
      id: r.id,
      subjectId: r.subject_id,
      subjectTitle: r.subject_title || 'Subject',
      classesAttended: r.classes_attended,
      classesConducted: r.classes_conducted,
      targetPercentage: r.target_percentage,
    };
  },

  async update(subjectId: string, attended: number, conducted: number, target: number = 75.0): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<{ id: string }>(
      `SELECT id FROM attendance WHERE subject_id = ?;`,
      [subjectId]
    );

    if (existing) {
      await db.runAsync(
        `UPDATE attendance 
         SET classes_attended = ?, classes_conducted = ?, target_percentage = ?
         WHERE subject_id = ?;`,
        [attended, conducted, target, subjectId]
      );
    } else {
      const id = `att-${Date.now()}`;
      await db.runAsync(
        `INSERT INTO attendance (id, subject_id, classes_attended, classes_conducted, target_percentage)
         VALUES (?, ?, ?, ?, ?);`,
        [id, subjectId, attended, conducted, target]
      );
    }
  },
};

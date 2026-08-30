import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL, SEED_DATA_SQL } from './schema';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        const db = await SQLite.openDatabaseAsync('studyvault.db');
        await initDatabase(db);
        return db;
      } catch (error) {
        dbPromise = null;
        throw error;
      }
    })();
  }
  return dbPromise;
}

async function initDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  try {
    await db.execAsync('PRAGMA foreign_keys = ON;');
    await db.execAsync(CREATE_TABLES_SQL);

    // Check if initial subjects exist
    const countResult = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM subjects;'
    );
    if (!countResult || countResult.count === 0) {
      await db.execAsync(SEED_DATA_SQL);
    }
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
}


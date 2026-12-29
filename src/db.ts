import type { SQLiteDatabase } from 'expo-sqlite';

export type Status = 'planned' | 'current' | 'done';

export const STATUSES: { key: Status; label: string }[] = [
  { key: 'planned', label: 'Planned' },
  { key: 'current', label: 'In progress' },
  { key: 'done', label: 'Finished' },
];

export type List = { id: number; name: string; icon: string; count: number };

export type Item = {
  id: number;
  list_id: number;
  title: string;
  note: string;
  status: Status;
  rating: number; // 0 means not rated
  favorite: number; // SQLite has no boolean: 0 or 1
};

export type ItemInput = Omit<Item, 'id' | 'list_id'>;

export async function migrate(db: SQLiteDatabase) {
  // Foreign keys are off by default and must be enabled on every connection.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((row?.user_version ?? 0) >= 1) return;

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      CREATE TABLE lists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        icon TEXT NOT NULL
      );
      CREATE TABLE items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        list_id INTEGER NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'planned',
        rating INTEGER NOT NULL DEFAULT 0,
        favorite INTEGER NOT NULL DEFAULT 0
      );
      CREATE INDEX items_by_list ON items(list_id);
      INSERT INTO lists (name, icon) VALUES ('TV Shows', '📺'), ('Movies', '🎬'), ('Games', '🎮');
      PRAGMA user_version = 1;
    `);
  });
}

export const getLists = (db: SQLiteDatabase) =>
  db.getAllAsync<List>(`
    SELECT lists.id, lists.name, lists.icon, COUNT(items.id) AS count
    FROM lists LEFT JOIN items ON items.list_id = lists.id
    GROUP BY lists.id
    ORDER BY lists.id
  `);

export const addList = (db: SQLiteDatabase, name: string, icon: string) =>
  db.runAsync('INSERT INTO lists (name, icon) VALUES (?, ?)', name, icon);

export const deleteList = (db: SQLiteDatabase, id: number) =>
  db.runAsync('DELETE FROM lists WHERE id = ?', id);

export const getItems = (db: SQLiteDatabase, listId: number) =>
  db.getAllAsync<Item>(
    'SELECT * FROM items WHERE list_id = ? ORDER BY favorite DESC, id DESC',
    listId,
  );

export const addItem = (db: SQLiteDatabase, listId: number, i: ItemInput) =>
  db.runAsync(
    'INSERT INTO items (list_id, title, note, status, rating, favorite) VALUES (?, ?, ?, ?, ?, ?)',
    listId, i.title, i.note, i.status, i.rating, i.favorite,
  );

export const updateItem = (db: SQLiteDatabase, id: number, i: ItemInput) =>
  db.runAsync(
    'UPDATE items SET title = ?, note = ?, status = ?, rating = ?, favorite = ? WHERE id = ?',
    i.title, i.note, i.status, i.rating, i.favorite, id,
  );

export const deleteItem = (db: SQLiteDatabase, id: number) =>
  db.runAsync('DELETE FROM items WHERE id = ?', id);

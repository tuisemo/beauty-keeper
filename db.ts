import Dexie, { Table } from 'dexie';
import { CosmeticItem, ItemStatus } from './types';

export class BeautyDB extends Dexie {
  cosmetics!: Table<CosmeticItem, number>;

  constructor() {
    super('BeautyKeeperDB');
  }
}

export const db = new BeautyDB();

// Define schema
// id is auto-incremented primary key
// We index fields we want to query/sort by often
db.version(1).stores({
  cosmetics: '++id, uuid, name, brand, category, expiryDate, status'
});

// Helper to re-calculate status based on current date
export const refreshStatuses = async () => {
  const now = new Date();
  
  const items = await db.cosmetics.toArray();
  const updates: Promise<number>[] = [];

  items.forEach(item => {
    if (item.status === ItemStatus.Finished) return;

    const expiry = new Date(item.expiryDate);
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let newStatus = ItemStatus.Active;
    if (diffDays < 0) {
      newStatus = ItemStatus.Expired;
    } else if (diffDays <= 30) {
      newStatus = ItemStatus.Urgent;
    }

    if (newStatus !== item.status) {
      updates.push(db.cosmetics.update(item.id!, { status: newStatus }));
    }
  });

  await Promise.all(updates);
};
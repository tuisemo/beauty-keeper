export enum ItemStatus {
  Active = 'active',
  Urgent = 'urgent', // < 30 days
  Expired = 'expired',
  Finished = 'finished',
}

export enum Category {
  Skincare = 'Skincare',
  Makeup = 'Makeup',
  Haircare = 'Haircare',
  Fragrance = 'Fragrance',
  Body = 'Body',
  Other = 'Other',
}

export interface CosmeticItem {
  id?: number; // Dexie auto-increment
  uuid: string; // For exports/sync matching
  name: string;
  brand: string;
  category: Category;
  imageBlob: Blob | null; // Stored directly in IDB
  batchCode?: string;
  openDate?: string; // ISO Date string
  pao?: number; // Period After Opening in months
  expiryDate: string; // ISO Date string (Calculated absolute date)
  status: ItemStatus;
  createdAt: number;
}

export interface FilterState {
  status: ItemStatus | 'all';
  category: Category | 'all';
  search: string;
}
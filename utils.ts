import dayjs from 'dayjs';
import { CosmeticItem, Category, ItemStatus } from './types';
import { db } from './db';

// --- Translation Maps ---

export const CATEGORY_LABELS: Record<Category, string> = {
  [Category.Skincare]: '护肤',
  [Category.Makeup]: '彩妆',
  [Category.Haircare]: '护发',
  [Category.Fragrance]: '香氛',
  [Category.Body]: '身体护理',
  [Category.Other]: '其他',
};

export const STATUS_LABELS: Record<ItemStatus, string> = {
  [ItemStatus.Active]: '使用中',
  [ItemStatus.Urgent]: '急救区',
  [ItemStatus.Expired]: '已过期',
  [ItemStatus.Finished]: '已空瓶',
};

// --- Image Utils ---

export const compressImage = (file: File, maxWidth = 800, quality = 0.7): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Image compression failed'));
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const blobToUrl = (blob: Blob | null): string => {
  if (!blob) return 'https://picsum.photos/200/200';
  return URL.createObjectURL(blob);
};

// --- Date Utils ---

export const calculateExpiry = (openDate: string, paoMonths: number): string => {
  return dayjs(openDate).add(paoMonths, 'month').toISOString();
};

export const getDaysRemaining = (expiryDate: string): number => {
  const today = dayjs();
  const expiry = dayjs(expiryDate);
  return expiry.diff(today, 'day');
};

// --- Backup/Restore Utils ---

export const exportData = async () => {
  try {
    const allItems = await db.cosmetics.toArray();
    
    // Convert blobs to base64 for JSON storage
    const itemsWithBase64 = await Promise.all(allItems.map(async (item) => {
        let base64 = null;
        if (item.imageBlob) {
            base64 = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.readAsDataURL(item.imageBlob as Blob);
            });
        }
        return {
            ...item,
            imageBlob: null, // Remove blob
            _base64Image: base64 // Add string
        };
    }));

    const dataStr = JSON.stringify(itemsWithBase64);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `beautykeeper_backup_${dayjs().format('YYYY-MM-DD')}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  } catch (e) {
    console.error("Export failed", e);
    alert("导出失败，请重试。");
  }
};

export const importData = async (file: File) => {
    return new Promise<void>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                if (!Array.isArray(json)) throw new Error("Invalid backup format");

                // Process items back to Blob
                const processedItems = await Promise.all(json.map(async (item: any) => {
                    let blob = null;
                    if (item._base64Image) {
                        const res = await fetch(item._base64Image);
                        blob = await res.blob();
                    }
                    
                    // Clean up temp property and ensure clean object
                    const { _base64Image, id, ...rest } = item;
                    
                    return {
                        ...rest,
                        imageBlob: blob
                    } as CosmeticItem;
                }));

                await db.cosmetics.clear();
                await db.cosmetics.bulkAdd(processedItems);
                resolve();
            } catch (e) {
                reject(e);
            }
        };
        reader.onerror = reject;
        reader.readAsText(file);
    });
};

// --- Notifications ---

export const checkExpiryNotifications = async () => {
    if (!('Notification' in window)) return;
    
    if (Notification.permission !== 'granted') {
       await Notification.requestPermission();
    }

    if (Notification.permission === 'granted') {
        const items = await db.cosmetics.toArray();
        let urgentCount = 0;
        
        items.forEach(item => {
            if (item.status === 'active') {
                 const days = getDaysRemaining(item.expiryDate);
                 if (days > 0 && days <= 30) urgentCount++;
            }
        });

        if (urgentCount > 0) {
            new Notification('美妆保鲜柜提醒', {
                body: `您有 ${urgentCount} 件产品即将过期！请查看看板。`,
                icon: '/vite.svg' // Fallback or placeholder
            });
        }
    }
}
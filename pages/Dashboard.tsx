import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Search, Filter } from 'lucide-react';
import { db, refreshStatuses } from '../db';
import { ItemStatus, Category, CosmeticItem } from '../types';
import ProductCard from '../components/ProductCard';
import { CATEGORY_LABELS } from '../utils';

const Dashboard: React.FC = () => {
  const [filterStatus, setFilterStatus] = useState<ItemStatus | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<Category | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Trigger a status refresh on mount
  useEffect(() => {
    refreshStatuses();
  }, []);

  const items = useLiveQuery(async () => {
    let collection = db.cosmetics.toCollection();
    
    // Basic sort by expiry (ascending - closest first)
    let result = await collection.sortBy('expiryDate');

    // In-memory filtering (since complex compound queries in IDB are tricky without plugins)
    // For a personal inventory (< 1000 items), this is extremely fast.
    return result.filter(item => {
        const matchesStatus = filterStatus === 'all' ? true : item.status === filterStatus;
        const matchesCategory = filterCategory === 'all' ? true : item.category === filterCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              item.brand.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesCategory && matchesSearch;
    });

  }, [filterStatus, filterCategory, searchTerm]);

  const handleDelete = async (id: number) => {
    if(confirm('确定要删除这个产品吗？')) {
        await db.cosmetics.delete(id);
    }
  };

  const handleFinish = async (id: number) => {
      await db.cosmetics.update(id, { status: ItemStatus.Finished });
  };

  return (
    <div className="space-y-4">
      {/* Search and Filter Bar */}
      <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 sticky top-16 z-10">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="搜索产品..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-md border ${showFilters ? 'bg-primary text-white border-primary' : 'bg-gray-50 text-gray-600 border-gray-200'}`}
          >
            <Filter size={20} />
          </button>
        </div>

        {/* Expandable Filters */}
        {showFilters && (
          <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-3 animate-in slide-in-from-top-2 duration-200">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">状态</label>
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="w-full p-2 bg-white border border-gray-200 rounded text-sm"
              >
                <option value="all">全部状态</option>
                <option value={ItemStatus.Active}>使用中</option>
                <option value={ItemStatus.Urgent}>急救区 (&lt;30天)</option>
                <option value={ItemStatus.Expired}>已过期</option>
                <option value={ItemStatus.Finished}>已空瓶</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">分类</label>
              <select 
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as any)}
                className="w-full p-2 bg-white border border-gray-200 rounded text-sm"
              >
                <option value="all">全部分类</option>
                {Object.values(Category).map(c => (
                    <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Empty State */}
      {!items || items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-gray-100 p-6 rounded-full mb-4">
                <Filter className="text-gray-300" size={48} />
            </div>
            <h3 className="text-lg font-medium text-gray-900">没有找到产品</h3>
            <p className="text-gray-500 text-sm mt-1">尝试调整筛选条件或添加新产品。</p>
        </div>
      ) : (
        /* Grid Layout */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map(item => (
                <ProductCard 
                    key={item.id} 
                    item={item} 
                    onDelete={handleDelete}
                    onFinish={handleFinish}
                />
            ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
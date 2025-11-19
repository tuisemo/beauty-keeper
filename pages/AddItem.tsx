import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, Upload, X, AlertCircle } from 'lucide-react';
import dayjs from 'dayjs';
import { Category, ItemStatus } from '../types';
import { db } from '../db';
import { compressImage, calculateExpiry, CATEGORY_LABELS, getDaysRemaining } from '../utils';

const AddItem: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const itemId = id ? Number(id) : undefined;
  const isEditMode = !!itemId;

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<Category>(Category.Skincare);
  const [expiryMode, setExpiryMode] = useState<'date' | 'pao'>('date');
  const [expiryDate, setExpiryDate] = useState(''); // YYYY-MM-DD
  const [openDate, setOpenDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [pao, setPao] = useState(12); // Months
  
  // Image State
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isCompressing, setIsCompressing] = useState(false);

  // Load data for Edit Mode
  useEffect(() => {
      if (isEditMode && itemId) {
          db.cosmetics.get(itemId).then((item) => {
              if (item) {
                  setName(item.name);
                  setBrand(item.brand);
                  setCategory(item.category);
                  setImageBlob(item.imageBlob);
                  
                  if (item.imageBlob) {
                      setPreviewUrl(URL.createObjectURL(item.imageBlob));
                  }

                  // Determine Expiry Mode based on data
                  if (item.pao && item.openDate) {
                      setExpiryMode('pao');
                      setOpenDate(dayjs(item.openDate).format('YYYY-MM-DD'));
                      setPao(item.pao);
                  } else {
                      setExpiryMode('date');
                      setExpiryDate(dayjs(item.expiryDate).format('YYYY-MM-DD'));
                  }
              } else {
                  alert('未找到该产品');
                  navigate('/');
              }
          }).catch(() => {
              alert('加载数据失败');
              navigate('/');
          });
      }
  }, [itemId, isEditMode, navigate]);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsCompressing(true);
      try {
        // Compress image
        const compressed = await compressImage(file);
        setImageBlob(compressed);
        
        // Create preview
        const url = URL.createObjectURL(compressed);
        setPreviewUrl(url);
      } catch (error) {
        console.error('Compression failed', error);
        alert('图片处理失败，请重试。');
      } finally {
        setIsCompressing(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !brand) {
        alert('名称和品牌必填');
        return;
    }

    let finalExpiryDate = '';
    
    if (expiryMode === 'date') {
        if (!expiryDate) {
            alert('请选择过期日期');
            return;
        }
        finalExpiryDate = expiryDate;
    } else {
        if (!openDate || !pao) {
            alert('开封日期和保质时长必填');
            return;
        }
        finalExpiryDate = calculateExpiry(openDate, pao);
    }

    // Recalculate status based on new date
    const daysLeft = getDaysRemaining(finalExpiryDate);
    let newStatus = ItemStatus.Active;
    if (daysLeft < 0) newStatus = ItemStatus.Expired;
    else if (daysLeft <= 30) newStatus = ItemStatus.Urgent;

    try {
        const commonData = {
            name,
            brand,
            category,
            imageBlob,
            openDate: expiryMode === 'pao' ? openDate : undefined,
            pao: expiryMode === 'pao' ? pao : undefined,
            expiryDate: finalExpiryDate,
            status: newStatus,
        };

        if (isEditMode && itemId) {
            // Update existing
            await db.cosmetics.update(itemId, commonData);
        } else {
            // Add new
            await db.cosmetics.add({
                ...commonData,
                uuid: crypto.randomUUID(),
                createdAt: Date.now()
            });
        }
        navigate('/');
    } catch (error) {
        console.error("Failed to save", error);
        alert("保存失败，请重试。");
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 animate-in slide-in-from-bottom-4 duration-300">
      <h2 className="text-xl font-bold mb-4 text-slate-800">{isEditMode ? '编辑产品' : '录入新产品'}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Image Upload */}
        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">产品图片</label>
            <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg h-48 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 overflow-hidden relative"
            >
                {previewUrl ? (
                    <>
                        <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                        <button 
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setPreviewUrl(''); setImageBlob(null); }}
                            className="absolute top-2 right-2 bg-white rounded-full p-1 shadow text-red-500"
                        >
                            <X size={20} />
                        </button>
                    </>
                ) : (
                    <div className="text-center p-4">
                        {isCompressing ? (
                            <span className="text-sm text-primary font-medium">压缩中...</span>
                        ) : (
                            <>
                                <Camera className="mx-auto h-10 w-10 text-gray-400" />
                                <p className="mt-1 text-xs text-gray-500">点击拍照或上传</p>
                            </>
                        )}
                    </div>
                )}
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    accept="image/*" 
                    onChange={handleImageSelect} 
                    className="hidden" 
                />
            </div>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">品牌</label>
                <input 
                    type="text" 
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                    placeholder="例如：Dior"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">名称</label>
                <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                    placeholder="例如：999 口红"
                />
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700">分类</label>
            <select 
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
            >
                {Object.values(Category).map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
            </select>
        </div>

        {/* Expiry Logic */}
        <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
            <div className="flex gap-4 mb-3">
                <label className="flex items-center">
                    <input 
                        type="radio" 
                        name="expiryMode" 
                        checked={expiryMode === 'date'} 
                        onChange={() => setExpiryMode('date')}
                        className="text-primary focus:ring-primary" 
                    />
                    <span className="ml-2 text-sm font-medium text-gray-700">固定日期 (Expiry)</span>
                </label>
                <label className="flex items-center">
                    <input 
                        type="radio" 
                        name="expiryMode" 
                        checked={expiryMode === 'pao'} 
                        onChange={() => setExpiryMode('pao')}
                        className="text-primary focus:ring-primary" 
                    />
                    <span className="ml-2 text-sm font-medium text-gray-700">开封保质期 (PAO)</span>
                </label>
            </div>

            {expiryMode === 'date' ? (
                <div>
                     <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">过期日期</label>
                     <input 
                        type="date" 
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                    />
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">开封日期</label>
                        <input 
                            type="date" 
                            value={openDate}
                            onChange={(e) => setOpenDate(e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">保质时长 (月)</label>
                         <input 
                            type="number" 
                            value={pao}
                            onChange={(e) => setPao(parseInt(e.target.value))}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                        />
                    </div>
                </div>
            )}
        </div>

        <button 
            type="submit" 
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-accent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
        >
            {isEditMode ? '更新产品' : '保存产品'}
        </button>
      </form>
    </div>
  );
};

export default AddItem;
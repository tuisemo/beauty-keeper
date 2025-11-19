import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { Trash2, CheckCircle, Edit } from 'lucide-react';
import { CosmeticItem, ItemStatus } from '../types';
import { blobToUrl, getDaysRemaining, CATEGORY_LABELS } from '../utils';

interface ProductCardProps {
  item: CosmeticItem;
  onDelete: (id: number) => void;
  onFinish: (id: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ item, onDelete, onFinish }) => {
  const navigate = useNavigate();
  const [imageUrl, setImageUrl] = useState<string>('');
  const daysLeft = getDaysRemaining(item.expiryDate);

  useEffect(() => {
    const url = blobToUrl(item.imageBlob);
    setImageUrl(url);
    
    // Cleanup URL on unmount to avoid memory leaks
    return () => {
        if (item.imageBlob) URL.revokeObjectURL(url);
    };
  }, [item.imageBlob]);

  let statusColor = 'bg-white border-gray-200';
  let badgeColor = 'bg-gray-100 text-gray-600';
  let badgeText = `剩余 ${daysLeft} 天`;

  if (item.status === ItemStatus.Expired) {
    statusColor = 'bg-gray-100 border-gray-200 opacity-75';
    badgeColor = 'bg-black text-white';
    badgeText = '已过期';
  } else if (item.status === ItemStatus.Urgent) {
    statusColor = 'bg-red-50 border-red-200';
    badgeColor = 'bg-red-500 text-white';
    badgeText = `剩余 ${daysLeft} 天`;
  } else if (item.status === ItemStatus.Active) {
    statusColor = 'bg-white border-green-200';
    badgeColor = 'bg-green-500 text-white';
  } else if (item.status === ItemStatus.Finished) {
      statusColor = 'bg-slate-100 border-slate-200 opacity-50';
      badgeColor = 'bg-slate-400 text-white';
      badgeText = '已用完';
  }

  const handleEdit = () => {
      if (item.id) {
          navigate(`/edit/${item.id}`);
      }
  };

  return (
    <div className={`relative flex flex-col rounded-xl border shadow-sm overflow-hidden transition-all ${statusColor}`}>
      {/* Image Section */}
      <div className="relative h-40 w-full bg-gray-200 overflow-hidden">
        {imageUrl && (
          <img 
            src={imageUrl} 
            alt={item.name} 
            className={`w-full h-full object-cover ${item.status === ItemStatus.Expired ? 'grayscale' : ''}`} 
          />
        )}
        <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-bold shadow-sm ${badgeColor}`}>
          {badgeText}
        </div>
      </div>

      {/* Details Section */}
      <div className="p-3 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-1">
           <div>
             <h3 className="font-bold text-slate-800 leading-tight line-clamp-1">{item.name}</h3>
             <p className="text-xs text-slate-500 font-medium">{item.brand}</p>
           </div>
           <span className="text-[10px] uppercase tracking-wider text-slate-400 border border-slate-200 rounded px-1">
               {CATEGORY_LABELS[item.category]}
           </span>
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between border-t border-black/5">
             <div className="text-xs text-slate-400">
                 有效期: {dayjs(item.expiryDate).format('YYYY-MM-DD')}
             </div>
             <div className="flex space-x-1">
                <button 
                    onClick={handleEdit}
                    className="p-1 text-slate-400 hover:text-primary transition-colors"
                    title="编辑"
                >
                    <Edit size={18} />
                </button>
                {item.status !== ItemStatus.Finished && (
                    <button 
                        onClick={() => item.id && onFinish(item.id)}
                        className="p-1 text-slate-400 hover:text-green-600 transition-colors"
                        title="标记为已用完"
                    >
                        <CheckCircle size={18} />
                    </button>
                )}
                 <button 
                    onClick={() => item.id && onDelete(item.id)}
                    className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                    title="删除"
                 >
                    <Trash2 size={18} />
                 </button>
             </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
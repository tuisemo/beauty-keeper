import React, { useRef, useState } from 'react';
import { Download, Upload, Bell, Database, Info } from 'lucide-react';
import { exportData, importData, checkExpiryNotifications } from '../utils';
import { db } from '../db';
import { useLiveQuery } from 'dexie-react-hooks';

const Settings: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  
  const count = useLiveQuery(() => db.cosmetics.count()) || 0;

  const handleExport = () => {
    exportData();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (confirm("恢复数据将覆盖当前所有库存。确定吗？")) {
          setImporting(true);
          try {
            await importData(file);
            alert("数据恢复成功！");
            window.location.reload();
          } catch (error) {
            console.error(error);
            alert("恢复失败，请检查备份文件格式。");
          } finally {
            setImporting(false);
          }
      }
    }
  };

  const handleNotificationRequest = async () => {
      await checkExpiryNotifications();
      if (Notification.permission === 'granted') {
          alert("通知已开启！每次打开App时会自动检查过期产品。");
      } else {
          alert("权限不足或浏览器不支持。");
      }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50">
              <h3 className="font-bold text-slate-700 flex items-center gap-2">
                  <Database size={18} />
                  数据管理
              </h3>
              <p className="text-xs text-slate-500 mt-1">产品总数：{count}</p>
          </div>
          <div className="p-4 space-y-4">
              <div className="bg-blue-50 p-3 rounded text-blue-800 text-sm flex items-start gap-2">
                  <Info className="shrink-0 mt-0.5" size={16} />
                  <p>
                    美妆保鲜柜将数据**存储在本地浏览器中**。
                    为了防止数据丢失（特别是iOS或清理缓存后），请定期备份。
                  </p>
              </div>

              <button 
                onClick={handleExport}
                className="w-full flex items-center justify-center gap-2 p-3 border border-primary text-primary rounded-md hover:bg-pink-50 transition-colors"
              >
                  <Download size={18} />
                  备份数据 (导出 JSON)
              </button>

              <button 
                 onClick={handleImportClick}
                 disabled={importing}
                 className="w-full flex items-center justify-center gap-2 p-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
              >
                  <Upload size={18} />
                  {importing ? '恢复中...' : '恢复数据 (导入 JSON)'}
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                accept=".json" 
                onChange={handleFileChange} 
                className="hidden" 
              />
          </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50">
              <h3 className="font-bold text-slate-700 flex items-center gap-2">
                  <Bell size={18} />
                  过期提醒
              </h3>
          </div>
          <div className="p-4">
              <p className="text-sm text-gray-600 mb-4">
                  开启浏览器通知，以便在产品剩余不足30天时收到提醒。
              </p>
              <button 
                onClick={handleNotificationRequest}
                className="w-full bg-slate-800 text-white p-3 rounded-md hover:bg-slate-700"
              >
                  开启通知
              </button>
          </div>
      </div>
      
      <div className="text-center text-xs text-gray-400 pt-4">
          美妆保鲜柜 v1.0.0 <br/>
          纯前端架构 | 本地优先
      </div>
    </div>
  );
};

export default Settings;
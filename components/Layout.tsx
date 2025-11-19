import React, { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutGrid, PlusCircle, Settings } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const getTitle = () => {
    const path = location.pathname;
    if (path === '/') return '我的梳妆台';
    if (path === '/add') return '录入产品';
    if (path.startsWith('/edit')) return '编辑产品';
    if (path === '/settings') return '设置';
    return '美妆保鲜柜';
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header: Added pt-safe to respect top notch */}
      <header className="bg-white shadow-sm sticky top-0 z-20 pt-safe">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-lg font-bold text-slate-800">{getTitle()}</h1>
          <div className="text-xs font-medium text-primary">本地优先</div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto p-4 pb-24">
        {children}
      </main>

      {/* Bottom Navigation: Added pb-safe to respect home indicator */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30 pb-safe">
        <div className="max-w-3xl mx-auto flex justify-around items-center h-16">
          <NavLink 
            to="/" 
            className={({ isActive }) => `flex flex-col items-center p-2 ${isActive ? 'text-primary' : 'text-gray-400'}`}
          >
            <LayoutGrid size={24} />
            <span className="text-xs mt-1">梳妆台</span>
          </NavLink>

          <NavLink 
            to="/add" 
            className="flex flex-col items-center justify-center -mt-6 bg-primary text-white rounded-full w-14 h-14 shadow-lg border-4 border-gray-50 hover:bg-accent transition-colors"
          >
            <PlusCircle size={28} />
          </NavLink>

          <NavLink 
            to="/settings" 
            className={({ isActive }) => `flex flex-col items-center p-2 ${isActive ? 'text-primary' : 'text-gray-400'}`}
          >
            <Settings size={24} />
            <span className="text-xs mt-1">设置</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
};

export default Layout;

import React from 'react';
import { ViewType } from '../types';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const menuItems: { id: ViewType; label: string; icon: string }[] = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: '📊' },
    { id: 'BOOKS', label: 'Explore Books', icon: '📚' },
    { id: 'ISSUE', label: 'Issue Book', icon: '📤' },
    { id: 'RETURN', label: 'Return Book', icon: '📥' },
    { id: 'AI_ASSISTANT', label: 'AI Assistant', icon: '✨' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 h-screen sticky top-0 flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-indigo-200">
            L
          </div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">Lumina Lib</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              currentView === item.id
                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 mt-auto border-t border-slate-100">
        <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
          <img src="https://picsum.photos/seed/user/100" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="Admin" />
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold text-slate-800 truncate">Librarian Admin</p>
            <p className="text-xs text-slate-500 truncate">admin@lumina.lib</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

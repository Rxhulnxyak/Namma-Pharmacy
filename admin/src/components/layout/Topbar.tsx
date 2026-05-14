import React from 'react';
import { Search, Bell, User } from 'lucide-react';

const Topbar = () => {
  return (
    <header className="glass-topbar sticky top-0 z-40 px-8 py-4 flex items-center justify-between">
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-primary transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search products, orders, or users..." 
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-blue-primary/20 focus:border-blue-primary transition-all text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative p-2 text-slate-500 hover:bg-blue-pale hover:text-blue-primary rounded-xl transition-all">
          <Bell size={24} />
          <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
        </button>

        <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-800">Admin User</p>
            <p className="text-xs text-slate-400">Pharmacy Owner</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-light to-blue-primary p-0.5 shadow-md">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center overflow-hidden">
              <User className="text-blue-primary" size={24} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;

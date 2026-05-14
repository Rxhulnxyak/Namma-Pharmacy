import React from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Shield, 
  Globe, 
  Moon,
  Database,
  Save,
  ChevronRight
} from 'lucide-react';

const Settings = () => {
  return (
    <div className="space-y-8 max-w-[1000px] mx-auto animate-in">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-blue-navy tracking-tight">Admin Settings</h1>
        <p className="text-slate-500">Manage your administrative preferences and system configuration.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Navigation */}
        <div className="space-y-2">
          {[
            { icon: User, label: 'Profile' },
            { icon: Bell, label: 'Notifications' },
            { icon: Shield, label: 'Security' },
            { icon: Globe, label: 'Pharmacy Info' },
            { icon: Database, label: 'Backup & Sync' },
          ].map((item, i) => (
            <button key={i} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
              i === 0 ? 'bg-blue-primary text-white shadow-lg shadow-blue-primary/20' : 'text-slate-500 hover:bg-white hover:text-blue-primary'
            }`}>
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="md:col-span-3 space-y-6">
          <div className="glass-card-light p-8">
            <h3 className="text-xl font-bold text-slate-800 mb-8 pb-4 border-b border-slate-50">Profile Information</h3>
            
            <form className="space-y-6">
              <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 rounded-2xl bg-blue-pale flex items-center justify-center text-blue-primary text-3xl font-black relative group cursor-pointer">
                  A
                  <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Save size={20} className="text-white" />
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-slate-800">Admin Photo</h4>
                  <p className="text-xs text-slate-400">PNG or JPG, max 2MB</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Full Name</label>
                  <input type="text" defaultValue="Nexus Admin" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-blue-primary/10 outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Email Address</label>
                  <input type="email" defaultValue="admin@nexus-pharmacy.com" className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-blue-primary/10 outline-none" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Bio / Description</label>
                <textarea rows={3} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-blue-primary/10 outline-none resize-none" placeholder="Write something about yourself..."></textarea>
              </div>

              <div className="pt-4">
                <button type="button" className="bg-blue-primary text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-primary/30 transition-all flex items-center gap-2">
                  <Save size={18} /> Save Changes
                </button>
              </div>
            </form>
          </div>

          <div className="glass-card-light p-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Preferences</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-600">
                    <Moon size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Dark Mode</h4>
                    <p className="text-xs text-slate-400">Reduce eye strain at night</p>
                  </div>
                </div>
                <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-600">
                    <Globe size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Language</h4>
                    <p className="text-xs text-slate-400">Switch system language</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-slate-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

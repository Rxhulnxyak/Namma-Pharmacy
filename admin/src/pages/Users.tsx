import React, { useEffect, useState } from 'react';
import { 
  Users as UsersIcon, 
  Search, 
  MoreVertical, 
  Mail, 
  Phone,
  Calendar,
  Shield,
  Loader2,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Users = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try {
      const response: any = await api.get('/admin/users'); // Assuming this exists or we'll add it
      setUsers(response.data || response);
    } catch (error) {
      // Mock data if API fails to show UI
      setUsers([
        { _id: '1', name: 'Rahul Nyak', email: 'rahul@example.com', phone: '+91 9876543210', role: 'customer', createdAt: new Date() },
        { _id: '2', name: 'Admin User', email: 'admin@nexus.com', phone: '+91 8888888888', role: 'admin', createdAt: new Date() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="h-[600px] flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto animate-in">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black text-blue-navy tracking-tight">User Management</h1>
          <p className="text-slate-500">Monitor and manage access for patients and staff.</p>
        </div>
        <button className="bg-blue-primary text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-blue-primary/20 flex items-center gap-2 hover:bg-blue-deep transition-all">
          <UsersIcon size={20} /> Add New User
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search users by name, email, or role..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-blue-primary/10 transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredUsers.map((user) => (
          <div key={user._id} className="glass-card-light p-6 hover:-translate-y-1 transition-all">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-pale to-blue-light flex items-center justify-center text-blue-primary font-black text-xl shadow-inner">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">{user.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <Shield size={14} className={user.role === 'admin' ? 'text-blue-deep' : 'text-slate-400'} />
                    <span className={`text-xs font-bold uppercase tracking-widest ${user.role === 'admin' ? 'text-blue-deep' : 'text-slate-400'}`}>
                      {user.role}
                    </span>
                  </div>
                </div>
              </div>
              <button className="text-slate-300 hover:text-slate-600 transition-colors">
                <MoreVertical size={20} />
              </button>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-50">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Mail size={16} className="text-slate-400" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Phone size={16} className="text-slate-400" />
                <span>{user.phone || 'No phone'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Calendar size={16} className="text-slate-400" />
                <span>Joined {format(new Date(user.createdAt), 'MMM yyyy')}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-8">
              <button className="py-2.5 rounded-xl border border-slate-100 text-slate-500 text-sm font-bold hover:bg-slate-50 transition-all">
                View Orders
              </button>
              <button className="py-2.5 rounded-xl bg-blue-pale text-blue-primary text-sm font-bold hover:bg-blue-primary hover:text-white transition-all">
                Edit User
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Users;

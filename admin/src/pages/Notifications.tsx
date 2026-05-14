import React, { useState } from 'react';
import { 
  Send, 
  Users, 
  Smartphone, 
  Mail,
  History,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import StatusBadge from '../components/shared/StatusBadge';
import { useSendNotificationMutation, useGetUsersQuery } from '../store/api/adminApi';

const Notifications = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('promo');
  const [target, setTarget] = useState('all');
  const [userId, setUserId] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [sendNotification, { isLoading }] = useSendNotificationMutation();
  const { data: usersData } = useGetUsersQuery({ page: 1, limit: 100 });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!title || !message) {
      setError('Please provide both title and message.');
      return;
    }

    try {
      await sendNotification({
        title,
        body: message,
        userId: target === 'specific' ? userId : undefined,
        type,
      }).unwrap();

      setSuccess('Notification sent successfully!');
      setTitle('');
      setMessage('');
    } catch (err: unknown) {
      const errorData = err as { data?: { message?: string } };
      setError(errorData?.data?.message || 'Failed to send notification.');
    }
  };

  const mockNotifications = [
    { id: 1, title: 'Weekend Sale!', body: 'Get 20% off on all vitamins this weekend.', type: 'promo', target: 'all', sentAt: '2026-03-09 10:00 AM', status: 'delivered' },
    { id: 2, title: 'New Product Arrival', body: 'Introducing organic skin care range.', type: 'info', target: 'all', sentAt: '2026-03-08 02:30 PM', status: 'delivered' },
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-blue-navy tracking-tight">Broadcast Notifications</h1>
        <p className="text-slate-500">Send push notifications and emails to your patients.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* New Notification Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card-light p-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Send size={20} className="text-blue-primary" /> Create New Broadcast
            </h3>
            
            {success && (
              <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl flex items-center gap-2 border border-emerald-100 animate-in fade-in slide-in-from-top-2">
                <CheckCircle2 size={18} /> {success}
              </div>
            )}

            {error && (
              <div className="mb-6 p-4 bg-rose-50 text-rose-700 rounded-xl flex items-center gap-2 border border-rose-100 animate-in fade-in slide-in-from-top-2">
                <AlertCircle size={18} /> {error}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600 uppercase tracking-wider">Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter notification title..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-blue-primary/10 outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600 uppercase tracking-wider">Message Content</label>
                <textarea 
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-blue-primary/10 outline-none transition-all resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600 uppercase tracking-wider">Notification Type</label>
                  <select 
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 outline-none"
                  >
                    <option value="promo">Promotional</option>
                    <option value="health">Health Tip</option>
                    <option value="order">Order Update</option>
                    <option value="prescription">Prescription Alert</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600 uppercase tracking-wider">Target Audience</label>
                  <select 
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 outline-none"
                  >
                    <option value="all">All Users</option>
                    <option value="specific">Specific User</option>
                  </select>
                </div>
              </div>

              {target === 'specific' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <label className="text-sm font-bold text-slate-600 uppercase tracking-wider">Select User</label>
                  <select 
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 outline-none"
                  >
                    <option value="">Select a user...</option>
                    {usersData?.data?.map((user: { _id: string; name: string; phone?: string; email?: string }) => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.phone || user.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center gap-6 pt-4">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="push" className="w-5 h-5 accent-blue-primary" defaultChecked />
                  <label htmlFor="push" className="text-sm font-bold text-slate-700 flex items-center gap-1">
                    <Smartphone size={16} /> Push Notification
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="email" className="w-5 h-5 accent-blue-primary" />
                  <label htmlFor="email" className="text-sm font-bold text-slate-700 flex items-center gap-1">
                    <Mail size={16} /> Email
                  </label>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-primary text-white py-4 rounded-xl font-black text-lg shadow-xl shadow-blue-primary/20 hover:bg-blue-deep transition-all mt-4 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={24} />
                    Sending...
                  </>
                ) : (
                  'Send Broadcast Now'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Recent History */}
        <div className="space-y-6">
          <div className="glass-card-light p-8">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <History size={20} className="text-blue-primary" /> Recent History
            </h3>

            <div className="space-y-6">
              {mockNotifications.map((n) => (
                <div key={n.id} className="group cursor-pointer">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-bold text-slate-800 truncate pr-4">{n.title}</h4>
                    <StatusBadge status={n.status as any} />
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-3">{n.body}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400">{n.sentAt}</span>
                    <button className="text-slate-300 hover:text-red-500 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="h-px bg-slate-100 mt-6 group-last:hidden"></div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card bg-blue-primary text-white p-8">
            <div className="flex items-center gap-3 mb-4">
              <Users size={24} />
              <h4 className="font-bold">Reach Stats</h4>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1 uppercase tracking-widest opacity-80">
                  <span>Push Delivery</span>
                  <span>94%</span>
                </div>
                <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-white w-[94%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1 uppercase tracking-widest opacity-80">
                  <span>Email Open Rate</span>
                  <span>42%</span>
                </div>
                <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-white w-[42%]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;

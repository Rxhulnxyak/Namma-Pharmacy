import React, { useState, useEffect } from 'react';
import { Bell, Search, User, LogOut, Settings as SettingsIcon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import { initAdminSocket } from '../../services/socket';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '../ui/dropdown-menu'; // I'll need to create this or placeholders

const Header = ({ title }: { title: string }) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.auth);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const socket = initAdminSocket();

        socket.on('order:new', (order) => {
            const newNotification = {
                id: Date.now(),
                orderId: order.orderId,
                message: `New Order #${order.orderId} received!`,
                amount: order.total,
                time: new Date(),
                read: false
            };
            setNotifications(prev => [newNotification, ...prev]);
            setUnreadCount(prev => prev + 1);

            // Play sound
            try {
                const audio = new Audio('/notification.mp3');
                audio.play().catch(() => { });
            } catch (e) { }
        });

        return () => {
            socket.off('order:new');
        };
    }, []);

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
    };

    return (
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-8 py-4 flex items-center justify-between shadow-sm">
            <h1 className="text-2xl font-bold text-slate-800">{title}</h1>

            <div className="flex items-center gap-6">
                {/* Search */}
                <div className="hidden md:flex items-center relative">
                    <Search className="absolute left-3 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm w-64"
                    />
                </div>

                {/* Notifications */}
                <DropdownMenu>
                    <DropdownMenuTrigger className="relative p-2 text-slate-500 hover:bg-slate-50 rounded-xl transition-all">
                        <Bell size={22} />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 border-2 border-white rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                                {unreadCount}
                            </span>
                        )}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-80 p-0" align="end">
                        <div className="p-4 border-b flex items-center justify-between">
                            <span className="font-bold">Notifications</span>
                            <button onClick={markAllRead} className="text-xs text-blue-600 hover:underline">Mark all read</button>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-8 text-center text-slate-400 text-sm">No new notifications</div>
                            ) : (
                                notifications.map(n => (
                                    <div key={n.id} className={`p-4 border-b hover:bg-slate-50 cursor-pointer ${!n.read ? 'bg-blue-50/30' : ''}`}>
                                        <p className="text-sm font-semibold">{n.message}</p>
                                        <p className="text-xs text-slate-500 mt-1">₹{n.amount} • {new Date(n.time).toLocaleTimeString()}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* User Profile */}
                <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center gap-3 p-1 rounded-xl hover:bg-slate-50 transition-all">
                        <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shadow-md">
                            {user?.name?.[0] || 'A'}
                        </div>
                        <div className="text-left hidden sm:block">
                            <p className="text-xs font-bold text-slate-800">{user?.name || 'Admin'}</p>
                            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Owner</p>
                        </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end">
                        <DropdownMenuLabel>My Account</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="cursor-pointer">
                            <User className="mr-2 h-4 w-4" /> Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer">
                            <SettingsIcon className="mr-2 h-4 w-4" /> Settings
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600 cursor-pointer" onClick={() => dispatch(logout())}>
                            <LogOut className="mr-2 h-4 w-4" /> Logout
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
};

export default Header;

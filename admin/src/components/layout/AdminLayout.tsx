import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, Package,
  Users, BarChart3, Warehouse,
  Bell, LogOut, Menu, X, ChevronRight,
  AlertTriangle, FileText,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import { api } from '../../store/api/baseApi';
import { useSocketStatus } from '../../hooks/useSocketStatus';
import { useRealtimeOrders } from '../../hooks/useRealtimeOrders';
import { useToast } from '../shared/Toast';
import { getAdminSocket } from '../../services/socket';

interface NavItem {
  path: string;
  icon: any;
  label: string;
  badge?: number;
  badgeColor?: string;
}

export default function AdminLayout() {
  console.log('AdminLayout: Rendering');
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  const { connected, adminRoomJoined } = useSocketStatus();
  const [newOrderFlash, setNewOrderFlash] = useState<any>(null);

  useRealtimeOrders({
    onNewOrder: (order) => {
      setNotifications(prev => [{
        id: order._id,
        type: 'new_order',
        icon: '🛍️',
        title: `New Order #${order.orderId}`,
        detail: `₹${order.total} from ${order.customerName || 'Customer'}`,
        time: new Date(),
        read: false,
        link: `/orders/${order._id}`,
      }, ...prev.slice(0, 49)]);
      setNewOrderFlash(order);
      setTimeout(() => setNewOrderFlash(null), 5000);
    },
    onStatusUpdate: (data) => {
      setNotifications(prev => [{
        id: Date.now().toString(),
        type: 'status',
        icon: '📦',
        title: `Order #${data.orderId}`,
        detail: `Status → ${data.status.replace('_', ' ')}`,
        time: new Date(),
        read: false,
        link: `/orders/${data.orderDbId}`,
      }, ...prev.slice(0, 49)]);
    },
  });

  // Prescription Notifications
  useEffect(() => {
    const socket = getAdminSocket();
    if (socket) {
      const handleNewPrescription = (data: any) => {
        setNotifications(prev => [{
          id: data.prescriptionId,
          type: 'new_prescription',
          icon: '📄',
          title: 'New Prescription Uploaded',
          detail: `From ${data.patientName || 'Customer'}`,
          time: data.uploadedAt ? new Date(data.uploadedAt) : new Date(),
          read: false,
          link: '/prescriptions',
        }, ...prev.slice(0, 49)]);
        
        // Flash Banner for Prescription
        setNewOrderFlash({
          _id: data.prescriptionId,
          orderId: `RX-${data.prescriptionId}`,
          total: 'New RX',
          isPrescription: true
        });
        setTimeout(() => setNewOrderFlash(null), 8000);
      };

      socket.on('new_prescription', handleNewPrescription);
      return () => {
        socket.off('new_prescription', handleNewPrescription);
      };
    }
  }, [connected]);


  const handleLogout = () => {
    dispatch(logout());
    dispatch(api.util.resetApiState());
    navigate('/login');
  };

  const navItems: NavItem[] = [
    {
      path: '/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard',
    },
    {
      path: '/orders',
      icon: ShoppingBag,
      label: 'Orders',
    },
    {
      path: '/products',
      icon: Package,
      label: 'Products',
    },
    {
      path: '/inventory',
      icon: Warehouse,
      label: 'Inventory',
    },
    {
      path: '/prescriptions',
      icon: FileText,
      label: 'Prescriptions',
    },
    {
      path: '/users',
      icon: Users,
      label: 'Customers',
    },
    {
      path: '/analytics',
      icon: BarChart3,
      label: 'Analytics',
    },
    {
      path: '/notifications',
      icon: Bell,
      label: 'Broadcast',
    },
  ];

  const unreadCount = notifications
    .filter(n => !n.read).length;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'}
        transition-all duration-300 bg-white
        border-r border-gray-100 flex flex-col
        shadow-sm flex-shrink-0`}>

        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-lg">
                💊
              </div>
              <div>
                <p className="font-bold text-gray-900 text-sm leading-tight">
                  Nexus Pharmacy
                </p>
                <p className="text-xs text-gray-400">
                  Admin Panel
                </p>
              </div>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative group
                  ${active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50'
                  }`}
              >
                <Icon size={20} className={active ? 'text-blue-600' : ''} />
                {sidebarOpen && (
                  <>
                    <span className={`text-sm font-medium flex-1 ${active ? 'text-blue-700' : ''}`}>
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className={`text-xs text-white px-1.5 py-0.5 rounded-full ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-600 rounded-r-full" />
                    )}
                  </>
                )}
                {/* Tooltip when collapsed */}
                {!sidebarOpen && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap z-50 pointer-events-none">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="border-t border-gray-100 p-3">
          {sidebarOpen ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user?.name || 'Admin'}
                </p>
                <p className="text-xs text-gray-400 truncate">
                  {user?.email || ''}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full flex justify-center p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
            >
              <LogOut size={18} />
            </button>
          )}
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* HEADER */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0">

          {/* Page title */}
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              {navItems.find(n => location.pathname.startsWith(n.path))?.label || 'Admin'}
            </h1>
            <p className="text-xs text-gray-400">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-6">

            {/* Socket status */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-full border border-gray-100">
              <div className={`w-2 h-2 rounded-full ${
                connected && adminRoomJoined
                  ? 'bg-green-500 animate-pulse'
                  : connected
                  ? 'bg-yellow-500'
                  : 'bg-red-500'
              }`} />
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
                {connected && adminRoomJoined
                  ? 'Live'
                  : connected
                  ? 'Connecting...'
                  : 'Offline'}
              </span>
            </div>

            {/* New order flash banner */}
            {newOrderFlash && (
              <button
                onClick={() => navigate(`/orders/${newOrderFlash._id}`)}
                className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-bold animate-pulse shadow-lg hover:bg-green-600 transition-colors"
              >
                <span>🛍️</span>
                <span>
                  New Order #{newOrderFlash.orderId} - ₹{newOrderFlash.total}
                </span>
                <ChevronRight size={16} />
              </button>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifs(!showNotifs);
                  if(!showNotifs) {
                     setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                  }
                }}
                className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-xl"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                  <div className="p-4 border-b border-gray-100">
                    <h3 className="font-bold text-gray-900">Notifications</h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-400">
                        <Bell size={32} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No notifications yet</p>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id}
                          className="p-4 hover:bg-gray-50 border-b border-gray-50 cursor-pointer"
                          onClick={() => {
                            if (n.type === 'new_order') {
                              navigate('/orders');
                            }
                            setShowNotifs(false);
                          }}
                        >
                          <div className="flex gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${n.type === 'new_order' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                              <span className="text-xl">
                                {n.icon}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-gray-900 leading-tight">
                                {n.title}
                              </p>
                              <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                                {n.detail}
                              </p>
                              <p className="text-[10px] text-gray-400 mt-1 uppercase font-semibold">
                                {n.time instanceof Date && !isNaN(n.time.getTime()) 
                                  ? n.time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
                                  : 'Just now'}
                              </p>
                            </div>
                          </div>

                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

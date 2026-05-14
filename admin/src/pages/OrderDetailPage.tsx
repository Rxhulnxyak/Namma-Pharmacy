import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetOrderByIdQuery, useUpdateOrderStatusMutation, useAssignDeliveryMutation } from '../store/api/adminApi';
import { ArrowLeft, MapPin, Phone, Mail, User, Clock, CheckCircle, Package, Truck, Download, Send, Globe } from 'lucide-react';
import { useToast } from '../components/shared/Toast';
import { useSocketStatus } from '../hooks/useSocketStatus';
import { getAdminSocket } from '../services/socket';

const VALID_TRANSITIONS: Record<string, string[]> = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery'],
  out_for_delivery: ['delivered'],
};

const STATUS_COLORS: Record<string, string> = {
  placed: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  packed: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  out_for_delivery: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useGetOrderByIdQuery(id!);
  const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();
  const [assignDelivery, { isLoading: isAssigning }] = useAssignDeliveryMutation();
  const { showToast } = useToast();
  const { connected } = useSocketStatus();

  const [note, setNote] = useState('');
  const [agentName, setAgentName] = useState('');
  const [agentPhone, setAgentPhone] = useState('');

  // Socket listener for THIS order
  React.useEffect(() => {
    const socket = getAdminSocket();
    if (!socket) return;

    const handleUpdate = (data: any) => {
      if (data.orderDbId === id) {
        showToast(`Order status updated to ${data.status}`, 'info');
      }
    };

    socket.on('order:status_updated', handleUpdate);
    return () => {
      socket.off('order:status_updated', handleUpdate);
    };
  }, [id, showToast]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const order = data?.data;
  if (!order) {
    return <div className="text-center py-12 text-gray-500">Order not found</div>;
  }

  const handleUpdateStatus = async (newStatus: string) => {
    try {
      await updateStatus({ id: order._id, status: newStatus, note }).unwrap();
      setNote('');
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleAssignDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await assignDelivery({ id: order._id, agentName, agentPhone }).unwrap();
      alert('Assigned successfully');
    } catch (err) {
      alert('Failed to assign');
    }
  };

  const nextStatuses = VALID_TRANSITIONS[order.status] || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/orders')} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            Order #{order.orderId}
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'}`}>
              {order.status.replace('_', ' ')}
            </span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Placed on {new Date(order.createdAt).toLocaleString('en-IN', {
              dateStyle: 'medium', timeStyle: 'short'
            })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items?.map((item: any, idx: number) => (
                <div key={idx} className="flex gap-4 items-center">
                  <div className="w-16 h-16 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                    <img src={item.product?.imageUrl || 'https://via.placeholder.com/150'} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                    <p className="text-xs text-gray-500">₹{item.price.toFixed(2)} each</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="w-full max-w-sm ml-auto space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal?.toFixed(2)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{order.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span>₹{order.deliveryFee?.toFixed(2) || 0}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Taxes</span>
                  <span>₹{order.taxes?.toFixed(2) || 0}</span>
                </div>
                <div className="flex justify-between text-gray-900 font-bold text-lg pt-3 border-t border-gray-100">
                  <span>Total</span>
                  <span>₹{order.total?.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Order Timeline</h2>
            <div className="space-y-6">
              {order.statusTimeline?.map((evt: any, idx: number) => (
                <div key={idx} className="relative pl-6 pb-6 last:pb-0 border-l-2 border-gray-100 last:border-transparent">
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-100 border-2 border-blue-500" />
                  <div className="-mt-1.5">
                    <h3 className="font-semibold text-gray-900 capitalize">{evt.status.replace('_', ' ')}</h3>
                    <p className="text-sm text-gray-500 mt-1">{evt.note}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(evt.timestamp).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          
          {/* Update Status Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Update Status</h2>
            <div className="mb-4">
              <span className="text-sm text-gray-500 block mb-1">Current Status</span>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold uppercase ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'}`}>
                {order.status.replace('_', ' ')}
              </span>
            </div>
            {nextStatuses.length > 0 ? (
              <div className="space-y-3 mt-6">
                <textarea
                  placeholder="Add a note (optional)"
                  className="w-full text-sm p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <div className="grid grid-cols-1 gap-2">
                  {nextStatuses.map(s => (
                    <button
                      key={s}
                      disabled={isUpdating}
                      onClick={() => handleUpdateStatus(s)}
                      className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-opacity ${s === 'cancelled' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                    >
                      {isUpdating ? 'Updating...' : `Mark as ${s.replace('_', ' ').toUpperCase()}`}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500 mt-4 italic">No further status updates available.</p>
            )}
          </div>

          {/* Customer Info */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Customer Details</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-gray-600">
                <User size={16} className="text-gray-400" />
                <span className="font-medium text-gray-900">{order.user?.name || 'Guest User'}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600 text-sm">
                <Phone size={16} className="text-gray-400" />
                {order.user?.phone || 'N/A'}
              </div>
              <div className="flex items-center gap-3 text-gray-600 text-sm">
                <Mail size={16} className="text-gray-400" />
                {order.user?.email || 'N/A'}
              </div>
            </div>
          </div>

          {/* Shipping Info */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Shipping Address</h2>
            {order.shippingAddress ? (
              <div className="space-y-1 text-sm text-gray-600">
                <p className="font-medium text-gray-900">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.line1}</p>
                {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
                <p className="pt-2 flex items-center gap-2">
                  <Phone size={14} className="text-gray-400"/> {order.shippingAddress.phone}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No address provided</p>
            )}
          </div>

          {/* Assign Delivery */}
          {(order.status === 'packed' || order.status === 'shipped') && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Assign Delivery</h2>
              {order.deliveryAgent?.name ? (
                <div className="p-4 bg-indigo-50 text-indigo-900 rounded-xl space-y-1">
                  <p className="font-semibold">{order.deliveryAgent.name}</p>
                  <p className="text-xs flex items-center gap-1"><Phone size={12}/> {order.deliveryAgent.phone}</p>
                  <p className="text-xs text-indigo-500 mt-2 font-medium">Assigned</p>
                </div>
              ) : (
                <form onSubmit={handleAssignDelivery} className="space-y-3">
                  <input
                    type="text" required placeholder="Agent Name"
                    value={agentName} onChange={e => setAgentName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <input
                    type="text" required placeholder="Agent Phone"
                    value={agentPhone} onChange={e => setAgentPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <button
                    type="submit" disabled={isAssigning}
                    className="w-full py-2 bg-indigo-600 text-white font-semibold rounded-lg text-sm hover:bg-indigo-700"
                  >
                    {isAssigning ? 'Assigning...' : 'Assign Agent'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

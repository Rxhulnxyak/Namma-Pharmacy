import React from 'react';

interface StatusBadgeProps {
  status: 'pending' | 'placed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'paid' | 'pending_payment' | 'under_review' | 'approved' | 'rejected';
}

const statusConfig = {
  pending: { label: 'Pending', classes: 'bg-amber-50 text-amber-600 border-amber-100' },
  placed: { label: 'Placed', classes: 'bg-blue-50 text-blue-600 border-blue-100' },
  processing: { label: 'Processing', classes: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
  shipped: { label: 'Shipped', classes: 'bg-purple-50 text-purple-600 border-purple-100' },
  delivered: { label: 'Delivered', classes: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  cancelled: { label: 'Cancelled', classes: 'bg-rose-50 text-rose-600 border-rose-100' },
  paid: { label: 'Paid', classes: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  pending_payment: { label: 'Payment Pending', classes: 'bg-orange-50 text-orange-600 border-orange-100' },
  under_review: { label: 'Under Review', classes: 'bg-blue-50 text-blue-600 border-blue-100' },
  approved: { label: 'Approved', classes: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  rejected: { label: 'Rejected', classes: 'bg-rose-50 text-rose-600 border-rose-100' },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config = statusConfig[status] || statusConfig.pending;
  
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${config.classes}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;

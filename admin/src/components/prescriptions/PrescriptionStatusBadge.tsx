import React from 'react';

export const STATUS_CONFIG: Record<string, { label: string; class: string; icon?: string }> = {
  pending: { 
    label: "Pending Review", 
    class: "bg-amber-100 text-amber-700 border-amber-200/50" 
  },
  under_review: { 
    label: "Reviewing", 
    class: "bg-blue-100 text-blue-700 border-blue-200/50" 
  },
  verified: { 
    label: "Verified", 
    class: "bg-indigo-100 text-indigo-700 border-indigo-200/50" 
  },
  approved: { 
    label: "Approved", 
    class: "bg-emerald-100 text-emerald-700 border-emerald-200/50" 
  },
  rejected: { 
    label: "Rejected", 
    class: "bg-rose-100 text-rose-700 border-rose-200/50" 
  },
  expired: { 
    label: "Expired", 
    class: "bg-slate-100 text-slate-500 border-slate-200/50" 
  }
};

export const PrescriptionStatusBadge = ({ status, className = '' }: { status: string, className?: string }) => {
  const config = STATUS_CONFIG[status] || { label: status, class: "bg-slate-100 text-slate-600 border-slate-200" };
  
  return (
    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${config.class} ${className} inline-flex items-center justify-center whitespace-nowrap shadow-sm`}>
      {config.label}
    </div>
  );
};

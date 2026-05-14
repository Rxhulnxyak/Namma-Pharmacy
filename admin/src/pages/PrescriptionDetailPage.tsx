import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useGetPrescriptionByIdQuery, useUpdatePrescriptionStatusMutation } from '../store/api/adminPrescriptionApi';
import { 
  ChevronLeft, 
  Download, 
  Check, 
  User as UserIcon, 
  Phone, 
  Mail, 
  Calendar, 
  Info,
  Loader2,
  ExternalLink,
  Save,
  Clock,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  under_review: 'bg-blue-100 text-blue-800',
  verified: 'bg-green-100 text-green-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
  expired: 'bg-gray-100 text-gray-800',
};

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'verified', label: 'Verified' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

export default function PrescriptionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState('');
  const [adminNote, setAdminNote] = useState('');

  const { data, isLoading, isFetching } = useGetPrescriptionByIdQuery(id as string);
  const [updateStatus, { isLoading: isUpdating }] = useUpdatePrescriptionStatusMutation();

  const prescription = data?.data;

  React.useEffect(() => {
    if (prescription) {
      setStatus(prescription.status || 'pending');
      setAdminNote(prescription.adminNote || '');
    }
  }, [prescription]);

  const handleUpdate = async () => {
    try {
      await updateStatus({
        id: id as string,
        status,
        adminNote,
      }).unwrap();
      alert('Prescription updated successfully!');
    } catch (err: any) {
      alert('Failed to update: ' + (err.data?.message || err.message));
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <Loader2 className="text-blue-600 mb-4" size={48} />
        </motion.div>
        <p className="text-gray-500 font-medium">Loading details...</p>
      </div>
    );
  }

  if (!prescription) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
          <AlertCircle className="text-red-500" size={40} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Prescription not found</h2>
        <p className="text-gray-500 mb-8">The prescription you are looking for might have been deleted.</p>
        <button 
          onClick={() => navigate('/prescriptions')}
          className="px-6 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          Back to List
        </button>
      </div>
    );
  }

  const primaryImage = prescription.images && prescription.images.length > 0 ? prescription.images[0].url : null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8"
    >
      {/* Breadcrumbs & Header */}
      <div className="space-y-4">
        <nav className="flex items-center text-sm font-medium text-gray-500 space-x-2">
          <Link to="/prescriptions" className="hover:text-blue-600 transition-colors">Prescriptions</Link>
          <span>/</span>
          <span className="text-gray-900">{prescription.trackingId || `TX-${prescription._id.slice(-6).toUpperCase()}`}</span>
        </nav>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/prescriptions')}
              className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-gray-600"
            >
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Review Prescription</h1>
              <p className="text-gray-500 text-sm">ID: {prescription.trackingId || prescription._id}</p>
            </div>
          </div>
          
          <button
            onClick={handleUpdate}
            disabled={isUpdating}
            className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-200 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isUpdating ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            Save Status
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Image Viewer */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-gray-900 rounded-3xl overflow-hidden shadow-2xl relative group">
            <div className="max-h-[800px] overflow-auto flex flex-col items-center bg-black/40 p-4 gap-4">
              {prescription.images && prescription.images.length > 0 ? (
                prescription.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img.url}
                    alt={`Prescription ${idx + 1}`}
                    className="max-w-full h-auto object-contain rounded-lg shadow-xl"
                  />
                ))
              ) : (
                <div className="py-20 flex flex-col items-center text-gray-400">
                  <Info size={48} />
                  <p className="mt-4">No images available</p>
                </div>
              )}
            </div>
            {primaryImage && (
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <a 
                  href={primaryImage} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2.5 bg-white/90 backdrop-blur rounded-xl text-blue-600 hover:bg-white shadow-lg transition-all"
                >
                  <ExternalLink size={20} />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions & Details */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Status Update Form */}
          <section className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-4">Update Status</h2>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Order Status</label>
                <div className="relative">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none appearance-none font-medium text-gray-900"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <div className={`w-3 h-3 rounded-full ${STATUS_COLORS[status]?.split(' ')[0] || 'bg-gray-400'}`} />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Admin Notes</label>
                <textarea
                  rows={4}
                  placeholder="Add notes for the customer (e.g. medicine prices, missing details...)"
                  className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none resize-none text-gray-900"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Customer Info */}
          <section className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-4">Customer Details</h2>
            
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                  <UserIcon size={22} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Full Name</p>
                  <p className="text-base font-bold text-gray-900">{prescription.user?.name || prescription.patientName || 'Guest User'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600">
                  <Phone size={22} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Phone Number</p>
                  <p className="text-base font-bold text-gray-900">{prescription.user?.phone || 'Not provided'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600">
                  <Mail size={22} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email Address</p>
                  <p className="text-base font-bold text-gray-900 break-all">{prescription.user?.email || 'N/A'}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Upload Info */}
          <section className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-4">Metadata</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <div className="flex items-center gap-2 text-gray-500">
                  <Clock size={16} />
                  <span className="text-sm font-medium">Uploaded On</span>
                </div>
                <span className="text-sm font-bold text-gray-900">
                  {(() => {
                    try {
                      return prescription.createdAt ? format(new Date(prescription.createdAt), 'dd MMM yyyy, hh:mm a') : 'Date unknown';
                    } catch (e) {
                      return 'Date unknown';
                    }
                  })()}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <div className="flex items-center gap-2 text-gray-500">
                  <Info size={16} />
                  <span className="text-sm font-medium">Current Status</span>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${STATUS_COLORS[prescription.status] || 'bg-gray-100 text-gray-800'}`}>
                  {prescription.status || 'pending'}
                </span>
              </div>

              {prescription.pharmacistNotes && (
                <div className="pt-2">
                  <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <MessageSquare size={16} />
                    <span className="text-sm font-medium">Pharmacist Note (Internal)</span>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 italic text-gray-700 text-sm">
                    "{prescription.pharmacistNotes}"
                  </div>
                </div>
              )}
            </div>
          </section>

        </div>
      </div>
    </motion.div>
  );
}

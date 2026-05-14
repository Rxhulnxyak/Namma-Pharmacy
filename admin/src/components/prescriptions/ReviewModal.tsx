import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Search, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink, 
  User, 
  FileText, 
  Stethoscope, 
  AlertTriangle,
  Zap,
  ZoomIn,
  Trash2,
  Plus,
  Clock
} from 'lucide-react';
import { useGetAdminProductsQuery } from '../../store/api/adminProductsApi';
import { useUpdatePrescriptionStatusMutation, AdminPrescription, AdminPrescriptionStatus } from '../../store/api/adminPrescriptionApi';
import { formatDistanceToNow, isValid } from 'date-fns';

const safeDate = (dateStr: string | undefined | null) => {
  if (!dateStr) return new Date();
  const d = new Date(dateStr);
  return isValid(d) ? d : new Date();
};

interface ReviewModalProps {
  prescription: AdminPrescription | null;
  onClose: () => void;
}

export const ReviewModal = ({ prescription, onClose }: ReviewModalProps) => {
  const [updateStatus, { isLoading: isUpdating }] = useUpdatePrescriptionStatusMutation();
  
  const [status, setStatus] = useState<AdminPrescriptionStatus>(prescription?.status || 'pending');
  const [adminNote, setAdminNote] = useState(prescription?.adminNote || '');
  const [rejectionReason, setRejectionReason] = useState(prescription?.rejectionReason || '');
  
  const [suggestedMedicines, setSuggestedMedicines] = useState<any[]>(prescription?.suggestedMedicines || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const { data: searchResults, isFetching } = useGetAdminProductsQuery(
    { search: searchQuery, limit: 10 },
    { skip: !searchQuery || status !== 'approved' }
  );

  useEffect(() => {
    if (prescription) {
      setStatus(prescription.status);
      setAdminNote(prescription.adminNote || '');
      setRejectionReason(prescription.rejectionReason || '');
      setSuggestedMedicines(prescription.suggestedMedicines || []);
    }
  }, [prescription]);

  if (!prescription) return null;

  const handleSave = async (quickStatus?: AdminPrescriptionStatus) => {
    const finalStatus = quickStatus || status;
    
    if (finalStatus === 'rejected' && !rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      await updateStatus({
        id: prescription._id,
        status: finalStatus,
        adminNote: adminNote.trim() || undefined,
        rejectionReason: finalStatus === 'rejected' ? rejectionReason.trim() : undefined,
        suggestedMedicines: finalStatus === 'approved' 
          ? suggestedMedicines.map(m => ({ ...m, medicine: m.medicine._id })) 
          : undefined,
      }).unwrap();
      
      onClose();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const addMedicine = (med: any) => {
    if (!suggestedMedicines.find(m => m.medicine._id === med._id)) {
      setSuggestedMedicines([...suggestedMedicines, { 
        medicine: med, 
        dosage: '1-0-1', 
        quantity: 1, 
        note: 'After meals' 
      }]);
    }
    setSearchQuery('');
  };

  const removeMedicine = (id: string) => {
    setSuggestedMedicines(suggestedMedicines.filter(m => m.medicine._id !== id));
  };

  const updateMedicine = (id: string, field: string, value: any) => {
    setSuggestedMedicines(suggestedMedicines.map(m => 
      m.medicine._id === id ? { ...m, [field]: value } : m
    ));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-10 bg-black/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 40 }}
        className="bg-base-100 w-full h-full md:rounded-[40px] overflow-hidden flex flex-col shadow-3xl border border-white/10"
      >
        {/* HEADER */}
        <div className="flex justify-between items-center p-6 md:p-10 border-b border-base-200 bg-base-100/50 relative z-10">
          <div className="flex items-center gap-6">
            <div className={`p-4 rounded-3xl ${prescription.isUrgent ? 'bg-red-500 text-white animate-pulse' : 'bg-primary/10 text-primary'}`}>
              {prescription.isUrgent ? <AlertTriangle size={32} /> : <FileText size={32} />}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-black tracking-tight">Prescription Review</h2>
                {prescription.isUrgent && <span className="badge badge-error font-black px-3 py-1 text-[10px] uppercase tracking-tighter shadow-lg shadow-red-500/20">Critical Attention</span>}
              </div>
              <p className="text-base-content/40 font-bold mt-1 uppercase text-xs tracking-widest">
                Verification Pipeline • {prescription.trackingId || `ID: ${prescription._id.slice(-8)}`}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="btn btn-ghost btn-circle bg-base-200/50 hover:bg-error hover:text-white transition-all scale-125"
          >
            <X size={24} />
          </button>
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
          
          {/* LEFT: IMAGE VIEWER (Scrollable Gallery) */}
          <div className="lg:w-3/5 bg-base-200/30 p-6 md:p-10 overflow-y-auto border-r border-base-200">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {prescription.images.map((img, idx) => (
                <motion.div 
                  key={idx}
                  whileHover={{ y: -5 }}
                  className="group relative bg-white rounded-[32px] border border-base-200 p-4 shadow-xl shadow-base-content/5 aspect-[3/4] overflow-hidden flex items-center justify-center cursor-zoom-in"
                  onClick={() => setZoomImage(img.url)}
                >
                  <img src={img.url} alt={`RX ${idx + 1}`} className="max-w-full max-h-full object-contain rounded-xl" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <div className="bg-white/20 backdrop-blur-md p-4 rounded-full text-white"><ZoomIn size={32} /></div>
                  </div>
                  <div className="absolute top-6 left-6 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] uppercase font-black tracking-widest text-white border border-white/20">
                    Page {idx + 1} of {prescription.images.length}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* RIGHT: ADMINISTRATIVE CONTROLS */}
          <div className="lg:w-2/5 p-6 md:p-10 overflow-y-auto bg-base-100 space-y-10 custom-scrollbar">
            
            {/* PATIENT INFO CARD */}
            <section>
              <h3 className="text-[11px] font-black uppercase tracking-widest text-base-content/30 mb-5 flex items-center gap-2">
                <User size={14}/> Patient Credentials
              </h3>
              <div className="bg-base-200/40 border border-base-200 rounded-[32px] p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="avatar placeholder">
                    <div className="bg-neutral text-neutral-content rounded-2xl w-14">
                      <span className="text-xl font-black">{(prescription.patientName || prescription.user?.name || '??').substring(0,2)}</span>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-black text-xl">{prescription.patientName || prescription.user?.name}</h4>
                    <p className="text-sm font-bold text-base-content/40 tracking-tight">{prescription.user?.phone || 'No Phone Registered'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-base-200/50">
                  <div className="space-y-1">
                    <div className="text-[10px] font-black text-base-content/20 uppercase">Physician</div>
                    <div className="text-sm font-bold flex items-center gap-2"><Stethoscope size={14} className="text-primary"/> {prescription.doctorName || 'Not Specified'}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] font-black text-base-content/20 uppercase">Submitted</div>
                    <div className="text-sm font-bold flex items-center gap-2"><Clock size={14} className="text-primary"/> {formatDistanceToNow(safeDate(prescription.createdAt as any), { addSuffix: true })}</div>
                  </div>
                </div>
              </div>
            </section>

            {/* STATUS PICKER */}
            <section>
              <h3 className="text-[11px] font-black uppercase tracking-widest text-base-content/30 mb-5">Workflow State</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {['pending', 'under_review', 'verified', 'approved', 'rejected'].map((s) => (
                  <button 
                    key={s}
                    onClick={() => setStatus(s as any)}
                    className={`px-4 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all border-2 ${
                      status === s 
                        ? 'bg-primary text-primary-content border-primary shadow-lg shadow-primary/20 scale-105' 
                        : 'bg-transparent border-base-200 text-base-content/40 hover:border-base-300'
                    }`}
                  >
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </section>

            {/* ADAPTIVE FIELDS */}
            <section className="space-y-6">
              <div className="form-control">
                <h3 className="text-[11px] font-black uppercase tracking-widest text-base-content/30 mb-5 flex items-center gap-2">
                  <FileText size={14}/> Professional Audit Note
                </h3>
                <textarea 
                  className="textarea textarea-bordered rounded-3xl h-32 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium p-6 border-base-200" 
                  placeholder="Share processing details or instructions with the patient..."
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                />
              </div>

              <AnimatePresence>
                {status === 'rejected' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="form-control p-6 bg-red-500/[0.03] border-2 border-red-500/10 rounded-[32px] space-y-4"
                  >
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-red-500">Rejection Protocol Required</h3>
                    <textarea 
                      className="textarea textarea-bordered border-red-500/20 text-red-600 rounded-2xl h-24 focus:ring-red-500/20" 
                      placeholder="Specify non-compliance details or missing information..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {status === 'approved' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="space-y-6"
                  >
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-green-600 flex items-center gap-2">
                      <Zap size={14}/> Pharmaceutical mapping
                    </h3>
                    
                    <div className="relative">
                      <div className="relative flex items-center group">
                        <Search className="absolute left-6 text-base-content/30 group-focus-within:text-primary transition-colors" size={20} />
                        <input 
                          type="text" 
                          placeholder="Link medicine from inventory..." 
                          className="input input-bordered w-full h-14 pl-14 rounded-2xl bg-base-50 border-base-200 focus:outline-none focus:border-primary transition-all font-bold"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                      
                      {searchQuery.length > 1 && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="absolute z-20 top-full mt-2 w-full bg-base-100 rounded-3xl shadow-2xl border border-base-200 max-h-80 overflow-y-auto p-2"
                        >
                          {isFetching ? (
                            <div className="p-6 text-center text-sm font-bold text-base-content/30 uppercase tracking-widest animate-pulse">Consulting Inventory...</div>
                          ) : searchResults?.data?.products?.length > 0 ? (
                            searchResults.data.products.map((p: any) => (
                              <button 
                                key={p._id}
                                className="w-full text-left px-5 py-4 hover:bg-primary/5 rounded-2xl flex justify-between items-center transition-all group/item"
                                onClick={() => addMedicine(p)}
                              >
                                <div>
                                  <div className="font-black text-sm group-hover/item:text-primary transition-colors">{p.name}</div>
                                  <div className="text-[10px] font-bold text-base-content/30 uppercase tracking-tighter">SKU: {p.sku || p._id.slice(-6)} • ₹{p.price}</div>
                                </div>
                                <Plus className="text-primary opacity-0 group-hover/item:opacity-100 transition-opacity" size={18} />
                              </button>
                            ))
                          ) : (
                            <div className="p-6 text-center text-sm font-bold text-base-content/30">NO STOCK MATCHES FOUND</div>
                          )}
                        </motion.div>
                      )}
                    </div>

                    <div className="space-y-4">
                      {suggestedMedicines.map((m) => (
                        <motion.div layout key={m.medicine._id} className="bg-base-200/30 p-5 rounded-[24px] border border-base-200 group/med">
                          <div className="flex justify-between items-center mb-4">
                            <span className="font-black text-sm uppercase tracking-tight">{m.medicine.name}</span>
                            <button 
                              onClick={() => removeMedicine(m.medicine._id)} 
                              className="text-error opacity-0 group-hover/med:opacity-100 transition-opacity bg-error/10 p-2 rounded-xl"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-base-content/20 ml-2">Dosage</label>
                              <input 
                                type="text" 
                                className="input input-sm input-bordered w-full rounded-xl font-bold h-10 border-base-200" 
                                placeholder="1-0-1" 
                                value={m.dosage}
                                onChange={(e) => updateMedicine(m.medicine._id, 'dosage', e.target.value)}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-base-content/20 ml-2">Packs</label>
                              <input 
                                type="number" 
                                className="input input-sm input-bordered w-full rounded-xl font-bold h-10 border-base-200" 
                                placeholder="Qty" 
                                value={m.quantity}
                                onChange={(e) => updateMedicine(m.medicine._id, 'quantity', parseInt(e.target.value) || 1)}
                              />
                            </div>
                            <div className="space-y-1 col-span-2 md:col-span-1">
                              <label className="text-[9px] font-black uppercase text-base-content/20 ml-2">Compliance</label>
                              <input 
                                type="text" 
                                className="input input-sm input-bordered w-full rounded-xl font-bold h-10 border-base-200" 
                                placeholder="Instructions" 
                                value={m.note}
                                onChange={(e) => updateMedicine(m.medicine._id, 'note', e.target.value)}
                              />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      {suggestedMedicines.length === 0 && (
                        <div className="text-center py-10 px-6 border-2 border-dashed border-base-300 rounded-[32px] text-base-content/30 space-y-2">
                          <div className="flex justify-center"><Search size={24} className="opacity-20"/></div>
                          <p className="text-[11px] font-black uppercase tracking-widest">No mapping specified</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>
        </div>

        {/* FOOTER ACTION BAR */}
        <div className="p-8 md:p-10 border-t border-base-200 bg-base-100 flex flex-col md:flex-row justify-between items-center gap-6 relative z-10 shadow-[0_-10px_30px_rgba(0,0,0,0.02)]">
          <div className="hidden md:block">
            <p className="text-xs font-bold text-base-content/30 uppercase tracking-widest">Global Action Hub</p>
            <p className="text-[10px] text-base-content/20 font-medium">All status changes trigger immediate patient notification</p>
          </div>
          <div className="flex w-full md:w-auto gap-4">
            <button className="btn btn-ghost flex-1 md:flex-none h-16 rounded-2xl px-10 font-black text-xs uppercase tracking-widest border border-base-200" onClick={onClose} disabled={isUpdating}>
              Abandon
            </button>
            <div className="flex-1 md:flex-none flex gap-4">
              <button 
                className="btn btn-error h-16 rounded-2xl px-8 font-black text-xs uppercase tracking-widest shadow-xl shadow-error/20 flex-1 md:flex-none"
                onClick={() => handleSave('rejected')}
                disabled={isUpdating}
              >
                Reject Rx
              </button>
              <button 
                className="btn btn-primary h-16 rounded-2xl px-12 font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 flex-1 md:flex-none bg-gradient-to-r from-primary to-primary-focus border-0"
                onClick={() => handleSave()}
                disabled={isUpdating}
              >
                {isUpdating ? <span className="loading loading-spinner"></span> : (status === 'approved' ? 'Commit & Release' : 'Secure Save')}
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* FULL SCREEN ZOOM VIEW */}
      <AnimatePresence>
        {zoomImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 md:p-10 cursor-zoom-out"
            onClick={() => setZoomImage(null)}
          >
            <button className="absolute top-10 right-10 btn btn-circle btn-ghost text-white bg-white/10 hover:bg-white/20">
              <X size={32} />
            </button>
            <motion.img 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              src={zoomImage} 
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl" 
            />
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 px-10 py-4 bg-white/10 backdrop-blur-md rounded-full text-white font-black uppercase text-xs tracking-[0.2em] border border-white/20">
              High-Resolution Inspection Mode
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

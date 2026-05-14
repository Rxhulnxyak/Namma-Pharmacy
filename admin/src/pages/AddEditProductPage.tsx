import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCreateProductMutation, useUpdateProductMutation } from '../store/api/adminApi';
import { ArrowLeft, Loader2, UploadCloud, Plus, X } from 'lucide-react';
import axios from 'axios';

// Needs to match the backend models exactly. Using quick state approach.
const CATEGORIES = ['medicine', 'equipment', 'supplements', 'personal-care'];

export default function AddEditProductPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [isLoading, setIsLoading] = useState(isEdit);

  const [formData, setFormData] = useState({
    name: '',
    genericName: '',
    brand: '',
    manufacturer: '',
    category: '',
    description: '',
    mrp: 0,
    price: 0,
    stockQuantity: 0,
    packageSize: '',
    unit: '',
    requiresPrescription: false,
    isFeatured: false,
    isActive: true,
    imageUrl: '',
    tags: '',
    uses: [''],
    sideEffects: [''],
  });

  useEffect(() => {
    if (isEdit) {
      // Fetch product via direct axios or simply using another RTK query if we had a getProductById
      // Assuming GET /v1/products/:id works, but here we can hit the backend
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/v1';
      axios.get(`${API_URL}/products/${id}`)
        .then(res => {
          const p = res.data.data;
          setFormData({
            name: p.name || '',
            genericName: p.genericName || '',
            brand: p.brand || '',
            manufacturer: p.manufacturer || '',
            category: p.category?._id || p.category || '',
            description: p.description || '',
            mrp: p.mrp || 0,
            price: p.price || 0,
            stockQuantity: p.stockQuantity || 0,
            packageSize: p.packageSize || '',
            unit: p.unit || '',
            requiresPrescription: p.requiresPrescription || false,
            isFeatured: p.isFeatured || false,
            isActive: p.isActive !== false,
            imageUrl: p.imageUrl || '',
            tags: (p.tags || []).join(', '),
            uses: p.uses?.length ? p.uses : [''],
            sideEffects: p.sideEffects?.length ? p.sideEffects : [''],
          });
          setIsLoading(false);
        })
        .catch(err => {
          alert('Failed to load product');
          navigate('/products');
        });
    }
  }, [id, isEdit, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked :
              type === 'number' ? Number(value) : value
    }));
  };

  const handleArrayChange = (field: 'uses' | 'sideEffects', idx: number, val: string) => {
    const arr = [...formData[field]];
    arr[idx] = val;
    setFormData({ ...formData, [field]: arr });
  };

  const addArrayItem = (field: 'uses' | 'sideEffects') => {
    setFormData({ ...formData, [field]: [...formData[field], ''] });
  };

  const removeArrayItem = (field: 'uses' | 'sideEffects', idx: number) => {
    const arr = [...formData[field]];
    arr.splice(idx, 1);
    setFormData({ ...formData, [field]: arr });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clean up arrays
    const payload = {
      ...formData,
      tags: formData.tags.split(',').map(s => s.trim()).filter(Boolean),
      uses: formData.uses.filter(Boolean),
      sideEffects: formData.sideEffects.filter(Boolean),
    };

    try {
      if (isEdit) {
        await updateProduct({ id: id!, data: payload }).unwrap();
      } else {
        await createProduct(payload).unwrap();
      }
      navigate('/products');
    } catch (err: any) {
      alert(err.data?.message || 'Failed to save product');
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-600 w-8 h-8" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/products')} className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Basic Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
          <h2 className="col-span-1 md:col-span-2 text-lg font-bold text-gray-900 border-b border-gray-100 pb-2">Basic Info</h2>
          
          <div className="space-y-1 text-sm col-span-1 md:col-span-2">
            <label className="font-semibold text-gray-700">Product Name *</label>
            <input name="name" required value={formData.name} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="space-y-1 text-sm">
            <label className="font-semibold text-gray-700">Generic Name</label>
            <input name="genericName" value={formData.genericName} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="space-y-1 text-sm">
            <label className="font-semibold text-gray-700">Brand</label>
            <input name="brand" value={formData.brand} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="space-y-1 text-sm">
            <label className="font-semibold text-gray-700">Category *</label>
            <select name="category" required value={formData.category} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="">Select Category</option>
              {/* If category IDs are required, we might need a fetch for categories, or allow string for now if backend accepts it */}
              <option value="60d0fe4f5311236168a109ca">Medicine</option>
              <option value="60d0fe4f5311236168a109cb">Supplements</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="space-y-1 text-sm">
            <label className="font-semibold text-gray-700">Manufacturer</label>
            <input name="manufacturer" value={formData.manufacturer} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="space-y-1 text-sm col-span-1 md:col-span-2">
            <label className="font-semibold text-gray-700">Description</label>
            <textarea name="description" rows={3} value={formData.description} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
        </div>

        {/* Pricing & Inventory */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-6">
          <h2 className="col-span-1 md:col-span-3 text-lg font-bold text-gray-900 border-b border-gray-100 pb-2">Pricing & Inventory</h2>

          <div className="space-y-1 text-sm">
            <label className="font-semibold text-gray-700">MRP (₹) *</label>
            <input type="number" name="mrp" required min="0" step="0.01" value={formData.mrp} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="space-y-1 text-sm">
            <label className="font-semibold text-gray-700">Selling Price (₹) *</label>
            <input type="number" name="price" required min="0" step="0.01" value={formData.price} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="space-y-1 text-sm">
            <label className="font-semibold text-gray-700">Stock Quantity *</label>
            <input type="number" name="stockQuantity" required min="0" value={formData.stockQuantity} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="space-y-1 text-sm">
            <label className="font-semibold text-gray-700">Package Size</label>
            <input name="packageSize" placeholder="e.g. 10 Tablets" value={formData.packageSize} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
          </div>

          <div className="space-y-1 text-sm">
            <label className="font-semibold text-gray-700">Unit</label>
            <input name="unit" placeholder="e.g. mg, ml, strip" value={formData.unit} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        {/* Details & Images */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2">Media & Flags</h2>
            
            <div className="space-y-1 text-sm">
              <label className="font-semibold text-gray-700">Image URL</label>
              <input name="imageUrl" placeholder="https://..." value={formData.imageUrl} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
            </div>
            {formData.imageUrl && (
              <img src={formData.imageUrl} alt="Preview" className="w-32 h-32 object-cover rounded-xl border border-gray-200" />
            )}

            <div className="space-y-4 pt-4 border-t border-gray-100">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" name="requiresPrescription" checked={formData.requiresPrescription} onChange={handleChange} className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm font-semibold text-gray-700">Requires Prescription</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm font-semibold text-gray-700">Featured Product</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm font-semibold text-gray-700">Active (Visible to users)</span>
              </label>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2">Medical Info</h2>
            
            <div className="space-y-1 text-sm">
              <label className="font-semibold text-gray-700">Tags (comma separated)</label>
              <input name="tags" placeholder="painkiller, fever, adult" value={formData.tags} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
            </div>

            <div className="space-y-2 text-sm">
              <label className="font-semibold text-gray-700 flex justify-between">
                Uses
                <button type="button" onClick={() => addArrayItem('uses')} className="text-blue-600 hover:text-blue-800"><Plus size={16}/></button>
              </label>
              {formData.uses.map((u, i) => (
                <div key={i} className="flex gap-2">
                  <input value={u} onChange={e => handleArrayChange('uses', i, e.target.value)} className="flex-1 px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
                  <button type="button" onClick={() => removeArrayItem('uses', i)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><X size={16}/></button>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm">
              <label className="font-semibold text-gray-700 flex justify-between">
                Side Effects
                <button type="button" onClick={() => addArrayItem('sideEffects')} className="text-blue-600 hover:text-blue-800"><Plus size={16}/></button>
              </label>
              {formData.sideEffects.map((u, i) => (
                <div key={i} className="flex gap-2">
                  <input value={u} onChange={e => handleArrayChange('sideEffects', i, e.target.value)} className="flex-1 px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500" />
                  <button type="button" onClick={() => removeArrayItem('sideEffects', i)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><X size={16}/></button>
                </div>
              ))}
            </div>

          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={() => navigate('/products')} className="px-6 py-3 font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={isCreating || isUpdating} className="px-8 py-3 font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50">
            {isCreating || isUpdating ? 'Saving...' : 'Save Product'}
          </button>
        </div>

      </form>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2,
  Loader2,
  AlertCircle,
  Package
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Products = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    try {
      const response: any = await api.get('/products');
      setProducts(response.data || response);
    } catch (error) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        toast.success('Product deleted successfully');
        fetchProducts();
      } catch (error) {
        toast.error('Delete failed');
      }
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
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
          <h1 className="text-3xl font-black text-blue-navy tracking-tight">Products</h1>
          <p className="text-slate-500">Manage your pharmacy inventory and pricing.</p>
        </div>
        <button className="bg-blue-primary text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-blue-primary/20 flex items-center gap-2 hover:bg-blue-deep transition-all">
          <Plus size={20} /> Add New Product
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by product name, category, or salt..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-blue-primary/10 transition-all shadow-sm"
          />
        </div>
        <button className="flex items-center gap-2 px-6 py-3.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
          <Filter size={20} /> Filters
        </button>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="glass-card-light p-20 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-blue-pale rounded-full flex items-center justify-center mb-6 text-blue-primary">
            <AlertCircle size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">No products found</h3>
          <p className="text-slate-500 max-w-xs">Try adjusting your search or filters to find what you're looking for.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div key={product._id} className="glass-card-light group hover:-translate-y-2 transition-all duration-300">
              <div className="aspect-[4/3] w-full rounded-t-[20px] overflow-hidden relative bg-slate-100">
                {product.images && product.images[0] ? (
                  <img 
                    src={product.images[0]} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="text-slate-300" size={48} />
                  </div>
                )}
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                    product.stockQuantity > 100 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                    product.stockQuantity > 0 ? 'bg-amber-50 text-amber-600 border-amber-100' :
                    'bg-rose-50 text-rose-600 border-rose-100'
                  }`}>
                    {product.stockQuantity > 100 ? 'In Stock' : product.stockQuantity > 0 ? 'Low Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs font-bold text-blue-primary uppercase tracking-wide mb-1">{product.category}</p>
                    <h3 className="font-bold text-slate-800 line-clamp-1">{product.name}</h3>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-6">
                  <p className="text-xl font-black text-slate-900">₹{product.price}</p>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Stock</p>
                    <p className={`text-sm font-bold ${product.stockQuantity < 100 ? 'text-red-500' : 'text-slate-600'}`}>{product.stockQuantity}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-6">
                  <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-100 text-slate-500 text-sm font-bold hover:bg-slate-50 transition-all">
                    <Edit2 size={16} /> Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(product._id)}
                    className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 text-rose-600 text-sm font-bold hover:bg-rose-600 hover:text-white transition-all">
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;

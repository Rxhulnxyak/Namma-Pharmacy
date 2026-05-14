import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetProductsQuery, useDeleteProductMutation, useUpdateStockMutation } from '../store/api/adminApi';
import { Plus, Search, Edit2, Trash2, Package, Filter, X } from 'lucide-react';

export default function ProductListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('');
  const [stockFilter, setStockFilter] = useState('');

  const { data, isLoading, refetch } = useGetProductsQuery({
    page,
    search: search || undefined,
    category: category || undefined,
    stock: stockFilter || undefined,
  });

  const [deleteProduct] = useDeleteProductMutation();
  const [updateStock, { isLoading: isUpdatingStock }] = useUpdateStockMutation();

  const [stockModal, setStockModal] = useState<{ isOpen: boolean; product: any }>({ isOpen: false, product: null });
  const [stockOp, setStockOp] = useState<'add'|'subtract'|'set'>('set');
  const [stockVal, setStockVal] = useState(0);

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      await deleteProduct(id).unwrap();
      refetch();
    }
  };

  const handleStockUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModal.product) return;
    try {
      await updateStock({ id: stockModal.product._id, stock: stockVal, operation: stockOp }).unwrap();
      setStockModal({ isOpen: false, product: null });
    } catch (err) {
      alert('Failed to update stock');
    }
  };

  const products = data?.data || [];
  const pagination = data?.pagination || { page: 1, pages: 1 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <button
          onClick={() => navigate('/products/add')}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-blue-700 transition"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
        <form onSubmit={(e) => { e.preventDefault(); setSearch(searchInput); setPage(1); }} className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </form>
        <div className="flex gap-2">
          <select
            className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          >
            <option value="">All Categories</option>
            <option value="medicine">Medicine</option>
            <option value="equipment">Equipment</option>
            <option value="supplements">Supplements</option>
          </select>
          <select
            className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            value={stockFilter}
            onChange={(e) => { setStockFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Stock</option>
            <option value="low">Low Stock (&lt;20)</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-semibold uppercase text-xs">Product</th>
                <th className="px-6 py-4 font-semibold uppercase text-xs">Category</th>
                <th className="px-6 py-4 font-semibold uppercase text-xs">Price</th>
                <th className="px-6 py-4 font-semibold uppercase text-xs">Stock</th>
                <th className="px-6 py-4 font-semibold uppercase text-xs">Status</th>
                <th className="px-6 py-4 font-semibold uppercase text-xs text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">Loading...</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">No products found.</td>
                </tr>
              ) : (
                products.map((p: any) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                          <img src={p.imageUrl || 'https://via.placeholder.com/100'} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{p.name}</p>
                          <p className="text-xs text-gray-500 truncate max-w-[150px]">{p.genericName || p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 capitalize text-gray-600">
                      {p.category?.name || p.category || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">₹{p.price}</p>
                      <p className="text-xs text-gray-500 line-through">₹{p.mrp}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-full max-w-[100px] flex flex-col gap-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{p.stockQuantity}</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${p.stockQuantity < 10 ? 'bg-red-500' : p.stockQuantity < 30 ? 'bg-yellow-500' : 'bg-green-500'}`}
                            style={{ width: `${Math.min((p.stockQuantity / 100) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {p.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setStockModal({ isOpen: true, product: p });
                            setStockVal(0);
                            setStockOp('add');
                          }}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Update Stock"
                        >
                          <Package size={18} />
                        </button>
                        <button
                          onClick={() => navigate(`/products/edit/${p._id}`)}
                          className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id, p.name)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {stockModal.isOpen && stockModal.product && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Update Stock</h3>
              <button onClick={() => setStockModal({ isOpen: false, product: null })} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">Product: <span className="font-semibold text-gray-900">{stockModal.product.name}</span><br />Current: {stockModal.product.stockQuantity}</p>
            
            <form onSubmit={handleStockUpdate} className="space-y-4">
              <div className="flex gap-2">
                {['add', 'subtract', 'set'].map((op) => (
                  <button
                    key={op} type="button"
                    onClick={() => setStockOp(op as any)}
                    className={`flex-1 py-1.5 text-sm font-semibold rounded-lg capitalize ${stockOp === op ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    {op}
                  </button>
                ))}
              </div>
              <input
                type="number" min="0" required
                value={stockVal} onChange={e => setStockVal(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-center text-lg font-bold"
              />
              <button
                type="submit" disabled={isUpdatingStock}
                className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50"
              >
                {isUpdatingStock ? 'Saving...' : 'Confirm Update'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

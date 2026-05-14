import React, { useState, useMemo } from 'react';
import { useGetInventoryQuery, useUpdateStockMutation } from '../store/api/adminApi';
import { AlertCircle, Package, TrendingDown, CheckCircle, Plus, Minus, Loader2 } from 'lucide-react';

export default function InventoryPage() {
  const { data, isLoading, isFetching } = useGetInventoryQuery();
  const [updateStock, { isLoading: isUpdating }] = useUpdateStockMutation();
  const [activeTab, setActiveTab] = useState('All');

  const inventory = data?.data || [];

  const handleStockAdjust = async (id: string, current: number, amount: number) => {
    try {
      if (current + amount < 0) return;
      await updateStock({ id, stock: amount, operation: 'add' }).unwrap();
    } catch (err) {
      alert('Failed to update stock');
    }
  };

  const stats = useMemo(() => {
    let out = 0, critical = 0, low = 0, normal = 0;
    inventory.forEach((p: any) => {
      if (p.level === 'OutOfStock') out++;
      else if (p.level === 'Critical') critical++;
      else if (p.level === 'Low') low++;
      else normal++;
    });
    return { out, critical, low, normal };
  }, [inventory]);

  const filtered = useMemo(() => {
    if (activeTab === 'All') return inventory;
    return inventory.filter((p: any) => p.level === activeTab.replace('Stock', 'OfStock')); // handling 'Out of Stock' mapping
  }, [inventory, activeTab]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Out of Stock', count: stats.out, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-100', val: 'OutOfStock' },
          { label: 'Critical (<5)', count: stats.critical, icon: TrendingDown, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-100', val: 'Critical' },
          { label: 'Low (<20)', count: stats.low, icon: Package, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-100', val: 'Low' },
          { label: 'Healthy (>20)', count: stats.normal, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100', val: 'Normal' },
        ].map(s => (
          <div key={s.label} onClick={() => setActiveTab(s.val === 'OutOfStock' ? 'OutOfStock' : s.val)} className={`p-5 rounded-2xl border cursor-pointer transition-transform hover:scale-105 ${s.bg} ${s.border} ${activeTab === (s.val === 'OutOfStock' ? 'OutOfStock' : s.val) ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}>
            <div className="flex justify-between items-start mb-2">
              <s.icon className={s.color} size={24} />
              <span className={`text-2xl font-bold ${s.color}`}>{s.count}</span>
            </div>
            <p className={`text-sm font-semibold ${s.color}`}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 pb-2">
        {['All', 'OutOfStock', 'Critical', 'Low', 'Normal'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === tab ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab.replace('OutOfStock', 'Out of Stock')}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs border-b border-gray-100">
            <tr>
              <th className="px-6 py-4">Product Name</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Current Stock</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Quick Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading || isFetching ? (
              <tr>
                <td colSpan={5} className="py-12 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" size={32}/></td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-gray-500">No products matching this status.</td>
              </tr>
            ) : (
              filtered.map((item: any) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-semibold text-gray-900">{item.name}</td>
                  <td className="px-6 py-4 capitalize text-gray-600">{item.category?.name || item.category || 'Medicine'}</td>
                  <td className="px-6 py-4 font-bold text-gray-900 text-lg">{item.stockQuantity}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      item.level === 'OutOfStock' ? 'bg-red-100 text-red-700' :
                      item.level === 'Critical' ? 'bg-orange-100 text-orange-700' :
                      item.level === 'Low' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {item.level.replace('OutOfStock', 'Out of Stock')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        disabled={isUpdating}
                        onClick={() => handleStockAdjust(item._id, item.stockQuantity, -1)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50"
                      >
                        <Minus size={16} />
                      </button>
                      <button
                        disabled={isUpdating}
                        onClick={() => handleStockAdjust(item._id, item.stockQuantity, 1)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors disabled:opacity-50"
                      >
                        <Plus size={16} />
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
  );
}

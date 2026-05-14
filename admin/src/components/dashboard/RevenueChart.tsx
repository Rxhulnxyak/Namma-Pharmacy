import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const RevenueChart = ({ data }: { data: any[] }) => {
  // If no data, show empty state or fallback data
  const chartData = data?.length ? data : [
    { _id: 'Mon', amount: 0 },
    { _id: 'Tue', amount: 0 },
    { _id: 'Wed', amount: 0 },
    { _id: 'Thu', amount: 0 },
    { _id: 'Fri', amount: 0 },
    { _id: 'Sat', amount: 0 },
    { _id: 'Sun', amount: 0 },
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
            <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis
          dataKey="_id"
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          dy={10}
          tickFormatter={(val) => {
            const date = new Date(val);
            return isNaN(date.getTime()) ? val : date.toLocaleDateString('en-IN', { weekday: 'short' });
          }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          dx={-10}
          tickFormatter={(val) => `₹${val}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            borderRadius: '12px',
            border: 'none',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            padding: '12px'
          }}
          formatter={(value: any) => [`₹${value}`, 'Revenue']}
        />
        <Area
          type="monotone"
          dataKey="amount"
          stroke="#2563eb"
          strokeWidth={3}
          fillOpacity={1}
          fill="url(#colorRevenue)"
          animationDuration={1500}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default RevenueChart;

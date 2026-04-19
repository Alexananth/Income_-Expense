import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend
} from 'recharts';
import { formatINR, formatMonth } from '../../utils/formatters';

// Custom tooltip to show Indian Rupee format
const RupeeTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-medium text-gray-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {formatINR(p.value)}</p>
      ))}
    </div>
  );
};

// Monthly income vs expenses bar chart
export const MonthlyChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No data yet</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
        <Tooltip content={<RupeeTooltip />} />
        <Legend />
        <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} />
        <Bar dataKey="expenses" name="Expenses" fill="#f97316" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

// Daily sales line chart for the last 7 days
export const DailyChart = ({ incomeData, expenseData }) => {
  // Merge income and expense data by date
  const dateMap = {};
  incomeData?.forEach((d) => { dateMap[d._id] = { ...dateMap[d._id], date: d._id, income: d.income }; });
  expenseData?.forEach((d) => { dateMap[d._id] = { ...dateMap[d._id], date: d._id, expenses: d.expenses }; });

  const merged = Object.values(dateMap)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({
      ...d,
      label: new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      income: d.income || 0,
      expenses: d.expenses || 0,
    }));

  if (merged.length === 0) {
    return <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No data for last 7 days</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={merged} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(1)}k`} />
        <Tooltip content={<RupeeTooltip />} />
        <Legend />
        <Line type="monotone" dataKey="income" name="Income" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} />
        <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#f97316" strokeWidth={2} dot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
};

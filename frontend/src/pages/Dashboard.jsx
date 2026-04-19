import React, { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, IndianRupee, Receipt, RefreshCw } from 'lucide-react';
import api from '../api/index.js';
import StatsCard from '../components/Dashboard/StatsCard';
import { MonthlyChart, DailyChart } from '../components/Dashboard/Charts';
import { formatINR, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/reports/dashboard');
      setStats(data.stats);
      setCharts(data.charts);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  // Merge monthly income and expense arrays for the chart
  const monthlyChartData = React.useMemo(() => {
    if (!charts) return [];
    const map = {};
    charts.monthly.income.forEach((d) => { map[d._id] = { ...map[d._id], month: d._id, income: d.income }; });
    charts.monthly.expenses.forEach((d) => { map[d._id] = { ...map[d._id], month: d._id, expenses: d.expenses }; });
    return Object.values(map)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((d) => ({
        ...d,
        month: new Date(d.month + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
        income: d.income || 0,
        expenses: d.expenses || 0,
      }));
  }, [charts]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600" />
      </div>
    );
  }

  const monthly = stats?.thisMonth || {};
  const today = stats?.today || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">This Month's Overview</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button onClick={fetchDashboard} className="btn-secondary flex items-center gap-2 text-sm">
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Stats cards row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Income" value={monthly.income} icon={TrendingUp} color="green"
          subtitle={`${monthly.salesCount || 0} sales`} />
        <StatsCard title="Total Expenses" value={monthly.expenses} icon={TrendingDown} color="red" />
        <StatsCard
          title="Net Profit"
          value={monthly.profit}
          icon={IndianRupee}
          color={monthly.profit >= 0 ? 'blue' : 'red'}
          subtitle={monthly.profit >= 0 ? 'Profitable ✓' : 'Loss this month'}
        />
        <StatsCard title="GST Payable" value={monthly.netGstPayable} icon={Receipt} color="orange"
          subtitle="Output - Input credit" />
      </div>

      {/* Today's quick summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Today's Sales", value: today.income, color: 'text-green-600' },
          { label: "Today's Expenses", value: today.expenses, color: 'text-red-600' },
          { label: "Today's Profit", value: today.profit, color: today.profit >= 0 ? 'text-blue-600' : 'text-red-600' },
        ].map((item) => (
          <div key={item.label} className="card text-center">
            <p className="text-xs text-gray-500 mb-1">{item.label}</p>
            <p className={`text-lg font-bold ${item.color}`}>{formatINR(item.value)}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">Last 6 Months</h3>
          <MonthlyChart data={monthlyChartData} />
        </div>
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">Last 7 Days</h3>
          <DailyChart incomeData={charts?.daily.income} expenseData={charts?.daily.expenses} />
        </div>
      </div>

      {/* GST summary box */}
      <div className="card border border-orange-100 bg-orange-50">
        <h3 className="font-semibold text-orange-800 mb-3">GST Summary — This Month</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'GST Collected (Output)', value: monthly.gstCollected, color: 'text-green-700' },
            { label: 'GST Paid (Input Credit)', value: monthly.gstPaid, color: 'text-blue-700' },
            { label: 'Net GST Payable', value: monthly.netGstPayable, color: 'text-orange-700' },
            { label: 'CGST / SGST Each', value: (monthly.netGstPayable || 0) / 2, color: 'text-purple-700' },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">{item.label}</p>
              <p className={`font-bold ${item.color}`}>{formatINR(item.value)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

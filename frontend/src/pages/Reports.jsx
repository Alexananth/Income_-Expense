import React, { useState, useEffect } from 'react';
import { FileBarChart2, Download, TrendingUp, TrendingDown, IndianRupee } from 'lucide-react';
import api from '../api/index.js';
import GSTReport from '../components/Reports/GSTReport';
import { MonthlyChart } from '../components/Dashboard/Charts';
import { formatINR, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

const Reports = () => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear]   = useState(now.getFullYear());
  const [activeTab, setActiveTab] = useState('monthly'); // 'monthly' | 'gst'
  const [monthlyData, setMonthlyData] = useState(null);
  const [gstData, setGstData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Available years — current year ± 3
  const years = Array.from({ length: 7 }, (_, i) => now.getFullYear() - 3 + i);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = { month: selectedMonth, year: selectedYear };
      const [monthly, gst] = await Promise.all([
        api.get('/reports/monthly', { params }),
        api.get('/reports/gst', { params }),
      ]);
      setMonthlyData(monthly.data);
      setGstData(gst.data);
    } catch (err) {
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, [selectedMonth, selectedYear]);

  // Export monthly P&L to PDF
  const handleExportMonthlyPDF = async () => {
    if (!monthlyData) return;
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');
      const doc = new jsPDF();

      doc.setFontSize(16);
      doc.setTextColor(22, 163, 74);
      doc.text('MONTHLY P&L REPORT', 14, 20);
      doc.setFontSize(11);
      doc.setTextColor(80);
      doc.text(`Period: ${MONTHS[selectedMonth - 1]} ${selectedYear}`, 14, 28);

      // Summary
      autoTable(doc, {
        startY: 35,
        head: [['Summary', 'Amount (₹)']],
        body: [
          ['Total Income', formatINR(monthlyData.income.summary.total)],
          ['Total GST Collected', formatINR(monthlyData.income.summary.gst)],
          ['Total Expenses', formatINR(monthlyData.expenses.summary.total)],
          ['Net Profit / Loss', formatINR(monthlyData.profit)],
        ],
        headStyles: { fillColor: [22, 163, 74] },
      });

      // Income records
      doc.setFontSize(12);
      doc.text('Income Details', 14, doc.lastAutoTable.finalY + 12);
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 17,
        head: [['Date', 'Invoice #', 'Customer', 'Grand Total']],
        body: monthlyData.income.records.map((r) => [
          formatDate(r.date), r.invoiceNumber || '—', r.customerName, formatINR(r.grandTotal),
        ]),
        headStyles: { fillColor: [16, 185, 129] },
      });

      // Expense records
      doc.setFontSize(12);
      doc.text('Expense Details', 14, doc.lastAutoTable.finalY + 12);
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 17,
        head: [['Date', 'Category', 'Description', 'Amount']],
        body: monthlyData.expenses.records.map((r) => [
          formatDate(r.date), r.category, r.description, formatINR(r.amount),
        ]),
        headStyles: { fillColor: [249, 115, 22] },
      });

      doc.save(`P&L-${MONTHS[selectedMonth - 1]}-${selectedYear}.pdf`);
      toast.success('PDF downloaded!');
    } catch {
      toast.error('PDF export failed');
    }
  };

  // Export to Excel
  const handleExportExcel = async () => {
    if (!monthlyData) return;
    try {
      const { default: XLSX } = await import('xlsx');
      const wb = XLSX.utils.book_new();

      // Income sheet
      const incomeRows = monthlyData.income.records.map((r) => ({
        Date: formatDate(r.date),
        'Invoice #': r.invoiceNumber || '',
        Customer: r.customerName,
        Subtotal: r.subtotal,
        CGST: r.totalCgst,
        SGST: r.totalSgst,
        'Grand Total': r.grandTotal,
        Payment: r.paymentMode,
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(incomeRows), 'Income');

      // Expense sheet
      const expRows = monthlyData.expenses.records.map((r) => ({
        Date: formatDate(r.date),
        Category: r.category,
        Description: r.description,
        Amount: r.amount,
        'GST Paid': r.gstPaid || 0,
        Vendor: r.vendorName || '',
        Payment: r.paymentMode,
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expRows), 'Expenses');

      XLSX.writeFile(wb, `Report-${MONTHS[selectedMonth - 1]}-${selectedYear}.xlsx`);
      toast.success('Excel downloaded!');
    } catch {
      toast.error('Excel export failed');
    }
  };

  const m = monthlyData;
  const profit = m?.profit ?? 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Reports & GST</h2>
          <p className="text-sm text-gray-500">Monthly P&L and GST filing summary</p>
        </div>

        {/* Period picker */}
        <div className="flex items-center gap-2">
          <select
            className="input w-auto"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
            {MONTHS.map((name, i) => (
              <option key={i} value={i + 1}>{name}</option>
            ))}
          </select>
          <select
            className="input w-auto"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {['monthly', 'gst'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'monthly' ? '📊 Monthly P&L' : '🧾 GST Report'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600" />
        </div>
      ) : activeTab === 'monthly' ? (
        <div className="space-y-5">
          {/* Export buttons */}
          <div className="flex gap-2 justify-end">
            <button onClick={handleExportExcel} className="btn-secondary flex items-center gap-2 text-sm">
              <Download size={15} /> Excel
            </button>
            <button onClick={handleExportMonthlyPDF} className="btn-primary flex items-center gap-2 text-sm">
              <Download size={15} /> PDF Report
            </button>
          </div>

          {/* P&L Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Income', value: m?.income.summary.total, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
              { label: 'Total Expenses', value: m?.expenses.summary.total, icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50 border-red-100' },
              { label: 'Net Profit/Loss', value: profit, icon: IndianRupee, color: profit >= 0 ? 'text-blue-600' : 'text-red-600', bg: profit >= 0 ? 'bg-blue-50 border-blue-100' : 'bg-red-50 border-red-100' },
              { label: 'GST Collected', value: m?.income.summary.gst, icon: FileBarChart2, color: 'text-orange-600', bg: 'bg-orange-50 border-orange-100' },
            ].map((item) => (
              <div key={item.label} className={`card border ${item.bg}`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-gray-500">{item.label}</p>
                  <item.icon size={16} className={item.color} />
                </div>
                <p className={`text-xl font-bold ${item.color}`}>{formatINR(item.value)}</p>
              </div>
            ))}
          </div>

          {/* Expense category breakdown */}
          {m?.expenses.byCategory && Object.keys(m.expenses.byCategory).length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-700 mb-4">Expenses by Category</h3>
              <div className="space-y-2">
                {Object.entries(m.expenses.byCategory)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, amt]) => {
                    const pct = m.expenses.summary.total > 0
                      ? ((amt / m.expenses.summary.total) * 100).toFixed(1)
                      : 0;
                    return (
                      <div key={cat} className="flex items-center gap-3">
                        <span className="text-sm text-gray-600 w-28 capitalize">{cat}</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-orange-400 h-2 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-700 w-24 text-right">{formatINR(amt)}</span>
                        <span className="text-xs text-gray-400 w-10 text-right">{pct}%</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Daily sales chart */}
          {m?.dailySales?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-700 mb-4">
                Daily Sales — {MONTHS[selectedMonth - 1]} {selectedYear}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="table-header">Date</th>
                      <th className="table-header text-right">Sales Count</th>
                      <th className="table-header text-right">Daily Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {m.dailySales.map((day) => (
                      <tr key={day._id} className="hover:bg-gray-50">
                        <td className="table-cell">{formatDate(day._id + 'T00:00:00')}</td>
                        <td className="table-cell text-right text-gray-500">{day.count} sales</td>
                        <td className="table-cell text-right font-semibold text-green-700">
                          {formatINR(day.sales)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-green-50">
                    <tr>
                      <td className="table-cell font-bold">Total</td>
                      <td className="table-cell text-right font-bold text-gray-600">
                        {m.dailySales.reduce((s, d) => s + d.count, 0)} sales
                      </td>
                      <td className="table-cell text-right font-bold text-green-700">
                        {formatINR(m.income.summary.total)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* GST Report Tab */
        <GSTReport data={gstData} month={selectedMonth} year={selectedYear} />
      )}
    </div>
  );
};

export default Reports;

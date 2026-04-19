import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, FileText, Trash2, Filter, Download } from 'lucide-react';
import api from '../api/index.js';
import Modal from '../components/common/Modal';
import AddSaleForm from '../components/Income/AddSaleForm';
import InvoiceModal from '../components/Income/InvoiceModal';
import { formatINR, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

const PAYMENT_COLORS = {
  cash: 'bg-green-100 text-green-700',
  upi: 'bg-blue-100 text-blue-700',
  card: 'bg-purple-100 text-purple-700',
  credit: 'bg-yellow-100 text-yellow-700',
  other: 'bg-gray-100 text-gray-700',
};

const Income = () => {
  const [sales, setSales] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [invoiceSaleId, setInvoiceSaleId] = useState(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    startDate: '', endDate: '', paymentMode: '',
  });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchSales = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 15, ...filters };
      if (search) params.search = search;
      const { data } = await api.get('/income', { params });
      setSales(data.income);
      setSummary(data.summary);
      setPagination(data.pagination);
    } catch (err) {
      toast.error('Failed to load sales');
    } finally {
      setLoading(false);
    }
  }, [page, filters, search]);

  useEffect(() => { fetchSales(); }, [fetchSales]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this sale record?')) return;
    try {
      await api.delete(`/income/${id}`);
      toast.success('Sale deleted');
      fetchSales();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleExportExcel = async () => {
    try {
      const { default: XLSX } = await import('xlsx');
      const rows = sales.map((s) => ({
        Date: formatDate(s.date),
        'Invoice #': s.invoiceNumber || '',
        Customer: s.customerName,
        Items: s.items.map((i) => `${i.itemName} (${i.quantity}${i.unit})`).join(', '),
        Subtotal: s.subtotal,
        CGST: s.totalCgst,
        SGST: s.totalSgst,
        'Grand Total': s.grandTotal,
        Payment: s.paymentMode,
      }));
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sales');
      XLSX.writeFile(wb, `Sales-${new Date().toLocaleDateString('en-IN')}.xlsx`);
      toast.success('Excel downloaded!');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Income & Sales</h2>
          <p className="text-sm text-gray-500">Track all your fruit sales with GST</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExportExcel} className="btn-secondary flex items-center gap-2 text-sm">
            <Download size={15} /> Export Excel
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Sale
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Income', value: summary.totalIncome, color: 'text-green-600' },
          { label: 'Total GST Collected', value: summary.totalGst, color: 'text-orange-600' },
          { label: 'CGST', value: summary.totalCgst, color: 'text-blue-600' },
          { label: 'SGST', value: summary.totalSgst, color: 'text-purple-600' },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className={`font-bold text-lg ${s.color}`}>{formatINR(s.value)}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="input pl-9"
              placeholder="Search items, customer..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <input type="date" className="input" placeholder="From date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
          <input type="date" className="input" placeholder="To date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
          <select className="input" value={filters.paymentMode}
            onChange={(e) => setFilters({ ...filters, paymentMode: e.target.value })}>
            <option value="">All Payment Modes</option>
            {['cash', 'upi', 'card', 'credit', 'other'].map((m) => (
              <option key={m} value={m}>{m.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Sales table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="table-header">Date</th>
                <th className="table-header">Invoice #</th>
                <th className="table-header">Customer</th>
                <th className="table-header">Items</th>
                <th className="table-header text-right">Subtotal</th>
                <th className="table-header text-right">GST</th>
                <th className="table-header text-right">Total</th>
                <th className="table-header">Payment</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={9} className="py-12 text-center text-gray-400">Loading...</td></tr>
              ) : sales.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400">
                    No sales found. <button onClick={() => setShowAddModal(true)} className="text-green-600 hover:underline">Add your first sale</button>
                  </td>
                </tr>
              ) : sales.map((sale) => (
                <tr key={sale._id} className="hover:bg-gray-50 transition-colors">
                  <td className="table-cell">{formatDate(sale.date)}</td>
                  <td className="table-cell text-xs text-gray-500">{sale.invoiceNumber || '—'}</td>
                  <td className="table-cell font-medium">{sale.customerName}</td>
                  <td className="table-cell text-xs text-gray-500">
                    {sale.items.slice(0, 2).map((i) => `${i.itemName} ${i.quantity}${i.unit}`).join(', ')}
                    {sale.items.length > 2 && ` +${sale.items.length - 2} more`}
                  </td>
                  <td className="table-cell text-right">{formatINR(sale.subtotal)}</td>
                  <td className="table-cell text-right text-orange-600">{formatINR(sale.totalGst)}</td>
                  <td className="table-cell text-right font-semibold text-green-700">{formatINR(sale.grandTotal)}</td>
                  <td className="table-cell">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${PAYMENT_COLORS[sale.paymentMode]}`}>
                      {sale.paymentMode?.toUpperCase()}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setInvoiceSaleId(sale._id)}
                        className="text-blue-500 hover:text-blue-700" title="View Invoice">
                        <FileText size={16} />
                      </button>
                      <button onClick={() => handleDelete(sale._id)}
                        className="text-red-400 hover:text-red-600" title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Showing {((page - 1) * 15) + 1}–{Math.min(page * 15, pagination.total)} of {pagination.total}
            </p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn-secondary text-sm py-1 px-3 disabled:opacity-40">Prev</button>
              <button disabled={page >= pagination.pages} onClick={() => setPage(page + 1)} className="btn-secondary text-sm py-1 px-3 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Add Sale Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Record New Sale" size="lg">
        <AddSaleForm onSuccess={() => { setShowAddModal(false); fetchSales(); }} />
      </Modal>

      {/* Invoice Modal */}
      <Modal isOpen={!!invoiceSaleId} onClose={() => setInvoiceSaleId(null)} title="GST Invoice" size="xl">
        {invoiceSaleId && <InvoiceModal saleId={invoiceSaleId} />}
      </Modal>
    </div>
  );
};

export default Income;

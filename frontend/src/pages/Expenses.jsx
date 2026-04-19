import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Download } from 'lucide-react';
import api from '../api/index.js';
import Modal from '../components/common/Modal';
import AddExpenseForm from '../components/Expense/AddExpenseForm';
import { formatINR, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

// Category styling map
const CATEGORY_STYLE = {
  purchase:    { label: '🛒 Purchase',    cls: 'bg-green-100 text-green-700' },
  transport:   { label: '🚛 Transport',   cls: 'bg-blue-100 text-blue-700' },
  salary:      { label: '👷 Salary',      cls: 'bg-yellow-100 text-yellow-700' },
  rent:        { label: '🏪 Rent',        cls: 'bg-purple-100 text-purple-700' },
  electricity: { label: '⚡ Electricity', cls: 'bg-red-100 text-red-700' },
  packaging:   { label: '📦 Packaging',   cls: 'bg-orange-100 text-orange-700' },
  maintenance: { label: '🔧 Maintenance', cls: 'bg-gray-100 text-gray-700' },
  marketing:   { label: '📢 Marketing',   cls: 'bg-pink-100 text-pink-700' },
  taxes:       { label: '🏛️ Taxes',      cls: 'bg-indigo-100 text-indigo-700' },
  others:      { label: '📝 Others',      cls: 'bg-gray-100 text-gray-600' },
};

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({});
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ startDate: '', endDate: '', category: '' });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 15, ...filters };
      if (search) params.search = search;
      const { data } = await api.get('/expenses', { params });
      setExpenses(data.expenses);
      setSummary(data.summary);
      setCategoryBreakdown(data.categoryBreakdown || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, [page, filters, search]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      toast.success('Expense deleted');
      fetchExpenses();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleExportExcel = async () => {
    try {
      const { default: XLSX } = await import('xlsx');
      const rows = expenses.map((e) => ({
        Date: formatDate(e.date),
        Category: e.category,
        Description: e.description,
        Amount: e.amount,
        'GST Paid': e.gstPaid || 0,
        Vendor: e.vendorName || '',
        'Receipt #': e.receiptNumber || '',
        Payment: e.paymentMode,
      }));
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Expenses');
      XLSX.writeFile(wb, `Expenses-${new Date().toLocaleDateString('en-IN')}.xlsx`);
      toast.success('Excel downloaded!');
    } catch {
      toast.error('Export failed');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Expenses</h2>
          <p className="text-sm text-gray-500">Track all your business expenses</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExportExcel} className="btn-secondary flex items-center gap-2 text-sm">
            <Download size={15} /> Export Excel
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Expense
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="card text-center border border-red-100 bg-red-50">
          <p className="text-xs text-gray-500">Total Expenses</p>
          <p className="font-bold text-xl text-red-600">{formatINR(summary.totalExpenses)}</p>
        </div>
        <div className="card text-center border border-blue-100 bg-blue-50">
          <p className="text-xs text-gray-500">GST Paid (Input Credit)</p>
          <p className="font-bold text-xl text-blue-600">{formatINR(summary.totalGstPaid)}</p>
        </div>
        <div className="card text-center border border-gray-100 col-span-2 md:col-span-1">
          <p className="text-xs text-gray-500">Number of Expenses</p>
          <p className="font-bold text-xl text-gray-700">{summary.count || 0}</p>
        </div>
      </div>

      {/* Category breakdown */}
      {categoryBreakdown.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm">Expense by Category</h3>
          <div className="flex flex-wrap gap-2">
            {categoryBreakdown.map((c) => {
              const style = CATEGORY_STYLE[c._id] || CATEGORY_STYLE.others;
              return (
                <div key={c._id} className={`px-3 py-1.5 rounded-full text-xs font-medium ${style.cls} flex items-center gap-1.5`}>
                  {style.label}
                  <span className="font-bold">{formatINR(c.total)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="input pl-9"
              placeholder="Search description, vendor..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <input type="date" className="input" value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
          <input type="date" className="input" value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
          <select className="input" value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All Categories</option>
            {Object.entries(CATEGORY_STYLE).map(([val, { label }]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Expenses table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="table-header">Date</th>
                <th className="table-header">Category</th>
                <th className="table-header">Description</th>
                <th className="table-header">Vendor</th>
                <th className="table-header text-right">Amount</th>
                <th className="table-header text-right">GST Paid</th>
                <th className="table-header">Payment</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={8} className="py-12 text-center text-gray-400">Loading...</td></tr>
              ) : expenses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    No expenses found.{' '}
                    <button onClick={() => setShowAddModal(true)} className="text-green-600 hover:underline">
                      Add your first expense
                    </button>
                  </td>
                </tr>
              ) : expenses.map((exp) => {
                const style = CATEGORY_STYLE[exp.category] || CATEGORY_STYLE.others;
                return (
                  <tr key={exp._id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-cell">{formatDate(exp.date)}</td>
                    <td className="table-cell">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${style.cls}`}>
                        {style.label}
                      </span>
                    </td>
                    <td className="table-cell font-medium max-w-[180px] truncate" title={exp.description}>
                      {exp.description}
                    </td>
                    <td className="table-cell text-gray-500 text-xs">{exp.vendorName || '—'}</td>
                    <td className="table-cell text-right font-semibold text-red-600">
                      {formatINR(exp.amount)}
                    </td>
                    <td className="table-cell text-right text-blue-600 text-xs">
                      {exp.gstPaid > 0 ? formatINR(exp.gstPaid) : '—'}
                    </td>
                    <td className="table-cell">
                      <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs uppercase">
                        {exp.paymentMode}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditExpense(exp)}
                          className="text-blue-400 hover:text-blue-600"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(exp._id)}
                          className="text-red-400 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              {((page - 1) * 15) + 1}–{Math.min(page * 15, pagination.total)} of {pagination.total}
            </p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(page - 1)}
                className="btn-secondary text-sm py-1 px-3 disabled:opacity-40">Prev</button>
              <button disabled={page >= pagination.pages} onClick={() => setPage(page + 1)}
                className="btn-secondary text-sm py-1 px-3 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Expense" size="lg">
        <AddExpenseForm onSuccess={() => { setShowAddModal(false); fetchExpenses(); }} />
      </Modal>

      {/* Edit Expense Modal */}
      <Modal isOpen={!!editExpense} onClose={() => setEditExpense(null)} title="Edit Expense" size="lg">
        {editExpense && (
          <AddExpenseForm
            initialData={editExpense}
            onSuccess={() => { setEditExpense(null); fetchExpenses(); }}
          />
        )}
      </Modal>
    </div>
  );
};

export default Expenses;

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../api/index.js';
import toast from 'react-hot-toast';

// Expense categories with icons for better UX
const CATEGORIES = [
  { value: 'purchase',    label: '🛒 Purchase (Fruits/Goods)' },
  { value: 'transport',   label: '🚛 Transport / Delivery' },
  { value: 'salary',      label: '👷 Salary / Wages' },
  { value: 'rent',        label: '🏪 Shop Rent' },
  { value: 'electricity', label: '⚡ Electricity Bill' },
  { value: 'packaging',   label: '📦 Packaging Material' },
  { value: 'maintenance', label: '🔧 Maintenance / Repair' },
  { value: 'marketing',   label: '📢 Marketing / Advertising' },
  { value: 'taxes',       label: '🏛️ Taxes & Licenses' },
  { value: 'others',      label: '📝 Others' },
];

const PAYMENT_MODES = ['cash', 'upi', 'card', 'cheque', 'other'];

const AddExpenseForm = ({ onSuccess, initialData }) => {
  const [loading, setLoading] = useState(false);
  const isEdit = !!initialData;

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: initialData || {
      date: new Date().toISOString().split('T')[0],
      category: 'purchase',
      description: '',
      amount: '',
      gstPaid: 0,
      gstRate: 0,
      vendorName: '',
      vendorGst: '',
      paymentMode: 'cash',
      receiptNumber: '',
      notes: '',
    },
  });

  const gstRate = watch('gstRate');
  const amount = watch('amount');

  // Auto-calculate GST paid when rate changes
  const calculatedGst = gstRate > 0 && amount
    ? ((Number(amount) * Number(gstRate)) / (100 + Number(gstRate))).toFixed(2)
    : 0;

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      // Auto-fill gstPaid based on rate if not manually set
      if (Number(formData.gstRate) > 0 && !formData.gstPaid) {
        formData.gstPaid = calculatedGst;
      }

      if (isEdit) {
        await api.put(`/expenses/${initialData._id}`, formData);
        toast.success('Expense updated!');
      } else {
        await api.post('/expenses', formData);
        toast.success('Expense added!');
      }
      reset();
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Date */}
        <div>
          <label className="label">Date *</label>
          <input type="date" className="input" {...register('date', { required: 'Date is required' })} />
          {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="label">Category *</label>
          <select className="input" {...register('category', { required: true })}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="label">Description *</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Bought 100kg mangoes from APMC market"
            {...register('description', { required: 'Description is required' })}
          />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
        </div>

        {/* Amount */}
        <div>
          <label className="label">Amount (₹) *</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className="input"
            placeholder="5000"
            {...register('amount', {
              required: 'Amount is required',
              min: { value: 0.01, message: 'Amount must be greater than 0' },
            })}
          />
          {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
        </div>

        {/* Payment Mode */}
        <div>
          <label className="label">Payment Mode</label>
          <select className="input" {...register('paymentMode')}>
            {PAYMENT_MODES.map((m) => (
              <option key={m} value={m}>{m.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {/* GST section — collapsible hint */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
        <p className="text-sm font-medium text-blue-800 mb-3">
          💡 GST Input Tax Credit (Optional)
          <span className="font-normal text-blue-600 ml-2 text-xs">
            Fill this if you paid GST on this expense — you can claim it as credit
          </span>
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="label">GST Rate on Expense</label>
            <select className="input" {...register('gstRate')}>
              {[0, 5, 12, 18, 28].map((r) => (
                <option key={r} value={r}>{r}%</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">GST Amount Paid (₹)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className="input"
              placeholder={calculatedGst > 0 ? `Auto: ₹${calculatedGst}` : '0'}
              {...register('gstPaid')}
            />
            {calculatedGst > 0 && (
              <p className="text-xs text-blue-600 mt-1">Auto-calculated: ₹{calculatedGst}</p>
            )}
          </div>
          <div>
            <label className="label">Vendor GST Number</label>
            <input
              type="text"
              className="input uppercase"
              placeholder="27AAPFU0939F1ZV"
              {...register('vendorGst')}
            />
          </div>
        </div>
      </div>

      {/* Optional fields */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="label">Vendor / Supplier Name</label>
          <input type="text" className="input" placeholder="Ram Fruits Market"
            {...register('vendorName')} />
        </div>
        <div>
          <label className="label">Receipt / Bill Number</label>
          <input type="text" className="input" placeholder="REC-001"
            {...register('receiptNumber')} />
        </div>
        <div>
          <label className="label">Notes</label>
          <input type="text" className="input" placeholder="Any extra notes"
            {...register('notes')} />
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading
          ? (isEdit ? 'Updating...' : 'Adding Expense...')
          : (isEdit ? '✏️ Update Expense' : '💾 Add Expense')}
      </button>
    </form>
  );
};

export default AddExpenseForm;

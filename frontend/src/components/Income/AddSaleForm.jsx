import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Trash2, Calculator } from 'lucide-react';
import { GST_RATES, calcInvoiceTotals } from '../../utils/gstHelper';
import { formatINR } from '../../utils/formatters';
import api from '../../api/index.js';
import toast from 'react-hot-toast';

const UNITS = ['kg', 'g', 'piece', 'dozen', 'box', 'crate'];
const PAYMENT_MODES = ['cash', 'upi', 'card', 'credit', 'other'];

const FRUIT_SUGGESTIONS = [
  'Apple', 'Banana', 'Mango', 'Orange', 'Papaya', 'Guava', 'Grapes',
  'Watermelon', 'Pomegranate', 'Pineapple', 'Kiwi', 'Strawberry', 'Litchi',
];

const AddSaleForm = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [totals, setTotals] = useState(null);

  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      customerName: '',
      paymentMode: 'cash',
      generateInvoice: true,
      items: [{ itemName: '', quantity: '', unit: 'kg', pricePerUnit: '', gstRate: 5, gstInclusive: false }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const watchedItems = watch('items');

  // Live GST calculation preview
  const updateTotals = () => {
    const validItems = watchedItems.filter(
      (i) => i.itemName && Number(i.quantity) > 0 && Number(i.pricePerUnit) > 0
    );
    if (validItems.length > 0) {
      setTotals(calcInvoiceTotals(validItems));
    } else {
      setTotals(null);
    }
  };

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      await api.post('/income', formData);
      toast.success('Sale recorded successfully!');
      reset();
      setTotals(null);
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save sale');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" onChange={updateTotals}>
      {/* Date, Customer, Payment */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="label">Date</label>
          <input type="date" className="input" {...register('date', { required: true })} />
        </div>
        <div>
          <label className="label">Customer Name</label>
          <input type="text" className="input" placeholder="Walk-in Customer"
            {...register('customerName')} />
        </div>
        <div>
          <label className="label">Payment Mode</label>
          <select className="input" {...register('paymentMode')}>
            {PAYMENT_MODES.map((m) => (
              <option key={m} value={m}>{m.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Items */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="font-medium text-gray-700">Items Sold</label>
          <button
            type="button"
            onClick={() => append({ itemName: '', quantity: '', unit: 'kg', pricePerUnit: '', gstRate: 5, gstInclusive: false })}
            className="text-green-600 hover:text-green-700 text-sm flex items-center gap-1"
          >
            <Plus size={16} /> Add Item
          </button>
        </div>

        {fields.map((field, index) => (
          <div key={field.id} className="bg-gray-50 rounded-xl p-4 mb-3 border border-gray-100">
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              {/* Item name with suggestions */}
              <div className="col-span-2">
                <label className="label">Fruit / Item</label>
                <input
                  type="text"
                  list="fruit-suggestions"
                  className="input"
                  placeholder="e.g. Apple"
                  {...register(`items.${index}.itemName`, { required: 'Required' })}
                />
                <datalist id="fruit-suggestions">
                  {FRUIT_SUGGESTIONS.map((f) => <option key={f} value={f} />)}
                </datalist>
              </div>

              <div>
                <label className="label">Qty</label>
                <input type="number" step="0.01" min="0" className="input" placeholder="5"
                  {...register(`items.${index}.quantity`, { required: true, min: 0.01 })} />
              </div>

              <div>
                <label className="label">Unit</label>
                <select className="input" {...register(`items.${index}.unit`)}>
                  {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              <div>
                <label className="label">Price/Unit (₹)</label>
                <input type="number" step="0.01" min="0" className="input" placeholder="50"
                  {...register(`items.${index}.pricePerUnit`, { required: true, min: 0 })} />
              </div>

              <div>
                <label className="label">GST Rate</label>
                <select className="input" {...register(`items.${index}.gstRate`)}>
                  {GST_RATES.map((r) => <option key={r} value={r}>{r}%</option>)}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3">
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input type="checkbox" className="rounded" {...register(`items.${index}.gstInclusive`)} />
                Price is GST inclusive
              </label>
              {fields.length > 1 && (
                <button type="button" onClick={() => remove(index)}
                  className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1">
                  <Trash2 size={14} /> Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Live GST calculation preview */}
      {totals && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calculator size={16} className="text-green-600" />
            <span className="font-semibold text-green-700">GST Calculation Preview</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
            <div><p className="text-gray-500">Subtotal</p><p className="font-medium">{formatINR(totals.subtotal)}</p></div>
            <div><p className="text-gray-500">CGST</p><p className="font-medium text-orange-600">{formatINR(totals.totalCgst)}</p></div>
            <div><p className="text-gray-500">SGST</p><p className="font-medium text-orange-600">{formatINR(totals.totalSgst)}</p></div>
            <div><p className="text-gray-500">Total GST</p><p className="font-medium text-orange-600">{formatINR(totals.totalGst)}</p></div>
            <div><p className="text-gray-500">Grand Total</p><p className="font-bold text-green-700 text-base">{formatINR(totals.grandTotal)}</p></div>
          </div>
        </div>
      )}

      {/* Generate invoice checkbox */}
      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
        <input type="checkbox" className="rounded" defaultChecked {...register('generateInvoice')} />
        Generate invoice number for this sale
      </label>

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? 'Saving Sale...' : '💾 Save Sale'}
      </button>
    </form>
  );
};

export default AddSaleForm;

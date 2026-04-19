// Expense model — stores all business expenses with optional GST (input tax credit)
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: [true, 'Expense date is required'],
    default: Date.now,
  },
  // Category helps group expenses for reports
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'purchase',     // Buying fruits from market/supplier
      'transport',    // Auto/truck/delivery charges
      'salary',       // Staff wages
      'rent',         // Shop rent
      'electricity',  // Electricity bill
      'packaging',    // Bags, boxes, packaging material
      'maintenance',  // Equipment repair/maintenance
      'marketing',    // Advertising, pamphlets
      'taxes',        // Local taxes, license fees
      'others',       // Any other expense
    ],
    default: 'others',
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than 0'],
  },
  // GST paid on this expense (Input Tax Credit - can be claimed back)
  gstPaid: {
    type: Number,
    default: 0,
  },
  gstRate: {
    type: Number,
    default: 0,
  },
  // Vendor/supplier details for GST claim purposes
  vendorName: { type: String, trim: true },
  vendorGst: {
    type: String,
    trim: true,
    uppercase: true,
  },
  paymentMode: {
    type: String,
    enum: ['cash', 'upi', 'card', 'cheque', 'other'],
    default: 'cash',
  },
  receiptNumber: { type: String, trim: true },
  notes: { type: String, trim: true },
}, { timestamps: true });

// Index for faster date-based queries
expenseSchema.index({ owner: 1, date: -1 });
expenseSchema.index({ owner: 1, category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);

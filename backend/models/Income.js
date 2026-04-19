// Income model — stores all sales transactions with GST breakdown
const mongoose = require('mongoose');

// Each item sold in a single invoice
const saleItemSchema = new mongoose.Schema({
  itemName: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0.01, 'Quantity must be greater than 0'],
  },
  unit: {
    type: String,
    enum: ['kg', 'g', 'piece', 'dozen', 'box', 'crate'],
    default: 'kg',
  },
  pricePerUnit: {
    type: Number,
    required: [true, 'Price per unit is required'],
    min: [0, 'Price cannot be negative'],
  },
  // Whether the entered price already includes GST
  gstInclusive: {
    type: Boolean,
    default: false,
  },
  gstRate: {
    type: Number,
    required: true,
    default: 5, // 5% GST for fresh fruits in India
  },
  // Calculated fields (computed before saving)
  baseAmount: { type: Number }, // Amount before GST
  cgst: { type: Number },       // Central GST (half of total GST)
  sgst: { type: Number },       // State GST (half of total GST)
  totalAmount: { type: Number }, // Final amount including GST
});

const incomeSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  // Invoice number (e.g., INV-2024-001)
  invoiceNumber: {
    type: String,
    unique: true,
    sparse: true, // allows null values (not all sales need invoice numbers)
  },
  date: {
    type: Date,
    required: [true, 'Sale date is required'],
    default: Date.now,
  },
  customerName: {
    type: String,
    trim: true,
    default: 'Walk-in Customer',
  },
  items: {
    type: [saleItemSchema],
    validate: {
      validator: (items) => items.length > 0,
      message: 'At least one item is required',
    },
  },
  // Totals (sum of all items)
  subtotal: { type: Number, default: 0 },    // Total before GST
  totalCgst: { type: Number, default: 0 },   // Total CGST
  totalSgst: { type: Number, default: 0 },   // Total SGST
  totalGst: { type: Number, default: 0 },    // Total GST
  grandTotal: { type: Number, default: 0 },  // Final amount

  paymentMode: {
    type: String,
    enum: ['cash', 'upi', 'card', 'credit', 'other'],
    default: 'cash',
  },
  notes: { type: String, trim: true },
}, { timestamps: true });

// Index for faster date-based queries
incomeSchema.index({ owner: 1, date: -1 });

module.exports = mongoose.model('Income', incomeSchema);

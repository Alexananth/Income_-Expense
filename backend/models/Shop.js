// Shop model — stores shop details like name, GST number, address
const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  // Each shop belongs to one owner (user)
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true, // One shop per user account
  },
  shopName: {
    type: String,
    required: [true, 'Shop name is required'],
    trim: true,
  },
  ownerName: {
    type: String,
    required: [true, 'Owner name is required'],
    trim: true,
  },
  // GST Number format: 2 digits state code + 10 chars PAN + 1 digit entity + 1 Z + 1 checksum
  // Example: 27AAPFU0939F1ZV (Maharashtra)
  gstNumber: {
    type: String,
    trim: true,
    uppercase: true,
    match: [
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
      'Please enter a valid 15-digit Indian GST number',
    ],
  },
  address: {
    street: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    pincode: {
      type: String,
      trim: true,
      match: [/^[1-9][0-9]{5}$/, 'Please enter a valid 6-digit PIN code'],
    },
  },
  contactNumber: {
    type: String,
    trim: true,
    match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number'],
  },
  // Default GST rate for this shop (can be overridden per sale)
  defaultGstRate: {
    type: Number,
    default: 5, // Fresh fruits are taxed at 5% GST in India
    enum: [0, 5, 12, 18, 28],
  },
  currency: {
    type: String,
    default: 'INR',
  },
  financialYearStart: {
    type: Number,
    default: 4, // April (Indian financial year starts in April)
    min: 1,
    max: 12,
  },
}, { timestamps: true });

module.exports = mongoose.model('Shop', shopSchema);

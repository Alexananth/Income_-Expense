// GST (Goods and Services Tax) calculation utilities for India
// In India, GST is split equally into CGST (Central) and SGST (State)
// for intra-state transactions (within the same state)

/**
 * Calculate GST breakdown for a sale item
 * @param {number} pricePerUnit - Price per unit (could be inclusive or exclusive of GST)
 * @param {number} quantity - Number of units sold
 * @param {number} gstRate - GST percentage (e.g., 5, 12, 18)
 * @param {boolean} gstInclusive - true if price already includes GST
 * @returns {object} - { baseAmount, cgst, sgst, totalGst, totalAmount }
 */
const calculateItemGST = (pricePerUnit, quantity, gstRate, gstInclusive = false) => {
  const grossAmount = pricePerUnit * quantity;

  let baseAmount, totalGst;

  if (gstInclusive) {
    // Price includes GST — back-calculate the base amount
    // Formula: baseAmount = grossAmount * 100 / (100 + gstRate)
    baseAmount = (grossAmount * 100) / (100 + gstRate);
    totalGst = grossAmount - baseAmount;
  } else {
    // Price excludes GST — add GST on top
    baseAmount = grossAmount;
    totalGst = (grossAmount * gstRate) / 100;
  }

  // In India, GST is split 50-50 between CGST and SGST for intra-state sales
  const cgst = totalGst / 2;
  const sgst = totalGst / 2;
  const totalAmount = baseAmount + totalGst;

  return {
    baseAmount: round2(baseAmount),
    cgst: round2(cgst),
    sgst: round2(sgst),
    totalGst: round2(totalGst),
    totalAmount: round2(totalAmount),
  };
};

/**
 * Calculate totals for all items in an invoice
 * @param {Array} items - Array of sale items with gst calculations
 * @returns {object} - { subtotal, totalCgst, totalSgst, totalGst, grandTotal }
 */
const calculateInvoiceTotals = (items) => {
  const totals = items.reduce(
    (acc, item) => {
      const gst = calculateItemGST(
        item.pricePerUnit,
        item.quantity,
        item.gstRate,
        item.gstInclusive
      );
      // Mutate item with calculated values
      item.baseAmount = gst.baseAmount;
      item.cgst = gst.cgst;
      item.sgst = gst.sgst;
      item.totalAmount = gst.totalAmount;

      acc.subtotal += gst.baseAmount;
      acc.totalCgst += gst.cgst;
      acc.totalSgst += gst.sgst;
      acc.totalGst += gst.totalGst;
      acc.grandTotal += gst.totalAmount;
      return acc;
    },
    { subtotal: 0, totalCgst: 0, totalSgst: 0, totalGst: 0, grandTotal: 0 }
  );

  return {
    subtotal: round2(totals.subtotal),
    totalCgst: round2(totals.totalCgst),
    totalSgst: round2(totals.totalSgst),
    totalGst: round2(totals.totalGst),
    grandTotal: round2(totals.grandTotal),
  };
};

// Helper: round to 2 decimal places (for rupee amounts)
const round2 = (num) => Math.round(num * 100) / 100;

// Generate a unique invoice number: INV-YYYYMM-XXXX
const generateInvoiceNumber = async (ownerId) => {
  const Income = require('../models/Income');
  const now = new Date();
  const prefix = `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;

  // Count invoices this month for this owner
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const count = await Income.countDocuments({
    owner: ownerId,
    date: { $gte: startOfMonth },
    invoiceNumber: { $exists: true, $ne: null },
  });

  return `${prefix}-${String(count + 1).padStart(4, '0')}`;
};

module.exports = { calculateItemGST, calculateInvoiceTotals, generateInvoiceNumber, round2 };

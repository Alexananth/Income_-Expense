// Income controller — manage sales transactions
const Income = require('../models/Income');
const { calculateInvoiceTotals, generateInvoiceNumber } = require('../utils/gstCalculator');

// GET /api/income — list all sales with optional filters
const getIncome = async (req, res) => {
  try {
    const {
      startDate, endDate,        // Date range filter
      search,                    // Search by customer name or item name
      paymentMode,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = { owner: req.user.id };

    // Date range filter
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999); // Include the entire end date
        filter.date.$lte = end;
      }
    }

    // Payment mode filter
    if (paymentMode) filter.paymentMode = paymentMode;

    // Search by customer name
    if (search) {
      filter.$or = [
        { customerName: { $regex: search, $options: 'i' } },
        { 'items.itemName': { $regex: search, $options: 'i' } },
        { invoiceNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Income.countDocuments(filter);
    const income = await Income.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Calculate grand total for the filtered period
    const summary = await Income.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalIncome: { $sum: '$grandTotal' },
          totalGst: { $sum: '$totalGst' },
          totalCgst: { $sum: '$totalCgst' },
          totalSgst: { $sum: '$totalSgst' },
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      success: true,
      income,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
      summary: summary[0] || { totalIncome: 0, totalGst: 0, totalCgst: 0, totalSgst: 0, count: 0 },
    });
  } catch (error) {
    console.error('Get income error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/income/:id — get single sale
const getIncomeById = async (req, res) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, owner: req.user.id });
    if (!income) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }
    res.json({ success: true, income });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/income — record a new sale
const createIncome = async (req, res) => {
  try {
    const { date, customerName, items, paymentMode, notes, generateInvoice } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one item is required' });
    }

    // Calculate GST for all items and get invoice totals
    const totals = calculateInvoiceTotals(items);

    // Auto-generate invoice number if requested
    let invoiceNumber = null;
    if (generateInvoice) {
      invoiceNumber = await generateInvoiceNumber(req.user.id);
    }

    const income = await Income.create({
      owner: req.user.id,
      date: date || new Date(),
      customerName: customerName || 'Walk-in Customer',
      items,
      paymentMode: paymentMode || 'cash',
      notes,
      invoiceNumber,
      ...totals,
    });

    res.status(201).json({
      success: true,
      message: 'Sale recorded successfully',
      income,
    });
  } catch (error) {
    console.error('Create income error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/income/:id — update a sale
const updateIncome = async (req, res) => {
  try {
    const { items } = req.body;

    // Recalculate GST if items are being updated
    let totals = {};
    if (items && items.length > 0) {
      totals = calculateInvoiceTotals(items);
    }

    const income = await Income.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { $set: { ...req.body, ...totals } },
      { new: true, runValidators: true }
    );

    if (!income) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }

    res.json({ success: true, message: 'Sale updated successfully', income });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/income/:id — delete a sale
const deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!income) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }
    res.json({ success: true, message: 'Sale deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getIncome, getIncomeById, createIncome, updateIncome, deleteIncome };

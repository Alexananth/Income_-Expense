// Report controller — generates financial and GST reports
const Income = require('../models/Income');
const Expense = require('../models/Expense');

// GET /api/reports/dashboard — summary stats for the dashboard
const getDashboardStats = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const now = new Date();

    // Current month date range
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Today's date range
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    // This month's income
    const monthIncomeData = await Income.aggregate([
      { $match: { owner: ownerId, date: { $gte: monthStart, $lte: monthEnd } } },
      { $group: { _id: null, total: { $sum: '$grandTotal' }, gst: { $sum: '$totalGst' }, count: { $sum: 1 } } },
    ]);

    // This month's expenses
    const monthExpenseData = await Expense.aggregate([
      { $match: { owner: ownerId, date: { $gte: monthStart, $lte: monthEnd } } },
      { $group: { _id: null, total: { $sum: '$amount' }, gstPaid: { $sum: '$gstPaid' } } },
    ]);

    // Today's income
    const todayIncomeData = await Income.aggregate([
      { $match: { owner: ownerId, date: { $gte: todayStart, $lte: todayEnd } } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } },
    ]);

    // Today's expenses
    const todayExpenseData = await Expense.aggregate([
      { $match: { owner: ownerId, date: { $gte: todayStart, $lte: todayEnd } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    // Last 7 days daily income for chart
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      last7Days.push(new Date(day.getFullYear(), day.getMonth(), day.getDate()));
    }

    const dailyIncome = await Income.aggregate([
      {
        $match: {
          owner: ownerId,
          date: { $gte: last7Days[0] },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          income: { $sum: '$grandTotal' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dailyExpenses = await Expense.aggregate([
      {
        $match: { owner: ownerId, date: { $gte: last7Days[0] } },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          expenses: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Monthly data for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyIncome = await Income.aggregate([
      { $match: { owner: ownerId, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          income: { $sum: '$grandTotal' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const monthlyExpenses = await Expense.aggregate([
      { $match: { owner: ownerId, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          expenses: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const monthIncome = monthIncomeData[0] || { total: 0, gst: 0, count: 0 };
    const monthExpense = monthExpenseData[0] || { total: 0, gstPaid: 0 };

    res.json({
      success: true,
      stats: {
        today: {
          income: todayIncomeData[0]?.total || 0,
          expenses: todayExpenseData[0]?.total || 0,
          profit: (todayIncomeData[0]?.total || 0) - (todayExpenseData[0]?.total || 0),
        },
        thisMonth: {
          income: monthIncome.total,
          expenses: monthExpense.total,
          profit: monthIncome.total - monthExpense.total,
          gstCollected: monthIncome.gst,
          gstPaid: monthExpense.gstPaid,
          netGstPayable: monthIncome.gst - monthExpense.gstPaid,
          salesCount: monthIncome.count,
        },
      },
      charts: {
        daily: { income: dailyIncome, expenses: dailyExpenses },
        monthly: { income: monthlyIncome, expenses: monthlyExpenses },
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/reports/gst — GST report for a specific period
const getGSTReport = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const { month, year } = req.query;

    const targetMonth = month ? parseInt(month) - 1 : new Date().getMonth();
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    const startDate = new Date(targetYear, targetMonth, 1);
    const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

    // GST collected on sales (output tax)
    const outputTax = await Income.aggregate([
      { $match: { owner: ownerId, date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$grandTotal' },
          taxableValue: { $sum: '$subtotal' },
          totalCgst: { $sum: '$totalCgst' },
          totalSgst: { $sum: '$totalSgst' },
          totalGst: { $sum: '$totalGst' },
          count: { $sum: 1 },
        },
      },
    ]);

    // GST paid on purchases (input tax — can be claimed as credit)
    const inputTax = await Expense.aggregate([
      { $match: { owner: ownerId, date: { $gte: startDate, $lte: endDate }, gstPaid: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          totalPurchases: { $sum: '$amount' },
          totalGstPaid: { $sum: '$gstPaid' },
        },
      },
    ]);

    // GST rate-wise breakdown of sales
    const rateWiseBreakdown = await Income.aggregate([
      { $match: { owner: ownerId, date: { $gte: startDate, $lte: endDate } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.gstRate',
          taxableValue: { $sum: '$items.baseAmount' },
          cgst: { $sum: '$items.cgst' },
          sgst: { $sum: '$items.sgst' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const output = outputTax[0] || { totalSales: 0, taxableValue: 0, totalCgst: 0, totalSgst: 0, totalGst: 0, count: 0 };
    const input = inputTax[0] || { totalPurchases: 0, totalGstPaid: 0 };
    const netPayable = output.totalGst - input.totalGstPaid;

    res.json({
      success: true,
      period: {
        month: targetMonth + 1,
        year: targetYear,
        startDate,
        endDate,
      },
      outputTax: output,
      inputTax: input,
      netGstPayable: Math.max(0, netPayable),
      rateWiseBreakdown,
      summary: {
        totalOutputGst: output.totalGst,
        totalInputCredit: input.totalGstPaid,
        netPayable: netPayable > 0 ? netPayable : 0,
        netRefund: netPayable < 0 ? Math.abs(netPayable) : 0,
      },
    });
  } catch (error) {
    console.error('GST report error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/reports/monthly — full monthly P&L report
const getMonthlyReport = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const { month, year } = req.query;

    const targetMonth = month ? parseInt(month) - 1 : new Date().getMonth();
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    const startDate = new Date(targetYear, targetMonth, 1);
    const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

    // All income records for the month
    const incomeRecords = await Income.find({ owner: ownerId, date: { $gte: startDate, $lte: endDate } })
      .sort({ date: 1 });

    // All expense records for the month
    const expenseRecords = await Expense.find({ owner: ownerId, date: { $gte: startDate, $lte: endDate } })
      .sort({ date: 1 });

    // Income summary
    const incomeSummary = incomeRecords.reduce(
      (acc, r) => { acc.total += r.grandTotal; acc.gst += r.totalGst; return acc; },
      { total: 0, gst: 0 }
    );

    // Expense summary
    const expenseSummary = expenseRecords.reduce(
      (acc, r) => { acc.total += r.amount; acc.gstPaid += r.gstPaid || 0; return acc; },
      { total: 0, gstPaid: 0 }
    );

    // Expense by category
    const expenseByCategory = {};
    expenseRecords.forEach((e) => {
      expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + e.amount;
    });

    // Daily sales for the month
    const dailySales = await Income.aggregate([
      { $match: { owner: ownerId, date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          sales: { $sum: '$grandTotal' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      period: { month: targetMonth + 1, year: targetYear },
      income: { records: incomeRecords, summary: incomeSummary },
      expenses: { records: expenseRecords, summary: expenseSummary, byCategory: expenseByCategory },
      profit: incomeSummary.total - expenseSummary.total,
      dailySales,
    });
  } catch (error) {
    console.error('Monthly report error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getDashboardStats, getGSTReport, getMonthlyReport };

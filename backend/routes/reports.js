// Reports routes
const express = require('express');
const router = express.Router();
const { getDashboardStats, getGSTReport, getMonthlyReport } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.get('/dashboard', protect, getDashboardStats);
router.get('/gst', protect, getGSTReport);
router.get('/monthly', protect, getMonthlyReport);

module.exports = router;

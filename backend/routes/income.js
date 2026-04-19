// Income / Sales routes
const express = require('express');
const router = express.Router();
const { getIncome, getIncomeById, createIncome, updateIncome, deleteIncome } = require('../controllers/incomeController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getIncome);
router.get('/:id', protect, getIncomeById);
router.post('/', protect, createIncome);
router.put('/:id', protect, updateIncome);
router.delete('/:id', protect, deleteIncome);

module.exports = router;

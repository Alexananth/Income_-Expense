// Shop routes
const express = require('express');
const router = express.Router();
const { getShop, createShop, updateShop } = require('../controllers/shopController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getShop);
router.post('/', protect, createShop);
router.put('/', protect, updateShop);

module.exports = router;

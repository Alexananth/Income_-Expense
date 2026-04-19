// Shop controller — manage shop profile/settings
const Shop = require('../models/Shop');

// GET /api/shop — get current shop profile
const getShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Shop profile not found. Please create your shop profile.',
      });
    }
    res.json({ success: true, shop });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/shop — create shop profile
const createShop = async (req, res) => {
  try {
    // Check if shop already exists for this user
    const existingShop = await Shop.findOne({ owner: req.user.id });
    if (existingShop) {
      return res.status(400).json({
        success: false,
        message: 'Shop profile already exists. Use PUT to update.',
      });
    }

    const shop = await Shop.create({ ...req.body, owner: req.user.id });
    res.status(201).json({
      success: true,
      message: 'Shop profile created successfully',
      shop,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/shop — update shop profile
const updateShop = async (req, res) => {
  try {
    const shop = await Shop.findOneAndUpdate(
      { owner: req.user.id },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop profile not found' });
    }

    res.json({ success: true, message: 'Shop profile updated', shop });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getShop, createShop, updateShop };

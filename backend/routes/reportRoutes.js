const express = require('express');
const router = express.Router();
const {
  getAdminDashboardStats,
  getAdminReportsData
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, authorize('admin', 'librarian'), getAdminDashboardStats);
router.get('/dataset', protect, authorize('admin', 'librarian'), getAdminReportsData);

module.exports = router;

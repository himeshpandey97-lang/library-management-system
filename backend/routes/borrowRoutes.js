const express = require('express');
const router = express.Router();
const {
  borrowBook,
  requestReturnBook,
  approveReturnBook,
  payFine,
  getBorrowedBooks,
  getBorrowHistory,
  getAdminBorrowRecords
} = require('../controllers/borrowController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Student endpoints
router.post('/', protect, authorize('student'), borrowBook);
router.post('/return', protect, authorize('student'), requestReturnBook);
router.post('/pay-fine', protect, payFine); // Shared fine clearing (can be paid by student or processed by admin)
router.get('/current', protect, authorize('student'), getBorrowedBooks);
router.get('/history', protect, authorize('student'), getBorrowHistory);

// Admin / Librarian endpoints
router.post('/approve-return', protect, authorize('admin', 'librarian'), approveReturnBook);
router.get('/admin/records', protect, authorize('admin', 'librarian'), getAdminBorrowRecords);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  reviewBook,
  deleteReview,
  getBookCover
} = require('../controllers/bookController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../services/uploadService');

// Public Book search/details
router.get('/', getBooks);
router.get('/:id', getBookById);
router.get('/:id/cover', getBookCover);

// Admin/Librarian book CRUD
router.post(
  '/',
  protect,
  authorize('admin', 'librarian'),
  upload.single('coverImage'),
  createBook
);

router.put(
  '/:id',
  protect,
  authorize('admin', 'librarian'),
  upload.single('coverImage'),
  updateBook
);

router.delete(
  '/:id',
  protect,
  authorize('admin', 'librarian'),
  deleteBook
);

// Reviews routing
router.post('/:id/reviews', protect, authorize('student'), reviewBook);
router.delete('/:id/reviews', protect, authorize('student'), deleteReview);

module.exports = router;

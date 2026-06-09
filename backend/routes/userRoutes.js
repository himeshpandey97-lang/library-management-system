const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  changePassword,
  getUsers,
  suspendUser,
  deleteUser,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Student profile operations
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Student notifications operations
router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);
router.put('/notifications/read-all', protect, markAllNotificationsRead);

// Admin / Librarian user management operations
router.get('/', protect, authorize('admin', 'librarian'), getUsers);
router.put('/:id/suspend', protect, authorize('admin', 'librarian'), suspendUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;

const Book = require('../models/Book');
const User = require('../models/User');
const Borrow = require('../models/Borrow');
const { calculateFine } = require('../utils/fineCalculator');

// Dashboard Aggregate Metrics (Admin Dashboard)
const getAdminDashboardStats = async (req, res) => {
  try {
    const totalTitles = await Book.countDocuments();
    const books = await Book.find();
    const totalBooks = books.reduce((sum, b) => sum + b.quantity, 0);
    const availableBooks = books.reduce((sum, b) => sum + b.availableCopies, 0);

    const totalUsers = await User.countDocuments({ role: 'student' });
    const activeBorrows = await Borrow.countDocuments({ status: { $in: ['borrowed', 'return_requested'] } });
    const returnedCount = await Borrow.countDocuments({ status: 'returned' });

    // Fines calculations
    const allBorrows = await Borrow.find();
    let totalFinesGenerated = 0;
    let totalFinesPaid = 0;

    allBorrows.forEach(b => {
      const currentFine = b.status === 'returned' ? b.fineAmount : calculateFine(b);
      if (currentFine > 0) {
        totalFinesGenerated += currentFine;
        if (b.finePaid) {
          totalFinesPaid += currentFine;
        }
      }
    });
    const totalFinesOutstanding = totalFinesGenerated - totalFinesPaid;

    // Category distribution
    const categoryAgg = await Book.aggregate([
      { $group: { _id: '$category', count: { $sum: '$quantity' } } }
    ]);
    const categoryData = categoryAgg.map(item => ({
      category: item._id,
      count: item.count
    }));

    // Monthly borrow activities (Last 6 months)
    const monthlyData = [];
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const startOfMonth = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() - i + 1, 0, 23, 59, 59, 999);
      
      const borrowsCount = await Borrow.countDocuments({
        borrowDate: { $gte: startOfMonth, $lte: endOfMonth }
      });

      const monthName = startOfMonth.toLocaleString('default', { month: 'short' });
      monthlyData.push({
        month: `${monthName} ${startOfMonth.getFullYear().toString().substr(-2)}`,
        borrows: borrowsCount
      });
    }

    // Top Borrowed Books
    const topBorrowedAgg = await Borrow.aggregate([
      { $group: { _id: '$bookId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const topBorrowedBooks = [];
    for (const item of topBorrowedAgg) {
      const book = await Book.findById(item._id).select('title author isbn');
      if (book) {
        topBorrowedBooks.push({
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          borrowCount: item.count
        });
      }
    }

    res.status(200).json({
      success: true,
      stats: {
        totalTitles,
        totalBooks,
        availableBooks,
        totalUsers,
        activeBorrows,
        returnedCount,
        fines: {
          generated: totalFinesGenerated,
          paid: totalFinesPaid,
          outstanding: totalFinesOutstanding
        },
        categoryData,
        monthlyData,
        topBorrowedBooks
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Generate Full Reports Dataset for jsPDF (Admin Reports)
const getAdminReportsData = async (req, res) => {
  try {
    // Inventory List
    const inventory = await Book.find().sort({ title: 1 });

    // User Activity List (Active borrow count, history count, registration status)
    const users = await User.find({ role: 'student' }).sort({ name: 1 });
    const userActivity = [];
    for (const user of users) {
      const activeCount = await Borrow.countDocuments({ userId: user._id, status: { $in: ['borrowed', 'return_requested'] } });
      const historyCount = await Borrow.countDocuments({ userId: user._id });
      userActivity.push({
        name: user.name,
        email: user.email,
        phone: user.phone,
        activeCount,
        historyCount,
        isSuspended: user.isSuspended
      });
    }

    // Fine Ledger
    const fineLedger = await Borrow.find({ fineAmount: { $gt: 0 } })
      .populate('bookId', 'title')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    // Full Borrow Logs
    const borrowHistory = await Borrow.find()
      .populate('bookId', 'title author isbn')
      .populate('userId', 'name email')
      .sort({ borrowDate: -1 });

    res.status(200).json({
      success: true,
      data: {
        inventory,
        userActivity,
        fineLedger,
        borrowHistory
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAdminDashboardStats,
  getAdminReportsData
};

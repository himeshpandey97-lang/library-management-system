const Borrow = require('../models/Borrow');
const Book = require('../models/Book');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendToUser, broadcast } = require('../services/socketService');
const { sendEmail } = require('../services/emailService');
const { calculateFine } = require('../utils/fineCalculator');

// Borrow a book (Student)
const borrowBook = async (req, res) => {
  const { bookId } = req.body;
  const userId = req.user._id;

  try {
    const user = await User.findById(userId);
    if (user.isSuspended) {
      return res.status(403).json({ success: false, message: 'Your account is suspended' });
    }

    // Check maximum borrow limit (5 books)
    const activeBorrows = await Borrow.countDocuments({
      userId,
      status: { $in: ['borrowed', 'return_requested'] }
    });

    if (activeBorrows >= 5) {
      return res.status(400).json({
        success: false,
        message: 'You have reached the maximum borrow limit of 5 books. Please return a book first.'
      });
    }

    // Check book availability
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({ success: false, message: 'No copies of this book are currently available' });
    }

    // Check if user already has an active borrow for this book
    const alreadyBorrowed = await Borrow.findOne({
      userId,
      bookId,
      status: { $in: ['borrowed', 'return_requested'] }
    });

    if (alreadyBorrowed) {
      return res.status(400).json({ success: false, message: 'You have already borrowed this book' });
    }

    // Create Borrow record
    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(borrowDate.getDate() + 14); // 14 days borrow period

    const borrow = await Borrow.create({
      bookId,
      userId,
      borrowDate,
      dueDate
    });

    // Update Book copies
    book.availableCopies -= 1;
    await book.save();

    // Increment user borrow count
    user.borrowCount += 1;
    await user.save();

    // Create internal Notification
    const notif = await Notification.create({
      userId,
      title: 'Book Borrowed Successfully',
      message: `You have borrowed "${book.title}". Please return it by ${dueDate.toDateString()} to avoid fines.`,
      type: 'success'
    });

    // Real-Time Socket.io Alert
    sendToUser(userId, 'notification', {
      title: notif.title,
      message: notif.message,
      type: 'success',
      createdAt: notif.createdAt
    });

    // Send email alert
    await sendEmail({
      to: user.email,
      subject: 'Book Issued successfully - Library Portal',
      text: `Hello ${user.name},\n\nThe book "${book.title}" by ${book.author} has been issued to you.\n\nBorrow Date: ${borrowDate.toLocaleDateString()}\nDue Date: ${dueDate.toLocaleDateString()}\n\nPlease remember to return the book within 14 days to avoid a late return fee of ₹50 per day.\n\nBest regards,\nLibrary Management System`
    });

    // Broadcast book availability change to all clients
    broadcast('inventory_update', { bookId: book._id, availableCopies: book.availableCopies });

    res.status(201).json({ success: true, message: 'Book borrowed successfully', borrow });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Request to return a book (Student)
const requestReturnBook = async (req, res) => {
  const { borrowId } = req.body;
  const userId = req.user._id;

  try {
    const borrow = await Borrow.findOne({ _id: borrowId, userId });
    if (!borrow) {
      return res.status(404).json({ success: false, message: 'Active borrow record not found' });
    }

    if (borrow.status !== 'borrowed') {
      return res.status(400).json({ success: false, message: 'Return has already been requested or processed' });
    }

    // Set status to return_requested
    borrow.status = 'return_requested';
    await borrow.save();

    // Notify librarian/admin through socket
    broadcast('return_requested', {
      borrowId: borrow._id,
      userName: req.user.name,
      userId: borrow.userId
    });

    res.status(200).json({
      success: true,
      message: 'Return request submitted successfully. Awaiting librarian approval.',
      borrow
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Approve return request (Admin/Librarian)
const approveReturnBook = async (req, res) => {
  const { borrowId } = req.body;

  try {
    const borrow = await Borrow.findById(borrowId).populate('bookId').populate('userId');
    if (!borrow) {
      return res.status(404).json({ success: false, message: 'Borrow record not found' });
    }

    if (borrow.status === 'returned') {
      return res.status(400).json({ success: false, message: 'Book is already returned' });
    }

    // Calculate final fine
    const finalFine = calculateFine(borrow);

    // Update borrow record
    borrow.returnDate = new Date();
    borrow.status = 'returned';
    borrow.fineAmount = finalFine;
    if (finalFine === 0) {
      borrow.finePaid = true;
    }
    await borrow.save();

    // Increment available book copies
    const book = await Book.findById(borrow.bookId._id);
    if (book) {
      book.availableCopies = Math.min(book.quantity, book.availableCopies + 1);
      await book.save();
      // Broadcast inventory updates
      broadcast('inventory_update', { bookId: book._id, availableCopies: book.availableCopies });
    }

    // Notify student
    const notif = await Notification.create({
      userId: borrow.userId._id,
      title: 'Book Return Approved',
      message: `Your return for "${borrow.bookId.title}" has been approved. Fine assessed: ₹${finalFine}.`,
      type: finalFine > 0 ? 'warning' : 'success'
    });

    sendToUser(borrow.userId._id, 'notification', {
      title: notif.title,
      message: notif.message,
      type: notif.type,
      createdAt: notif.createdAt
    });

    // Send email alert
    await sendEmail({
      to: borrow.userId.email,
      subject: 'Book Return Confirmed - Library Portal',
      text: `Hello ${borrow.userId.name},\n\nWe have received and confirmed the return of "${borrow.bookId.title}".\n\nReturn Date: ${borrow.returnDate.toLocaleDateString()}\nFine Assessed: ₹${finalFine}\n${finalFine > 0 ? 'Please log in to pay your pending fine.' : 'Thank you for returning on time!'}\n\nBest regards,\nLibrary Management System`
    });

    res.status(200).json({
      success: true,
      message: 'Book return approved successfully',
      borrow
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Pay outstanding fine (Student or Admin updating status)
const payFine = async (req, res) => {
  const { borrowId, paymentMethod, transactionId } = req.body;

  try {
    const borrow = await Borrow.findById(borrowId).populate('bookId').populate('userId');
    if (!borrow) {
      return res.status(404).json({ success: false, message: 'Borrow record not found' });
    }

    // Calculate fine if not returned yet
    if (borrow.status !== 'returned') {
      borrow.fineAmount = calculateFine(borrow);
    }

    borrow.finePaid = true;
    if (paymentMethod) borrow.paymentMethod = paymentMethod;
    if (transactionId) borrow.transactionId = transactionId;
    await borrow.save();

    const notif = await Notification.create({
      userId: borrow.userId._id,
      title: 'Fine Payment Confirmed',
      message: `Your fine payment of ₹${borrow.fineAmount} for "${borrow.bookId.title}" has been cleared.`,
      type: 'success'
    });

    sendToUser(borrow.userId._id, 'notification', {
      title: notif.title,
      message: notif.message,
      type: 'success',
      createdAt: notif.createdAt
    });

    // Send email alert with detailed transaction information
    await sendEmail({
      to: borrow.userId.email,
      subject: 'Fine Payment Cleared - Library Portal',
      text: `Hello ${borrow.userId.name},\n\nThis is to confirm that your fine payment of ₹${borrow.fineAmount} for the book "${borrow.bookId.title}" has been successfully received.\n\nTransaction Details:\n- Payment Method: ${paymentMethod ? paymentMethod.toUpperCase() : 'N/A'}\n- Transaction ID: ${transactionId || 'N/A'}\n- Date: ${new Date().toLocaleString()}\n\nYour account record is now clear.\n\nBest regards,\nLibrary Management System`
    });

    res.status(200).json({ success: true, message: 'Fine paid successfully', borrow });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get current borrowed books (Student)
const getBorrowedBooks = async (req, res) => {
  const userId = req.user._id;

  try {
    const borrows = await Borrow.find({
      userId,
      status: { $in: ['borrowed', 'return_requested'] }
    }).populate('bookId');

    // Dynamically update fine calculations on load
    const updatedBorrows = borrows.map(b => {
      const bObj = b.toObject();
      bObj.fineAmount = calculateFine(b);
      return bObj;
    });

    res.status(200).json({ success: true, borrows: updatedBorrows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all borrow history (Student)
const getBorrowHistory = async (req, res) => {
  const userId = req.user._id;

  try {
    const history = await Borrow.find({ userId }).populate('bookId').sort({ createdAt: -1 });

    const updatedHistory = history.map(b => {
      const bObj = b.toObject();
      bObj.fineAmount = calculateFine(b);
      return bObj;
    });

    res.status(200).json({ success: true, history: updatedHistory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all borrow requests & active loans (Admin/Librarian)
const getAdminBorrowRecords = async (req, res) => {
  try {
    const records = await Borrow.find()
      .populate('bookId', 'title author isbn')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    const updatedRecords = records.map(b => {
      const bObj = b.toObject();
      bObj.fineAmount = calculateFine(b);
      return bObj;
    });

    res.status(200).json({ success: true, records: updatedRecords });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  borrowBook,
  requestReturnBook,
  approveReturnBook,
  payFine,
  getBorrowedBooks,
  getBorrowHistory,
  getAdminBorrowRecords
};

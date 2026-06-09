const calculateFine = (borrowRecord) => {
  const dueDate = new Date(borrowRecord.dueDate);
  // Use returnDate if already returned, else use today's date
  const endDate = borrowRecord.status === 'returned' && borrowRecord.returnDate
    ? new Date(borrowRecord.returnDate)
    : new Date();

  if (endDate > dueDate) {
    const diffTime = Math.abs(endDate - dueDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays * 50; // ₹50 per day
  }

  return 0;
};

module.exports = { calculateFine };

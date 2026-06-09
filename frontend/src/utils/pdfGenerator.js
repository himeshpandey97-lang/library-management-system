import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Add headers and footers to a PDF page
const addPageDecoration = (doc, title, pageCount) => {
  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;

  // Header banner
  doc.setFillColor(99, 102, 241); // Slate Blue
  doc.rect(0, 0, pageWidth, 25, 'F');
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('ATHENA LIBRARY MANAGEMENT SYSTEM', 15, 16);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(new Date().toLocaleDateString(), pageWidth - 35, 15);

  // Footer
  doc.setFillColor(241, 245, 249);
  doc.rect(0, pageHeight - 15, pageWidth, 15, 'F');
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Report: ${title}`, 15, pageHeight - 5);
  doc.text(`Page ${pageCount}`, pageWidth - 25, pageHeight - 5);
};

// 1. Inventory Report
export const generateInventoryReport = (books) => {
  const doc = new jsPDF();
  addPageDecoration(doc, 'Book Inventory Report', 1);

  doc.setFontSize(16);
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Book Inventory Report', 15, 40);

  doc.setFontSize(10);
  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Titles: ${books.length}`, 15, 48);
  doc.text(`Total Volume: ${books.reduce((acc, b) => acc + b.quantity, 0)} books`, 60, 48);

  const tableData = books.map((book, idx) => [
    idx + 1,
    book.title,
    book.author,
    book.isbn,
    book.category,
    `${book.availableCopies}/${book.quantity}`,
    book.shelfLocation || 'N/A'
  ]);

  autoTable(doc, {
    startY: 55,
    head: [['#', 'Title', 'Author', 'ISBN', 'Category', 'Available', 'Shelf']],
    body: tableData,
    headStyles: { fillColor: [99, 102, 241], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { top: 30 }
  });

  doc.save('Library_Inventory_Report.pdf');
};

// 2. User Activity Report
export const generateUserActivityReport = (users) => {
  const doc = new jsPDF();
  addPageDecoration(doc, 'User Activity & Registration Audits', 1);

  doc.setFontSize(16);
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Student Activity Report', 15, 40);

  doc.setFontSize(10);
  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Registered Students: ${users.length}`, 15, 48);

  const tableData = users.map((u, idx) => [
    idx + 1,
    u.name,
    u.email,
    u.phone,
    u.activeCount,
    u.historyCount,
    u.isSuspended ? 'Suspended' : 'Active'
  ]);

  autoTable(doc, {
    startY: 55,
    head: [['#', 'Name', 'Email', 'Phone', 'Active Borrows', 'Total History', 'Status']],
    body: tableData,
    headStyles: { fillColor: [99, 102, 241], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { top: 30 }
  });

  doc.save('Library_User_Activity_Report.pdf');
};

// 3. Borrow History Report
export const generateBorrowHistoryReport = (records, userName = 'All Users') => {
  const doc = new jsPDF();
  addPageDecoration(doc, 'Borrow Audit Records', 1);

  doc.setFontSize(16);
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`Borrow History Audit - ${userName}`, 15, 40);

  doc.setFontSize(10);
  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Transactions: ${records.length}`, 15, 48);

  const tableData = records.map((r, idx) => [
    idx + 1,
    r.bookId?.title || 'Unknown Title',
    userName === 'All Users' ? (r.userId?.name || 'Deleted User') : r.bookId?.author,
    new Date(r.borrowDate).toLocaleDateString(),
    new Date(r.dueDate).toLocaleDateString(),
    r.returnDate ? new Date(r.returnDate).toLocaleDateString() : 'Issued',
    r.status.toUpperCase(),
    `INR ${r.fineAmount}`
  ]);

  autoTable(doc, {
    startY: 55,
    head: [['#', 'Book Title', userName === 'All Users' ? 'Student' : 'Author', 'Issue Date', 'Due Date', 'Return Date', 'Status', 'Fine']],
    body: tableData,
    headStyles: { fillColor: [99, 102, 241], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { top: 30 }
  });

  doc.save(`Borrow_History_${userName.replace(/\s+/g, '_')}.pdf`);
};

// 4. Fine History Ledger
export const generateFineLedgerReport = (fines) => {
  const doc = new jsPDF();
  addPageDecoration(doc, 'Outstanding Fine Audits', 1);

  doc.setFontSize(16);
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Library Fine Ledger', 15, 40);

  doc.setFontSize(10);
  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Fine Entries: ${fines.length}`, 15, 48);
  doc.text(`Total Fines Accumulated: INR ${fines.reduce((acc, f) => acc + f.fineAmount, 0)}`, 60, 48);

  const tableData = fines.map((f, idx) => [
    idx + 1,
    f.userId?.name || 'Unknown User',
    f.bookId?.title || 'Unknown Book',
    `INR ${f.fineAmount}`,
    f.finePaid ? 'Paid' : 'Unpaid',
    f.returnDate ? new Date(f.returnDate).toLocaleDateString() : 'N/A'
  ]);

  autoTable(doc, {
    startY: 55,
    head: [['#', 'Student', 'Book Title', 'Fine Amount', 'Payment Status', 'Return Date']],
    body: tableData,
    headStyles: { fillColor: [99, 102, 241], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { top: 30 }
  });

  doc.save('Library_Fine_Ledger_Report.pdf');
};

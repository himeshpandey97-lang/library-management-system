import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { generateBorrowHistoryReport } from '../utils/pdfGenerator';
import { Card, Table, Badge, Button } from 'react-bootstrap';
import { toast } from 'react-toastify';

const BorrowHistory = () => {
  const { user } = useContext(AuthContext);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBorrowHistory = async () => {
    try {
      const res = await api.get('/borrow/history');
      setHistory(res.data.history);
    } catch (err) {
      toast.error('Failed to load borrow logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrowHistory();
  }, []);

  const handleDownloadPDF = () => {
    if (history.length === 0) {
      toast.warning('No history to export!');
      return;
    }
    generateBorrowHistoryReport(history, user.name);
    toast.success('PDF report generated successfully!');
  };

  if (loading) {
    return (
      <div className="py-4">
        <span className="skeleton w-30 mb-3" style={{ height: '30px' }}></span>
        <span className="skeleton w-100 py-5"></span>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="font-display fw-bold m-0">Borrowing History</h3>
        <Button
          onClick={handleDownloadPDF}
          variant="outline-primary"
          className="rounded-pill px-4"
        >
          <i className="fa-solid fa-file-pdf me-2"></i>Download PDF Statement
        </Button>
      </div>

      <Card className="premium-card border-0 p-3 bg-body">
        <Card.Body className="p-2">
          {history.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="fa-solid fa-clock-rotate-left fa-3x mb-3 text-tertiary"></i>
              <h5>No borrow history yet</h5>
              <p className="small">Once you borrow and return books, they will be documented here.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover borderless className="align-middle">
                <thead>
                  <tr className="border-bottom small text-muted">
                    <th>Book Details</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Returned Date</th>
                    <th>Fines Accrued</th>
                    <th>Reading Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h._id} className="border-bottom-subtle">
                      <td>
                        <div className="fw-bold">{h.bookId?.title || 'Unknown Title'}</div>
                        <span className="text-secondary small">{h.bookId?.author}</span>
                      </td>
                      <td>{new Date(h.borrowDate).toLocaleDateString()}</td>
                      <td>{new Date(h.dueDate).toLocaleDateString()}</td>
                      <td>{h.returnDate ? new Date(h.returnDate).toLocaleDateString() : '-'}</td>
                      <td>
                        {h.fineAmount > 0 ? (
                          <span className="text-danger fw-bold">
                            ₹{h.fineAmount}
                            {h.finePaid ? (
                              <Badge bg="success-subtle" text="success" className="ms-2">Paid</Badge>
                            ) : (
                              <Badge bg="danger-subtle" text="danger" className="ms-2">Unpaid</Badge>
                            )}
                          </span>
                        ) : (
                          '₹0'
                        )}
                      </td>
                      <td>
                        <Badge bg={
                          h.status === 'returned' ? 'success' :
                          h.status === 'return_requested' ? 'info' : 'primary'
                        }>
                          {h.status === 'returned' ? 'Returned / Completed' :
                           h.status === 'return_requested' ? 'Return Pending' : 'Currently Reading'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default BorrowHistory;

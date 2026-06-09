import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Card, Table, Badge, Button, ProgressBar, Row, Col, Modal, Spinner } from 'react-bootstrap';

const BorrowedBooks = () => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  
  // Payment gateway states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBorrow, setSelectedBorrow] = useState(null);
  const [redirecting, setRedirecting] = useState(false);

  const navigate = useNavigate();

  const fetchBorrowedBooks = async () => {
    try {
      const res = await api.get('/borrow/current');
      setBorrows(res.data.borrows);
    } catch (err) {
      toast.error('Failed to load active borrowings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const paymentStatus = queryParams.get('payment');
    const paymentBorrowId = queryParams.get('borrowId');
    const paymentMethod = queryParams.get('method') || 'card';

    if (paymentStatus === 'success' && paymentBorrowId) {
      const clearFine = async () => {
        try {
          const transactionId = 'TXN-' + Math.random().toString(36).substring(2, 11).toUpperCase();
          await api.post('/borrow/pay-fine', { 
            borrowId: paymentBorrowId,
            paymentMethod,
            transactionId
          });
          toast.success('🎉 Fine cleared successfully! Thank you.');
          
          // Clear query params from address bar without reloading
          window.history.replaceState({}, document.title, window.location.pathname);
          
          fetchBorrowedBooks();
        } catch (err) {
          toast.error('Failed to complete fine clearance');
          fetchBorrowedBooks();
        }
      };
      clearFine();
    } else {
      fetchBorrowedBooks();
    }
  }, []);

  const handleReturnRequest = async (borrowId) => {
    setProcessingId(borrowId);
    try {
      await api.post('/borrow/return', { borrowId });
      toast.info('Return request submitted. Awaiting librarian confirmation.');
      fetchBorrowedBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit return request');
    } finally {
      setProcessingId(null);
    }
  };

  const handlePayFineClick = (borrowRecord) => {
    setSelectedBorrow({
      id: borrowRecord._id,
      title: borrowRecord.bookId?.title || 'Outstanding Fine',
      amount: borrowRecord.fineAmount
    });
    setShowPaymentModal(true);
  };

  const handleSelectPaymentMethod = (method) => {
    setRedirecting(true);
    setShowPaymentModal(false);
    
    // Simulate redirection delay for premium feel
    setTimeout(() => {
      setRedirecting(false);
      navigate(`/payment-gateway-site?borrowId=${selectedBorrow.id}&amount=${selectedBorrow.amount}&title=${encodeURIComponent(selectedBorrow.title)}&method=${method}`);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="py-4">
        <span className="skeleton skeleton-banner mb-3"></span>
        <span className="skeleton w-100 py-5"></span>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="font-display fw-bold m-0">My Borrowed Books</h3>
        {borrows.length > 0 && (
          <div className="btn-group bg-body border rounded-pill p-1 shadow-sm">
            <Button
              variant={viewMode === 'grid' ? 'primary' : 'light'}
              size="sm"
              className="rounded-pill px-3 py-1 fw-semibold border-0"
              onClick={() => setViewMode('grid')}
              style={{ fontSize: '0.8rem' }}
            >
              <i className="fa-solid fa-table-cells-large me-1.5"></i>Grid
            </Button>
            <Button
              variant={viewMode === 'table' ? 'primary' : 'light'}
              size="sm"
              className="rounded-pill px-3 py-1 fw-semibold border-0"
              onClick={() => setViewMode('table')}
              style={{ fontSize: '0.8rem' }}
            >
              <i className="fa-solid fa-list me-1.5"></i>Table
            </Button>
          </div>
        )}
      </div>

      {borrows.length === 0 ? (
        <Card className="premium-card border-0 p-5 bg-body text-center">
          <div className="text-center py-5 text-muted">
            <i className="fa-solid fa-folder-open fa-3x mb-3 text-tertiary"></i>
            <h5>No active borrowings</h5>
            <p className="small">You do not have any books in your possession currently.</p>
          </div>
        </Card>
      ) : viewMode === 'grid' ? (
        // Grid View Layout
        <Row xs={1} sm={2} md={3} lg={4} className="g-4">
          {borrows.map((b) => {
            const coverUrl = b.bookId?.coverImage
              ? `http://localhost:5000${b.bookId.coverImage}`
              : 'https://placehold.co/400x600?text=No+Cover';

            const dueDate = new Date(b.dueDate);
            const today = new Date();
            const diffTime = dueDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            const isOverdue = today > dueDate;
            const progressVal = Math.max(0, Math.min(100, ((14 - diffDays) / 14) * 100));

            return (
              <Col key={b._id}>
                <Card className="premium-card border-0 h-100 d-flex flex-column p-3 bg-body shadow-sm">
                  {/* Book Cover */}
                  <div
                    className="rounded-3 mb-3 overflow-hidden position-relative bg-body-tertiary d-flex align-items-center justify-content-center"
                    style={{ height: '260px', boxShadow: 'inset 0 0 10px rgba(0,0,0,0.05)' }}
                  >
                    <img
                      src={coverUrl}
                      alt="cover"
                      className="w-100 h-100 object-fit-cover"
                      onError={(e) => { e.target.src = 'https://placehold.co/400x600?text=No+Cover'; }}
                    />
                    <Badge
                      bg={
                        b.status === 'return_requested' ? 'info' :
                        isOverdue ? 'danger' : 'primary'
                      }
                      className="position-absolute top-2 start-2 px-2.5 py-1.5 shadow-sm"
                    >
                      {b.status === 'return_requested' ? 'Return Pending' :
                       isOverdue ? 'Overdue' : 'Currently Reading'}
                    </Badge>
                  </div>

                  {/* Info details */}
                  <Card.Body className="p-0 d-flex flex-column flex-grow-1">
                    <span className="text-primary small fw-bold mb-1" style={{ fontSize: '0.75rem' }}>{b.bookId?.category}</span>
                    <h6 className="fw-bold mb-1 text-truncate" title={b.bookId?.title}>{b.bookId?.title}</h6>
                    <p className="text-secondary small mb-3 text-truncate">{b.bookId?.author}</p>

                    <div className="small text-muted mb-3 bg-body-tertiary p-2.5 rounded-3">
                      <div className="d-flex justify-content-between mb-1">
                        <span>Issued:</span>
                        <span className="fw-semibold text-body">{new Date(b.borrowDate).toLocaleDateString()}</span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>Due Date:</span>
                        <span className={`fw-semibold ${isOverdue ? 'text-danger fw-bold' : 'text-body'}`}>
                          {dueDate.toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Remaining Days Progress bar */}
                    {!isOverdue && b.status === 'borrowed' && (
                      <div className="mb-3">
                        <ProgressBar
                          now={progressVal}
                          variant={diffDays < 3 ? 'warning' : 'primary'}
                          style={{ height: '5px' }}
                        />
                        <div className="d-flex justify-content-between mt-1.5 text-muted" style={{ fontSize: '0.7rem' }}>
                          <span>{diffDays} days left</span>
                          <span>{progressVal.toFixed(0)}% elapsed</span>
                        </div>
                      </div>
                    )}

                    {/* Fine Assessments & Actions */}
                    <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                      <div>
                        <span className="small text-muted d-block" style={{ fontSize: '0.7rem' }}>Fine Assessed</span>
                        <span className={`fw-bold ${b.fineAmount > 0 ? 'text-danger' : 'text-success'}`} style={{ fontSize: '1.05rem' }}>
                          ₹{b.fineAmount}
                        </span>
                        {b.fineAmount > 0 && !b.finePaid && (
                          <Badge bg="danger-subtle" text="danger" className="ms-1.5" style={{ fontSize: '0.65rem' }}>Unpaid</Badge>
                        )}
                      </div>

                      <div className="d-flex gap-1.5">
                        {b.fineAmount > 0 && !b.finePaid && (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            className="rounded-pill px-2.5 py-1"
                            disabled={processingId === b._id}
                            onClick={() => handlePayFineClick(b)}
                            style={{ fontSize: '0.75rem' }}
                          >
                            Pay Fine
                          </Button>
                        )}

                        {b.status === 'borrowed' && (
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="rounded-pill px-3 py-1"
                            disabled={processingId === b._id}
                            onClick={() => handleReturnRequest(b._id)}
                            style={{ fontSize: '0.75rem' }}
                          >
                            {processingId === b._id ? '...' : 'Return'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      ) : (
        // Table View Layout
        <Card className="premium-card border-0 p-3 bg-body shadow-sm">
          <Card.Body className="p-2">
            <div className="table-responsive">
              <Table hover borderless className="align-middle">
                <thead>
                  <tr className="border-bottom small text-muted">
                    <th>Cover</th>
                    <th>Book Details</th>
                    <th>Borrow Date</th>
                    <th>Due Date</th>
                    <th>Reading Status</th>
                    <th>Fines Assessed</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {borrows.map((b) => {
                    const coverUrl = b.bookId?.coverImage
                      ? `http://localhost:5000${b.bookId.coverImage}`
                      : 'https://placehold.co/400x600?text=No+Cover';

                    const dueDate = new Date(b.dueDate);
                    const today = new Date();
                    const diffTime = dueDate - today;
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    
                    const isOverdue = today > dueDate;
                    const progressVal = Math.max(0, Math.min(100, ((14 - diffDays) / 14) * 100));

                    return (
                      <tr key={b._id} className="border-bottom-subtle">
                        <td style={{ width: '60px' }}>
                          <img
                            src={coverUrl}
                            alt="cover"
                            className="rounded"
                            style={{ width: '40px', height: '60px', objectFit: 'cover' }}
                            onError={(e) => { e.target.src = 'https://placehold.co/400x600?text=No+Cover'; }}
                          />
                        </td>
                        <td>
                          <div className="fw-bold">{b.bookId?.title}</div>
                          <span className="text-secondary small">{b.bookId?.author}</span>
                        </td>
                        <td>{new Date(b.borrowDate).toLocaleDateString()}</td>
                        <td>
                          <div className={isOverdue ? 'text-danger fw-bold' : ''}>
                            {dueDate.toLocaleDateString()}
                          </div>
                          {!isOverdue && b.status === 'borrowed' && (
                            <div style={{ width: '100px' }} className="mt-1">
                              <ProgressBar
                                now={progressVal}
                                variant={diffDays < 3 ? 'warning' : 'primary'}
                                style={{ height: '4px' }}
                              />
                              <span className="text-muted" style={{ fontSize: '0.65rem' }}>
                                {diffDays} days left
                              </span>
                            </div>
                          )}
                        </td>
                        <td>
                          <Badge bg={
                            b.status === 'return_requested' ? 'info' :
                            isOverdue ? 'danger' : 'primary'
                          }>
                            {b.status === 'return_requested' ? 'Return Pending' :
                             isOverdue ? 'Overdue' : 'Currently Reading'}
                          </Badge>
                        </td>
                        <td className={b.fineAmount > 0 ? 'text-danger fw-bold' : ''}>
                          ₹{b.fineAmount}
                          {b.fineAmount > 0 && !b.finePaid && (
                            <Badge bg="danger-subtle" text="danger" className="ms-2">Unpaid</Badge>
                          )}
                        </td>
                        <td className="text-end">
                          <div className="d-flex gap-2 justify-content-end">
                            {b.fineAmount > 0 && !b.finePaid && (
                              <Button
                                variant="outline-danger"
                                size="sm"
                                className="rounded-pill"
                                disabled={processingId === b._id}
                                onClick={() => handlePayFineClick(b)}
                              >
                                Clear Fine
                              </Button>
                            )}

                            {b.status === 'borrowed' && (
                              <Button
                                variant="outline-primary"
                                size="sm"
                                className="rounded-pill px-3"
                                disabled={processingId === b._id}
                                onClick={() => handleReturnRequest(b._id)}
                              >
                                {processingId === b._id ? '...' : 'Return'}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Redirection Overlay */}
      {redirecting && (
        <div 
          className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-dark bg-opacity-75"
          style={{ zIndex: 1060 }}
        >
          <Spinner animation="border" variant="primary" style={{ width: '3.5rem', height: '3.5rem' }} className="mb-3" />
          <h5 className="text-white fw-bold">Connecting to Secure Payment Gateway...</h5>
          <p className="text-white-50 small">Please do not close this window</p>
        </div>
      )}

      {/* Payment Selection Modal */}
      <Modal 
        show={showPaymentModal} 
        onHide={() => setShowPaymentModal(false)}
        centered
        dialogClassName="modal-payment-methods"
      >
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold font-display">Pay Outstanding Fine</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-2">
          {selectedBorrow && (
            <>
              <div className="bg-light p-3 rounded-3 mb-4">
                <div className="small text-muted mb-0.5">Book Title:</div>
                <div className="fw-bold text-dark mb-2">{selectedBorrow.title}</div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="small text-muted">Amount to Pay:</span>
                  <span className="fs-5 fw-extrabold text-primary">₹{selectedBorrow.amount}</span>
                </div>
              </div>

              <h6 className="fw-bold text-secondary mb-3">Choose Payment Method</h6>
              <div className="d-flex flex-column gap-2">
                {[
                  { id: 'card', name: 'Credit / Debit Card', icon: 'fa-credit-card', color: '#3b82f6', desc: 'Pay using Visa, MasterCard, or RuPay' },
                  { id: 'upi', name: 'UPI (GPay / PhonePe / Paytm)', icon: 'fa-mobile-screen-button', color: '#10b981', desc: 'Scan QR code or use UPI ID' },
                  { id: 'netbanking', name: 'Net Banking', icon: 'fa-building-columns', color: '#f59e0b', desc: 'Direct transfer from major banks' },
                  { id: 'wallet', name: 'Digital Wallets', icon: 'fa-wallet', color: '#ec4899', desc: 'Paytm, PhonePe, or Amazon Pay' }
                ].map((method) => (
                  <div
                    key={method.id}
                    className="p-3 border rounded-3 d-flex align-items-center justify-content-between cursor-pointer hover-shadow"
                    onClick={() => handleSelectPaymentMethod(method.id)}
                    style={{ 
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div 
                        className="rounded-circle p-2.5 d-flex align-items-center justify-content-center text-white"
                        style={{ backgroundColor: method.color }}
                      >
                        <i className={`fa-solid ${method.icon} fa-sm`}></i>
                      </div>
                      <div className="text-start">
                        <div className="fw-bold text-dark" style={{ fontSize: '0.9rem' }}>{method.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{method.desc}</div>
                      </div>
                    </div>
                    <i className="fa-solid fa-chevron-right text-muted"></i>
                  </div>
                ))}
              </div>
            </>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default BorrowedBooks;

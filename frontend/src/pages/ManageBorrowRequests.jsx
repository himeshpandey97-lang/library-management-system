import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Card, Table, Badge, Button, Tabs, Tab, Spinner } from 'react-bootstrap';

const ManageBorrowRequests = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchBorrowRecords = async () => {
    try {
      const res = await api.get('/borrow/admin/records');
      setRecords(res.data.records);
    } catch (err) {
      toast.error('Failed to load borrow transaction records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrowRecords();
  }, []);

  const handleApproveReturn = async (borrowId) => {
    setProcessingId(borrowId);
    try {
      await api.post('/borrow/approve-return', { borrowId });
      toast.success('Return request approved successfully!');
      fetchBorrowRecords();
      // Dispatch custom event to trigger socket metrics update
      window.dispatchEvent(new CustomEvent('admin_refresh_data'));
    } catch (err) {
      toast.error('Failed to approve book return');
    } finally {
      setProcessingId(null);
    }
  };

  const handleClearFine = async (borrowId) => {
    if (!window.confirm('Mark this fine as paid?')) return;
    setProcessingId(borrowId);
    try {
      await api.post('/borrow/pay-fine', { borrowId });
      toast.success('Payment tracking updated successfully.');
      fetchBorrowRecords();
      window.dispatchEvent(new CustomEvent('admin_refresh_data'));
    } catch (err) {
      toast.error('Failed to update fine payment');
    } finally {
      setProcessingId(null);
    }
  };

  const returnRequests = records.filter((r) => r.status === 'return_requested');
  const activeLoans = records.filter((r) => r.status === 'borrowed');
  const unpaidFines = records.filter((r) => r.fineAmount > 0 && !r.finePaid);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" color="primary" />
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-display fw-bold mb-4">Manage Loans & Returns</h3>

      <Tabs defaultActiveKey="returns" id="borrow-requests-tabs" className="mb-4" fill>
        {/* Tab 1: Return Requests */}
        <Tab
          eventKey="returns"
          title={
            <span>
              Return Requests{' '}
              {returnRequests.length > 0 && (
                <Badge bg="danger" pill className="ms-1">{returnRequests.length}</Badge>
              )}
            </span>
          }
        >
          <Card className="premium-card border-0 p-3 bg-body">
            <Card.Body className="p-2">
              {returnRequests.length === 0 ? (
                <div className="text-center py-5 text-muted">No pending return requests.</div>
              ) : (
                <div className="table-responsive">
                  <Table hover borderless className="align-middle">
                    <thead>
                      <tr className="border-bottom small text-muted">
                        <th>Student</th>
                        <th>Book Details</th>
                        <th>Borrow Date</th>
                        <th>Due Date</th>
                        <th>Fines Assessed</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {returnRequests.map((r) => (
                        <tr key={r._id} className="border-bottom-subtle">
                          <td>
                            <div className="fw-bold">{r.userId?.name}</div>
                            <span className="text-secondary small">{r.userId?.email}</span>
                          </td>
                          <td>
                            <div className="fw-bold">{r.bookId?.title}</div>
                            <span className="text-secondary small">ISBN: {r.bookId?.isbn}</span>
                          </td>
                          <td>{new Date(r.borrowDate).toLocaleDateString()}</td>
                          <td>{new Date(r.dueDate).toLocaleDateString()}</td>
                          <td className={r.fineAmount > 0 ? 'text-danger fw-bold' : ''}>
                            ₹{r.fineAmount}
                          </td>
                          <td className="text-end">
                            <Button
                              variant="success"
                              size="sm"
                              className="rounded-pill px-3"
                              disabled={processingId === r._id}
                              onClick={() => handleApproveReturn(r._id)}
                            >
                              {processingId === r._id ? 'Approve...' : 'Confirm Return'}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>

        {/* Tab 2: Active Outstanding Loans */}
        <Tab eventKey="active" title={`Active Loans (${activeLoans.length})`}>
          <Card className="premium-card border-0 p-3 bg-body">
            <Card.Body className="p-2">
              {activeLoans.length === 0 ? (
                <div className="text-center py-5 text-muted">No books currently checked out.</div>
              ) : (
                <div className="table-responsive">
                  <Table hover borderless className="align-middle">
                    <thead>
                      <tr className="border-bottom small text-muted">
                        <th>Student</th>
                        <th>Book Details</th>
                        <th>Borrow Date</th>
                        <th>Due Date</th>
                        <th>Fines Due</th>
                        <th>Reading Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeLoans.map((r) => {
                        const isOverdue = new Date() > new Date(r.dueDate);
                        return (
                          <tr key={r._id} className="border-bottom-subtle">
                            <td>
                              <div className="fw-bold">{r.userId?.name}</div>
                              <span className="text-secondary small">{r.userId?.email}</span>
                            </td>
                            <td>
                              <div className="fw-bold">{r.bookId?.title}</div>
                              <span className="text-secondary small">ISBN: {r.bookId?.isbn}</span>
                            </td>
                            <td>{new Date(r.borrowDate).toLocaleDateString()}</td>
                            <td className={isOverdue ? 'text-danger fw-bold' : ''}>
                              {new Date(r.dueDate).toLocaleDateString()}
                            </td>
                            <td className={r.fineAmount > 0 ? 'text-danger fw-bold' : ''}>
                              ₹{r.fineAmount}
                            </td>
                            <td>
                              <Badge bg={isOverdue ? 'danger' : 'primary'}>
                                {isOverdue ? 'Overdue' : 'Currently Reading'}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
 
        {/* Tab 3: Fine Collection Ledger */}
        <Tab
          eventKey="fines"
          title={
            <span>
              Unpaid Fines{' '}
              {unpaidFines.length > 0 && (
                <Badge bg="warning" pill className="ms-1">{unpaidFines.length}</Badge>
              )}
            </span>
          }
        >
          <Card className="premium-card border-0 p-3 bg-body">
            <Card.Body className="p-2">
              {unpaidFines.length === 0 ? (
                <div className="text-center py-5 text-muted">All fine balances are settled!</div>
              ) : (
                <div className="table-responsive">
                  <Table hover borderless className="align-middle">
                    <thead>
                      <tr className="border-bottom small text-muted">
                        <th>Student</th>
                        <th>Book Title</th>
                        <th>Fine Amount</th>
                        <th>Reading Status</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {unpaidFines.map((r) => (
                        <tr key={r._id} className="border-bottom-subtle">
                          <td>
                            <div className="fw-bold">{r.userId?.name}</div>
                            <span className="text-secondary small">{r.userId?.email}</span>
                          </td>
                          <td>{r.bookId?.title}</td>
                          <td className="text-danger fw-bold">₹{r.fineAmount}</td>
                          <td>
                            <Badge bg={
                              r.status === 'returned' ? 'success' :
                              r.status === 'return_requested' ? 'info' : 'primary'
                            }>
                              {r.status === 'returned' ? 'Returned' :
                               r.status === 'return_requested' ? 'Return Pending' : 'Currently Reading'}
                            </Badge>
                          </td>
                          <td className="text-end">
                            <Button
                              variant="outline-success"
                              size="sm"
                              className="rounded-pill px-3"
                              disabled={processingId === r._id}
                              onClick={() => handleClearFine(r._id)}
                            >
                              {processingId === r._id ? 'Clearing...' : 'Mark Paid'}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
};

export default ManageBorrowRequests;

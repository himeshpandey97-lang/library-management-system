import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Card, Table, Badge, Button, Modal, ListGroup, Spinner } from 'react-bootstrap';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states for user borrow audits
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userHistory, setUserHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      // Filter out admins from view
      setUsers(res.data.users.filter((u) => u.role !== 'admin'));
    } catch (err) {
      toast.error('Failed to load user accounts database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleSuspend = async (userId) => {
    try {
      const res = await api.put(`/users/${userId}/suspend`);
      toast.success(res.data.message);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle user status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to permanently delete this user? This cannot be undone.')) return;
    try {
      await api.delete(`/users/${userId}`);
      toast.success('User account deleted successfully');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleOpenHistoryModal = async (userObj) => {
    setSelectedUser(userObj);
    setShowHistoryModal(true);
    setHistoryLoading(true);
    try {
      // Fetch full borrow history matching selected student
      const res = await api.get('/borrow/admin/records');
      const filtered = res.data.records.filter((rec) => rec.userId?._id === userObj._id);
      setUserHistory(filtered);
    } catch (err) {
      toast.error('Failed to load user borrow records');
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div>
      <h3 className="font-display fw-bold mb-4">Manage Student Members</h3>

      <Card className="premium-card border-0 p-3 bg-body">
        <Card.Body className="p-2">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" color="primary" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-5 text-muted">No student accounts registered yet.</div>
          ) : (
            <div className="table-responsive">
              <Table hover borderless className="align-middle">
                <thead>
                  <tr className="border-bottom small text-muted">
                    <th>Student Name</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Life-time Borrows</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((student) => (
                    <tr key={student._id} className="border-bottom-subtle">
                      <td>
                        <div className="fw-bold">{student.name}</div>
                        <span className="text-muted small">Registered: {new Date(student.createdAt).toLocaleDateString()}</span>
                      </td>
                      <td>{student.email}</td>
                      <td>{student.phone}</td>
                      <td>
                        <Badge bg={student.isSuspended ? 'danger' : 'success'}>
                          {student.isSuspended ? 'Suspended' : 'Active'}
                        </Badge>
                      </td>
                      <td>{student.borrowCount} books</td>
                      <td className="text-end">
                        <div className="d-flex gap-2 justify-content-end">
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            className="rounded-pill"
                            onClick={() => handleOpenHistoryModal(student)}
                          >
                            Audit Logs
                          </Button>
                          <Button
                            variant={student.isSuspended ? 'outline-success' : 'outline-warning'}
                            size="sm"
                            className="rounded-pill"
                            onClick={() => handleToggleSuspend(student._id)}
                          >
                            {student.isSuspended ? 'Unsuspend' : 'Suspend'}
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            className="rounded-pill"
                            onClick={() => handleDeleteUser(student._id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* User history audit modal */}
      <Modal show={showHistoryModal} onHide={() => setShowHistoryModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title className="font-display fw-bold">
            Borrow Logs: {selectedUser?.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '450px', overflowY: 'auto' }} className="px-4">
          {historyLoading ? (
            <div className="text-center py-4">
              <Spinner animation="border" />
            </div>
          ) : userHistory.length === 0 ? (
            <div className="text-center py-4 text-muted">No transaction logs available for this student.</div>
          ) : (
            <ListGroup variant="flush">
              {userHistory.map((rec) => (
                <ListGroup.Item key={rec._id} className="py-3 px-2 border-bottom-subtle bg-transparent">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="fw-bold m-0 text-primary">{rec.bookId?.title || 'Unknown Title'}</h6>
                      <span className="small text-secondary d-block mt-0.5">ISBN: {rec.bookId?.isbn}</span>
                      <div className="small text-muted mt-1">
                        Borrowed: <strong>{new Date(rec.borrowDate).toLocaleDateString()}</strong> 
                        {rec.returnDate && (
                          <> | Returned: <strong>{new Date(rec.returnDate).toLocaleDateString()}</strong></>
                        )}
                      </div>
                    </div>
                    <div className="text-end">
                      <Badge bg={
                        rec.status === 'returned' ? 'success' :
                        rec.status === 'return_requested' ? 'info' : 'primary'
                      } className="mb-2">
                        {rec.status.toUpperCase()}
                      </Badge>
                      {rec.fineAmount > 0 && (
                        <div className="small text-danger fw-bold">
                          Fine: ₹{rec.fineAmount} ({rec.finePaid ? 'Paid' : 'Unpaid'})
                        </div>
                      )}
                    </div>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" className="rounded-pill px-4" onClick={() => setShowHistoryModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ManageUsers;

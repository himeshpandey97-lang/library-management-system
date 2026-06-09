import React, { useContext, useEffect } from 'react';
import { SocketContext } from '../context/SocketContext';
import { Card, Button, ListGroup, Badge } from 'react-bootstrap';

const StudentNotifications = () => {
  const { notifications, unreadCount, fetchNotifications, markAsRead, markAllRead } = useContext(SocketContext);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const getAlertIcon = (type) => {
    switch (type) {
      case 'success':
        return <i className="fa-solid fa-circle-check text-success fa-lg me-3"></i>;
      case 'warning':
        return <i className="fa-solid fa-triangle-exclamation text-warning fa-lg me-3"></i>;
      default:
        return <i className="fa-solid fa-circle-info text-info fa-lg me-3"></i>;
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="font-display fw-bold m-0">
          Notifications{' '}
          {unreadCount > 0 && (
            <Badge bg="danger" pill className="ms-2 fs-6">
              {unreadCount} new
            </Badge>
          )}
        </h3>
        {unreadCount > 0 && (
          <Button
            onClick={markAllRead}
            variant="outline-primary"
            className="rounded-pill px-4"
          >
            <i className="fa-solid fa-check-double me-2"></i>Mark All Read
          </Button>
        )}
      </div>

      <Card className="premium-card border-0 p-3 bg-body">
        <Card.Body className="p-2">
          {notifications.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="fa-solid fa-bell-slash fa-3x mb-3 text-tertiary"></i>
              <h5>No notifications</h5>
              <p className="small">You are all caught up! Real-time alerts will appear here.</p>
            </div>
          ) : (
            <ListGroup variant="flush">
              {notifications.map((notif) => (
                <ListGroup.Item
                  key={notif._id}
                  className={`py-3 px-2 border-bottom-subtle d-flex align-items-start justify-content-between bg-transparent ${
                    !notif.read ? 'fw-medium' : ''
                  }`}
                  style={{ transition: 'background-color 0.2s' }}
                >
                  <div className="d-flex align-items-start">
                    {getAlertIcon(notif.type)}
                    <div>
                      <div className="d-flex align-items-center gap-2">
                        <h6 className="m-0 text-primary">{notif.title}</h6>
                        {!notif.read && <Badge bg="primary" style={{ fontSize: '0.6rem' }}>NEW</Badge>}
                      </div>
                      <p className="text-muted small mt-1 mb-0">{notif.message}</p>
                      <span className="text-secondary" style={{ fontSize: '0.7rem' }}>
                        {new Date(notif.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {!notif.read && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => markAsRead(notif._id)}
                      className="p-0 text-decoration-none small"
                    >
                      Mark read
                    </Button>
                  )}
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default StudentNotifications;

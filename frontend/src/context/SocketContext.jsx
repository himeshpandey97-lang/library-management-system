import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import io from 'socket.io-client';
import { toast } from 'react-toastify';
import { AuthContext } from './AuthContext';
import api from '../services/api';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch all user notifications from DB
  const fetchNotifications = useCallback(async () => {
    if (!user || user.role !== 'student') return;
    try {
      const res = await api.get('/users/notifications');
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.notifications.filter(n => !n.read).length);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  }, [user]);

  // Mark a single notification as read
  const markAsRead = async (notifId) => {
    try {
      await api.put(`/users/notifications/${notifId}/read`);
      setNotifications(prev =>
        prev.map(n => (n._id === notifId ? { ...n, read: true } : n))
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  // Mark all notifications as read
  const markAllRead = async () => {
    try {
      await api.put('/users/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    // Connect to Socket server
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Register user ID
    newSocket.emit('register', user.id);

    // Initial notifications fetch
    fetchNotifications();

    // Listen for real-time notifications
    newSocket.on('notification', (data) => {
      // Display visual toast alert
      if (data.type === 'success') {
        toast.success(data.message, { title: data.title });
      } else if (data.type === 'warning') {
        toast.warning(data.message, { title: data.title });
      } else {
        toast.info(data.message, { title: data.title });
      }

      // Sync notification state from DB
      fetchNotifications();
    });

    // Listen for general updates (inventory, return approvals, etc.)
    newSocket.on('inventory_update', () => {
      // Custom event for real-time page listings update
      const event = new CustomEvent('inventory_changed');
      window.dispatchEvent(event);
    });

    newSocket.on('return_requested', (data) => {
      if (user.role === 'admin' || user.role === 'librarian') {
        toast.info(`Return requested by student: ${data.userName}`);
        // Dispatch event to refresh admin dashboards
        window.dispatchEvent(new CustomEvent('admin_refresh_data'));
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user, fetchNotifications]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        unreadCount,
        fetchNotifications,
        markAsRead,
        markAllRead
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

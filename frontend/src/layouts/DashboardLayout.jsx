import React, { useContext, useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { SocketContext } from '../context/SocketContext';
import { Navbar, Nav, NavDropdown, Badge, Button, Offcanvas } from 'react-bootstrap';

const DashboardLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { notifications, unreadCount, markAsRead, markAllRead } = useContext(SocketContext);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => setShowMobileSidebar(!showMobileSidebar);

  // Define Navigation links based on user role
  const navLinks = user?.role === 'student' ? [
    { to: '/student/dashboard', icon: 'fa-gauge', label: 'Dashboard' },
    { to: '/student/browse', icon: 'fa-book-open', label: 'Browse Books' },
    { to: '/student/borrowed', icon: 'fa-bookmark', label: 'Borrowed Books' },
    { to: '/student/history', icon: 'fa-clock-rotate-left', label: 'Borrow History' },
    { to: '/student/notifications', icon: 'fa-bell', label: 'Notifications', badge: unreadCount },
    { to: '/student/profile', icon: 'fa-user-gear', label: 'My Profile' }
  ] : [
    { to: '/admin/dashboard', icon: 'fa-chart-pie', label: 'Dashboard Analytics' },
    { to: '/admin/books', icon: 'fa-book-medical', label: 'Manage Books' },
    { to: '/admin/users', icon: 'fa-users', label: 'Manage Users' },
    { to: '/admin/borrow-requests', icon: 'fa-hand-holding-hand', label: 'Borrow Requests' },
    { to: '/admin/reports', icon: 'fa-file-invoice-dollar', label: 'Reports Module' }
  ];

  const renderNavLinks = () => (
    <Nav className="flex-column mt-3 w-100 px-2">
      {navLinks.map((link, idx) => (
        <NavLink
          key={idx}
          to={link.to}
          onClick={() => setShowMobileSidebar(false)}
          className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
        >
          <i className={`fa-solid ${link.icon} me-3`}></i>
          <span>{link.label}</span>
          {link.badge > 0 && (
            <Badge bg="danger" pill className="ms-auto">
              {link.badge}
            </Badge>
          )}
        </NavLink>
      ))}
      <hr className="text-secondary mx-3" />
      <Button
        variant="link"
        onClick={handleLogout}
        className="sidebar-nav-link text-danger border-0 text-start w-100 mx-0 ps-4 bg-transparent"
        style={{ textDecoration: 'none' }}
      >
        <i className="fa-solid fa-right-from-bracket me-3"></i>
        <span>Logout</span>
      </Button>
    </Nav>
  );

  return (
    <div className="d-flex min-vh-100 bg-body-tertiary">
      {/* Desktop Sidebar (visible on Large screens and above) */}
      <div className="sidebar-container d-none d-lg-flex flex-column align-items-center py-4 bg-body border-end">
        <div className="d-flex align-items-center mb-4 px-3">
          <i className="fa-solid fa-graduation-cap text-primary fa-2x me-2"></i>
          <h4 className="m-0 text-primary font-display fw-bold">Athena LMS</h4>
        </div>
        {renderNavLinks()}
      </div>

      {/* Mobile Offcanvas Sidebar */}
      <Offcanvas
        show={showMobileSidebar}
        onHide={() => setShowMobileSidebar(false)}
        className="bg-body"
        style={{ width: 'var(--sidebar-width)' }}
      >
        <Offcanvas.Header closeButton className="border-bottom">
          <Offcanvas.Title className="d-flex align-items-center">
            <i className="fa-solid fa-graduation-cap text-primary fa-lg me-2"></i>
            <span className="text-primary font-display fw-bold">Athena LMS</span>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-0 pt-3">
          {renderNavLinks()}
        </Offcanvas.Body>
      </Offcanvas>

      {/* Main Container */}
      <div className="main-wrapper flex-grow-1 d-flex flex-column">
        {/* Top Navbar */}
        <Navbar expand="lg" className="bg-body border-bottom px-3 py-2 sticky-top">
          <div className="d-flex w-100 justify-content-between align-items-center">
            {/* Left elements: Menu toggle button for mobile */}
            <div className="d-flex align-items-center">
              <Button
                variant="outline-secondary"
                onClick={toggleSidebar}
                className="d-lg-none me-3 border-0 bg-transparent"
              >
                <i className="fa-solid fa-bars fs-5"></i>
              </Button>
              <h5 className="m-0 font-display d-none d-sm-block text-secondary">
                Welcome back, {user?.name}
              </h5>
            </div>

            {/* Right elements: theme toggler, notification bell, user avatar dropdown */}
            <div className="d-flex align-items-center gap-3">
              {/* Theme Toggle Button */}
              <Button
                variant="outline-secondary"
                onClick={toggleTheme}
                className="rounded-circle p-2 border-0 bg-transparent"
                title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
              >
                {theme === 'light' ? (
                  <i className="fa-solid fa-moon text-secondary fs-5"></i>
                ) : (
                  <i className="fa-solid fa-sun text-warning fs-5"></i>
                )}
              </Button>

              {/* Student Notification Dropdown */}
              {user?.role === 'student' && (
                <NavDropdown
                  title={
                    <div className="position-relative d-inline-block p-1">
                      <i className="fa-solid fa-bell fs-5 text-secondary"></i>
                      {unreadCount > 0 && (
                        <Badge
                          bg="danger"
                          pill
                          className="position-absolute top-0 start-50 translate-middle-y"
                          style={{ fontSize: '0.65rem' }}
                        >
                          {unreadCount}
                        </Badge>
                      )}
                    </div>
                  }
                  id="notifications-dropdown"
                  align="end"
                  className="no-caret"
                >
                  <div className="p-2 border-bottom d-flex justify-content-between align-items-center" style={{ width: '300px' }}>
                    <span className="fw-semibold">Notifications</span>
                    {unreadCount > 0 && (
                      <Button variant="link" size="sm" onClick={markAllRead} className="p-0 text-decoration-none">
                        Mark all read
                      </Button>
                    )}
                  </div>
                  <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div className="text-center py-3 text-muted">No notifications</div>
                    ) : (
                      notifications.slice(0, 5).map((notif) => (
                        <NavDropdown.Item
                          key={notif._id}
                          className={`p-3 border-bottom text-wrap ${!notif.read ? 'bg-body-secondary fw-medium' : ''}`}
                          onClick={() => {
                            if (!notif.read) markAsRead(notif._id);
                            navigate('/student/notifications');
                          }}
                        >
                          <div className="d-flex justify-content-between small">
                            <span className="text-primary">{notif.title}</span>
                            <span className="text-muted" style={{ fontSize: '0.7rem' }}>
                              {new Date(notif.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="small text-muted mt-1">{notif.message}</div>
                        </NavDropdown.Item>
                      ))
                    )}
                  </div>
                  <div className="text-center py-2">
                    <Link to="/student/notifications" className="small text-decoration-none">
                      View all notifications
                    </Link>
                  </div>
                </NavDropdown>
              )}

              {/* User Dropdown */}
              <NavDropdown
                title={
                  <div className="d-inline-flex align-items-center">
                    <div
                      className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold me-2"
                      style={{ width: '32px', height: '32px', fontSize: '0.9rem' }}
                    >
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="fw-medium text-secondary d-none d-md-inline">
                      {user?.name}
                    </span>
                  </div>
                }
                id="user-profile-dropdown"
                align="end"
              >
                <div className="px-3 py-2 border-bottom">
                  <div className="fw-semibold text-truncate">{user?.name}</div>
                  <div className="small text-muted text-truncate">{user?.email}</div>
                  <Badge bg="info" className="mt-1 text-capitalize">{user?.role}</Badge>
                </div>
                {user?.role === 'student' && (
                  <NavDropdown.Item as={Link} to="/student/profile">
                    <i className="fa-solid fa-id-card me-2"></i>My Profile
                  </NavDropdown.Item>
                )}
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout} className="text-danger">
                  <i className="fa-solid fa-right-from-bracket me-2"></i>Logout
                </NavDropdown.Item>
              </NavDropdown>
            </div>
          </div>
        </Navbar>

        {/* Dashboard Content area */}
        <div className="flex-grow-1 p-3 p-md-4" style={{ overflowX: 'hidden' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;

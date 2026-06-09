import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { Row, Col, Card, Table, Badge, Button } from 'react-bootstrap';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ activeBorrowed: 0, totalHistory: 0, outstandingFines: 0 });
  const [currentBorrows, setCurrentBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch User profile details and stats
        const profileRes = await api.get('/users/profile');
        setStats(profileRes.data.stats);

        // Fetch current active borrows
        const borrowRes = await api.get('/borrow/current');
        setCurrentBorrows(borrowRes.data.borrows);
      } catch (err) {
        console.error('Failed to load student dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const overdueCount = currentBorrows.filter(
    (b) => new Date() > new Date(b.dueDate) && b.status === 'borrowed'
  ).length;

  // Chart data setup: Categories of borrowed books
  const getChartData = () => {
    const counts = {};
    currentBorrows.forEach((b) => {
      const category = b.bookId?.category || 'General';
      counts[category] = (counts[category] || 0) + 1;
    });

    return {
      labels: Object.keys(counts).length > 0 ? Object.keys(counts) : ['CS', 'Science', 'Arts', 'Maths'],
      datasets: [
        {
          label: 'Active Borrowed Books',
          data: Object.keys(counts).length > 0 ? Object.values(counts) : [0, 0, 0, 0],
          backgroundColor: 'rgba(99, 102, 241, 0.6)',
          borderColor: 'rgb(99, 102, 241)',
          borderWidth: 1,
          borderRadius: 8
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  };

  if (loading) {
    return (
      <div className="py-4">
        <div className="mb-4">
          <span className="skeleton skeleton-banner"></span>
        </div>
        <Row className="g-4 mb-4">
          <Col md={3}><span className="skeleton" style={{ height: '100px' }}></span></Col>
          <Col md={3}><span className="skeleton" style={{ height: '100px' }}></span></Col>
          <Col md={3}><span className="skeleton" style={{ height: '100px' }}></span></Col>
          <Col md={3}><span className="skeleton" style={{ height: '100px' }}></span></Col>
        </Row>
      </div>
    );
  }

  return (
    <div>
      {/* Welcome banner card */}
      <Card
        className="border-0 p-4 mb-4 text-white position-relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
          borderRadius: '16px'
        }}
      >
        <div
          className="position-absolute opacity-10 bg-white rounded-circle"
          style={{ width: '300px', height: '300px', right: '-100px', top: '-100px' }}
        ></div>
        <Card.Body className="p-2">
          <h2 className="display-6 font-display fw-bold mb-2">Welcome Back, {user?.name}!</h2>
          <p className="lead mb-4" style={{ fontSize: '1rem', opacity: '0.9' }}>
            Check out outstanding books, find new releases, or download your library usage reports instantly.
          </p>
          <Button
            as={Link}
            to="/student/browse"
            variant="light"
            className="text-primary rounded-pill px-4 py-2 fw-semibold"
          >
            <i className="fa-solid fa-magnifying-glass me-2"></i>Find Books
          </Button>
        </Card.Body>
      </Card>

      {/* Grid statistics metrics */}
      <Row className="g-4 mb-4">
        <Col xs={12} sm={6} lg={3}>
          <Card className="premium-card p-3 position-relative border-0">
            <div className="stat-card-accent bg-primary"></div>
            <Card.Body className="d-flex align-items-center justify-content-between p-2">
              <div>
                <span className="text-muted small fw-medium">Active Borrows</span>
                <h3 className="m-0 fw-bold mt-1">{stats.activeBorrowed}</h3>
              </div>
              <div className="bg-primary-subtle text-primary rounded-circle p-3">
                <i className="fa-solid fa-bookmark fa-lg"></i>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="premium-card p-3 position-relative border-0">
            <div className="stat-card-accent bg-warning"></div>
            <Card.Body className="d-flex align-items-center justify-content-between p-2">
              <div>
                <span className="text-muted small fw-medium">Books Overdue</span>
                <h3 className="m-0 fw-bold mt-1 text-warning">{overdueCount}</h3>
              </div>
              <div className="bg-warning-subtle text-warning rounded-circle p-3">
                <i className="fa-solid fa-triangle-exclamation fa-lg"></i>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="premium-card p-3 position-relative border-0">
            <div className="stat-card-accent bg-success"></div>
            <Card.Body className="d-flex align-items-center justify-content-between p-2">
              <div>
                <span className="text-muted small fw-medium">Total Returned</span>
                <h3 className="m-0 fw-bold mt-1">{stats.totalHistory - stats.activeBorrowed}</h3>
              </div>
              <div className="bg-success-subtle text-success rounded-circle p-3">
                <i className="fa-solid fa-clock-rotate-left fa-lg"></i>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="premium-card p-3 position-relative border-0">
            <div className="stat-card-accent bg-danger"></div>
            <Card.Body className="d-flex align-items-center justify-content-between p-2">
              <div>
                <span className="text-muted small fw-medium">Outstanding Fines</span>
                <h3 className="m-0 fw-bold mt-1 text-danger">₹{stats.outstandingFines}</h3>
              </div>
              <div className="bg-danger-subtle text-danger rounded-circle p-3">
                <i className="fa-solid fa-indian-rupee-sign fa-lg"></i>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Row splits: Currently Borrowed & Charts */}
      <Row className="g-4">
        {/* Table list of currently checked out items */}
        <Col lg={7}>
          <Card className="premium-card border-0 p-3 h-100">
            <Card.Body className="p-2">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold m-0 font-display">Active Borrowed Books</h5>
                <Link to="/student/borrowed" className="small text-decoration-none fw-semibold">
                  View All
                </Link>
              </div>
              {currentBorrows.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="fa-solid fa-book-open fa-2x mb-3 text-tertiary"></i>
                  <p className="m-0">No active books currently borrowed.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover borderless className="align-middle">
                    <thead>
                      <tr className="border-bottom small text-muted">
                        <th>Title</th>
                        <th>Issue Date</th>
                        <th>Due Date</th>
                        <th>Reading Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentBorrows.slice(0, 3).map((borrow) => {
                        const isOverdue = new Date() > new Date(borrow.dueDate) && borrow.status === 'borrowed';
                        return (
                          <tr key={borrow._id} className="border-bottom-subtle">
                            <td>
                              <div className="fw-bold text-truncate" style={{ maxWidth: '200px' }}>
                                {borrow.bookId?.title}
                              </div>
                              <span className="text-muted small">{borrow.bookId?.author}</span>
                            </td>
                            <td>{new Date(borrow.borrowDate).toLocaleDateString()}</td>
                            <td className={isOverdue ? 'text-danger fw-bold' : ''}>
                              {new Date(borrow.dueDate).toLocaleDateString()}
                            </td>
                            <td>
                              <Badge bg={
                                borrow.status === 'return_requested' ? 'info' :
                                isOverdue ? 'danger' : 'primary'
                              }>
                                {borrow.status === 'return_requested' ? 'Return Pending' :
                                 isOverdue ? 'Overdue' : 'Currently Reading'}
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
        </Col>

        {/* Categories Bar Chart */}
        <Col lg={5}>
          <Card className="premium-card border-0 p-3 h-100">
            <Card.Body className="p-2">
              <h5 className="fw-bold mb-4 font-display">Reading Profile</h5>
              <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '220px' }}>
                {currentBorrows.length === 0 ? (
                  <span className="text-muted small">No data to display. Start borrowing to build stats!</span>
                ) : (
                  <Bar data={getChartData()} options={chartOptions} />
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default StudentDashboard;

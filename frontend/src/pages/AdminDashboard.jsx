import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Row, Col, Card, Table, Badge, Spinner } from 'react-bootstrap';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/reports/dashboard');
      setStats(res.data.stats);
    } catch (err) {
      console.error('Failed to load admin dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Trigger update on administrative updates
    window.addEventListener('admin_refresh_data', fetchDashboardData);
    return () => {
      window.removeEventListener('admin_refresh_data', fetchDashboardData);
    };
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-50">
        <Spinner animation="border" color="primary" />
      </div>
    );
  }

  // Monthly Activity Chart
  const monthlyActivityData = {
    labels: stats.monthlyData.map((d) => d.month),
    datasets: [
      {
        label: 'Books Issued',
        data: stats.monthlyData.map((d) => d.borrows),
        backgroundColor: 'rgba(99, 102, 241, 0.75)',
        borderColor: 'rgb(99, 102, 241)',
        borderWidth: 1,
        borderRadius: 6
      }
    ]
  };

  // Category Distribution Chart
  const categoryChartData = {
    labels: stats.categoryData.map((d) => d.category),
    datasets: [
      {
        data: stats.categoryData.map((d) => d.count),
        backgroundColor: [
          'rgba(99, 102, 241, 0.7)',
          'rgba(16, 185, 129, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(239, 68, 68, 0.7)',
          'rgba(14, 165, 233, 0.7)',
          'rgba(168, 85, 247, 0.7)'
        ],
        borderWidth: 1
      }
    ]
  };

  // Fines Clearance representation
  const fineChartData = {
    labels: ['Paid Fines', 'Outstanding Fines'],
    datasets: [
      {
        data: [stats.fines.paid, stats.fines.outstanding],
        backgroundColor: ['rgba(16, 185, 129, 0.7)', 'rgba(239, 68, 68, 0.7)'],
        borderWidth: 1
      }
    ]
  };

  return (
    <div>
      <h3 className="font-display fw-bold mb-4">Librarian Console</h3>

      {/* Grid Key Metric Cards */}
      <Row className="g-4 mb-4">
        <Col xs={12} sm={6} lg={3}>
          <Card className="premium-card p-3 position-relative border-0 bg-body">
            <div className="stat-card-accent bg-primary"></div>
            <Card.Body className="d-flex align-items-center justify-content-between p-2">
              <div>
                <span className="text-muted small fw-medium">Total Volumes</span>
                <h3 className="m-0 fw-bold mt-1">{stats.totalBooks}</h3>
                <span className="text-muted small">{stats.totalTitles} Unique Titles</span>
              </div>
              <div className="bg-primary-subtle text-primary rounded-circle p-3">
                <i className="fa-solid fa-book fa-lg"></i>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="premium-card p-3 position-relative border-0 bg-body">
            <div className="stat-card-accent bg-success"></div>
            <Card.Body className="d-flex align-items-center justify-content-between p-2">
              <div>
                <span className="text-muted small fw-medium">Registered Users</span>
                <h3 className="m-0 fw-bold mt-1">{stats.totalUsers}</h3>
                <span className="text-muted small">Student memberships</span>
              </div>
              <div className="bg-success-subtle text-success rounded-circle p-3">
                <i className="fa-solid fa-users fa-lg"></i>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="premium-card p-3 position-relative border-0 bg-body">
            <div className="stat-card-accent bg-info"></div>
            <Card.Body className="d-flex align-items-center justify-content-between p-2">
              <div>
                <span className="text-muted small fw-medium">Active Loans</span>
                <h3 className="m-0 fw-bold mt-1">{stats.activeBorrows}</h3>
                <span className="text-muted small">
                  {((stats.activeBorrows / (stats.totalBooks || 1)) * 100).toFixed(1)}% loan ratio
                </span>
              </div>
              <div className="bg-info-subtle text-info rounded-circle p-3">
                <i className="fa-solid fa-hand-holding-hand fa-lg"></i>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3}>
          <Card className="premium-card p-3 position-relative border-0 bg-body">
            <div className="stat-card-accent bg-danger"></div>
            <Card.Body className="d-flex align-items-center justify-content-between p-2">
              <div>
                <span className="text-muted small fw-medium">Fines Cleared</span>
                <h3 className="m-0 fw-bold mt-1 text-success">₹{stats.fines.paid}</h3>
                <span className="text-danger small">₹{stats.fines.outstanding} Outstanding</span>
              </div>
              <div className="bg-danger-subtle text-danger rounded-circle p-3">
                <i className="fa-solid fa-sack-dollar fa-lg"></i>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts Split Row */}
      <Row className="g-4 mb-4">
        {/* Monthly Activity chart */}
        <Col lg={7}>
          <Card className="premium-card border-0 p-3 bg-body">
            <Card.Body className="p-2">
              <h5 className="fw-bold mb-4 font-display">Lending Trend (Last 6 Months)</h5>
              <div style={{ minHeight: '280px' }} className="d-flex align-items-center justify-content-center">
                <Bar data={monthlyActivityData} options={{ responsive: true, scales: { y: { beginAtZero: true } } }} />
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Category breakdown Doughnut chart */}
        <Col lg={5}>
          <Card className="premium-card border-0 p-3 bg-body">
            <Card.Body className="p-2">
              <h5 className="fw-bold mb-4 font-display">Inventory By Classification</h5>
              <div style={{ height: '280px' }} className="d-flex align-items-center justify-content-center">
                {stats.categoryData.length === 0 ? (
                  <span className="text-muted small">No items cataloged.</span>
                ) : (
                  <Doughnut data={categoryChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Fines Breakdown Chart & Top Borrowed books */}
      <Row className="g-4">
        <Col lg={4}>
          <Card className="premium-card border-0 p-3 bg-body h-100">
            <Card.Body className="p-2">
              <h5 className="fw-bold mb-4 font-display">Fines Collection Ratio</h5>
              <div style={{ height: '220px' }} className="d-flex align-items-center justify-content-center">
                {stats.fines.generated === 0 ? (
                  <span className="text-muted small">No fines assessed on records.</span>
                ) : (
                  <Doughnut data={fineChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="premium-card border-0 p-3 bg-body h-100">
            <Card.Body className="p-2">
              <h5 className="fw-bold mb-4 font-display">Top Borrowed Releases</h5>
              {stats.topBorrowedBooks.length === 0 ? (
                <div className="text-center py-5 text-muted">No borrowings registered yet.</div>
              ) : (
                <div className="table-responsive">
                  <Table hover borderless className="align-middle">
                    <thead>
                      <tr className="border-bottom small text-muted">
                        <th>Title</th>
                        <th>ISBN</th>
                        <th>Loan Frequency</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.topBorrowedBooks.map((book, idx) => (
                        <tr key={idx} className="border-bottom-subtle">
                          <td>
                            <div className="fw-bold">{book.title}</div>
                            <span className="text-secondary small">{book.author}</span>
                          </td>
                          <td>{book.isbn}</td>
                          <td>
                            <Badge bg="success" pill className="px-3 py-2">
                              {book.borrowCount} Checkouts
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
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;

import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';

const Home = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleDashboardRedirect = () => {
    if (user?.role === 'student') {
      navigate('/student/dashboard');
    } else {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="bg-body min-vh-100 d-flex flex-column">
      {/* Navbar header */}
      <nav className="navbar navbar-expand-lg bg-body border-bottom py-3 sticky-top">
        <Container>
          <Link to="/" className="navbar-brand d-flex align-items-center text-primary fw-bold font-display fs-4">
            <i className="fa-solid fa-graduation-cap me-2"></i>Athena LMS
          </Link>
          <div className="d-flex align-items-center gap-2">
            {user ? (
              <Button onClick={handleDashboardRedirect} variant="primary" className="rounded-pill px-4">
                <i className="fa-solid fa-gauge me-2"></i>Go to Portal
              </Button>
            ) : (
              <>
                <Button as={Link} to="/login" variant="outline-primary" className="rounded-pill px-3 border-0">
                  Login
                </Button>
                <Button as={Link} to="/register" variant="primary" className="rounded-pill px-4">
                  Get Started
                </Button>
              </>
            )}
          </div>
        </Container>
      </nav>

      {/* Hero Section */}
      <header
        className="py-5 flex-grow-1 d-flex align-items-center position-relative"
        style={{
          background: 'radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.05) 0%, transparent 40%)'
        }}
      >
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="text-center text-lg-start mb-5 mb-lg-0">
              <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2 mb-3">
                Modern Library Management System
              </span>
              <h1 className="display-4 fw-extrabold font-display mb-4" style={{ lineHeight: '1.2' }}>
                Empower Your Learning with <span className="text-primary">Athena</span> Library
              </h1>
              <p className="lead text-secondary mb-5">
                Browse thousands of academic resources, manage your borrow requests in real-time, 
                clear fines online, and receive notifications instantly. Designed for seamless campus integration.
              </p>
              <div className="d-flex flex-column flex-sm-row justify-content-center justify-content-lg-start gap-3">
                {user ? (
                  <Button onClick={handleDashboardRedirect} variant="primary" size="lg" className="rounded-pill px-5 py-3 glow-btn">
                    Access Portal <i className="fa-solid fa-arrow-right ms-2"></i>
                  </Button>
                ) : (
                  <>
                    <Button as={Link} to="/register" variant="primary" size="lg" className="rounded-pill px-5 py-3 glow-btn">
                      Register Account <i className="fa-solid fa-arrow-right ms-2"></i>
                    </Button>
                    <Button as={Link} to="/login" variant="outline-secondary" size="lg" className="rounded-pill px-5 py-3">
                      Browse catalog
                    </Button>
                  </>
                )}
              </div>
            </Col>
            <Col lg={6} className="d-flex justify-content-center">
              <div className="position-relative">
                {/* Visual Graphic Representation */}
                <div
                  className="bg-primary rounded-circle position-absolute opacity-10 blur-3xl"
                  style={{ width: '400px', height: '400px', top: '-50px', left: '-50px' }}
                ></div>
                <Card className="border-0 shadow-lg glass-panel p-4" style={{ width: '360px', borderRadius: '24px' }}>
                  <Card.Body className="p-2">
                    <div className="d-flex align-items-center mb-4">
                      <div className="bg-primary text-white rounded-circle p-2 me-3">
                        <i className="fa-solid fa-circle-check fa-lg"></i>
                      </div>
                      <div>
                        <h6 className="m-0 fw-bold">Instant Approvals</h6>
                        <span className="text-muted small">Real-time issuing & returns</span>
                      </div>
                    </div>
                    <div className="d-flex align-items-center mb-4">
                      <div className="bg-success text-white rounded-circle p-2 me-3">
                        <i className="fa-solid fa-sack-dollar fa-lg"></i>
                      </div>
                      <div>
                        <h6 className="m-0 fw-bold">Dynamic Fines Tracker</h6>
                        <span className="text-muted small">Automatic calculations</span>
                      </div>
                    </div>
                    <div className="d-flex align-items-center">
                      <div className="bg-info text-white rounded-circle p-2 me-3">
                        <i className="fa-solid fa-file-pdf fa-lg"></i>
                      </div>
                      <div>
                        <h6 className="m-0 fw-bold">PDF Reports Generator</h6>
                        <span className="text-muted small">Download statements easily</span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </div>
            </Col>
          </Row>
        </Container>
      </header>

      {/* Categories Preview */}
      <section className="py-5 bg-body-tertiary">
        <Container>
          <div className="text-center mb-5">
            <h2 className="font-display fw-bold">Explore Our Collections</h2>
            <p className="text-secondary">Quick access to major resource categories and classifications.</p>
          </div>
          <Row xs={1} md={2} lg={4} className="g-4">
            {[
              { icon: 'fa-laptop-code', title: 'Computer Science', count: '1,200+ Books' },
              { icon: 'fa-flask', title: 'Natural Sciences', count: '850+ Books' },
              { icon: 'fa-scale-balanced', title: 'Social Sciences', count: '600+ Books' },
              { icon: 'fa-palette', title: 'Arts & Humanities', count: '450+ Books' }
            ].map((cat, idx) => (
              <Col key={idx}>
                <Card className="premium-card text-center p-4 border-0">
                  <Card.Body>
                    <div className="bg-primary-subtle text-primary rounded-circle p-3 d-inline-block mb-3">
                      <i className={`fa-solid ${cat.icon} fa-xl`}></i>
                    </div>
                    <h5 className="font-display fw-bold mb-2">{cat.title}</h5>
                    <span className="text-muted small">{cat.count}</span>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Footer / Contact */}
      <footer className="border-top py-5 bg-body">
        <Container>
          <Row className="g-4">
            <Col md={4} className="text-center text-md-start">
              <h5 className="text-primary fw-bold font-display mb-3">
                <i className="fa-solid fa-graduation-cap me-2"></i>Athena LMS
              </h5>
              <p className="text-secondary small">
                A state-of-the-art academic resource booking and inventory tracking dashboard.
              </p>
            </Col>
            <Col md={4} className="text-center">
              <h6 className="fw-bold mb-3">Library Hours</h6>
              <p className="text-secondary small mb-1">Monday - Friday: 8:00 AM - 8:00 PM</p>
              <p className="text-secondary small">Saturday - Sunday: 10:00 AM - 4:00 PM</p>
            </Col>
            <Col md={4} className="text-center text-md-end">
              <h6 className="fw-bold mb-3">Contact Support</h6>
              <p className="text-secondary small mb-1">Email: support@athena-library.edu</p>
              <p className="text-secondary small">Phone: +91 12345 67890</p>
            </Col>
          </Row>
          <hr className="my-4 text-secondary" />
          <div className="d-flex justify-content-between align-items-center small text-secondary">
            <span>&copy; {new Date().getFullYear()} Athena LMS. All rights reserved.</span>
            <span>Final Year Portfolio Showcase</span>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default Home;

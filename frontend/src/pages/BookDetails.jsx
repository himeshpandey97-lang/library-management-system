import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Container, Row, Col, Card, Badge, Button, Form, Spinner } from 'react-bootstrap';
import { QRCode } from 'react-qr-code';

const BookDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(false);

  // Review form states
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchBookDetails = useCallback(async () => {
    try {
      const res = await api.get(`/books/${id}`);
      setBook(res.data.book);
      setReviews(res.data.reviews);

      // Prepopulate review form if user already reviewed
      const existingReview = res.data.reviews.find(r => r.userId?._id === user?.id);
      if (existingReview) {
        setRating(existingReview.rating);
        setReviewText(existingReview.reviewText || '');
      }
    } catch (err) {
      toast.error('Failed to retrieve book details');
      navigate('/student/browse');
    } finally {
      setLoading(false);
    }
  }, [id, user, navigate]);

  useEffect(() => {
    fetchBookDetails();
  }, [fetchBookDetails]);

  const handleBorrow = async () => {
    setBorrowing(true);
    try {
      await api.post('/borrow', { bookId: book._id });
      toast.success('Book borrowed successfully! Checked out for 14 days.');
      fetchBookDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Borrow failed');
    } finally {
      setBorrowing(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post(`/books/${book._id}/reviews`, { rating, reviewText });
      toast.success('Review saved successfully!');
      fetchBookDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReviewDelete = async () => {
    if (!window.confirm('Are you sure you want to delete your review?')) return;
    try {
      await api.delete(`/books/${book._id}/reviews`);
      toast.success('Review deleted successfully!');
      setReviewText('');
      setRating(5);
      fetchBookDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete review');
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-50">
        <Spinner animation="border" color="primary" />
      </div>
    );
  }

  const coverUrl = book.coverImage
    ? `http://localhost:5000${book.coverImage}`
    : 'https://placehold.co/400x600?text=No+Cover';

  const userHasReviewed = reviews.some(r => r.userId?._id === user?.id);

  return (
    <div>
      <div className="mb-4">
        <Link to="/student/browse" className="text-decoration-none text-muted">
          <i className="fa-solid fa-arrow-left me-2"></i>Back to Catalog
        </Link>
      </div>

      <Row className="g-4 mb-5">
        {/* Left column: Book Cover & QR Code */}
        <Col md={4} lg={3}>
          <Card className="border-0 shadow-sm p-3 mb-4 bg-body">
            <div
              className="rounded-3 overflow-hidden bg-body-tertiary d-flex align-items-center justify-content-center mb-3"
              style={{ height: '300px' }}
            >
              <img
                src={coverUrl}
                alt={book.title}
                className="w-100 h-100 object-fit-cover"
                onError={(e) => { e.target.src = 'https://placehold.co/400x600?text=No+Cover'; }}
              />
            </div>
            
            {/* Shelf tracking QR Code */}
            <div className="text-center p-2 border rounded bg-body-tertiary">
              <span className="small text-muted d-block mb-2 fw-semibold">Shelf Locator Badge</span>
              <div className="d-inline-block p-2 bg-white rounded">
                <QRCode
                  value={`Book: ${book.title}\nISBN: ${book.isbn}\nShelf: ${book.shelfLocation || 'Main Hall'}`}
                  size={120}
                />
              </div>
              <span className="small d-block text-secondary mt-2 fw-bold">
                {book.shelfLocation || 'Location: General Stack'}
              </span>
            </div>
          </Card>
        </Col>

        {/* Middle/Right column: Details */}
        <Col md={8} lg={9}>
          <Card className="premium-card border-0 p-4 mb-4">
            <Card.Body className="p-0">
              <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1.5 mb-3">
                {book.category}
              </span>
              <h2 className="font-display fw-bold mb-2">{book.title}</h2>
              <h5 className="text-secondary mb-3">{book.author}</h5>

              {/* Star ratings summary */}
              <div className="d-flex align-items-center gap-2 mb-4">
                <div className="stars-container text-warning">
                  {Array.from({ length: 5 }, (_, i) => (
                    <i
                      key={i}
                      className={
                        i < Math.floor(book.averageRating)
                          ? 'fa-solid fa-star'
                          : i < book.averageRating
                          ? 'fa-solid fa-star-half-stroke'
                          : 'fa-regular fa-star'
                      }
                    ></i>
                  ))}
                </div>
                <span className="fw-bold fs-5">{book.averageRating}</span>
                <span className="text-muted small">({book.totalReviews} reviews)</span>
              </div>

              <h6 className="fw-bold mb-2">Description</h6>
              <p className="text-muted mb-4" style={{ lineHeight: '1.6' }}>
                {book.description || 'No description available for this book.'}
              </p>

              <Row className="g-3 mb-4 bg-body-tertiary p-3 rounded-3">
                <Col xs={6} md={3}>
                  <span className="small text-muted d-block">ISBN</span>
                  <span className="fw-semibold">{book.isbn}</span>
                </Col>
                <Col xs={6} md={3}>
                  <span className="small text-muted d-block">Publisher</span>
                  <span className="fw-semibold">{book.publisher}</span>
                </Col>
                <Col xs={6} md={3}>
                  <span className="small text-muted d-block">Published Year</span>
                  <span className="fw-semibold">{book.publicationYear || 'N/A'}</span>
                </Col>
                <Col xs={6} md={3}>
                  <span className="small text-muted d-block">Language</span>
                  <span className="fw-semibold">{book.language}</span>
                </Col>
              </Row>

              <div className="d-flex align-items-center gap-4">
                <div>
                  <span className="small text-muted d-block">Available Copies</span>
                  <span className="fs-5 fw-bold text-success">{book.availableCopies}</span>
                  <span className="text-muted"> / {book.quantity}</span>
                </div>
                {user?.role === 'student' && (
                  <Button
                    variant="primary"
                    size="lg"
                    className="rounded-pill px-5 py-2.5 glow-btn"
                    disabled={book.availableCopies <= 0 || borrowing}
                    onClick={handleBorrow}
                  >
                    {borrowing ? 'Processing...' : book.availableCopies > 0 ? 'Borrow Book' : 'Out of Stock'}
                  </Button>
                )}
              </div>
            </Card.Body>
          </Card>

          {/* Reviews section */}
          <Row className="g-4">
            {/* Form to submit review */}
            {user?.role === 'student' && (
              <Col lg={5}>
                <Card className="premium-card border-0 p-4 h-100 bg-body">
                  <h5 className="font-display fw-bold mb-3">
                    {userHasReviewed ? 'Update Your Review' : 'Write a Review'}
                  </h5>
                  <Form onSubmit={handleReviewSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label className="small fw-semibold text-secondary">Rating Stars</Form.Label>
                      <div className="d-flex gap-2 fs-4 text-warning cursor-pointer">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <i
                            key={star}
                            className={star <= rating ? 'fa-solid fa-star' : 'fa-regular fa-star'}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setRating(star)}
                          ></i>
                        ))}
                      </div>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label className="small fw-semibold text-secondary">Your Feedback</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        placeholder="Write details about the book..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                      />
                    </Form.Group>

                    <div className="d-flex gap-2">
                      <Button
                        type="submit"
                        variant="primary"
                        className="rounded-pill px-4"
                        disabled={submittingReview}
                      >
                        {submittingReview ? 'Submitting...' : userHasReviewed ? 'Update' : 'Submit'}
                      </Button>
                      {userHasReviewed && (
                        <Button
                          variant="outline-danger"
                          className="rounded-pill"
                          onClick={handleReviewDelete}
                        >
                          Delete Review
                        </Button>
                      )}
                    </div>
                  </Form>
                </Card>
              </Col>
            )}

            {/* List of reviews */}
            <Col lg={user?.role === 'student' ? 7 : 12}>
              <Card className="premium-card border-0 p-4 h-100 bg-body">
                <h5 className="font-display fw-bold mb-3">Student Reviews</h5>
                {reviews.length === 0 ? (
                  <div className="text-center py-4 text-muted">
                    <p className="m-0 small">No reviews written yet. Be the first to review!</p>
                  </div>
                ) : (
                  <div style={{ maxHeight: '350px', overflowY: 'auto' }} className="pe-2">
                    {reviews.map((rev) => (
                      <div key={rev._id} className="border-bottom py-3">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="fw-bold small">{rev.userId?.name || 'Deleted Account'}</span>
                          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="stars-container text-warning small mb-2">
                          {Array.from({ length: 5 }, (_, i) => (
                            <i key={i} className={i < rev.rating ? 'fa-solid fa-star' : 'fa-regular fa-star'}></i>
                          ))}
                        </div>
                        <p className="text-muted small m-0">{rev.reviewText || 'No text review provided.'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </div>
  );
};

export default BookDetails;

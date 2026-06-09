import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Container, Row, Col, Card, Form, InputGroup, Button, Badge, Pagination } from 'react-bootstrap';

const BrowseBooks = () => {
  const { user } = useContext(AuthContext);
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [borrowingId, setBorrowingId] = useState(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/books', {
        params: {
          search,
          category,
          sort,
          page,
          limit: 8
        }
      });
      setBooks(res.data.books);
      setTotalPages(res.data.pages);
    } catch (err) {
      toast.error('Failed to load books catalog');
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, page]);

  // Sync catalog updates dynamically on socket event triggers
  useEffect(() => {
    fetchBooks();

    const handleInventoryChange = () => {
      fetchBooks();
    };

    window.addEventListener('inventory_changed', handleInventoryChange);
    return () => {
      window.removeEventListener('inventory_changed', handleInventoryChange);
    };
  }, [fetchBooks]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBooks();
  };

  const handleBorrow = async (bookId) => {
    setBorrowingId(bookId);
    try {
      await api.post('/borrow', { bookId });
      toast.success('Book borrowed successfully! Notification sent.');
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to borrow book');
    } finally {
      setBorrowingId(null);
    }
  };

  return (
    <div>
      <h3 className="font-display fw-bold mb-4">Browse Catalog</h3>

      {/* Advanced Filter panel */}
      <Card className="border-0 shadow-sm p-3 mb-4 bg-body">
        <Card.Body className="p-2">
          <Form onSubmit={handleSearchSubmit}>
            <Row className="g-3">
              <Col lg={5}>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search by title, author, isbn, publisher..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <Button variant="primary" type="submit">
                    <i className="fa-solid fa-magnifying-glass"></i>
                  </Button>
                </InputGroup>
              </Col>

              <Col md={4} lg={3}>
                <Form.Select
                  value={category}
                  onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                >
                  <option value="">All Categories</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Natural Sciences">Natural Sciences</option>
                  <option value="Social Sciences">Social Sciences</option>
                  <option value="Arts & Humanities">Arts & Humanities</option>
                  <option value="Biography">Biography</option>
                  <option value="Fiction">Fiction</option>
                </Form.Select>
              </Col>

              <Col md={4} lg={3}>
                <Form.Select
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1); }}
                >
                  <option value="">Sort: Newest Added</option>
                  <option value="rating">Sort: Top Rated</option>
                  <option value="title_asc">Sort: Title (A-Z)</option>
                  <option value="title_desc">Sort: Title (Z-A)</option>
                  <option value="year_new">Sort: Publication Year (Newest)</option>
                  <option value="year_old">Sort: Publication Year (Oldest)</option>
                </Form.Select>
              </Col>

              <Col md={4} lg={1} className="d-grid">
                <Button
                  variant="outline-secondary"
                  onClick={() => { setSearch(''); setCategory(''); setSort(''); setPage(1); }}
                >
                  Reset
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Grid listing */}
      {loading ? (
        <Row xs={1} sm={2} md={3} lg={4} className="g-4">
          {[1, 2, 3, 4].map((i) => (
            <Col key={i}>
              <Card className="premium-card border-0 h-100 p-3">
                <span className="skeleton skeleton-banner mb-3"></span>
                <span className="skeleton w-70 mb-2"></span>
                <span className="skeleton w-50 mb-4"></span>
                <span className="skeleton w-100 py-3"></span>
              </Card>
            </Col>
          ))}
        </Row>
      ) : books.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <i className="fa-solid fa-cloud-bolt fa-3x mb-3 text-tertiary"></i>
          <h5>No books found</h5>
          <p>Try refining your search keyword or filters.</p>
        </div>
      ) : (
        <>
          <Row xs={1} sm={2} md={3} lg={4} className="g-4 mb-4">
            {books.map((book) => {
              const coverUrl = book.coverImage
                ? `http://localhost:5000${book.coverImage}`
                : 'https://placehold.co/400x600?text=No+Cover';
              
              const isAvailable = book.availableCopies > 0;

              return (
                <Col key={book._id}>
                  <Card className="premium-card border-0 h-100 d-flex flex-column p-3 bg-body">
                    {/* Book Cover */}
                    <div
                      className="rounded-3 mb-3 overflow-hidden position-relative bg-body-tertiary d-flex align-items-center justify-content-center"
                      style={{ height: '220px' }}
                    >
                      <img
                        src={coverUrl}
                        alt={book.title}
                        className="w-100 h-100 object-fit-cover"
                        onError={(e) => { e.target.src = 'https://placehold.co/400x600?text=No+Cover'; }}
                      />
                      <Badge
                        bg={isAvailable ? 'success' : 'danger'}
                        className="position-absolute top-2 start-2 px-2.5 py-1.5"
                      >
                        {isAvailable ? 'Available' : 'Out of Stock'}
                      </Badge>
                    </div>

                    {/* Book Info */}
                    <Card.Body className="p-0 d-flex flex-column flex-grow-1">
                      <span className="text-primary small fw-semibold mb-1">{book.category}</span>
                      <h6 className="fw-bold mb-1 text-truncate" title={book.title}>{book.title}</h6>
                      <p className="text-muted small mb-2 text-truncate">{book.author}</p>
                      
                      {/* Rating details */}
                      <div className="d-flex align-items-center gap-1.5 mb-3 small">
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
                        <span className="text-muted fw-bold">({book.averageRating})</span>
                      </div>

                      <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                        <span className="small text-muted">
                          Copies: <strong>{book.availableCopies}</strong>/{book.quantity}
                        </span>
                        <div className="d-flex gap-2">
                          <Button
                            as={Link}
                            to={`/student/books/${book._id}`}
                            variant="outline-primary"
                            size="sm"
                            className="rounded-pill"
                          >
                            Details
                          </Button>
                          {user?.role === 'student' && isAvailable && (
                            <Button
                              variant="primary"
                              size="sm"
                              className="rounded-pill px-3"
                              disabled={borrowingId === book._id}
                              onClick={() => handleBorrow(book._id)}
                            >
                              {borrowingId === book._id ? '...' : 'Borrow'}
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

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center mt-5">
              <Pagination>
                <Pagination.Prev disabled={page === 1} onClick={() => setPage(page - 1)} />
                {Array.from({ length: totalPages }, (_, i) => (
                  <Pagination.Item
                    key={i + 1}
                    active={i + 1 === page}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </Pagination.Item>
                ))}
                <Pagination.Next disabled={page === totalPages} onClick={() => setPage(page + 1)} />
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BrowseBooks;

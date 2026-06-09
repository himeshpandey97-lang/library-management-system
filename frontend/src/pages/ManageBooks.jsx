import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { Card, Table, Button, Modal, Form, Row, Col, Pagination, Spinner } from 'react-bootstrap';

const ManageBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search and page state
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals state
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [coverFile, setCoverFile] = useState(null);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm();

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/books', {
        params: {
          search,
          page,
          limit: 6
        }
      });
      setBooks(res.data.books);
      setTotalPages(res.data.pages);
    } catch (err) {
      toast.error('Failed to load books database');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleOpenAddModal = () => {
    setEditMode(false);
    setSelectedBook(null);
    setCoverFile(null);
    reset();
    setShowModal(true);
  };

  const handleOpenEditModal = (book) => {
    setEditMode(true);
    setSelectedBook(book);
    setCoverFile(null);
    reset();
    
    // Pre-fill form values
    setValue('title', book.title);
    setValue('author', book.author);
    setValue('isbn', book.isbn);
    setValue('category', book.category);
    setValue('publisher', book.publisher);
    setValue('publicationYear', book.publicationYear);
    setValue('language', book.language);
    setValue('shelfLocation', book.shelfLocation);
    setValue('quantity', book.quantity);
    setValue('description', book.description);

    setShowModal(true);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setCoverFile(e.target.files[0]);
    }
  };

  const onSubmitForm = async (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });

    if (coverFile) {
      formData.append('coverImage', coverFile);
    }

    try {
      if (editMode) {
        await api.put(`/books/${selectedBook._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Book updated successfully!');
      } else {
        await api.post('/books', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('New book added successfully!');
      }
      setShowModal(false);
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save book');
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book? This will clear all reviews and reviews history.')) return;
    try {
      await api.delete(`/books/${bookId}`);
      toast.success('Book deleted successfully!');
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete book');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="font-display fw-bold m-0">Manage Book Inventory</h3>
        <Button variant="primary" className="rounded-pill px-4" onClick={handleOpenAddModal}>
          <i className="fa-solid fa-plus me-2"></i>Add Book
        </Button>
      </div>

      {/* Filter panel */}
      <Card className="border-0 shadow-sm p-3 mb-4 bg-body">
        <Card.Body className="p-2">
          <Form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchBooks(); }}>
            <Row className="g-3 align-items-center">
              <Col md={10}>
                <Form.Control
                  type="text"
                  placeholder="Quick search by Title, Author, ISBN, Publisher..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </Col>
              <Col md={2} className="d-grid">
                <Button variant="outline-secondary" onClick={() => { setSearch(''); setPage(1); }}>
                  Reset Search
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Book table list */}
      <Card className="premium-card border-0 p-3 bg-body">
        <Card.Body className="p-2">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" color="primary" />
            </div>
          ) : books.length === 0 ? (
            <div className="text-center py-5 text-muted">No books in inventory. Add one above.</div>
          ) : (
            <div className="table-responsive">
              <Table hover borderless className="align-middle">
                <thead>
                  <tr className="border-bottom small text-muted">
                    <th>Book Details</th>
                    <th>ISBN</th>
                    <th>Category</th>
                    <th>Available / Stock</th>
                    <th>Location</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => (
                    <tr key={book._id} className="border-bottom-subtle">
                      <td>
                        <div className="fw-bold">{book.title}</div>
                        <span className="text-secondary small">{book.author}</span>
                      </td>
                      <td>{book.isbn}</td>
                      <td>
                        <Badge bg="primary-subtle" text="primary">{book.category}</Badge>
                      </td>
                      <td>
                        <strong className="text-success">{book.availableCopies}</strong> / {book.quantity}
                      </td>
                      <td>{book.shelfLocation || 'Stack A1'}</td>
                      <td className="text-end">
                        <div className="d-flex gap-2 justify-content-end">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="rounded-pill"
                            onClick={() => handleOpenEditModal(book)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            className="rounded-pill"
                            onClick={() => handleDeleteBook(book._id)}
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-4">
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

      {/* Add / Edit Book Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title className="font-display fw-bold">
            {editMode ? 'Edit Book Details' : 'Add New Book'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit(onSubmitForm)}>
          <Modal.Body className="px-4">
            <Row className="g-3">
              {/* Title */}
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">Book Title</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. Clean Code"
                    className={errors.title ? 'is-invalid' : ''}
                    {...register('title', { required: 'Title is required' })}
                  />
                </Form.Group>
              </Col>
              
              {/* Author */}
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">Author</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. Robert C. Martin"
                    className={errors.author ? 'is-invalid' : ''}
                    {...register('author', { required: 'Author name is required' })}
                  />
                </Form.Group>
              </Col>

              {/* ISBN */}
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">ISBN Number</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. 9780132350884"
                    disabled={editMode}
                    className={errors.isbn ? 'is-invalid' : ''}
                    {...register('isbn', { required: 'ISBN code is required' })}
                  />
                </Form.Group>
              </Col>

              {/* Category */}
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">Category</Form.Label>
                  <Form.Select {...register('category', { required: 'Category is required' })}>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Natural Sciences">Natural Sciences</option>
                    <option value="Social Sciences">Social Sciences</option>
                    <option value="Arts & Humanities">Arts & Humanities</option>
                    <option value="Biography">Biography</option>
                    <option value="Fiction">Fiction</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              {/* Publisher */}
              <Col md={4}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">Publisher</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. Prentice Hall"
                    className={errors.publisher ? 'is-invalid' : ''}
                    {...register('publisher', { required: 'Publisher is required' })}
                  />
                </Form.Group>
              </Col>

              {/* Publication Year */}
              <Col md={4}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">Publication Year</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="e.g. 2008"
                    {...register('publicationYear')}
                  />
                </Form.Group>
              </Col>

              {/* Language */}
              <Col md={4}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">Language</Form.Label>
                  <Form.Control
                    type="text"
                    defaultValue="English"
                    {...register('language')}
                  />
                </Form.Group>
              </Col>

              {/* Quantity */}
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">Stock Quantity (Total Copies)</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="e.g. 5"
                    className={errors.quantity ? 'is-invalid' : ''}
                    {...register('quantity', { required: 'Quantity is required', min: 1 })}
                  />
                </Form.Group>
              </Col>

              {/* Shelf Location */}
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">Shelf Location</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g. Hall A, Rack 3"
                    {...register('shelfLocation')}
                  />
                </Form.Group>
              </Col>

              {/* Book Cover Image File */}
              <Col md={12}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold text-secondary">Book Cover Image</Form.Label>
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <span className="small text-muted">Recommended: JPG/PNG, 5MB limit.</span>
                </Form.Group>
              </Col>

              {/* Description */}
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold text-secondary">Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Enter short book synopsis..."
                    {...register('description')}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer className="px-4 py-3 border-top">
            <Button variant="outline-secondary" className="rounded-pill px-4" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="rounded-pill px-4">
              {editMode ? 'Save Changes' : 'Create Book'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default ManageBooks;

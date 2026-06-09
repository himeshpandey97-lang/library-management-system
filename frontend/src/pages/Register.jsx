import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';

const Register = () => {
  const { register: registerAction } = useContext(AuthContext);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  // Watch password field to validate confirmPassword matches
  const password = watch('password');

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await registerAction({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        confirmPassword: data.confirmPassword
      });
      toast.success('Registration successful! Check your email for confirmation.');
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center min-vh-100 bg-body-tertiary py-5"
      style={{
        background: 'radial-gradient(circle at 10% 90%, rgba(99, 102, 241, 0.05) 0%, transparent 45%)'
      }}
    >
      <Container>
        <Row className="justify-content-center">
          <Col md={7} lg={5}>
            <Card className="border-0 shadow-lg p-3" style={{ borderRadius: '24px' }}>
              <Card.Body>
                {/* Header branding */}
                <div className="text-center mb-4">
                  <Link to="/" className="text-decoration-none text-primary d-inline-flex align-items-center mb-2 fw-bold font-display fs-3">
                    <i className="fa-solid fa-graduation-cap me-2"></i>Athena LMS
                  </Link>
                  <h5 className="font-display fw-bold text-secondary">Create a student account</h5>
                </div>

                <Form onSubmit={handleSubmit(onSubmit)}>
                  {/* Name Field */}
                  <Form.Group className="mb-3" controlId="registerName">
                    <Form.Label className="small fw-semibold text-secondary">Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter your full name"
                      className={`py-2 px-3 ${errors.name ? 'is-invalid' : ''}`}
                      {...register('name', { required: 'Name is required' })}
                    />
                    {errors.name && (
                      <Form.Control.Feedback type="invalid">
                        {errors.name.message}
                      </Form.Control.Feedback>
                    )}
                  </Form.Group>

                  {/* Email Field */}
                  <Form.Group className="mb-3" controlId="registerEmail">
                    <Form.Label className="small fw-semibold text-secondary">Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      placeholder="name@university.edu"
                      className={`py-2 px-3 ${errors.email ? 'is-invalid' : ''}`}
                      {...register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Invalid email address'
                        }
                      })}
                    />
                    {errors.email && (
                      <Form.Control.Feedback type="invalid">
                        {errors.email.message}
                      </Form.Control.Feedback>
                    )}
                  </Form.Group>

                  {/* Phone Number Field */}
                  <Form.Group className="mb-3" controlId="registerPhone">
                    <Form.Label className="small fw-semibold text-secondary">Phone Number</Form.Label>
                    <Form.Control
                      type="tel"
                      placeholder="10-digit phone number"
                      className={`py-2 px-3 ${errors.phone ? 'is-invalid' : ''}`}
                      {...register('phone', {
                        required: 'Phone number is required',
                        pattern: {
                          value: /^\d{10}$/,
                          message: 'Please enter a valid 10-digit number'
                        }
                      })}
                    />
                    {errors.phone && (
                      <Form.Control.Feedback type="invalid">
                        {errors.phone.message}
                      </Form.Control.Feedback>
                    )}
                  </Form.Group>

                  {/* Password Field */}
                  <Form.Group className="mb-3" controlId="registerPassword">
                    <Form.Label className="small fw-semibold text-secondary">Password</Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Create password"
                      className={`py-2 px-3 ${errors.password ? 'is-invalid' : ''}`}
                      {...register('password', {
                        required: 'Password is required',
                        minLength: {
                          value: 6,
                          message: 'Password must be at least 6 characters long'
                        }
                      })}
                    />
                    {errors.password && (
                      <Form.Control.Feedback type="invalid">
                        {errors.password.message}
                      </Form.Control.Feedback>
                    )}
                  </Form.Group>

                  {/* Confirm Password Field */}
                  <Form.Group className="mb-4" controlId="registerConfirmPassword">
                    <Form.Label className="small fw-semibold text-secondary">Confirm Password</Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Re-enter password"
                      className={`py-2 px-3 ${errors.confirmPassword ? 'is-invalid' : ''}`}
                      {...register('confirmPassword', {
                        required: 'Confirm password is required',
                        validate: (value) => value === password || 'Passwords do not match'
                      })}
                    />
                    {errors.confirmPassword && (
                      <Form.Control.Feedback type="invalid">
                        {errors.confirmPassword.message}
                      </Form.Control.Feedback>
                    )}
                  </Form.Group>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    variant="primary"
                    className="w-100 py-2.5 fw-semibold rounded-pill glow-btn"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Registering...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                </Form>

                {/* Footer redirection */}
                <div className="text-center mt-4 small text-secondary">
                  Already have an account?{' '}
                  <Link to="/login" className="text-decoration-none text-primary fw-semibold">
                    Sign in
                  </Link>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Register;

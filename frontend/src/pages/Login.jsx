import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { Container, Row, Col, Card, Form, Button, InputGroup } from 'react-bootstrap';

const Login = () => {
  const { login } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      email: localStorage.getItem('rememberedEmail') || '',
      rememberMe: !!localStorage.getItem('rememberedEmail')
    }
  });

  // Find redirect path from location state
  const from = location.state?.from?.pathname || null;

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const loggedUser = await login(data.email, data.password, data.rememberMe);
      
      // Save or clear remembered email
      if (data.rememberMe) {
        localStorage.setItem('rememberedEmail', data.email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      toast.success(`Welcome back, ${loggedUser.name}!`);

      // Redirect based on role
      if (from) {
        navigate(from, { replace: true });
      } else if (loggedUser.role === 'student') {
        navigate('/student/dashboard');
      } else {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center min-vh-100 bg-body-tertiary"
      style={{
        background: 'radial-gradient(circle at 90% 10%, rgba(99, 102, 241, 0.05) 0%, transparent 45%)'
      }}
    >
      <Container>
        <Row className="justify-content-center">
          <Col md={6} lg={5}>
            <Card className="border-0 shadow-lg p-4" style={{ borderRadius: '24px' }}>
              <Card.Body>
                {/* Header branding */}
                <div className="text-center mb-4">
                  <Link to="/" className="text-decoration-none text-primary d-inline-flex align-items-center mb-2 fw-bold font-display fs-3">
                    <i className="fa-solid fa-graduation-cap me-2"></i>Athena LMS
                  </Link>
                  <h5 className="font-display fw-bold text-secondary">Sign in to your account</h5>
                </div>

                <Form onSubmit={handleSubmit(onSubmit)}>
                  {/* Email Field */}
                  <Form.Group className="mb-3" controlId="formBasicEmail">
                    <Form.Label className="small fw-semibold text-secondary">Email address</Form.Label>
                    <Form.Control
                      type="email"
                      placeholder="Enter your registered email"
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

                  {/* Password Field */}
                  <Form.Group className="mb-3" controlId="formBasicPassword">
                    <Form.Label className="small fw-semibold text-secondary">Password</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter password"
                        className={`py-2 px-3 ${errors.password ? 'is-invalid' : ''}`}
                        {...register('password', { required: 'Password is required' })}
                      />
                      <Button
                        variant="outline-secondary"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ borderTopRightRadius: '0.375rem', borderBottomRightRadius: '0.375rem' }}
                      >
                        <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </Button>
                      {errors.password && (
                        <Form.Control.Feedback type="invalid" className="d-block">
                          {errors.password.message}
                        </Form.Control.Feedback>
                      )}
                    </InputGroup>
                  </Form.Group>

                  {/* Options: Remember me & Forgot Password */}
                  <div className="d-flex justify-content-between align-items-center mb-4 small">
                    <Form.Check
                      type="checkbox"
                      id="remember-me-checkbox"
                      label="Remember Me"
                      {...register('rememberMe')}
                    />
                    <Link to="/forgot-password" className="text-decoration-none text-primary fw-medium">
                      Forgot Password?
                    </Link>
                  </div>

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
                        Signing in...
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </Button>
                </Form>

                {/* Footer redirection */}
                <div className="text-center mt-4 small text-secondary">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-decoration-none text-primary fw-semibold">
                    Register here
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

export default Login;

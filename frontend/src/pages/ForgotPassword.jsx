import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import api from '../services/api';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Enter Email, 2: Enter OTP & New Password
  const [emailAddress, setEmailAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const newPassword = watch('newPassword');

  // Step 1: Send OTP
  const onSendOtp = async (data) => {
    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email: data.email });
      setEmailAddress(data.email);
      toast.success('A 6-digit OTP has been sent to your email.');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP. Account not found.');
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2: Reset Password
  const onResetPassword = async (data) => {
    setSubmitting(true);
    try {
      await api.post('/auth/reset-password', {
        email: emailAddress,
        otpCode: data.otpCode,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword
      });
      toast.success('Your password has been reset successfully!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password. Check OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center min-vh-100 bg-body-tertiary"
      style={{
        background: 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.05) 0%, transparent 50%)'
      }}
    >
      <Container>
        <Row className="justify-content-center">
          <Col md={6} lg={5}>
            <Card className="border-0 shadow-lg p-3" style={{ borderRadius: '24px' }}>
              <Card.Body>
                <div className="text-center mb-4">
                  <Link to="/" className="text-decoration-none text-primary d-inline-flex align-items-center mb-2 fw-bold font-display fs-3">
                    <i className="fa-solid fa-graduation-cap me-2"></i>Athena LMS
                  </Link>
                  <h5 className="font-display fw-bold text-secondary">Reset Password</h5>
                </div>

                {step === 1 ? (
                  // Step 1 Form: Email
                  <Form onSubmit={handleSubmit(onSendOtp)}>
                    <p className="text-muted small text-center mb-4">
                      Enter your registered email address below, and we will send you a 6-digit OTP code to verify and reset your password.
                    </p>

                    <Form.Group className="mb-4" controlId="forgotEmail">
                      <Form.Label className="small fw-semibold text-secondary">Email address</Form.Label>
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

                    <Button
                      type="submit"
                      variant="primary"
                      className="w-100 py-2.5 fw-semibold rounded-pill glow-btn"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Sending OTP...
                        </>
                      ) : (
                        'Send Verification Code'
                      )}
                    </Button>
                  </Form>
                ) : (
                  // Step 2 Form: OTP & New Password
                  <Form onSubmit={handleSubmit(onResetPassword)}>
                    <p className="text-muted small text-center mb-4">
                      We have sent an OTP to <strong>{emailAddress}</strong>. Enter the code along with your new password below.
                    </p>

                    {/* OTP Code */}
                    <Form.Group className="mb-3" controlId="forgotOtp">
                      <Form.Label className="small fw-semibold text-secondary">6-digit OTP Code</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter 6-digit code"
                        maxLength="6"
                        className={`py-2 px-3 text-center fw-bold fs-5 letter-spacing-lg ${errors.otpCode ? 'is-invalid' : ''}`}
                        {...register('otpCode', {
                          required: 'OTP code is required',
                          pattern: {
                            value: /^\d{6}$/,
                            message: 'OTP must be exactly 6 numbers'
                          }
                        })}
                      />
                      {errors.otpCode && (
                        <Form.Control.Feedback type="invalid">
                          {errors.otpCode.message}
                        </Form.Control.Feedback>
                      )}
                    </Form.Group>

                    {/* New Password */}
                    <Form.Group className="mb-3" controlId="forgotNewPassword">
                      <Form.Label className="small fw-semibold text-secondary">New Password</Form.Label>
                      <Form.Control
                        type="password"
                        placeholder="Enter new password"
                        className={`py-2 px-3 ${errors.newPassword ? 'is-invalid' : ''}`}
                        {...register('newPassword', {
                          required: 'New password is required',
                          minLength: {
                            value: 6,
                            message: 'Password must be at least 6 characters long'
                          }
                        })}
                      />
                      {errors.newPassword && (
                        <Form.Control.Feedback type="invalid">
                          {errors.newPassword.message}
                        </Form.Control.Feedback>
                      )}
                    </Form.Group>

                    {/* Confirm New Password */}
                    <Form.Group className="mb-4" controlId="forgotConfirmPassword">
                      <Form.Label className="small fw-semibold text-secondary">Confirm New Password</Form.Label>
                      <Form.Control
                        type="password"
                        placeholder="Re-enter new password"
                        className={`py-2 px-3 ${errors.confirmPassword ? 'is-invalid' : ''}`}
                        {...register('confirmPassword', {
                          required: 'Confirm password is required',
                          validate: (value) => value === newPassword || 'Passwords do not match'
                        })}
                      />
                      {errors.confirmPassword && (
                        <Form.Control.Feedback type="invalid">
                          {errors.confirmPassword.message}
                        </Form.Control.Feedback>
                      )}
                    </Form.Group>

                    <Button
                      type="submit"
                      variant="primary"
                      className="w-100 py-2.5 fw-semibold rounded-pill glow-btn"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Resetting Password...
                        </>
                      ) : (
                        'Reset Password'
                      )}
                    </Button>
                  </Form>
                )}

                <div className="text-center mt-4 small text-secondary">
                  Back to{' '}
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

export default ForgotPassword;

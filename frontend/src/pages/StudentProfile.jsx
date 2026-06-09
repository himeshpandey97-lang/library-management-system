import React, { useContext, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Row, Col, Card, Form, Button } from 'react-bootstrap';

const StudentProfile = () => {
  const { user, updateProfile } = useContext(AuthContext);
  const [stats, setStats] = useState({ activeBorrowed: 0, totalHistory: 0, outstandingFines: 0 });
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const { register: regProfile, handleSubmit: handleProfileSubmit, setValue } = useForm();
  const { register: regPassword, handleSubmit: handlePasswordSubmit, watch, reset: resetPasswordForm } = useForm();

  const newPasswordVal = watch('newPassword');

  const fetchProfileStats = async () => {
    try {
      const res = await api.get('/users/profile');
      setStats(res.data.stats);
      
      // Prepopulate form values
      setValue('name', res.data.user.name);
      setValue('email', res.data.user.email);
      setValue('phone', res.data.user.phone);
    } catch (err) {
      toast.error('Failed to load profile metrics');
    }
  };

  useEffect(() => {
    fetchProfileStats();
  }, [setValue]);

  const onUpdateProfile = async (data) => {
    setUpdatingProfile(true);
    try {
      await updateProfile({ name: data.name, email: data.email, phone: data.phone });
      toast.success('Profile updated successfully!');
      fetchProfileStats();
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const onChangePassword = async (data) => {
    setUpdatingPassword(true);
    try {
      await api.put('/users/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword
      });
      toast.success('Password changed successfully!');
      resetPasswordForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div>
      <h3 className="font-display fw-bold mb-4">My Account Settings</h3>

      <Row className="g-4">
        {/* Left column: profile edit & password forms */}
        <Col lg={8}>
          {/* Edit Profile Form */}
          <Card className="premium-card border-0 p-4 mb-4 bg-body">
            <h5 className="font-display fw-bold mb-3">Update Personal Details</h5>
            <Form onSubmit={handleProfileSubmit(onUpdateProfile)}>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="profileName">
                    <Form.Label className="small fw-semibold text-secondary">Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter full name"
                      {...regProfile('name', { required: true })}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="profilePhone">
                    <Form.Label className="small fw-semibold text-secondary">Phone Number</Form.Label>
                    <Form.Control
                      type="tel"
                      placeholder="Phone number"
                      {...regProfile('phone', { required: true })}
                    />
                  </Form.Group>
                </Col>
                <Col md={12}>
                  <Form.Group className="mb-3" controlId="profileEmail">
                    <Form.Label className="small fw-semibold text-secondary">Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      placeholder="Email address"
                      {...regProfile('email', { required: true })}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Button
                type="submit"
                variant="primary"
                className="rounded-pill px-4"
                disabled={updatingProfile}
              >
                {updatingProfile ? 'Saving...' : 'Save Profile'}
              </Button>
            </Form>
          </Card>

          {/* Change Password Form */}
          <Card className="premium-card border-0 p-4 bg-body">
            <h5 className="font-display fw-bold mb-3">Change Security Password</h5>
            <Form onSubmit={handlePasswordSubmit(onChangePassword)}>
              <Form.Group className="mb-3" controlId="profileCurrentPassword">
                <Form.Label className="small fw-semibold text-secondary">Current Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Enter current password"
                  {...regPassword('currentPassword', { required: true })}
                />
              </Form.Group>

              <Row className="g-3">
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="profileNewPassword">
                    <Form.Label className="small fw-semibold text-secondary">New Password</Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Enter new password"
                      {...regPassword('newPassword', { required: true })}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="profileConfirmPassword">
                    <Form.Label className="small fw-semibold text-secondary">Confirm New Password</Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Confirm new password"
                      {...regPassword('confirmPassword', {
                        required: true,
                        validate: (value) => value === newPasswordVal || 'Passwords do not match'
                      })}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Button
                type="submit"
                variant="outline-primary"
                className="rounded-pill px-4"
                disabled={updatingPassword}
              >
                {updatingPassword ? 'Changing...' : 'Change Password'}
              </Button>
            </Form>
          </Card>
        </Col>

        {/* Right column: student profile summaries cards */}
        <Col lg={4}>
          <Card className="premium-card border-0 p-4 text-center bg-body mb-4">
            <div
              className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold mx-auto mb-3"
              style={{ width: '80px', height: '80px', fontSize: '2.5rem' }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <h4 className="font-display fw-bold mb-1">{user?.name}</h4>
            <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1 mb-4 text-capitalize">
              {user?.role}
            </span>

            <hr className="text-secondary" />

            <div className="d-flex justify-content-around mt-4 text-start">
              <div>
                <span className="small text-muted d-block">Active Loans</span>
                <h4 className="fw-bold mt-1 text-primary">{stats.activeBorrowed}</h4>
              </div>
              <div>
                <span className="small text-muted d-block">History count</span>
                <h4 className="fw-bold mt-1 text-success">{stats.totalHistory}</h4>
              </div>
              <div>
                <span className="small text-muted d-block">Fines due</span>
                <h4 className="fw-bold mt-1 text-danger">₹{stats.outstandingFines}</h4>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default StudentProfile;

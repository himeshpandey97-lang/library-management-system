import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Spinner, Alert } from 'react-bootstrap';

const PaymentGatewaySite = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const borrowId = searchParams.get('borrowId');
  const amount = searchParams.get('amount') || '0';
  const initialMethod = searchParams.get('method') || 'card';
  const bookTitle = searchParams.get('title') || 'Outstanding Fine';

  const [paymentMethod, setPaymentMethod] = useState(initialMethod);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form states
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isFlipped, setIsFlipped] = useState(false);
  
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedWallet, setSelectedWallet] = useState('');

  // Handle Card formatters
  const handleCardNumberChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    val = val.substring(0, 16);
    let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    val = val.substring(0, 4);
    if (val.length > 2) {
      val = val.substring(0, 2) + '/' + val.substring(2);
    }
    setCardExpiry(val);
  };

  const handleCvvChange = (e) => {
    let val = e.target.value.replace(/\D/g, '').substring(0, 3);
    setCardCvv(val);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setProcessing(true);

    // Simulate payment authorization delay
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);

      // Redirect back after success animation
      setTimeout(() => {
        navigate(`/student/borrowed?payment=success&borrowId=${borrowId}&method=${paymentMethod}`);
      }, 2500);
    }, 3000);
  };

  return (
    <div className="payment-gateway-wrapper min-vh-100 d-flex align-items-center py-5" style={{ background: '#f3f4f6' }}>
      <style>{`
        .payment-gateway-wrapper {
          font-family: 'Inter', system-ui, sans-serif;
        }
        .security-badge {
          font-size: 0.8rem;
          font-weight: 600;
          color: #059669;
          background: #d1fae5;
          padding: 6px 12px;
          border-radius: 50px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        /* Credit Card styling */
        .credit-card-container {
          perspective: 1000px;
          width: 100%;
          max-width: 340px;
          height: 200px;
          margin: 0 auto 20px auto;
        }
        .credit-card {
          width: 100%;
          height: 100%;
          position: relative;
          transform-style: preserve-3d;
          transition: transform 0.6s;
          border-radius: 15px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.15);
        }
        .credit-card.flipped {
          transform: rotateY(180deg);
        }
        .card-front, .card-back {
          width: 100%;
          height: 100%;
          position: absolute;
          backface-visibility: hidden;
          border-radius: 15px;
          padding: 20px;
          color: white;
          background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .card-back {
          transform: rotateY(180deg);
          background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
          padding: 20px 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .card-magnetic-strip {
          height: 40px;
          background: #000;
          width: 100%;
        }
        .card-signature-cvv {
          padding: 0 20px;
          display: flex;
          align-items: center;
          gap: 15px;
        }
        .card-signature {
          height: 35px;
          background: #e5e7eb;
          flex-grow: 1;
          border-radius: 4px;
        }
        .card-cvv-box {
          background: white;
          color: black;
          font-family: monospace;
          padding: 5px 10px;
          font-weight: bold;
          border-radius: 4px;
          font-size: 1.1rem;
        }
        .card-logo {
          font-size: 1.4rem;
          font-weight: 800;
          font-style: italic;
          letter-spacing: -1px;
        }
        .card-number-display {
          font-size: 1.25rem;
          letter-spacing: 2px;
          font-family: monospace;
          margin: 15px 0;
        }
        .card-holder-info {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          text-transform: uppercase;
        }
        /* Methods sidebar cards */
        .method-selector-card {
          cursor: pointer;
          transition: all 0.25s ease;
          border: 2px solid transparent;
        }
        .method-selector-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
        .method-selector-card.active {
          border-color: #3b82f6;
          background-color: #eff6ff;
        }
        /* Success Screen */
        .success-animation {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 0;
        }
        .checkmark-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: #d1fae5;
          color: #10b981;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          margin-bottom: 20px;
          animation: scaleIn 0.5s ease-out;
        }
        @keyframes scaleIn {
          0% { transform: scale(0); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      <Container>
        {success ? (
          <Row className="justify-content-center">
            <Col md={6} lg={5}>
              <Card className="border-0 shadow-lg text-center p-5" style={{ borderRadius: '24px' }}>
                <Card.Body className="p-0">
                  <div className="success-animation">
                    <div className="checkmark-circle">
                      <i className="fa-solid fa-circle-check"></i>
                    </div>
                    <h4 className="fw-bold mb-2 text-success">Payment Successful!</h4>
                    <p className="text-secondary mb-4">Your fine of <strong>₹{amount}</strong> has been cleared.</p>
                    <div className="d-flex align-items-center justify-content-center gap-2 text-muted small">
                      <Spinner animation="border" size="sm" />
                      <span>Redirecting you back to Athena Library Portal...</span>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        ) : processing ? (
          <Row className="justify-content-center">
            <Col md={6} lg={5}>
              <Card className="border-0 shadow-lg text-center p-5" style={{ borderRadius: '24px' }}>
                <Card.Body className="p-0 py-4">
                  <Spinner animation="border" variant="primary" style={{ width: '4rem', height: '4rem', borderWidth: '6px' }} className="mb-4" />
                  <h5 className="fw-bold mb-2">Authorizing Payment</h5>
                  <p className="text-muted small">Please do not refresh or close this tab. Connecting to secure servers...</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        ) : (
          <Row className="justify-content-center">
            <Col lg={9}>
              {/* Header Info */}
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-2">
                  <i className="fa-solid fa-shield-halved fa-2x text-primary"></i>
                  <div>
                    <h4 className="fw-bold m-0 font-display">Secure Pay Gateway</h4>
                    <span className="text-muted small">Athena Payment Solutions</span>
                  </div>
                </div>
                <div className="security-badge">
                  <i className="fa-solid fa-lock"></i>
                  <span>256-Bit SSL Encrypted</span>
                </div>
              </div>

              <Row className="g-4">
                {/* Left: Summary & Payment methods */}
                <Col md={5}>
                  <Card className="border-0 shadow-sm p-4 mb-4 bg-white" style={{ borderRadius: '16px' }}>
                    <h6 className="fw-bold text-secondary mb-3">Order Summary</h6>
                    <div className="border-bottom pb-3 mb-3">
                      <div className="small text-muted mb-1">Payment For:</div>
                      <div className="fw-bold text-truncate" title={bookTitle}>{bookTitle}</div>
                      <div className="small text-muted mt-1">Record ID: {borrowId}</div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-bold text-dark">Amount Due:</span>
                      <span className="fs-3 fw-extrabold text-primary">₹{amount}</span>
                    </div>
                  </Card>

                  <h6 className="fw-bold text-secondary mb-3 px-1">Payment Method</h6>
                  <div className="d-flex flex-column gap-2">
                    {[
                      { id: 'card', name: 'Credit / Debit Card', icon: 'fa-credit-card' },
                      { id: 'upi', name: 'UPI (GPay / PhonePe / QR)', icon: 'fa-mobile-screen-button' },
                      { id: 'netbanking', name: 'Net Banking', icon: 'fa-building-columns' },
                      { id: 'wallet', name: 'Digital Wallets', icon: 'fa-wallet' }
                    ].map((m) => (
                      <Card
                        key={m.id}
                        className={`method-selector-card border-2 p-3 ${paymentMethod === m.id ? 'active' : ''}`}
                        onClick={() => setPaymentMethod(m.id)}
                        style={{ borderRadius: '12px' }}
                      >
                        <Card.Body className="p-0 d-flex align-items-center gap-3">
                          <i className={`fa-solid ${m.icon} fa-lg ${paymentMethod === m.id ? 'text-primary' : 'text-secondary'}`}></i>
                          <span className={`fw-semibold ${paymentMethod === m.id ? 'text-primary' : 'text-dark'}`}>{m.name}</span>
                        </Card.Body>
                      </Card>
                    ))}
                  </div>
                </Col>

                {/* Right: Checkout fields */}
                <Col md={7}>
                  <Card className="border-0 shadow-sm p-4 bg-white h-100" style={{ borderRadius: '16px' }}>
                    <Card.Body className="p-0 d-flex flex-column h-100">
                      
                      {/* CARD SECTION */}
                      {paymentMethod === 'card' && (
                        <Form onSubmit={handleSubmit} className="d-flex flex-column h-100">
                          <h5 className="fw-bold mb-4">Card Details</h5>
                          
                          {/* Credit Card Visual */}
                          <div className="credit-card-container">
                            <div className={`credit-card ${isFlipped ? 'flipped' : ''}`}>
                              <div className="card-front">
                                <div className="d-flex justify-content-between align-items-center">
                                  <span className="small">Credit / Debit Card</span>
                                  <span className="card-logo">VISA</span>
                                </div>
                                <div className="card-number-display">
                                  {cardNumber || '•••• •••• •••• ••••'}
                                </div>
                                <div className="card-holder-info">
                                  <div>
                                    <div style={{ fontSize: '0.55rem', opacity: 0.7 }}>Card Holder</div>
                                    <div className="fw-bold">{cardName || 'YOUR FULL NAME'}</div>
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.55rem', opacity: 0.7 }}>Expiry</div>
                                    <div className="fw-bold">{cardExpiry || 'MM/YY'}</div>
                                  </div>
                                </div>
                              </div>
                              <div className="card-back">
                                <div className="card-magnetic-strip"></div>
                                <div className="card-signature-cvv">
                                  <div className="card-signature"></div>
                                  <div className="card-cvv-box">{cardCvv || '•••'}</div>
                                </div>
                                <div className="text-end px-3" style={{ fontSize: '0.5rem', opacity: 0.5 }}>
                                  ATHENA SECURE CARD SYSTEM
                                </div>
                              </div>
                            </div>
                          </div>

                          <Form.Group className="mb-3">
                            <Form.Label className="small fw-semibold text-secondary">Cardholder Name</Form.Label>
                            <Form.Control
                              type="text"
                              required
                              placeholder="Name on Card"
                              value={cardName}
                              onChange={(e) => setCardName(e.target.value.toUpperCase())}
                              onFocus={() => setIsFlipped(false)}
                            />
                          </Form.Group>

                          <Form.Group className="mb-3">
                            <Form.Label className="small fw-semibold text-secondary">Card Number</Form.Label>
                            <Form.Control
                              type="text"
                              required
                              placeholder="1234 5678 9012 3456"
                              value={cardNumber}
                              onChange={handleCardNumberChange}
                              onFocus={() => setIsFlipped(false)}
                            />
                          </Form.Group>

                          <Row className="g-3 mb-4">
                            <Col xs={6}>
                              <Form.Group>
                                <Form.Label className="small fw-semibold text-secondary">Expiry Date</Form.Label>
                                <Form.Control
                                  type="text"
                                  required
                                  placeholder="MM/YY"
                                  value={cardExpiry}
                                  onChange={handleExpiryChange}
                                  onFocus={() => setIsFlipped(false)}
                                />
                              </Form.Group>
                            </Col>
                            <Col xs={6}>
                              <Form.Group>
                                <Form.Label className="small fw-semibold text-secondary">CVV</Form.Label>
                                <Form.Control
                                  type="password"
                                  required
                                  placeholder="123"
                                  value={cardCvv}
                                  onChange={handleCvvChange}
                                  onFocus={() => setIsFlipped(true)}
                                  onBlur={() => setIsFlipped(false)}
                                />
                              </Form.Group>
                            </Col>
                          </Row>

                          <Button type="submit" variant="primary" size="lg" className="w-100 py-3 mt-auto rounded-pill fw-semibold shadow-sm">
                            Pay Securely ₹{amount}
                          </Button>
                        </Form>
                      )}

                      {/* UPI SECTION */}
                      {paymentMethod === 'upi' && (
                        <Form onSubmit={handleSubmit} className="d-flex flex-column h-100">
                          <h5 className="fw-bold mb-3">UPI Payment</h5>
                          <p className="text-secondary small mb-4">Scan the QR code below or enter your UPI ID to complete the transaction.</p>

                          <div className="text-center p-3 border rounded-3 bg-light mb-4" style={{ maxWidth: '280px', margin: '0 auto' }}>
                            <div className="d-inline-block p-2 bg-white rounded-3 mb-2 shadow-sm">
                              {/* QR Code visual representation */}
                              <svg width="150" height="150" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect width="100" height="100" fill="white"/>
                                <rect x="5" y="5" width="25" height="25" fill="black" stroke="black" stroke-width="2"/>
                                <rect x="10" y="10" width="15" height="15" fill="white"/>
                                <rect x="5" y="70" width="25" height="25" fill="black" stroke="black" stroke-width="2"/>
                                <rect x="10" y="75" width="15" height="15" fill="white"/>
                                <rect x="70" y="5" width="25" height="25" fill="black" stroke="black" stroke-width="2"/>
                                <rect x="75" y="10" width="15" height="15" fill="white"/>
                                {/* Mock QR Dots */}
                                <rect x="40" y="15" width="10" height="10" fill="black"/>
                                <rect x="55" y="25" width="10" height="10" fill="black"/>
                                <rect x="45" y="45" width="15" height="15" fill="black"/>
                                <rect x="15" y="45" width="10" height="10" fill="black"/>
                                <rect x="75" y="45" width="10" height="15" fill="black"/>
                                <rect x="75" y="70" width="15" height="15" fill="black"/>
                                <rect x="40" y="75" width="15" height="10" fill="black"/>
                              </svg>
                            </div>
                            <div className="small fw-bold text-dark mb-1">Scan QR with GPay / PhonePe</div>
                            <div className="small text-muted" style={{ fontSize: '0.7rem' }}>Merchant: Athena Library Portal</div>
                          </div>

                          <Form.Group className="mb-4">
                            <Form.Label className="small fw-semibold text-secondary">Or Enter UPI ID</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="username@okaxis"
                              value={upiId}
                              onChange={(e) => setUpiId(e.target.value)}
                              required={!upiId}
                            />
                            <Form.Text className="text-muted">Example: name@ybl, mobile@paytm</Form.Text>
                          </Form.Group>

                          <Button type="submit" variant="primary" size="lg" className="w-100 py-3 mt-auto rounded-pill fw-semibold shadow-sm">
                            Authorize & Pay ₹{amount}
                          </Button>
                        </Form>
                      )}

                      {/* NET BANKING SECTION */}
                      {paymentMethod === 'netbanking' && (
                        <Form onSubmit={handleSubmit} className="d-flex flex-column h-100">
                          <h5 className="fw-bold mb-3">Net Banking</h5>
                          <p className="text-secondary small mb-4">Select your bank from the list below. We will redirect you to your bank's secure page.</p>

                          <Form.Group className="mb-4">
                            <Form.Label className="small fw-semibold text-secondary">Select Bank</Form.Label>
                            <Form.Select
                              value={selectedBank}
                              onChange={(e) => setSelectedBank(e.target.value)}
                              required
                            >
                              <option value="">-- Choose a Bank --</option>
                              <option value="sbi">State Bank of India (SBI)</option>
                              <option value="hdfc">HDFC Bank</option>
                              <option value="icici">ICICI Bank</option>
                              <option value="axis">Axis Bank</option>
                              <option value="kotak">Kotak Mahindra Bank</option>
                              <option value="pnb">Punjab National Bank (PNB)</option>
                            </Form.Select>
                          </Form.Group>

                          <Alert variant="info" className="small mb-4">
                            <i className="fa-solid fa-circle-info me-2"></i>
                            After clicking pay, you will be redirected to your selected bank's authorization page to securely verify credentials.
                          </Alert>

                          <Button type="submit" variant="primary" size="lg" className="w-100 py-3 mt-auto rounded-pill fw-semibold shadow-sm">
                            Proceed to Bank Portal
                          </Button>
                        </Form>
                      )}

                      {/* WALLET SECTION */}
                      {paymentMethod === 'wallet' && (
                        <Form onSubmit={handleSubmit} className="d-flex flex-column h-100">
                          <h5 className="fw-bold mb-3">Digital Wallets</h5>
                          <p className="text-secondary small mb-4">Select a digital wallet to authorize this transaction.</p>

                          <Form.Group className="mb-4">
                            <Form.Label className="small fw-semibold text-secondary">Select Wallet</Form.Label>
                            <Form.Select
                              value={selectedWallet}
                              onChange={(e) => setSelectedWallet(e.target.value)}
                              required
                            >
                              <option value="">-- Choose a Wallet --</option>
                              <option value="paytm">Paytm Wallet</option>
                              <option value="amazon">Amazon Pay</option>
                              <option value="phonepe">PhonePe Wallet</option>
                              <option value="mobikwik">MobiKwik</option>
                            </Form.Select>
                          </Form.Group>

                          <Alert variant="info" className="small mb-4">
                            <i className="fa-solid fa-circle-info me-2"></i>
                            An OTP request will be sent to the phone number linked with your digital wallet to authorize transaction.
                          </Alert>

                          <Button type="submit" variant="primary" size="lg" className="w-100 py-3 mt-auto rounded-pill fw-semibold shadow-sm">
                            Pay via Wallet
                          </Button>
                        </Form>
                      )}

                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Col>
          </Row>
        )}
      </Container>
    </div>
  );
};

export default PaymentGatewaySite;

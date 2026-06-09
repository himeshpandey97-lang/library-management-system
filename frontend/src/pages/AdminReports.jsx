import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Card, Button, Row, Col, Spinner } from 'react-bootstrap';
import {
  generateInventoryReport,
  generateUserActivityReport,
  generateFineLedgerReport,
  generateBorrowHistoryReport
} from '../utils/pdfGenerator';

const AdminReports = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportsData = async () => {
      try {
        const res = await api.get('/reports/dataset');
        setReportData(res.data.data);
      } catch (err) {
        toast.error('Failed to load reporting database assets');
      } finally {
        setLoading(false);
      }
    };

    fetchReportsData();
  }, []);

  const downloadInventoryReport = () => {
    if (!reportData?.inventory || reportData.inventory.length === 0) {
      toast.warning('No inventory records found');
      return;
    }
    generateInventoryReport(reportData.inventory);
    toast.success('Inventory PDF report downloaded successfully!');
  };

  const downloadUserActivityReport = () => {
    if (!reportData?.userActivity || reportData.userActivity.length === 0) {
      toast.warning('No student membership logs found');
      return;
    }
    generateUserActivityReport(reportData.userActivity);
    toast.success('User activity PDF report downloaded successfully!');
  };

  const downloadFineHistoryReport = () => {
    if (!reportData?.fineLedger || reportData.fineLedger.length === 0) {
      toast.warning('No fine entries available to download');
      return;
    }
    generateFineLedgerReport(reportData.fineLedger);
    toast.success('Fine ledger PDF report downloaded successfully!');
  };

  const downloadBorrowLogsReport = () => {
    if (!reportData?.borrowHistory || reportData.borrowHistory.length === 0) {
      toast.warning('No borrow records to export');
      return;
    }
    generateBorrowHistoryReport(reportData.borrowHistory);
    toast.success('Borrow logs PDF report downloaded successfully!');
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" color="primary" />
        <p className="mt-2 text-muted">Indexing reporting assets...</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-display fw-bold mb-4">Reports Center</h3>
      <p className="text-muted mb-4">
        Generate and download professional, formatted PDF reports documenting library operations.
      </p>

      <Row className="g-4">
        {/* Card 1: Inventory */}
        <Col md={6}>
          <Card className="premium-card border-0 p-4 bg-body h-100 d-flex flex-column justify-content-between">
            <Card.Body className="p-0">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-primary-subtle text-primary rounded-circle p-3 me-3">
                  <i className="fa-solid fa-boxes-stacked fa-xl"></i>
                </div>
                <div>
                  <h5 className="font-display fw-bold m-0">Book Inventory Report</h5>
                  <span className="text-muted small">Comprehensive catalog audit list</span>
                </div>
              </div>
              <p className="text-muted small mb-4">
                Lists all book titles, authors, ISBNs, categories, active available copies, 
                and rack shelf locations for shelf audits.
              </p>
            </Card.Body>
            <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-auto">
              <span className="small text-secondary fw-semibold">
                {reportData?.inventory?.length || 0} unique titles
              </span>
              <Button onClick={downloadInventoryReport} variant="primary" className="rounded-pill px-4">
                <i className="fa-solid fa-file-pdf me-2"></i>Download PDF
              </Button>
            </div>
          </Card>
        </Col>

        {/* Card 2: User Activity */}
        <Col md={6}>
          <Card className="premium-card border-0 p-4 bg-body h-100 d-flex flex-column justify-content-between">
            <Card.Body className="p-0">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-success-subtle text-success rounded-circle p-3 me-3">
                  <i className="fa-solid fa-id-card-clip fa-xl"></i>
                </div>
                <div>
                  <h5 className="font-display fw-bold m-0">User Activity Report</h5>
                  <span className="text-muted small">Student memberships and metrics list</span>
                </div>
              </div>
              <p className="text-muted small mb-4">
                Contains registration info, emails, active borrowing counts, historical checkout counts, 
                and account suspension status.
              </p>
            </Card.Body>
            <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-auto">
              <span className="small text-secondary fw-semibold">
                {reportData?.userActivity?.length || 0} students
              </span>
              <Button onClick={downloadUserActivityReport} variant="primary" className="rounded-pill px-4">
                <i className="fa-solid fa-file-pdf me-2"></i>Download PDF
              </Button>
            </div>
          </Card>
        </Col>

        {/* Card 3: Fine History Ledger */}
        <Col md={6}>
          <Card className="premium-card border-0 p-4 bg-body h-100 d-flex flex-column justify-content-between">
            <Card.Body className="p-0">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-danger-subtle text-danger rounded-circle p-3 me-3">
                  <i className="fa-solid fa-hand-holding-dollar fa-xl"></i>
                </div>
                <div>
                  <h5 className="font-display fw-bold m-0">Library Fine Ledger</h5>
                  <span className="text-muted small">Outstanding and cleared fine transaction reports</span>
                </div>
              </div>
              <p className="text-muted small mb-4">
                Lists accumulated fines, transaction sources (student name and book title), 
                payment status (Paid vs Unpaid), and dates.
              </p>
            </Card.Body>
            <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-auto">
              <span className="small text-secondary fw-semibold">
                {reportData?.fineLedger?.length || 0} fine entries
              </span>
              <Button onClick={downloadFineHistoryReport} variant="primary" className="rounded-pill px-4">
                <i className="fa-solid fa-file-pdf me-2"></i>Download PDF
              </Button>
            </div>
          </Card>
        </Col>

        {/* Card 4: Borrow transaction history logs */}
        <Col md={6}>
          <Card className="premium-card border-0 p-4 bg-body h-100 d-flex flex-column justify-content-between">
            <Card.Body className="p-0">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-info-subtle text-info rounded-circle p-3 me-3">
                  <i className="fa-solid fa-clock-rotate-left fa-xl"></i>
                </div>
                <div>
                  <h5 className="font-display fw-bold m-0">Borrow transaction history</h5>
                  <span className="text-muted small">Full log of all issues and returns</span>
                </div>
              </div>
              <p className="text-muted small mb-4">
                Full chronological ledger documenting every book issue, due date parameters, 
                actual return dates, borrow status, and fines.
              </p>
            </Card.Body>
            <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-auto">
              <span className="small text-secondary fw-semibold">
                {reportData?.borrowHistory?.length || 0} loan entries
              </span>
              <Button onClick={downloadBorrowLogsReport} variant="primary" className="rounded-pill px-4">
                <i className="fa-solid fa-file-pdf me-2"></i>Download PDF
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminReports;

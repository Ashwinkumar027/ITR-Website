import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUploadWithPreview from '../components/FileUploadWithPreview';
import './HUFForm.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export default function GSTReturnFilingForm() {
  const navigate = useNavigate();
  const [salesRMs, setSalesRMs] = useState([]);
  const [form, setForm] = useState({
    gstin: '',
    legal_name: '',
    return_type: 'GSTR-1 + GSTR-3B',
    filing_frequency: 'Monthly',
    return_period: '',
    turnover_bucket: 'Below 5 Lakhs',
    total_taxable_sales: '',
    total_itc_claimed: '',
    remarks: '',
    contact_name: '',
    email: '',
    mobile: '',
    sales_rm: '',
  });
  const [files, setFiles] = useState({
    sales_register_file: null,
    purchase_register_file: null,
    bank_statement_file: null,
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/method/payu_frappe.api.get_active_sales_rms`)
      .then((r) => r.json())
      .then((d) => {
        if (d.message && Array.isArray(d.message)) setSalesRMs(d.message);
      })
      .catch(() => {});
  }, []);

  const isNilReturn = form.turnover_bucket === 'Nil Return';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'gstin' ? value.toUpperCase() : value,
    }));
  };

  const validateBeforeConfirm = (e) => {
    e.preventDefault();
    setError('');
    if (!GSTIN_REGEX.test(form.gstin)) {
      setError('Invalid 15-character GSTIN format (e.g. 33ABCDE1234F1Z5).');
      return;
    }
    if (!form.legal_name.trim() || !form.return_period.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
      setError('Please fill all required fields.');
      return;
    }
    setShowConfirm(true);
  };

  const handleFinalSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v || ''));
      if (!isNilReturn) {
        Object.entries(files).forEach(([k, f]) => {
          if (f) fd.append(k, f);
        });
      }

      const res = await fetch(`${API_BASE}/api/method/payu_frappe.api.submit_gst_return_filing`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || data.message?.status === 'error') {
        throw new Error(data.message?.message || 'Submission failed');
      }
      navigate('/itr-success', {
        state: {
          service: 'GST Return Filing',
          referenceId: data.message?.name,
          applicantName: form.legal_name,
        },
      });
    } catch (err) {
      setError(err.message || 'Failed to submit GST Return Filing.');
      setShowConfirm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="huf-form-page">
      <div className="huf-form-container">
        <div className="huf-form-header">
          <h1>GST Return Filing</h1>
          <p>Periodic return intake with live 15-character GSTIN validation and sales summary.</p>
        </div>

        {error && <div className="huf-error-banner">{error}</div>}

        <form onSubmit={validateBeforeConfirm} className="huf-form">
          <div className="huf-section">
            <h3>1. Taxpayer & Return Details</h3>
            <div className="huf-grid-2">
              <div className="huf-field">
                <label>GSTIN (15-Character) *</label>
                <input name="gstin" maxLength={15} placeholder="33ABCDE1234F1Z5" value={form.gstin} onChange={handleChange} required />
              </div>
              <div className="huf-field">
                <label>Legal / Trade Name *</label>
                <input name="legal_name" value={form.legal_name} onChange={handleChange} required />
              </div>
              <div className="huf-field">
                <label>Return Type *</label>
                <select name="return_type" value={form.return_type} onChange={handleChange}>
                  <option>GSTR-1 + GSTR-3B</option>
                  <option>GSTR-1</option>
                  <option>GSTR-3B</option>
                  <option>GSTR-9 Annual</option>
                  <option>CMP-08</option>
                </select>
              </div>
              <div className="huf-field">
                <label>Filing Frequency</label>
                <select name="filing_frequency" value={form.filing_frequency} onChange={handleChange}>
                  <option>Monthly</option>
                  <option>Quarterly (QRMP)</option>
                  <option>Annual</option>
                </select>
              </div>
              <div className="huf-field">
                <label>Return Period *</label>
                <input name="return_period" placeholder="e.g. Nov 2026 / Q3 FY26-27" value={form.return_period} onChange={handleChange} required />
              </div>
              <div className="huf-field">
                <label>Turnover Bucket</label>
                <select name="turnover_bucket" value={form.turnover_bucket} onChange={handleChange}>
                  <option>Nil Return</option>
                  <option>Below 5 Lakhs</option>
                  <option>5 Lakhs - 25 Lakhs</option>
                  <option>25 Lakhs - 1 Crore</option>
                  <option>Above 1 Crore</option>
                </select>
              </div>
              {!isNilReturn && (
                <>
                  <div className="huf-field">
                    <label>Total Taxable Sales (₹)</label>
                    <input type="number" name="total_taxable_sales" value={form.total_taxable_sales} onChange={handleChange} />
                  </div>
                  <div className="huf-field">
                    <label>Total ITC Claimed (₹)</label>
                    <input type="number" name="total_itc_claimed" value={form.total_itc_claimed} onChange={handleChange} />
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="huf-section">
            <h3>2. Contact & Assigned Sales RM</h3>
            <div className="huf-grid-2">
              <div className="huf-field">
                <label>Contact Person Name *</label>
                <input name="contact_name" value={form.contact_name} onChange={handleChange} required />
              </div>
              <div className="huf-field">
                <label>Email</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} />
              </div>
              <div className="huf-field">
                <label>Mobile Number *</label>
                <input name="mobile" value={form.mobile} onChange={handleChange} required />
              </div>
              <div className="huf-field">
                <label>Assigned Sales RM</label>
                <select name="sales_rm" value={form.sales_rm} onChange={handleChange}>
                  <option value="">-- Select Sales RM --</option>
                  {salesRMs.map((rm) => (
                    <option key={rm.name} value={rm.name}>{rm.full_name || rm.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {!isNilReturn && (
            <div className="huf-section">
              <h3>3. Sales & Purchase Registers</h3>
              <div className="huf-grid-2">
                <FileUploadWithPreview label="Sales Register / Invoices" file={files.sales_register_file} onFileSelect={(f) => setFiles((p) => ({ ...p, sales_register_file: f }))} />
                <FileUploadWithPreview label="Purchase Register / ITC Summary" file={files.purchase_register_file} onFileSelect={(f) => setFiles((p) => ({ ...p, purchase_register_file: f }))} />
                <FileUploadWithPreview label="Bank Statement (Optional)" file={files.bank_statement_file} onFileSelect={(f) => setFiles((p) => ({ ...p, bank_statement_file: f }))} />
              </div>
            </div>
          )}

          <div className="huf-actions">
            <button type="submit" className="huf-submit-btn">Review & Submit GST Return</button>
          </div>
        </form>
      </div>

      {showConfirm && (
        <div className="huf-modal-overlay">
          <div className="huf-modal">
            <h3>Confirm GST Return Filing</h3>
            <p><strong>GSTIN:</strong> {form.gstin}</p>
            <p><strong>Legal Name:</strong> {form.legal_name}</p>
            <p><strong>Return Type:</strong> {form.return_type} ({form.return_period})</p>
            <p><strong>Turnover Bucket:</strong> {form.turnover_bucket}</p>
            <p><strong>Contact:</strong> {form.contact_name} ({form.mobile})</p>
            <div className="huf-modal-actions">
              <button type="button" onClick={() => setShowConfirm(false)} disabled={submitting}>Edit</button>
              <button type="button" className="primary" onClick={handleFinalSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

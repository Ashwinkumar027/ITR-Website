import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUploadWithPreview from '../components/FileUploadWithPreview';
import './HUFForm.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const INDIAN_STATES = [
  'Tamil Nadu', 'Karnataka', 'Maharashtra', 'Delhi', 'Telangana', 'Andhra Pradesh',
  'Kerala', 'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'West Bengal', 'Haryana',
  'Punjab', 'Madhya Pradesh', 'Bihar', 'Odisha', 'Other'
];

export default function GSTRegistrationForm() {
  const navigate = useNavigate();
  const [salesRMs, setSalesRMs] = useState([]);
  const [form, setForm] = useState({
    legal_business_name: '',
    trade_name: '',
    constitution_of_business: 'Proprietorship',
    pan_number: '',
    nature_of_business: 'Service',
    business_state: 'Tamil Nadu',
    premises_type: 'Rented',
    estimated_annual_turnover_slab: 'Below 20 Lakhs',
    principal_place_address: '',
    contact_name: '',
    email: '',
    mobile: '',
    whatsapp_number: '',
    sales_rm: '',
  });
  const [files, setFiles] = useState({
    pan_card_file: null,
    aadhaar_card_file: null,
    premises_proof_file: null,
    bank_proof_file: null,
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'pan_number' ? value.toUpperCase() : value,
    }));
  };

  const validateBeforeConfirm = (e) => {
    e.preventDefault();
    setError('');
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(form.pan_number)) {
      setError('Please enter a valid 10-character PAN (e.g. ABCDE1234F).');
      return;
    }
    if (!form.legal_business_name.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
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
      Object.entries(files).forEach(([k, f]) => {
        if (f) fd.append(k, f);
      });

      const res = await fetch(`${API_BASE}/api/method/payu_frappe.api.submit_gst_registration`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || data.message?.status === 'error') {
        throw new Error(data.message?.message || 'Submission failed');
      }
      navigate('/itr-success', {
        state: {
          service: 'GST Registration',
          referenceId: data.message?.name,
          applicantName: form.legal_business_name,
        },
      });
    } catch (err) {
      setError(err.message || 'Failed to submit GST Registration.');
      setShowConfirm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="huf-form-page">
      <div className="huf-form-container">
        <div className="huf-form-header">
          <h1>GST Registration</h1>
          <p>New GST applicant intake with turnover categorization and premises proof.</p>
        </div>

        {error && <div className="huf-error-banner">{error}</div>}

        <form onSubmit={validateBeforeConfirm} className="huf-form">
          <div className="huf-section">
            <h3>1. Entity & Business Details</h3>
            <div className="huf-grid-2">
              <div className="huf-field">
                <label>Legal Business Name *</label>
                <input name="legal_business_name" value={form.legal_business_name} onChange={handleChange} required />
              </div>
              <div className="huf-field">
                <label>Trade Name</label>
                <input name="trade_name" value={form.trade_name} onChange={handleChange} />
              </div>
              <div className="huf-field">
                <label>Constitution of Business *</label>
                <select name="constitution_of_business" value={form.constitution_of_business} onChange={handleChange}>
                  <option>Proprietorship</option>
                  <option>Partnership</option>
                  <option>Private Limited</option>
                  <option>LLP</option>
                  <option>HUF</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="huf-field">
                <label>PAN Number *</label>
                <input name="pan_number" maxLength={10} placeholder="ABCDE1234F" value={form.pan_number} onChange={handleChange} required />
              </div>
              <div className="huf-field">
                <label>Business State *</label>
                <select name="business_state" value={form.business_state} onChange={handleChange}>
                  {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="huf-field">
                <label>Estimated Annual Turnover Slab *</label>
                <select name="estimated_annual_turnover_slab" value={form.estimated_annual_turnover_slab} onChange={handleChange}>
                  <option>Below 20 Lakhs</option>
                  <option>20 Lakhs - 40 Lakhs</option>
                  <option>40 Lakhs - 1.5 Crore</option>
                  <option>Above 1.5 Crore</option>
                </select>
              </div>
              <div className="huf-field">
                <label>Nature of Business</label>
                <select name="nature_of_business" value={form.nature_of_business} onChange={handleChange}>
                  <option>Service</option>
                  <option>Trading</option>
                  <option>Manufacturing</option>
                  <option>E-Commerce</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="huf-field">
                <label>Premises Type</label>
                <select name="premises_type" value={form.premises_type} onChange={handleChange}>
                  <option>Rented</option>
                  <option>Owned</option>
                  <option>Consent / Shared</option>
                </select>
              </div>
            </div>
            <div className="huf-field" style={{ marginTop: '12px' }}>
              <label>Principal Place of Business Address</label>
              <textarea name="principal_place_address" rows={2} value={form.principal_place_address} onChange={handleChange} />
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

          <div className="huf-section">
            <h3>3. Document Attachments</h3>
            <div className="huf-grid-2">
              <FileUploadWithPreview label="Upload PAN Card" file={files.pan_card_file} onFileSelect={(f) => setFiles((p) => ({ ...p, pan_card_file: f }))} />
              <FileUploadWithPreview label="Upload Aadhaar Card" file={files.aadhaar_card_file} onFileSelect={(f) => setFiles((p) => ({ ...p, aadhaar_card_file: f }))} />
              <FileUploadWithPreview label="Premises Proof (EB Bill / Rent Agreement / NOC)" file={files.premises_proof_file} onFileSelect={(f) => setFiles((p) => ({ ...p, premises_proof_file: f }))} />
              <FileUploadWithPreview label="Bank Proof (Cancelled Cheque / Passbook)" file={files.bank_proof_file} onFileSelect={(f) => setFiles((p) => ({ ...p, bank_proof_file: f }))} />
            </div>
          </div>

          <div className="huf-actions">
            <button type="submit" className="huf-submit-btn">Review & Submit GST Registration</button>
          </div>
        </form>
      </div>

      {showConfirm && (
        <div className="huf-modal-overlay">
          <div className="huf-modal">
            <h3>Confirm GST Registration Details</h3>
            <p><strong>Legal Name:</strong> {form.legal_business_name}</p>
            <p><strong>PAN:</strong> {form.pan_number}</p>
            <p><strong>State:</strong> {form.business_state}</p>
            <p><strong>Turnover Slab:</strong> {form.estimated_annual_turnover_slab}</p>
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

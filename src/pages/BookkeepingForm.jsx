import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import RMBadge from "../components/RMBadge";
import SalesRMSearch from "../components/SalesRMSearch";
import PreConfirmationModal from "../components/PreConfirmationModal";
import FileUploadWithPreview from "../components/FileUploadWithPreview";
import { API_BASE_URL } from "../api";
import "./HUFForm.css";

export default function BookkeepingForm() {
  const navigate = useNavigate();
  const [salesRM, setSalesRM] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    business_name: "",
    business_type: "Proprietorship",
    annual_turnover_slab: "Below 20 Lakhs",
    monthly_invoice_volume: "Below 50",
    bank_accounts_count: "1",
    accounting_software: "Tally Prime",
    remarks: "",
    contact_name: "",
    email: "",
    mobile: "",
  });

  const [files, setFiles] = useState({
    sample_bank_statement_file: null,
    gst_or_pan_file: null,
  });

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleOpenReview = (e) => {
    e.preventDefault();
    setError("");
    if (!form.business_name.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
      setError("Please fill Business Name, Contact Name, and Mobile Number.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setIsReviewOpen(true);
  };

  const handleConfirmSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v || ""));
      fd.append("sales_rm", salesRM ? salesRM.user : "");
      Object.entries(files).forEach(([k, f]) => { if (f) fd.append(k, f); });

      const res = await fetch(`${API_BASE_URL}/api/method/payu_frappe.api.submit_bookkeeping_service`, {
        method: "POST",
        body: fd,
      });
      const text = await res.text();
      let data = {};
      try { data = JSON.parse(text); } catch { throw new Error("Server returned an unexpected response. Please verify Frappe UAT is updated."); }
      if (!res.ok || data.message?.status === "error") {
        throw new Error(data.message?.message || data.exception || "Submission failed");
      }
      setIsReviewOpen(false);
      navigate(`/success/${data.message?.name || "submitted"}`, { state: { serviceName: "Book Keeping & Accounting" } });
    } catch (err) {
      setError(err.message || "Failed to submit Bookkeeping request.");
      setIsReviewOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoading(false);
    }
  };

  const attachedCount = Object.values(files).filter(Boolean).length;

  return (
    <div className="huf-page-container" style={{ paddingTop: "96px" }}>
      <div className="huf-wrapper">
        <div className="huf-header-bar">
          <div className="huf-breadcrumb"><Link to="/services">← Back to Services</Link></div>
          <div className="huf-title-row">
            <div>
              <h1>Book Keeping & Accounting</h1>
              <p>Monthly accounting intake with turnover, invoice volume, and software preference.</p>
            </div>
            <RMBadge salesRM={salesRM} />
          </div>
        </div>

        {error && (
          <div className="huf-error-banner" style={{ background: "#fef2f2", color: "#b91c1c", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px", border: "1px solid #fecaca" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleOpenReview} className="huf-form-card">
          <div className="huf-section-box">
            <h2 className="huf-section-title">1. Business & Accounting Volume</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>Business / Entity Name *</label>
                <input name="business_name" value={form.business_name} onChange={handleChange} required />
              </div>
              <div className="huf-input-group">
                <label>Business Type *</label>
                <select name="business_type" value={form.business_type} onChange={handleChange}>
                  <option>Proprietorship</option>
                  <option>Partnership</option>
                  <option>Private Limited</option>
                  <option>LLP</option>
                  <option>Freelancer / Professional</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Annual Turnover Slab</label>
                <select name="annual_turnover_slab" value={form.annual_turnover_slab} onChange={handleChange}>
                  <option>Below 20 Lakhs</option>
                  <option>20 Lakhs - 1 Crore</option>
                  <option>1 Crore - 5 Crore</option>
                  <option>Above 5 Crore</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Monthly Invoice Volume *</label>
                <select name="monthly_invoice_volume" value={form.monthly_invoice_volume} onChange={handleChange}>
                  <option>Below 50</option>
                  <option>50 - 200</option>
                  <option>200 - 500</option>
                  <option>Above 500</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Bank Accounts Count</label>
                <select name="bank_accounts_count" value={form.bank_accounts_count} onChange={handleChange}>
                  <option>1</option>
                  <option>2 - 3</option>
                  <option>4 - 5</option>
                  <option>More than 5</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Accounting Software Preference</label>
                <select name="accounting_software" value={form.accounting_software} onChange={handleChange}>
                  <option>Tally Prime</option>
                  <option>Zoho Books</option>
                  <option>QuickBooks</option>
                  <option>Busy</option>
                  <option>Excel / No Software Yet</option>
                </select>
              </div>
              <div className="huf-input-group full-width">
                <label>Additional Notes</label>
                <textarea name="remarks" rows={2} value={form.remarks} onChange={handleChange} placeholder="Any specific reporting or reconciliation needs..." />
              </div>
            </div>
          </div>

          <div className="huf-section-box">
            <h2 className="huf-section-title">2. Contact & Assigned Sales RM</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>Contact Person Name *</label>
                <input name="contact_name" value={form.contact_name} onChange={handleChange} required />
              </div>
              <div className="huf-input-group">
                <label>Email</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} />
              </div>
              <div className="huf-input-group">
                <label>Mobile Number *</label>
                <input name="mobile" value={form.mobile} onChange={handleChange} required />
              </div>
              <div className="huf-input-group full-width">
                <SalesRMSearch selectedRM={salesRM} onSelectRM={setSalesRM} />
              </div>
            </div>
          </div>

          <div className="huf-section-box">
            <h2 className="huf-section-title">3. Document Attachments</h2>
            <div className="huf-form-grid">
              <FileUploadWithPreview id="bkp-bank-upload" label="Sample Bank Statement (Optional)" file={files.sample_bank_statement_file} onChange={(f) => setFiles((p) => ({ ...p, sample_bank_statement_file: f }))} />
              <FileUploadWithPreview id="bkp-gst-upload" label="GST Certificate / PAN Copy" file={files.gst_or_pan_file} onChange={(f) => setFiles((p) => ({ ...p, gst_or_pan_file: f }))} />
            </div>
          </div>

          <div className="huf-form-actions">
            <Link to="/services" className="btn-huf-danger">Cancel</Link>
            <button type="submit" className="btn-huf-primary">Review & Submit Bookkeeping →</button>
          </div>
        </form>
      </div>

      <PreConfirmationModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirm={handleConfirmSubmit}
        loading={loading}
        serviceTitle="Book Keeping & Accounting"
        applicantData={{
          fullName: `${form.business_name} (${form.contact_name})`,
          mobile: form.mobile,
          email: form.email,
          pan: "—",
          natureOfBusiness: `${form.business_type} • ${form.monthly_invoice_volume} invoices/mo • ${form.accounting_software}`,
        }}
        filesCount={attachedCount}
        salesRM={salesRM}
      />
    </div>
  );
}

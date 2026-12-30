import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import RMBadge from "../components/RMBadge";
import SalesRMSearch from "../components/SalesRMSearch";
import PreConfirmationModal from "../components/PreConfirmationModal";
import FileUploadWithPreview from "../components/FileUploadWithPreview";
import { API_BASE_URL } from "../api";
import "./HUFForm.css";

export default function LitigationSupportForm() {
  const navigate = useNavigate();
  const [salesRM, setSalesRM] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    notice_type: "Section 148 (Reassessment)",
    assessment_year: "2026-27",
    hearing_deadline_date: "",
    demand_amount: "",
    case_summary: "",
    contact_name: "",
    pan_or_gstin: "",
    email: "",
    mobile: "",
  });

  const [files, setFiles] = useState({
    hearing_notice_file: null,
    supporting_orders_file: null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: name === "pan_or_gstin" ? value.toUpperCase() : value }));
  };

  const handleOpenReview = (e) => {
    e.preventDefault();
    setError("");
    if (!form.case_summary.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
      setError("Please fill Case Summary, Taxpayer Name, and Mobile Number.");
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

      const res = await fetch(`${API_BASE_URL}/api/method/payu_frappe.api.submit_litigation_support`, {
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
      navigate(`/success/${data.message?.name || "submitted"}`, { state: { serviceName: "Litigation Support" } });
    } catch (err) {
      setError(err.message || "Failed to submit Litigation Support request.");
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
              <h1>Litigation Support & IT Notices</h1>
              <p>Upload IT/GST notices (148, 143(2), DRC-01), hearing deadlines, and case facts.</p>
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
            <h2 className="huf-section-title">1. Notice & Hearing Details</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>Notice / Proceeding Type *</label>
                <select name="notice_type" value={form.notice_type} onChange={handleChange}>
                  <option>Section 148 (Reassessment)</option>
                  <option>Section 143(2) (Scrutiny)</option>
                  <option>Section 142(1) (Inquiry)</option>
                  <option>GST SCN / DRC-01</option>
                  <option>CIT(A) / ITAT Appeal</option>
                  <option>Other Tax Notice</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Assessment Year / FY *</label>
                <input name="assessment_year" value={form.assessment_year} onChange={handleChange} placeholder="e.g. 2024-25" required />
              </div>
              <div className="huf-input-group">
                <label>Hearing / Reply Deadline Date</label>
                <input type="date" name="hearing_deadline_date" value={form.hearing_deadline_date} onChange={handleChange} />
              </div>
              <div className="huf-input-group">
                <label>Disputed / Demand Amount (₹)</label>
                <input type="number" name="demand_amount" value={form.demand_amount} onChange={handleChange} placeholder="0.00" />
              </div>
              <div className="huf-input-group full-width">
                <label>Case Summary / Facts *</label>
                <textarea name="case_summary" rows={3} value={form.case_summary} onChange={handleChange} placeholder="Summarize the notice issue and previous responses (if any)..." required />
              </div>
            </div>
          </div>

          <div className="huf-section-box">
            <h2 className="huf-section-title">2. Taxpayer Contact & Assigned Sales RM</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>Taxpayer / Contact Name *</label>
                <input name="contact_name" value={form.contact_name} onChange={handleChange} required />
              </div>
              <div className="huf-input-group">
                <label>PAN / GSTIN</label>
                <input name="pan_or_gstin" value={form.pan_or_gstin} onChange={handleChange} placeholder="ABCDE1234F" />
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
            <h2 className="huf-section-title">3. Hearing Notice & Supporting Documents</h2>
            <div className="huf-form-grid">
              <FileUploadWithPreview id="lit-notice-upload" label="Hearing Notice Copy (PDF/Image)" file={files.hearing_notice_file} onChange={(f) => setFiles((p) => ({ ...p, hearing_notice_file: f }))} />
              <FileUploadWithPreview id="lit-orders-upload" label="Previous Orders / Supporting Docs" file={files.supporting_orders_file} onChange={(f) => setFiles((p) => ({ ...p, supporting_orders_file: f }))} />
            </div>
          </div>

          <div className="huf-form-actions">
            <Link to="/services" className="btn-huf-danger">Cancel</Link>
            <button type="submit" className="btn-huf-primary">Review & Submit Litigation Case →</button>
          </div>
        </form>
      </div>

      <PreConfirmationModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirm={handleConfirmSubmit}
        loading={loading}
        serviceTitle="Litigation Support"
        applicantData={{
          fullName: form.contact_name,
          mobile: form.mobile,
          email: form.email,
          pan: form.pan_or_gstin || "—",
          natureOfBusiness: `${form.notice_type} • AY ${form.assessment_year} • Deadline: ${form.hearing_deadline_date || "Not specified"}`,
        }}
        filesCount={attachedCount}
        salesRM={salesRM}
      />
    </div>
  );
}

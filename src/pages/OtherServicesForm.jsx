import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import RMBadge from "../components/RMBadge";
import SalesRMSearch from "../components/SalesRMSearch";
import PreConfirmationModal from "../components/PreConfirmationModal";
import FileUploadWithPreview from "../components/FileUploadWithPreview";
import { API_BASE_URL } from "../api";
import "./HUFForm.css";

export default function OtherServicesForm() {
  const navigate = useNavigate();
  const [salesRM, setSalesRM] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    service_requested: "MSME / Udyam Registration",
    preferred_call_time: "Morning (10:00 AM - 12:00 PM)",
    service_description: "",
    contact_name: "",
    email: "",
    mobile: "",
  });

  const [files, setFiles] = useState({
    reference_document_file: null,
  });

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleOpenReview = (e) => {
    e.preventDefault();
    setError("");
    if (!form.service_description.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
      setError("Please fill Requirement Description, Name, and Mobile Number.");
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
      if (files.reference_document_file) fd.append("reference_document_file", files.reference_document_file);

      const res = await fetch(`${API_BASE_URL}/api/method/payu_frappe.api.submit_other_service_enquiry`, {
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
      navigate(`/success/${data.message?.name || "submitted"}`, { state: { serviceName: form.service_requested } });
    } catch (err) {
      setError(err.message || "Failed to submit enquiry.");
      setIsReviewOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoading(false);
    }
  };

  const attachedCount = files.reference_document_file ? 1 : 0;

  return (
    <div className="huf-page-container" style={{ paddingTop: "96px" }}>
      <div className="huf-wrapper">
        <div className="huf-header-bar">
          <div className="huf-breadcrumb"><Link to="/services">← Back to Services</Link></div>
          <div className="huf-title-row">
            <div>
              <h1>Other Advisory & Certification Services</h1>
              <p>MSME/Udyam registration, Financial Modeling, CA Certificates, FEMA/RBI, and custom enquiries.</p>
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
            <h2 className="huf-section-title">1. Service Requirement</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>Service Requested *</label>
                <select name="service_requested" value={form.service_requested} onChange={handleChange}>
                  <option>MSME / Udyam Registration</option>
                  <option>Financial Modeling & Valuation</option>
                  <option>CA Certification / Net Worth</option>
                  <option>FEMA / RBI Compliance</option>
                  <option>Custom Advisory</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Preferred Call Time</label>
                <select name="preferred_call_time" value={form.preferred_call_time} onChange={handleChange}>
                  <option>Morning (10:00 AM - 12:00 PM)</option>
                  <option>Afternoon (12:00 PM - 03:00 PM)</option>
                  <option>Evening (03:00 PM - 06:00 PM)</option>
                </select>
              </div>
              <div className="huf-input-group full-width">
                <label>Requirement Description *</label>
                <textarea name="service_description" rows={3} value={form.service_description} onChange={handleChange} placeholder="Describe what service or certification you need..." required />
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
            <h2 className="huf-section-title">3. Reference Document (Optional)</h2>
            <div className="huf-form-grid">
              <FileUploadWithPreview id="oth-ref-upload" label="Upload Reference Document" file={files.reference_document_file} onChange={(f) => setFiles({ reference_document_file: f })} />
            </div>
          </div>

          <div className="huf-form-actions">
            <Link to="/services" className="btn-huf-danger">Cancel</Link>
            <button type="submit" className="btn-huf-primary">Review & Submit Enquiry →</button>
          </div>
        </form>
      </div>

      <PreConfirmationModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirm={handleConfirmSubmit}
        loading={loading}
        serviceTitle={form.service_requested}
        applicantData={{
          fullName: form.contact_name,
          mobile: form.mobile,
          email: form.email,
          pan: "—",
          natureOfBusiness: `${form.service_requested} • Call: ${form.preferred_call_time}`,
        }}
        filesCount={attachedCount}
        salesRM={salesRM}
      />
    </div>
  );
}

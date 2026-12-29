import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import RMBadge from "../components/RMBadge";
import SalesRMSearch from "../components/SalesRMSearch";
import PreConfirmationModal from "../components/PreConfirmationModal";
import FileUploadWithPreview from "../components/FileUploadWithPreview";
import { API_BASE_URL } from "../api";
import "./HUFForm.css";

export default function TaxAdvisoryForm() {
  const navigate = useNavigate();
  const [salesRM, setSalesRM] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    advisory_category: "Capital Gains",
    assessment_year: "2026-27",
    urgency_level: "Standard",
    preferred_consultation_date: "",
    preferred_time_slot: "10:00 AM - 12:00 PM",
    question_details: "",
    contact_name: "",
    pan_number: "",
    email: "",
    mobile: "",
  });

  const [files, setFiles] = useState({
    it_notice_file: null,
    supporting_docs_file: null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "pan_number" ? value.toUpperCase() : value,
    }));
  };

  const handleOpenReview = (e) => {
    e.preventDefault();
    setError("");
    if (!form.question_details.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
      setError("Please fill your question details, name, and mobile number.");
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
      Object.entries(files).forEach(([k, f]) => {
        if (f) fd.append(k, f);
      });

      const res = await fetch(`${API_BASE_URL}/api/method/payu_frappe.api.submit_tax_advisory`, {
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
      navigate(`/success/${data.message?.name || "submitted"}`, { state: { serviceName: "Strategic Tax Advisory" } });
    } catch (err) {
      setError(err.message || "Failed to submit Tax Advisory request.");
      setIsReviewOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const attachedCount = Object.values(files).filter(Boolean).length;

  return (
    <div className="huf-page-container" style={{ paddingTop: "96px" }}>
      <div className="huf-wrapper">
        <div className="huf-header-bar">
          <div className="huf-breadcrumb">
            <Link to="/services">← Back to Services</Link>
          </div>
          <div className="huf-title-row">
            <div>
              <h1>Strategic Tax Advisory</h1>
              <p>Book a CA consultation for Capital Gains, NRI Taxation, Business Restructuring, or IT Notices.</p>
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
            <h2 className="huf-section-title">1. Advisory & Consultation Details</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>Advisory Category *</label>
                <select name="advisory_category" value={form.advisory_category} onChange={handleChange}>
                  <option>Capital Gains</option>
                  <option>NRI Taxation</option>
                  <option>Business & Corporate</option>
                  <option>Crypto / VDA</option>
                  <option>IT Notice / Scrutiny</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Assessment Year</label>
                <input name="assessment_year" value={form.assessment_year} onChange={handleChange} placeholder="e.g. 2026-27" />
              </div>
              <div className="huf-input-group">
                <label>Urgency Level</label>
                <select name="urgency_level" value={form.urgency_level} onChange={handleChange}>
                  <option>Standard</option>
                  <option>Urgent - Notice Deadline</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Preferred Consultation Date</label>
                <input type="date" name="preferred_consultation_date" value={form.preferred_consultation_date} onChange={handleChange} />
              </div>
              <div className="huf-input-group">
                <label>Preferred Time Slot</label>
                <select name="preferred_time_slot" value={form.preferred_time_slot} onChange={handleChange}>
                  <option>10:00 AM - 12:00 PM</option>
                  <option>12:00 PM - 02:00 PM</option>
                  <option>02:00 PM - 04:00 PM</option>
                  <option>04:00 PM - 06:00 PM</option>
                </select>
              </div>
              <div className="huf-input-group full-width">
                <label>Question / Problem Description *</label>
                <textarea name="question_details" rows={3} value={form.question_details} onChange={handleChange} placeholder="Describe your tax query, transaction details, or notice section..." required />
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
                <label>PAN Number (Optional)</label>
                <input name="pan_number" maxLength={10} value={form.pan_number} onChange={handleChange} placeholder="ABCDE1234F" />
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
            <h2 className="huf-section-title">3. Notice & Supporting Documents</h2>
            <div className="huf-form-grid">
              <FileUploadWithPreview id="adv-notice-upload" label="IT Notice / Order Copy (if any)" file={files.it_notice_file} onChange={(f) => setFiles((p) => ({ ...p, it_notice_file: f }))} />
              <FileUploadWithPreview id="adv-support-upload" label="Supporting Documents (Optional)" file={files.supporting_docs_file} onChange={(f) => setFiles((p) => ({ ...p, supporting_docs_file: f }))} />
            </div>
          </div>

          <div className="huf-form-actions">
            <Link to="/services" className="btn-huf-danger">Cancel</Link>
            <button type="submit" className="btn-huf-primary">Review & Book Consultation →</button>
          </div>
        </form>
      </div>

      <PreConfirmationModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirm={handleConfirmSubmit}
        loading={loading}
        serviceTitle="Strategic Tax Advisory"
        applicantData={{
          fullName: form.contact_name,
          mobile: form.mobile,
          email: form.email,
          pan: form.pan_number || "—",
          natureOfBusiness: `${form.advisory_category} • ${form.urgency_level} • Slot: ${form.preferred_consultation_date || "Flexible"} (${form.preferred_time_slot})`,
        }}
        filesCount={attachedCount}
        salesRM={salesRM}
      />
    </div>
  );
}

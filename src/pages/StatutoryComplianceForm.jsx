import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import RMBadge from "../components/RMBadge";
import SalesRMSearch from "../components/SalesRMSearch";
import PreConfirmationModal from "../components/PreConfirmationModal";
import FileUploadWithPreview from "../components/FileUploadWithPreview";
import { API_BASE_URL } from "../api";
import "./HUFForm.css";

export default function StatutoryComplianceForm() {
  const navigate = useNavigate();
  const [salesRM, setSalesRM] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    entity_name: "",
    entity_type: "Private Limited",
    cin_or_llpin: "",
    compliance_type: "ROC Annual Filing (AOC-4 / MGT-7)",
    financial_year: "2025-26",
    due_date: "",
    remarks: "",
    contact_name: "",
    email: "",
    mobile: "",
  });

  const [files, setFiles] = useState({
    coi_or_pan_file: null,
    supporting_docs_file: null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: name === "cin_or_llpin" ? value.toUpperCase() : value }));
  };

  const handleOpenReview = (e) => {
    e.preventDefault();
    setError("");
    if (!form.entity_name.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
      setError("Please fill Entity Name, Contact Name, and Mobile Number.");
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

      const res = await fetch(`${API_BASE_URL}/api/method/payu_frappe.api.submit_statutory_compliance`, {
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
      navigate(`/success/${data.message?.name || "submitted"}`, { state: { serviceName: "Statutory Compliance" } });
    } catch (err) {
      setError(err.message || "Failed to submit Statutory Compliance request.");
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
              <h1>Statutory Compliance</h1>
              <p>ROC annual filings (AOC-4, MGT-7), Director KYC, TDS/TCS, and compliance calendar tracking.</p>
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
            <h2 className="huf-section-title">1. Compliance & Calendar Details</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>Entity / Company Name *</label>
                <input name="entity_name" value={form.entity_name} onChange={handleChange} required />
              </div>
              <div className="huf-input-group">
                <label>Entity Type *</label>
                <select name="entity_type" value={form.entity_type} onChange={handleChange}>
                  <option>Private Limited</option>
                  <option>LLP</option>
                  <option>One Person Company (OPC)</option>
                  <option>Partnership</option>
                  <option>Trust / NGO</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>CIN / LLPIN / PAN</label>
                <input name="cin_or_llpin" value={form.cin_or_llpin} onChange={handleChange} placeholder="Optional" />
              </div>
              <div className="huf-input-group">
                <label>Compliance Type *</label>
                <select name="compliance_type" value={form.compliance_type} onChange={handleChange}>
                  <option>ROC Annual Filing (AOC-4 / MGT-7)</option>
                  <option>Director KYC (DIR-3)</option>
                  <option>TDS / TCS Quarterly Return</option>
                  <option>PF / ESI Monthly Filing</option>
                  <option>MSME / Shop Act Compliance</option>
                  <option>Full Annual Statutory Retainer</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Financial Year</label>
                <input name="financial_year" value={form.financial_year} onChange={handleChange} placeholder="e.g. 2025-26" />
              </div>
              <div className="huf-input-group">
                <label>Compliance Due Date</label>
                <input type="date" name="due_date" value={form.due_date} onChange={handleChange} />
              </div>
              <div className="huf-input-group full-width">
                <label>Remarks</label>
                <textarea name="remarks" rows={2} value={form.remarks} onChange={handleChange} placeholder="Any pending filings or director changes..." />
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
              <FileUploadWithPreview id="stat-coi-upload" label="COI / PAN Copy" file={files.coi_or_pan_file} onChange={(f) => setFiles((p) => ({ ...p, coi_or_pan_file: f }))} />
              <FileUploadWithPreview id="stat-support-upload" label="Supporting Compliance Docs" file={files.supporting_docs_file} onChange={(f) => setFiles((p) => ({ ...p, supporting_docs_file: f }))} />
            </div>
          </div>

          <div className="huf-form-actions">
            <Link to="/services" className="btn-huf-danger">Cancel</Link>
            <button type="submit" className="btn-huf-primary">Review & Submit Compliance →</button>
          </div>
        </form>
      </div>

      <PreConfirmationModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirm={handleConfirmSubmit}
        loading={loading}
        serviceTitle="Statutory Compliance"
        applicantData={{
          fullName: `${form.entity_name} (${form.contact_name})`,
          mobile: form.mobile,
          email: form.email,
          pan: form.cin_or_llpin || "—",
          natureOfBusiness: `${form.compliance_type} • FY ${form.financial_year}`,
        }}
        filesCount={attachedCount}
        salesRM={salesRM}
      />
    </div>
  );
}

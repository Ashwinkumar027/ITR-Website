import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import RMBadge from "../components/RMBadge";
import SalesRMSearch from "../components/SalesRMSearch";
import PreConfirmationModal from "../components/PreConfirmationModal";
import FileUploadWithPreview from "../components/FileUploadWithPreview";
import { API_BASE_URL } from "../api";
import "./HUFForm.css";

const INDIAN_STATES = [
  "Tamil Nadu", "Karnataka", "Maharashtra", "Delhi", "Telangana", "Andhra Pradesh",
  "Kerala", "Gujarat", "Rajasthan", "Uttar Pradesh", "West Bengal", "Haryana",
  "Punjab", "Madhya Pradesh", "Bihar", "Odisha", "Other"
];

export default function CompanyRegistrationForm() {
  const navigate = useNavigate();
  const [salesRM, setSalesRM] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    entity_type: "Private Limited",
    proposed_name_1: "",
    proposed_name_2: "",
    registered_office_state: "Tamil Nadu",
    authorized_capital: "1,00,000",
    business_activity: "",
    contact_name: "",
    email: "",
    mobile: "",
  });

  const [directors, setDirectors] = useState([
    { director_name: "", din_number: "", pan_number: "", aadhaar_number: "", email: "", mobile: "", shareholding_percent: "50" },
    { director_name: "", din_number: "", pan_number: "", aadhaar_number: "", email: "", mobile: "", shareholding_percent: "50" },
  ]);

  const [files, setFiles] = useState({
    director_pan_file: null,
    director_aadhaar_file: null,
    registered_office_proof_file: null,
    passport_photo_file: null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDirectorChange = (idx, field, value) => {
    setDirectors((prev) =>
      prev.map((d, i) =>
        i === idx ? { ...d, [field]: field === "pan_number" ? value.toUpperCase() : value } : d
      )
    );
  };

  const addDirector = () => {
    setDirectors((prev) => [
      ...prev,
      { director_name: "", din_number: "", pan_number: "", aadhaar_number: "", email: "", mobile: "", shareholding_percent: "" },
    ]);
  };

  const removeDirector = (idx) => {
    if (directors.length <= 1) return;
    setDirectors((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleOpenReview = (e) => {
    e.preventDefault();
    setError("");
    if (!form.proposed_name_1.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
      setError("Please fill all required fields.");
      return;
    }
    const validDirectors = directors.filter((d) => d.director_name.trim());
    if (validDirectors.length === 0) {
      setError("Please enter at least one Director / Designated Partner.");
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
      fd.append("directors", JSON.stringify(directors));
      Object.entries(files).forEach(([k, f]) => {
        if (f) fd.append(k, f);
      });

      const res = await fetch(`${API_BASE_URL}/api/method/payu_frappe.api.submit_company_registration`, {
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
      navigate(`/success/${data.message?.name || "submitted"}`, { state: { serviceName: "Company Registration" } });
    } catch (err) {
      setError(err.message || "Failed to submit Company Registration.");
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
              <h1>Company Registration (Pvt Ltd / LLP / OPC)</h1>
              <p>Incorporation intake with proposed names, director details, and KYC uploads.</p>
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
            <h2 className="huf-section-title">1. Entity & Proposed Names</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>Entity Type *</label>
                <select name="entity_type" value={form.entity_type} onChange={handleChange}>
                  <option>Private Limited</option>
                  <option>LLP</option>
                  <option>One Person Company (OPC)</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Registered Office State *</label>
                <select name="registered_office_state" value={form.registered_office_state} onChange={handleChange}>
                  {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="huf-input-group">
                <label>Proposed Name Choice 1 *</label>
                <input name="proposed_name_1" value={form.proposed_name_1} onChange={handleChange} placeholder="e.g. Aionion Tech Pvt Ltd" required />
              </div>
              <div className="huf-input-group">
                <label>Proposed Name Choice 2</label>
                <input name="proposed_name_2" value={form.proposed_name_2} onChange={handleChange} placeholder="Alternative name" />
              </div>
              <div className="huf-input-group">
                <label>Authorized Capital (₹)</label>
                <input name="authorized_capital" value={form.authorized_capital} onChange={handleChange} placeholder="1,00,000" />
              </div>
              <div className="huf-input-group full-width">
                <label>Main Business Activity</label>
                <textarea name="business_activity" rows={2} value={form.business_activity} onChange={handleChange} placeholder="Brief description of business objects" />
              </div>
            </div>
          </div>

          <div className="huf-section-box">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h2 className="huf-section-title" style={{ margin: 0 }}>2. Directors / Designated Partners ({directors.length})</h2>
              <button type="button" onClick={addDirector} className="btn-huf-secondary" style={{ padding: "6px 12px", fontSize: "13px" }}>
                + Add Director
              </button>
            </div>
            {directors.map((d, idx) => (
              <div key={idx} style={{ border: "1px solid #e2e8f0", borderRadius: "8px", padding: "14px", marginBottom: "12px", background: "#f8fafc" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <strong>Director / Partner #{idx + 1}</strong>
                  {directors.length > 1 && (
                    <button type="button" onClick={() => removeDirector(idx)} style={{ color: "#dc2626", background: "none", border: "none", cursor: "pointer" }}>
                      Remove
                    </button>
                  )}
                </div>
                <div className="huf-form-grid">
                  <div className="huf-input-group">
                    <label>Full Name *</label>
                    <input value={d.director_name} onChange={(e) => handleDirectorChange(idx, "director_name", e.target.value)} required />
                  </div>
                  <div className="huf-input-group">
                    <label>PAN Number *</label>
                    <input maxLength={10} value={d.pan_number} onChange={(e) => handleDirectorChange(idx, "pan_number", e.target.value)} placeholder="ABCDE1234F" required />
                  </div>
                  <div className="huf-input-group">
                    <label>DIN (if any)</label>
                    <input value={d.din_number} onChange={(e) => handleDirectorChange(idx, "din_number", e.target.value)} placeholder="Optional" />
                  </div>
                  <div className="huf-input-group">
                    <label>Shareholding %</label>
                    <input type="number" value={d.shareholding_percent} onChange={(e) => handleDirectorChange(idx, "shareholding_percent", e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="huf-section-box">
            <h2 className="huf-section-title">3. Contact & Assigned Sales RM</h2>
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
            <h2 className="huf-section-title">4. Document Attachments</h2>
            <div className="huf-form-grid">
              <FileUploadWithPreview id="comp-pan-upload" label="Director PAN Card(s)" file={files.director_pan_file} onChange={(f) => setFiles((p) => ({ ...p, director_pan_file: f }))} />
              <FileUploadWithPreview id="comp-aadhaar-upload" label="Director Aadhaar Card(s)" file={files.director_aadhaar_file} onChange={(f) => setFiles((p) => ({ ...p, director_aadhaar_file: f }))} />
              <FileUploadWithPreview id="comp-office-upload" label="Registered Office Proof (EB Bill / Rent / NOC)" file={files.registered_office_proof_file} onChange={(f) => setFiles((p) => ({ ...p, registered_office_proof_file: f }))} />
              <FileUploadWithPreview id="comp-photo-upload" label="Passport Photo(s)" file={files.passport_photo_file} onChange={(f) => setFiles((p) => ({ ...p, passport_photo_file: f }))} />
            </div>
          </div>

          <div className="huf-form-actions">
            <Link to="/services" className="btn-huf-danger">Cancel</Link>
            <button type="submit" className="btn-huf-primary">Review & Submit Company Registration →</button>
          </div>
        </form>
      </div>

      <PreConfirmationModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirm={handleConfirmSubmit}
        loading={loading}
        serviceTitle="Company Registration"
        applicantData={{
          fullName: `${form.proposed_name_1} (${form.contact_name})`,
          mobile: form.mobile,
          email: form.email,
          pan: directors[0]?.pan_number || "—",
          natureOfBusiness: `${form.entity_type} • ${form.registered_office_state} • Capital: ₹${form.authorized_capital}`,
        }}
        members={directors.filter((d) => d.director_name.trim()).map((d) => ({
          name: d.director_name,
          relationship: `Director (${d.shareholding_percent || 0}% Share)`,
          pan: d.pan_number,
        }))}
        filesCount={attachedCount}
        salesRM={salesRM}
      />
    </div>
  );
}

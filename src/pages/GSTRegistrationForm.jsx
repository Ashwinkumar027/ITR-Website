import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import RMBadge from "../components/RMBadge";
import SalesRMSearch from "../components/SalesRMSearch";
import PreConfirmationModal from "../components/PreConfirmationModal";
import FileUploadWithPreview from "../components/FileUploadWithPreview";
import MaskedPANLookup from "../components/MaskedPANLookup";
import { API_BASE_URL } from "../api";
import "./HUFForm.css";

const INDIAN_STATES = [
  "Tamil Nadu", "Karnataka", "Maharashtra", "Delhi", "Telangana", "Andhra Pradesh",
  "Kerala", "Gujarat", "Rajasthan", "Uttar Pradesh", "West Bengal", "Haryana",
  "Punjab", "Madhya Pradesh", "Bihar", "Odisha", "Other"
];

export default function GSTRegistrationForm() {
  const navigate = useNavigate();
  const [salesRM, setSalesRM] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    legal_business_name: "",
    trade_name: "",
    constitution_of_business: "Proprietorship",
    pan_number: "",
    nature_of_business: "Service",
    business_state: "Tamil Nadu",
    premises_type: "Rented",
    estimated_annual_turnover_slab: "Below 20 Lakhs",
    principal_place_address: "",
    contact_name: "",
    email: "",
    mobile: "",
    whatsapp_number: "",
  });

  const [files, setFiles] = useState({
    pan_card_file: null,
    aadhaar_card_file: null,
    premises_proof_file: null,
    bank_proof_file: null,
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
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(form.pan_number)) {
      setError("Please enter a valid 10-character PAN (e.g. ABCDE1234F).");
      return;
    }
    if (!form.legal_business_name.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
      setError("Please fill all required fields.");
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

      const res = await fetch(`${API_BASE_URL}/api/method/payu_frappe.api.submit_gst_registration`, {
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
      navigate(`/success/${data.message?.name || "submitted"}`, { state: { serviceName: "GST Registration" } });
    } catch (err) {
      setError(err.message || "Failed to submit GST Registration.");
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
              <h1>GST Registration</h1>
              <p>New GST applicant intake with turnover categorization and premises proof.</p>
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
            <h2 className="huf-section-title">1. Entity & Business Details</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>Legal Business Name *</label>
                <input name="legal_business_name" value={form.legal_business_name} onChange={handleChange} placeholder="As per PAN" required />
              </div>
              <div className="huf-input-group">
                <label>Trade Name</label>
                <input name="trade_name" value={form.trade_name} onChange={handleChange} placeholder="Optional brand name" />
              </div>
              <div className="huf-input-group">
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
              <div className="huf-input-group">
                <label>PAN Number *</label>
                <input name="pan_number" maxLength={10} placeholder="ABCDE1234F" value={form.pan_number} onChange={handleChange} required />
              </div>
              <MaskedPANLookup panNumber={form.pan_number} />
              <div className="huf-input-group">
                <label>Business State *</label>
                <select name="business_state" value={form.business_state} onChange={handleChange}>
                  {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="huf-input-group">
                <label>Estimated Annual Turnover Slab *</label>
                <select name="estimated_annual_turnover_slab" value={form.estimated_annual_turnover_slab} onChange={handleChange}>
                  <option>Below 20 Lakhs</option>
                  <option>20 Lakhs - 40 Lakhs</option>
                  <option>40 Lakhs - 1.5 Crore</option>
                  <option>Above 1.5 Crore</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Nature of Business</label>
                <select name="nature_of_business" value={form.nature_of_business} onChange={handleChange}>
                  <option>Service</option>
                  <option>Trading</option>
                  <option>Manufacturing</option>
                  <option>E-Commerce</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Premises Type</label>
                <select name="premises_type" value={form.premises_type} onChange={handleChange}>
                  <option>Rented</option>
                  <option>Owned</option>
                  <option>Consent / Shared</option>
                </select>
              </div>
              <div className="huf-input-group full-width">
                <label>Principal Place of Business Address</label>
                <textarea name="principal_place_address" rows={2} value={form.principal_place_address} onChange={handleChange} placeholder="Full business address with PIN code" />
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
              <FileUploadWithPreview id="gst-pan-upload" label="Upload PAN Card" file={files.pan_card_file} onChange={(f) => setFiles((p) => ({ ...p, pan_card_file: f }))} />
              <FileUploadWithPreview id="gst-aadhaar-upload" label="Upload Aadhaar Card" file={files.aadhaar_card_file} onChange={(f) => setFiles((p) => ({ ...p, aadhaar_card_file: f }))} />
              <FileUploadWithPreview id="gst-premises-upload" label="Premises Proof (EB Bill / Rent Agreement / NOC)" file={files.premises_proof_file} onChange={(f) => setFiles((p) => ({ ...p, premises_proof_file: f }))} />
              <FileUploadWithPreview id="gst-bank-upload" label="Bank Proof (Cancelled Cheque / Passbook)" file={files.bank_proof_file} onChange={(f) => setFiles((p) => ({ ...p, bank_proof_file: f }))} />
            </div>
          </div>

          <div className="huf-form-actions">
            <Link to="/services" className="btn-huf-danger">Cancel</Link>
            <button type="submit" className="btn-huf-primary">Review & Submit GST Registration →</button>
          </div>
        </form>
      </div>

      <PreConfirmationModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirm={handleConfirmSubmit}
        loading={loading}
        serviceTitle="GST Registration"
        applicantData={{
          fullName: `${form.legal_business_name} (${form.contact_name})`,
          mobile: form.mobile,
          email: form.email,
          pan: form.pan_number,
          natureOfBusiness: `${form.constitution_of_business} • ${form.business_state} • ${form.estimated_annual_turnover_slab}`,
        }}
        filesCount={attachedCount}
        salesRM={salesRM}
      />
    </div>
  );
}

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import RMBadge from "../components/RMBadge";
import SalesRMSearch from "../components/SalesRMSearch";
import PreConfirmationModal from "../components/PreConfirmationModal";
import FileUploadWithPreview from "../components/FileUploadWithPreview";
import "./HUFForm.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export default function GSTReturnFilingForm() {
  const navigate = useNavigate();
  const [salesRM, setSalesRM] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    gstin: "",
    legal_name: "",
    return_type: "GSTR-1 + GSTR-3B",
    filing_frequency: "Monthly",
    return_period: "",
    turnover_bucket: "Below 5 Lakhs",
    total_taxable_sales: "",
    total_itc_claimed: "",
    remarks: "",
    contact_name: "",
    email: "",
    mobile: "",
  });

  const [files, setFiles] = useState({
    sales_register_file: null,
    purchase_register_file: null,
    bank_statement_file: null,
  });

  const isNilReturn = form.turnover_bucket === "Nil Return";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "gstin" ? value.toUpperCase() : value,
    }));
  };

  const handleOpenReview = (e) => {
    e.preventDefault();
    setError("");
    if (!GSTIN_REGEX.test(form.gstin)) {
      setError("Invalid 15-character GSTIN format (e.g. 33ABCDE1234F1Z5).");
      return;
    }
    if (!form.legal_name.trim() || !form.return_period.trim() || !form.contact_name.trim() || !form.mobile.trim()) {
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
      if (!isNilReturn) {
        Object.entries(files).forEach(([k, f]) => {
          if (f) fd.append(k, f);
        });
      }

      const res = await fetch(`${API_BASE}/api/method/payu_frappe.api.submit_gst_return_filing`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || data.message?.status === "error") {
        throw new Error(data.message?.message || "Submission failed");
      }
      setIsReviewOpen(false);
      navigate(`/success/${data.message?.name || "submitted"}`);
    } catch (err) {
      setError(err.message || "Failed to submit GST Return Filing.");
      setIsReviewOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const attachedCount = isNilReturn ? 0 : Object.values(files).filter(Boolean).length;

  return (
    <div className="huf-page-container" style={{ paddingTop: "96px" }}>
      <div className="huf-wrapper">
        <div className="huf-header-bar">
          <div className="huf-breadcrumb">
            <Link to="/services">← Back to Services</Link>
          </div>
          <div className="huf-title-row">
            <div>
              <h1>GST Return Filing</h1>
              <p>Periodic return intake with live 15-character GSTIN validation and sales summary.</p>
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
            <h2 className="huf-section-title">1. Taxpayer & Return Details</h2>
            <div className="huf-form-grid">
              <div className="huf-input-group">
                <label>GSTIN (15-Character) *</label>
                <input name="gstin" maxLength={15} placeholder="33ABCDE1234F1Z5" value={form.gstin} onChange={handleChange} required />
              </div>
              <div className="huf-input-group">
                <label>Legal / Trade Name *</label>
                <input name="legal_name" value={form.legal_name} onChange={handleChange} required />
              </div>
              <div className="huf-input-group">
                <label>Return Type *</label>
                <select name="return_type" value={form.return_type} onChange={handleChange}>
                  <option>GSTR-1 + GSTR-3B</option>
                  <option>GSTR-1</option>
                  <option>GSTR-3B</option>
                  <option>GSTR-9 Annual</option>
                  <option>CMP-08</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Filing Frequency</label>
                <select name="filing_frequency" value={form.filing_frequency} onChange={handleChange}>
                  <option>Monthly</option>
                  <option>Quarterly (QRMP)</option>
                  <option>Annual</option>
                </select>
              </div>
              <div className="huf-input-group">
                <label>Return Period *</label>
                <input name="return_period" placeholder="e.g. Nov 2026 / Q3 FY26-27" value={form.return_period} onChange={handleChange} required />
              </div>
              <div className="huf-input-group">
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
                  <div className="huf-input-group">
                    <label>Total Taxable Sales (₹)</label>
                    <input type="number" name="total_taxable_sales" value={form.total_taxable_sales} onChange={handleChange} placeholder="0.00" />
                  </div>
                  <div className="huf-input-group">
                    <label>Total ITC Claimed (₹)</label>
                    <input type="number" name="total_itc_claimed" value={form.total_itc_claimed} onChange={handleChange} placeholder="0.00" />
                  </div>
                </>
              )}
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
              <div className="huf-input-group">
                <label>Assigned Sales RM</label>
                <SalesRMSearch selectedRM={salesRM} onSelectRM={setSalesRM} />
              </div>
            </div>
          </div>

          {!isNilReturn && (
            <div className="huf-section-box">
              <h2 className="huf-section-title">3. Sales & Purchase Registers</h2>
              <div className="huf-form-grid">
                <FileUploadWithPreview id="gst-sales-upload" label="Sales Register / Invoices" file={files.sales_register_file} onChange={(f) => setFiles((p) => ({ ...p, sales_register_file: f }))} />
                <FileUploadWithPreview id="gst-purchase-upload" label="Purchase Register / ITC Summary" file={files.purchase_register_file} onChange={(f) => setFiles((p) => ({ ...p, purchase_register_file: f }))} />
                <FileUploadWithPreview id="gst-bank-stmt-upload" label="Bank Statement (Optional)" file={files.bank_statement_file} onChange={(f) => setFiles((p) => ({ ...p, bank_statement_file: f }))} />
              </div>
            </div>
          )}

          <div className="huf-form-actions">
            <Link to="/services" className="btn-huf-danger">Cancel</Link>
            <button type="submit" className="btn-huf-primary">Review & Submit GST Return →</button>
          </div>
        </form>
      </div>

      <PreConfirmationModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirm={handleConfirmSubmit}
        loading={loading}
        serviceName="GST Return Filing"
        summaryData={[
          { label: "GSTIN", value: form.gstin },
          { label: "Legal Name", value: form.legal_name },
          { label: "Return Type", value: `${form.return_type} (${form.return_period})` },
          { label: "Turnover Bucket", value: form.turnover_bucket },
          { label: "Contact", value: `${form.contact_name} (${form.mobile})` },
          { label: "Assigned Sales RM", value: salesRM ? salesRM.full_name : "Auto-Assign" },
          { label: "Documents Attached", value: isNilReturn ? "Nil Return (None)" : `${attachedCount} file(s)` },
        ]}
      />
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../api";
import { trackEvent } from "../utils/analytics";
import "./FeeCalculatorWidget.css";

const TIERS = [
  { id: "standard", label: "Standard (Individual / Small)", multiplier: 1.0 },
  { id: "business", label: "Business / Multi-Entity (1.5x)", multiplier: 1.5 },
  { id: "priority", label: "Priority / Urgent Filing (2.0x)", multiplier: 2.0 },
];

export default function FeeCalculatorWidget() {
  const [services, setServices] = useState([]);
  const [selectedCode, setSelectedCode] = useState("");
  const [tierId, setTierId] = useState("standard");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/method/payu_frappe.api.get_service_rate_cards`)
      .then((r) => r.json())
      .then((d) => {
        const list = d?.message?.services || [];
        if (list.length > 0) {
          setServices(list);
          setSelectedCode(list[0].service_code);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || services.length === 0) return null;

  const activeService = services.find((s) => s.service_code === selectedCode) || services[0];
  const activeTier = TIERS.find((t) => t.id === tierId) || TIERS[0];

  const baseFee = Math.round((activeService.base_fee || 0) * activeTier.multiplier);
  const gstPercent = activeService.gst_percent ?? 18;
  const gstAmount = Math.round((baseFee * gstPercent) / 100);
  const totalFee = baseFee + gstAmount;

  const handleServiceChange = (e) => {
    setSelectedCode(e.target.value);
    trackEvent("fee_calculated", { service: e.target.value, tier: tierId });
  };

  return (
    <div className="fee-calc-card">
      <div className="fee-calc-header">
        <div>
          <span className="fee-calc-badge">LIVE FEE ESTIMATOR • ₹0 UPFRONT</span>
          <h3 className="fee-calc-title">Instant Service Fee Calculator</h3>
          <p className="fee-calc-sub">Transparent rate cards loaded directly from our Service Catalog.</p>
        </div>
      </div>

      <div className="fee-calc-grid">
        <div className="fee-calc-field">
          <label>1. Select Service (All 11 Services)</label>
          <select value={activeService.service_code} onChange={handleServiceChange}>
            {services.map((s) => (
              <option key={s.service_code} value={s.service_code}>
                {s.service_name}
              </option>
            ))}
          </select>
          {activeService.description && (
            <p style={{ fontSize: "0.82rem", color: "#64748b", marginTop: "8px" }}>
              {activeService.description}
            </p>
          )}
        </div>

        <div className="fee-calc-field">
          <label>2. Filing Complexity / Urgency</label>
          <select
            value={tierId}
            onChange={(e) => {
              setTierId(e.target.value);
              trackEvent("fee_calculated", { service: activeService.service_code, tier: e.target.value });
            }}
          >
            {TIERS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <p style={{ fontSize: "0.8rem", color: "#15803d", marginTop: "8px", fontWeight: 600 }}>
            Pay only after CA document review & confirmation.
          </p>
        </div>

        <div className="fee-calc-summary">
          <div>
            <div className="fee-calc-row">
              <span>Professional Fee</span>
              <span>₹{baseFee.toLocaleString("en-IN")}</span>
            </div>
            <div className="fee-calc-row" style={{ marginTop: "4px" }}>
              <span>GST ({gstPercent}%)</span>
              <span>₹{gstAmount.toLocaleString("en-IN")}</span>
            </div>
          </div>
          <div className="fee-calc-total">
            <span>Estimated Total</span>
            <span>₹{totalFee.toLocaleString("en-IN")}</span>
          </div>
          <Link
            to={activeService.route || "/services"}
            className="fee-calc-cta"
            onClick={() => trackEvent("fee_calc_proceed", { service: activeService.service_code, total: totalFee })}
          >
            Proceed to Apply →
          </Link>
        </div>
      </div>
    </div>
  );
}

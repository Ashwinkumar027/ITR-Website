import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../api";

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

/**
 * T36: Privacy-Safe Masked PAN Auto-Fill Banner (REQ-036)
 * Only displays server-masked identity (e.g. AXXXX1234F, R**** S****, ******3210).
 */
export default function MaskedPANLookup({ panNumber }) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    const clean = (panNumber || "").trim().toUpperCase();
    if (!PAN_REGEX.test(clean)) {
      setResult(null);
      return;
    }

    let cancelled = false;
    fetch(`${API_BASE_URL}/api/method/payu_frappe.api.lookup_masked_pan?pan_number=${encodeURIComponent(clean)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d?.message?.found) {
          setResult(d.message);
        } else if (!cancelled) {
          setResult(null);
        }
      })
      .catch(() => {
        if (!cancelled) setResult(null);
      });

    return () => {
      cancelled = true;
    };
  }, [panNumber]);

  if (!result) return null;

  return (
    <div
      style={{
        gridColumn: "1 / -1",
        background: "#ecfdf5",
        border: "1.5px solid #10b981",
        borderRadius: "10px",
        padding: "12px 16px",
        fontSize: "0.88rem",
        color: "#065f46",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: "4px" }}>
        Returning Client Recognized ({result.masked_pan})
      </div>
      <div>
        Verified Profile: <strong>{result.masked_name}</strong> • {result.masked_email} • {result.masked_mobile} • Desk RM:{" "}
        <strong>{result.assigned_rm_name}</strong>
      </div>
    </div>
  );
}

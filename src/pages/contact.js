import { useState } from "react";
import Link from "next/link";
import PolicyLayout, { PolicySection } from "@/components/PolicyLayout";
import { useStorefront } from "@/context/StorefrontContext";

export default function ContactPage() {
  const { brandNameCompact, businessInfo, isDark } = useStorefront();
  const supportEmail = businessInfo?.email || "contact@craftlyaura.com";
  const supportPhone = String(businessInfo?.phone || "").trim();
  const legalName = businessInfo?.legalName || brandNameCompact;
  const ukAddressDisplay = [
    businessInfo?.postalAddress,
    businessInfo?.city,
    businessInfo?.postalCode,
    businessInfo?.country || "United Kingdom",
  ]
    .map((s) => String(s || "").trim())
    .filter(Boolean)
    .join(", ");
  const returnAddressDisplay = String(businessInfo?.returnAddress || "").trim() || ukAddressDisplay || "United Kingdom";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus({ type: "error", text: "Please fill in your name, email address, and message." });
      return;
    }
    setSubmitting(true);
    setStatus({ type: "", text: "" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ type: "error", text: data?.error || "Could not send message. Please try again." });
      } else {
        setStatus({
          type: "success",
          text: "Thank you — your message has been sent. Our support team typically replies within 24 business hours.",
        });
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setStatus({ type: "error", text: "Network error. Please email us directly at " + supportEmail });
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 14px",
    borderRadius: "10px",
    border: isDark ? "1px solid rgba(255,255,255,0.16)" : "1px solid #d4d4d8",
    background: isDark ? "#1c1c23" : "#fafafa",
    color: isDark ? "#f5f5f4" : "#111",
    fontSize: "14px",
    fontFamily: "inherit",
  };

  return (
    <PolicyLayout
      title="Contact Us"
      subtitle={`Reach the ${brandNameCompact} customer care and wholesale team for order help, returns, custom orders, or retailer inquiries.`}
      lastUpdated="December 27, 2026"
    >
      <PolicySection heading="1. Direct Contact Details">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              padding: "16px",
              borderRadius: "14px",
              background: isDark ? "#1b1b22" : "#faf8f5",
              border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e7ddd1",
            }}
          >
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "#d6b89c" : "#6b5344", marginBottom: "6px" }}>
              Email Support
            </div>
            <a href={`mailto:${supportEmail}`} style={{ fontSize: "14.5px", fontWeight: "600", color: isDark ? "#f5f5f4" : "#111" }}>
              {supportEmail}
            </a>
            <p style={{ margin: "6px 0 0", fontSize: "12.5px", color: isDark ? "#a1a1aa" : "#666" }}>
              Response within 24 business hours.
            </p>
          </div>

          {supportPhone ? (
            <div
              style={{
                padding: "16px",
                borderRadius: "14px",
                background: isDark ? "#1b1b22" : "#faf8f5",
                border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e7ddd1",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "#d6b89c" : "#6b5344", marginBottom: "6px" }}>
                Phone
              </div>
              <a href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`} style={{ fontSize: "14.5px", fontWeight: "600", color: isDark ? "#f5f5f4" : "#111" }}>
                {supportPhone}
              </a>
              <p style={{ margin: "6px 0 0", fontSize: "12.5px", color: isDark ? "#a1a1aa" : "#666" }}>
                Monday–Friday, 9:00 AM – 6:00 PM GMT.
              </p>
            </div>
          ) : null}

          <div
            style={{
              padding: "16px",
              borderRadius: "14px",
              background: isDark ? "#1b1b22" : "#faf8f5",
              border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e7ddd1",
            }}
          >
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "#d6b89c" : "#6b5344", marginBottom: "6px" }}>
              Business &amp; Returns Address
            </div>
            <div style={{ fontSize: "14px", fontWeight: "600", color: isDark ? "#f5f5f4" : "#111" }}>
              {legalName}
            </div>
            <div style={{ fontSize: "13px", color: isDark ? "#d4d4d8" : "#444", marginTop: "3px" }}>
              {ukAddressDisplay || "United Kingdom"}
            </div>
            {returnAddressDisplay !== ukAddressDisplay ? (
              <div style={{ fontSize: "12px", color: isDark ? "#a1a1aa" : "#666", marginTop: "4px" }}>
                Returns: {returnAddressDisplay}
              </div>
            ) : null}
          </div>

          <div
            style={{
              padding: "16px",
              borderRadius: "14px",
              background: isDark ? "#1b1b22" : "#faf8f5",
              border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e7ddd1",
            }}
          >
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "#d6b89c" : "#6b5344", marginBottom: "6px" }}>
              Support Hours &amp; Origin
            </div>
            <div style={{ fontSize: "13.5px", fontWeight: "600", color: isDark ? "#f5f5f4" : "#111" }}>
              Mon–Fri, 9:00 AM – 6:00 PM GMT
            </div>
            <div style={{ fontSize: "12.5px", color: isDark ? "#a1a1aa" : "#666", marginTop: "3px" }}>
              Crafted &amp; dispatched from Marrakech, Morocco.
            </div>
          </div>
        </div>
      </PolicySection>

      <PolicySection heading="2. Send Us a Message">
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "10px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", fontWeight: "600" }}>
              Full Name *
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
                style={inputStyle}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", fontWeight: "600" }}>
              Email Address *
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                style={inputStyle}
              />
            </label>
          </div>

          <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", fontWeight: "600" }}>
            Message *
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Include your order number if asking about a shipment, return, or customization..."
              required
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </label>

          {status.text ? (
            <div
              role="status"
              style={{
                padding: "12px 14px",
                borderRadius: "10px",
                fontSize: "13.5px",
                background:
                  status.type === "success"
                    ? isDark
                      ? "rgba(22,101,52,0.28)"
                      : "#ecfdf5"
                    : isDark
                    ? "rgba(153,27,27,0.28)"
                    : "#fef2f2",
                color:
                  status.type === "success"
                    ? isDark
                      ? "#bbf7d0"
                      : "#166534"
                    : isDark
                    ? "#fecaca"
                    : "#991b1b",
                border:
                  status.type === "success"
                    ? "1px solid rgba(134,239,172,0.45)"
                    : "1px solid rgba(252,165,165,0.45)",
              }}
            >
              {status.text}
            </div>
          ) : null}

          <div>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: "12px 24px",
                borderRadius: "10px",
                border: "none",
                background: isDark ? "#f5f5f4" : "#3b2314",
                color: isDark ? "#111" : "#fff",
                fontSize: "14px",
                fontWeight: "700",
                cursor: submitting ? "wait" : "pointer",
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </div>
        </form>
      </PolicySection>

      <PolicySection heading="3. Helpful Self-Service Links">
        <p>
          For immediate answers, explore our{" "}
          <Link href="/faq" style={{ color: "#3b2314", fontWeight: "600" }}>FAQ</Link>,{" "}
          <Link href="/shipping-policy" style={{ color: "#3b2314", fontWeight: "600" }}>Shipping Policy</Link>,{" "}
          <Link href="/return-policy" style={{ color: "#3b2314", fontWeight: "600" }}>Return &amp; Refund Policy</Link>,{" "}
          <Link href="/terms-of-service" style={{ color: "#3b2314", fontWeight: "600" }}>Terms of Service</Link>, or{" "}
          <Link href="/account" style={{ color: "#3b2314", fontWeight: "600" }}>Customer Account</Link> order tracker.
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}

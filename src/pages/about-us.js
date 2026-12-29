// src/pages/about-us.js
import Link from "next/link";
import PolicyLayout, { PolicySection } from "@/components/PolicyLayout";
import { useStorefront } from "@/context/StorefrontContext";

export default function AboutUsPage() {
  const { brandNameCompact, businessInfo, isDark } = useStorefront();
  const supportEmail = businessInfo?.email || "contact@craftlyaura.com";
  const supportPhone = String(businessInfo?.phone || "").trim();
  const legalName = businessInfo?.legalName || `${brandNameCompact} LLC`;
  const usAddressDisplay = [
    businessInfo?.postalAddress,
    businessInfo?.city,
    businessInfo?.postalCode,
    businessInfo?.country || "United States",
  ]
    .map((s) => String(s || "").trim())
    .filter(Boolean)
    .join(", ");

  const panelBg = isDark ? "#1a1a22" : "#faf7f2";
  const panelBorder = isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #eadfd2";
  const accentText = isDark ? "#d6b89c" : "#3b2314";
  const mutedText = isDark ? "#a8a298" : "#66564a";

  return (
    <PolicyLayout
      title={`About ${brandNameCompact}`}
      subtitle={`A United States LLC connecting buyers directly with our founding artisan workshop, sourcing studios, and dedicated customer support team in Marrakech, Morocco.`}
      lastUpdated="December 28, 2026"
    >
      <PolicySection heading="1. Registered as a US LLC — Grounded in Marrakech, Morocco">
        <p>
          <strong>{legalName}</strong> is legally established in the <strong>United States</strong> as an American
          Limited Liability Company (<strong>US LLC</strong>), giving both retail shoppers and wholesale partners
          worldwide clear legal protections, secure USD-denominated checkout via Stripe and PayPal, and transparent
          international trade compliance.
        </p>
        <p>
          Yet our creative heartbeat, daily operations, and hands-on quality control have always lived in{" "}
          <strong>Marrakech, Morocco</strong>. Every single piece we offer—from vegetable-tanned leather sandals and
          babouche slippers to handwoven Berber rugs, stitched leather poufs, pierced brass lanterns and decor, and
          Moroccan kitchenware—originates directly at our <strong>Marrakech workshop and sourcing base</strong>, where
          our customer support and fulfillment team work steps away from the artisans themselves.
        </p>
      </PolicySection>

      {/* Two-Column Identity Split */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "16px",
          margin: "0 0 28px",
        }}
      >
        <div
          style={{
            padding: "20px",
            borderRadius: "14px",
            background: panelBg,
            border: panelBorder,
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontWeight: "700",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: accentText,
              marginBottom: "8px",
            }}
          >
            01 · United States Commerce Entity
          </div>
          <div style={{ fontSize: "16px", fontWeight: "700", marginBottom: "8px" }}>
            {legalName}
          </div>
          <p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.65, color: mutedText }}>
            Registered in the United States ({usAddressDisplay || "United States"}) to manage direct e-commerce billing,
            global tax/regulatory compliance, transparent consumer policies, and 50% off wholesale partnerships without
            intermediaries.
          </p>
        </div>

        <div
          style={{
            padding: "20px",
            borderRadius: "14px",
            background: panelBg,
            border: panelBorder,
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontWeight: "700",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: accentText,
              marginBottom: "8px",
            }}
          >
            02 · Marrakech Base, Workshop &amp; Support
          </div>
          <div style={{ fontSize: "16px", fontWeight: "700", marginBottom: "8px" }}>
            Sourcing, Crafting &amp; Care in Morocco
          </div>
          <p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.65, color: mutedText }}>
            Our workshop, artisan finishing benches, packing studio, and human customer support team operate right inside
            Marrakech—so when you ask about sizing, leather tone, bespoke embroidery, or order status, you hear
            directly from the team holding your piece.
          </p>
        </div>
      </div>

      <PolicySection heading="2. Working Directly With Snay3ya 9dam &amp; 7rayfya">
        <p>
          In Morocco&rsquo;s craft quarters, master artisans are known respectfully as <strong>snay3ya 9dam</strong> and{" "}
          <strong>7rayfya</strong>—craftspeople whose hands preserve centuries of pattern memory, vegetable tanning,
          natural dye chemistry, chiselled brasswork, and High Atlas loom weaving.
        </p>
        <ul>
          <li>
            <strong>No Export Brokers or Warehouse Middlemen:</strong> Rather than sourcing anonymously from third-party
            resellers, {brandNameCompact} works face-to-face with generational family workshops in Marrakech, Fes, the
            Middle Atlas, and southern cooperatives.
          </li>
          <li>
            <strong>Fair Workshop Pricing &amp; Living Heritage:</strong> Direct collaboration ensures artisans receive
            stable year-round commissions while international buyers enjoy authentic craftsmanship at honest workshop
            rates.
          </li>
          <li>
            <strong>Piece-by-Piece Inspection in Marrakech:</strong> Every sandal pair, raffia tote, wool kilim,
            hand-stuffed pouf, brass chandelier, and ceramic tagine passes inspection at our Marrakech bench before
            being packed for Aramex Express dispatch worldwide.
          </li>
          <li>
            <strong>Clean Unbranded Wholesale &amp; Custom Craft:</strong> Retailers receive physical pieces completely
            free of website logos, alongside custom branding options executed directly by our 7rayfya.
          </li>
        </ul>
      </PolicySection>

      <PolicySection heading="3. Why Our Support Team Is Based in Morocco">
        <p>
          Most cross-border craft stores outsource customer service far away from the workshops that make their
          goods. We built the opposite model: our support specialists work directly beside our Marrakech inventory and
          production partners.
        </p>
        <p>
          That means faster customization confirmations, accurate measurements before shipment, real-time tracking help
          with Aramex Express from Morocco to Zones 1–11 worldwide, and genuine knowledge of the culture, materials, and
          cuisine traditions behind every piece in our catalog.
        </p>
        <p style={{ marginTop: "12px" }}>
          Questions for our Marrakech support desk? Write to{" "}
          <a href={`mailto:${supportEmail}`} style={{ color: accentText, fontWeight: "600" }}>
            {supportEmail}
          </a>
          {supportPhone ? (
            <>
              {" "}or call{" "}
              <a href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`} style={{ color: accentText, fontWeight: "600" }}>
                {supportPhone}
              </a>
            </>
          ) : null}
          .
        </p>
      </PolicySection>

      <PolicySection heading="4. Explore CraftlyAura">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "6px" }}>
          <Link
            href="/"
            style={{
              padding: "10px 18px",
              borderRadius: "8px",
              background: isDark ? "#f5f5f4" : "#3b2314",
              color: isDark ? "#111111" : "#f8f3ed",
              fontSize: "13px",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            Browse 3D Storefront →
          </Link>
          <Link
            href="/blog"
            style={{
              padding: "10px 18px",
              borderRadius: "8px",
              background: panelBg,
              border: panelBorder,
              color: accentText,
              fontSize: "13px",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            Read Craft &amp; Cuisine Journal
          </Link>
          <Link
            href="/become-a-partner"
            style={{
              padding: "10px 18px",
              borderRadius: "8px",
              background: panelBg,
              border: panelBorder,
              color: accentText,
              fontSize: "13px",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            Wholesale 50% Off Program
          </Link>
          <Link
            href="/contact"
            style={{
              padding: "10px 18px",
              borderRadius: "8px",
              background: panelBg,
              border: panelBorder,
              color: accentText,
              fontSize: "13px",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            Contact Marrakech Support
          </Link>
        </div>
      </PolicySection>
    </PolicyLayout>
  );
}

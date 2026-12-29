import Link from "next/link";
import PolicyLayout, { PolicySection } from "@/components/PolicyLayout";
import { useStorefront } from "@/context/StorefrontContext";

export default function PrivacyPolicyPage() {
  const { brandNameCompact, businessInfo } = useStorefront();
  const supportEmail = businessInfo?.email || "contact@craftlyaura.com";
  const supportPhone = String(businessInfo?.phone || "").trim();
  const usAddressDisplay = [
    businessInfo?.postalAddress,
    businessInfo?.city,
    businessInfo?.postalCode,
    businessInfo?.country || "United States",
  ]
    .map((s) => String(s || "").trim())
    .filter(Boolean)
    .join(", ");

  return (
    <PolicyLayout
      title="Privacy Policy"
      subtitle={`How ${brandNameCompact} collects, uses, shares, and safeguards personal and business information across our storefront and direct orders.`}
      lastUpdated="December 26, 2026"
    >
      <PolicySection heading="1. Who We Are">
        <p>
          This Privacy Policy describes how <strong>{brandNameCompact}</strong> (operated by our US-registered Limited
          Liability Company at <strong>{usAddressDisplay || "the United States"}</strong>, with our founding
          artisan production workshop and customer support team headquartered in Marrakech, Morocco) handles personal
          and business information when you browse our website, contact us, or place a retail or wholesale order
          directly on our storefront.
        </p>
        <p>
          Privacy contact:{" "}
          <a href={`mailto:${supportEmail}`} style={{ color: "#3b2314" }}>
            {supportEmail}
          </a>
          {supportPhone ? (
            <>
              {" · "}
              <a href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`} style={{ color: "#3b2314" }}>
                {supportPhone}
              </a>
            </>
          ) : null}
          {usAddressDisplay ? ` · ${usAddressDisplay}` : ""}
        </p>
      </PolicySection>

      <PolicySection heading="2. Information We Collect">
        <ul>
          <li>
            <strong>Contact &amp; Identity Data:</strong> Name, email address, phone number, and business or store
            name provided through our contact form, checkout, or customer account profile.
          </li>
          <li>
            <strong>Order &amp; Fulfillment Data:</strong> Shipping and billing addresses, ordered items, SKU and
            customization requests, and communication history required to craft and deliver your order from Morocco.
          </li>
          <li>
            <strong>Payment Information:</strong> Website payments are processed securely by <strong>Stripe</strong>{" "}
            (and PayPal when enabled). {brandNameCompact} does not store raw credit card numbers on our servers.
          </li>
          <li>
            <strong>Technical &amp; Usage Data:</strong> Standard browser information, device type, IP address, and
            essential cookies/local storage used to keep your shopping cart and site preferences working properly.
          </li>
        </ul>
      </PolicySection>

      <PolicySection heading="3. How We Use Your Information">
        <ul>
          <li>To process, craft, package, and ship orders from Morocco to the USA, UK, Europe, and worldwide.</li>
          <li>To respond to customer inquiries, wholesale requests, custom orders, and support messages.</li>
          <li>To manage returns, refunds, replacements, and damaged/missing item claims.</li>
          <li>To verify business legitimacy, prevent fraud, and comply with tax, customs, and legal obligations.</li>
          <li>To improve our catalog, product discovery, and overall website experience.</li>
          <li>
            To send order updates and—only where permitted or opted in—occasional brand announcements (you may opt
            out at any time).
          </li>
        </ul>
      </PolicySection>

      <PolicySection heading="4. How Information Is Shared">
        <p>We never sell your personal data. We share information only with trusted parties needed to operate:</p>
        <ul>
          <li>
            <strong>Payment Processors:</strong> Stripe (and PayPal when enabled) for secure checkout billing and
            transaction verification.
          </li>
          <li>
            <strong>Shipping &amp; Logistics Carriers:</strong> International couriers such as FedEx and DHL receive
            delivery contact and address details needed for transit and customs clearance.
          </li>
          <li>
            <strong>Messaging &amp; Support Tools:</strong> Messages sent through our contact form are delivered to
            our team so we can reply promptly.
          </li>
          <li>
            <strong>Legal Requirements:</strong> When required by applicable United States, Moroccan, EU, UK, or
            international law, or to protect our legal rights and prevent fraud.
          </li>
        </ul>
      </PolicySection>

      <PolicySection heading="5. Data Security &amp; Retention">
        <p>
          We use appropriate administrative, technical, and physical safeguards—including encrypted HTTPS connections,
          password hashing, and restricted admin access—to protect your information. We retain order and business
          records only as long as necessary to fulfill orders, handle returns/warranties, and satisfy accounting or
          tax requirements.
        </p>
      </PolicySection>

      <PolicySection heading="6. Your Privacy Rights (US, GDPR &amp; International)">
        <p>
          Depending on your location (including under United States state privacy laws, EU/UK GDPR, and international
          data protection regulations), you may have the right to:
        </p>
        <ul>
          <li>Request access to the personal data we hold about you.</li>
          <li>Request correction of inaccurate or incomplete information.</li>
          <li>Request deletion of your personal data (subject to legal/recordkeeping obligations).</li>
          <li>Object to or restrict certain processing, or opt out of marketing messages at any time.</li>
        </ul>
        <p>
          To exercise any of these rights, email{" "}
          <a href={`mailto:${supportEmail}`} style={{ color: "#3b2314" }}>
            {supportEmail}
          </a>
          {supportPhone ? (
            <>
              {" "}or call{" "}
              <a href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`} style={{ color: "#3b2314" }}>
                {supportPhone}
              </a>
            </>
          ) : null}
          {usAddressDisplay ? ` or write to ${usAddressDisplay}` : ""}.
        </p>
      </PolicySection>

      <PolicySection heading="7. Updates to This Policy">
        <p>
          We may update this Privacy Policy periodically to reflect operational, legal, or regulatory changes. The
          latest revision date is always shown at the top of this page.
        </p>
      </PolicySection>

      <PolicySection heading="8. Product Photography &amp; Craftsmanship">
        <p>
          Product images displayed on {brandNameCompact} represent authentic handcrafted items made in Marrakech
          from natural leather, straw, raffia, and seagrass. Studio lighting and color calibration ensure accurate
          presentation, while minor artisanal variations in weave, grain, or natural dye tone remain the signature of
          genuine handmade work.
        </p>
        <p>
          Physical items always ship <strong>without our website logo</strong>. For wholesale partnerships, custom
          logo quotes, or retailer catalog files, visit our{" "}
          <Link href="/become-a-partner" style={{ color: "#3b2314", fontWeight: "600" }}>
            Become a Partner
          </Link>{" "}
          page.
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}

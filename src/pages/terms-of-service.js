import Link from "next/link";
import PolicyLayout, { PolicySection } from "@/components/PolicyLayout";
import { useStorefront } from "@/context/StorefrontContext";

export default function TermsOfServicePage() {
  const { brandNameCompact, businessInfo, gmcShipping, formatUsd } = useStorefront();
  const supportEmail = businessInfo?.email || "contact@craftlyaura.com";
  const supportPhone = String(businessInfo?.phone || "").trim();
  const legalName = businessInfo?.legalName || brandNameCompact;
  const usAddressDisplay = [
    businessInfo?.postalAddress,
    businessInfo?.city,
    businessInfo?.postalCode,
    businessInfo?.country || "United States",
  ]
    .map((s) => String(s || "").trim())
    .filter(Boolean)
    .join(", ");
  const flatShipping = Number.isFinite(Number(gmcShipping?.shippingPrice)) ? Number(gmcShipping.shippingPrice) : 15;
  const minHandling = Number.isFinite(Number(gmcShipping?.minHandlingDays)) ? Number(gmcShipping.minHandlingDays) : 3;
  const maxHandling = Number.isFinite(Number(gmcShipping?.maxHandlingDays)) ? Number(gmcShipping.maxHandlingDays) : 5;
  const minTransit = Number.isFinite(Number(gmcShipping?.minTransitDays)) ? Number(gmcShipping.minTransitDays) : 3;
  const maxTransit = Number.isFinite(Number(gmcShipping?.maxTransitDays)) ? Number(gmcShipping.maxTransitDays) : 7;

  return (
    <PolicyLayout
      title="Terms of Service"
      subtitle={`Terms and conditions governing orders, payments, shipping, returns, and use of the ${brandNameCompact} online storefront.`}
      lastUpdated="December 27, 2026"
    >
      <PolicySection heading="1. Overview &amp; Merchant Identity">
        <p>
          This website is operated by <strong>{legalName}</strong> (registered in the United States as a{" "}
          <strong>US LLC</strong> at <strong>{usAddressDisplay || "United States"}</strong>, trading as{" "}
          <strong>{brandNameCompact}</strong>). Our sourcing, handcrafted production workshops, quality control,
          and dedicated customer support team are based directly in <strong>Marrakech, Morocco</strong>—where our
          traditional artisans (<em>maâlems</em>) craft each piece. By visiting our site or placing an order, you
          agree to these Terms of Service and our linked policies.
        </p>
      </PolicySection>

      <PolicySection heading="2. Products, Handmade Variations &amp; Pricing">
        <ul>
          <li>
            <strong>Handmade Authenticity:</strong> Every bag, basket, babouche, slipper, and home decor piece is
            handcrafted in small batches from natural leather, palm leaf, straw, raffia, or seagrass. Minor
            variations in color tone, stitching, or weave are natural characteristics of authentic handmade goods.
          </li>
          <li>
            <strong>Pricing &amp; Currency:</strong> Prices are listed in US Dollars (USD) by default, with optional
            display conversion to EUR, GBP, or AED for convenience. The final total—including product price and
            applicable shipping—is shown clearly before you complete payment.
          </li>
          <li>
            <strong>Retail &amp; Wholesale:</strong> Retail customers may purchase 1 unit or more with no minimum.
            Direct wholesale pricing (50% off retail) requires a minimum order of{" "}
            <strong>{formatUsd(100)} at wholesale price</strong> ({formatUsd(200)} retail equivalent).
          </li>
        </ul>
      </PolicySection>

      <PolicySection heading="3. Orders, Payments &amp; Billing Security">
        <p>
          We accept major credit and debit cards (<strong>Visa, Mastercard, American Express</strong>) processed
          securely via <strong>Stripe</strong>, and <strong>PayPal</strong> where enabled at checkout. Payments are
          charged at the time your order is placed. We never store raw card details on our servers.
        </p>
        <p>
          We reserve the right to refuse or cancel any order in cases of suspected fraud, pricing errors, or
          inventory unavailability, in which case a full refund will be issued promptly to your original payment
          method.
        </p>
      </PolicySection>

      <PolicySection heading="4. Shipping, Delivery &amp; Customs">
        <p>
          Orders dispatch from Marrakech, Morocco via DHL / FedEx International Express. Standard flat-rate shipping
          is <strong>{formatUsd(flatShipping)}</strong>, with <strong>{minHandling}–{maxHandling} business days</strong>{" "}
          handling and <strong>{minTransit}–{maxTransit} business days</strong> estimated carrier transit. Cross-border
          import duties or local VAT (if applicable) are determined by the destination country&rsquo;s customs
          authority. Full details are provided in our{" "}
          <Link href="/shipping-policy" style={{ color: "#3b2314", fontWeight: "600" }}>
            Shipping Policy
          </Link>
          .
        </p>
      </PolicySection>

      <PolicySection heading="5. Returns, Refunds &amp; Damaged Items">
        <p>
          Eligible unused retail items may be returned within <strong>14 days of delivery</strong> after requesting
          return authorization. Return postage for non-defective returns is the buyer&rsquo;s responsibility; damaged,
          defective, or missing items reported within 14 days with photos qualify for a refund or replacement.
          Customized/personalized items are non-returnable. See our full{" "}
          <Link href="/return-policy" style={{ color: "#3b2314", fontWeight: "600" }}>
            Return &amp; Refund Policy
          </Link>
          .
        </p>
      </PolicySection>

      <PolicySection heading="6. Privacy &amp; Customer Data">
        <p>
          We handle personal data strictly in accordance with United States privacy frameworks, GDPR principles for
          international buyers, and data protection standards and never sell customer information. Read our{" "}
          <Link href="/privacy-policy" style={{ color: "#3b2314", fontWeight: "600" }}>
            Privacy Policy
          </Link>{" "}
          for details on your rights.
        </p>
      </PolicySection>

      <PolicySection heading="7. Intellectual Property">
        <p>
          All product photography, branding, logos, descriptions, and website design on {brandNameCompact} remain the
          intellectual property of {legalName} and may not be reproduced or redistributed for commercial use without
          written permission (authorized wholesale partners may request media access through our{" "}
          <Link href="/become-a-partner" style={{ color: "#3b2314", fontWeight: "600" }}>
            Become a Partner
          </Link>{" "}
          page).
        </p>
      </PolicySection>

      <PolicySection heading="8. Limitation of Liability &amp; Governing Law">
        <p>
          To the fullest extent permitted by law, {legalName}&rsquo;s liability for any claim arising out of an order
          is limited to the total amount paid by the customer for that order. Nothing in these terms affects your
          statutory consumer rights. These Terms are governed by the applicable laws of the United States under which{" "}
          {legalName} is registered.
        </p>
      </PolicySection>

      <PolicySection heading="9. Contact Information">
        <p>
          For questions regarding these Terms of Service or any order, please visit our{" "}
          <Link href="/contact" style={{ color: "#3b2314", fontWeight: "600" }}>
            Contact Page
          </Link>{" "}
          or reach us directly:
          <br />
          <strong>{legalName}</strong> (US LLC) · {usAddressDisplay || "United States"} · Artisan Workshop &amp; Support: Marrakech, Morocco
          <br />
          Email:{" "}
          <a href={`mailto:${supportEmail}`} style={{ color: "#3b2314" }}>
            {supportEmail}
          </a>
          {supportPhone ? (
            <>
              <br />
              Phone:{" "}
              <a href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`} style={{ color: "#3b2314" }}>
                {supportPhone}
              </a>
            </>
          ) : null}
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}

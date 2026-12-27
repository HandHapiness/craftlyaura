import PolicyLayout, { PolicySection } from "@/components/PolicyLayout";
import { useStorefront } from "@/context/StorefrontContext";

export default function ShippingPolicyPage() {
  const { brandNameCompact, businessInfo, gmcShipping, formatUsd } = useStorefront();
  const supportEmail = businessInfo?.email || "contact@handmadebestseller.com";
  const supportPhone = String(businessInfo?.phone || "").trim();
  const ukAddressDisplay = [
    businessInfo?.postalAddress,
    businessInfo?.city,
    businessInfo?.postalCode,
    businessInfo?.country || "United Kingdom",
  ]
    .map((s) => String(s || "").trim())
    .filter(Boolean)
    .join(", ");

  const flatShipping = Number.isFinite(Number(gmcShipping?.shippingPrice)) ? Number(gmcShipping.shippingPrice) : 15;
  const freeThreshold = Number.isFinite(Number(gmcShipping?.freeShippingThreshold)) ? Number(gmcShipping.freeShippingThreshold) : 0;
  const minTransit = Number.isFinite(Number(gmcShipping?.minTransitDays)) ? Number(gmcShipping.minTransitDays) : 3;
  const maxTransit = Number.isFinite(Number(gmcShipping?.maxTransitDays)) ? Number(gmcShipping.maxTransitDays) : 7;
  const shippingService = gmcShipping?.shippingService || "DHL / FedEx International Express";

  return (
    <PolicyLayout
      title="Shipping Policy"
      subtitle={`How ${brandNameCompact} prepares, packs, and ships authentic Moroccan goods from our workshops in Marrakech to retailers and customers worldwide.`}
      lastUpdated="December 26, 2026"
    >
      <PolicySection heading="1. Origin &amp; Ethical Fulfillment">
        <p>
          <strong>{brandNameCompact}</strong> (established in 2018 and operated from{" "}
          <strong>{ukAddressDisplay || "the United Kingdom"}</strong>) partners directly
          with skilled artisans in <strong>Marrakech, Morocco</strong>. Every summer straw bag, leather babouche,
          sandal, and woven basket is handcrafted in small batches using eco-friendly and organic materials to
          minimize waste.
        </p>
        <p>
          All orders <strong>dispatch directly from Morocco</strong> to the United States, the United Kingdom, Europe,
          and destinations worldwide.
        </p>
      </PolicySection>

      <PolicySection heading="2. Processing, Fulfillment &amp; Handling Time">
        <ul>
          <li>
            <strong>Fulfillment Time:</strong> <strong>1–3 business days</strong> from order confirmation
            for ready-to-ship in-stock items.
          </li>
          <li>
            <strong>Standard Handling Time (1–20 units):</strong> <strong>3–5 business days</strong> depending
            on the quantity ordered, allowing our Marrakech artisans to inspect, finish, and carefully pack every item.
          </li>
          <li>
            <strong>Bulk Handling Time (over 20 units):</strong> For wholesale orders exceeding{" "}
            <strong>20 units</strong>, handling time is <strong>10–15 business days</strong> so every piece is
            crafted and quality-checked to the same handmade standard.
          </li>
          <li>
            <strong>Custom / Personalized Orders:</strong> Made-to-order colors, custom sizing, or personalized
            embroidery may require additional crafting time. Any extended lead time is confirmed prior to dispatch.
          </li>
          <li>
            Orders are prepared on business days (Monday–Friday, excluding Moroccan and international public holidays).
          </li>
        </ul>
      </PolicySection>

      <PolicySection heading="3. Retail &amp; Wholesale Minimums">
        <ul>
          <li>
            <strong>Regular Retail Orders (No Minimum):</strong> Individual shoppers can purchase{" "}
            <strong>1 unit or more</strong> at the regular retail price displayed on each product page — no minimum
            order required.
          </li>
          <li>
            <strong>Direct Wholesale (50% Off):</strong> To unlock our 50% off wholesale pricing directly on this
            website, the minimum order is <strong>{formatUsd(100)} at wholesale price</strong> (equivalent to{" "}
            <strong>{formatUsd(200)} at retail price</strong>).
          </li>
        </ul>
        <p>
          By checking the policy acceptance box at checkout, you confirm that you have read and accept both our
          Shipping Policy and Return Policy.
        </p>
      </PolicySection>

      <PolicySection heading="4. Shipping Rates, Carrier Transit Times &amp; Tracking">
        <ul>
          <li>
            <strong>Carriers &amp; Service:</strong> Shipments travel via <strong>{shippingService}</strong> directly
            from our Marrakech workshops to your door.
          </li>
          <li>
            <strong>Shipping Rate:</strong> Flat-rate express shipping is <strong>{formatUsd(flatShipping)}</strong>
            {freeThreshold > 0 ? ` (free on orders over ${formatUsd(freeThreshold)})` : ""}. All shipping fees and
            order totals are displayed transparently before checkout.
          </li>
          <li>
            <strong>Estimated Carrier Transit Time:</strong> <strong>{minTransit}–{maxTransit} business days</strong>{" "}
            after dispatch for major destinations (USA, UK, Europe, and Canada), subject to customs clearance.
          </li>
          <li>
            <strong>Refundability of Shipping:</strong> Initial outbound shipping fees are non-refundable once an
            order has shipped, except when items arrive damaged or defective.
          </li>
          <li>
            <strong>Tracking:</strong> Once your parcel is handed to the carrier, a tracking number is sent to your
            order confirmation email and posted inside your Account orders page so you can follow delivery status
            end-to-end.
          </li>
        </ul>
      </PolicySection>

      <PolicySection heading="5. International Customs, Duties &amp; Taxes">
        <p>
          Because shipments dispatch from Morocco, cross-border orders to the USA, UK, EU, or other regions may be
          subject to local import duties, VAT, or customs clearance fees depending on your country&rsquo;s
          regulations. Any applicable customs charges are the responsibility of the recipient unless explicitly
          stated as included at checkout.
        </p>
      </PolicySection>

      <PolicySection heading="6. Sustainable Packaging &amp; Shipping Issues">
        <p>
          We pack every order carefully using protective, eco-conscious materials to safeguard handmade leather and
          woven items during international transit.
        </p>
        <p>
          If your shipment is delayed, appears lost in transit, or arrives damaged or missing items, please contact
          us at{" "}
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
          ) : null}{" "}
          or open a ticket inside your Account orders page with your order number and photos of the package/items so
          we can resolve the issue quickly.
        </p>
      </PolicySection>

      <PolicySection heading="7. Contact Us">
        <p>
          <strong>{brandNameCompact}</strong> · Business Address:{" "}
          <strong>{ukAddressDisplay || "United Kingdom"}</strong>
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

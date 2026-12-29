import { useMemo, useState } from "react";
import PolicyLayout, { PolicySection } from "@/components/PolicyLayout";
import { useStorefront } from "@/context/StorefrontContext";
import {
  ARAMEX_COUNTRIES,
  ARAMEX_ZONES,
  MAD_PER_USD,
  calculateAramexShipping,
  getSelectableAramexCountries,
  lookupAramexTariffMad,
} from "@/lib/aramexShipping";

export default function ShippingPolicyPage() {
  const { brandNameCompact, businessInfo, formatUsd, isDark } = useStorefront();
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

  const countryOptions = useMemo(() => getSelectableAramexCountries(), []);
  const [calcCountry, setCalcCountry] = useState("US");
  const [calcStdQty, setCalcStdQty] = useState(1);
  const [calcLargeQty, setCalcLargeQty] = useState(0);
  const [showAllCountries, setShowAllCountries] = useState(false);

  const calcQuote = useMemo(() => {
    const items = [];
    if (calcStdQty > 0) {
      items.push({ selectedSize: "Medium", qty: calcStdQty });
    }
    if (calcLargeQty > 0) {
      items.push({ selectedSize: "Large", qty: calcLargeQty });
    }
    if (items.length === 0) {
      items.push({ selectedSize: "Medium", qty: 1 });
    }
    return calculateAramexShipping({ items, country: calcCountry });
  }, [calcCountry, calcStdQty, calcLargeQty]);

  const zoneCountriesMap = useMemo(() => {
    const map = {};
    for (const z of ARAMEX_ZONES) map[z.id] = [];
    for (const c of ARAMEX_COUNTRIES) {
      if (!map[c.zone]) map[c.zone] = [];
      map[c.zone].push(c.name);
    }
    return map;
  }, []);

  const formatMadAsUsd = (mad) => formatUsd(Math.round((mad / MAD_PER_USD) * 100) / 100);

  const cardBg = isDark ? "#1a1a22" : "#faf8f5";
  const cardBorder = isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #eadfd2";
  const inputBg = isDark ? "#121218" : "#ffffff";
  const inputBorder = isDark ? "1px solid rgba(255,255,255,0.16)" : "1px solid #d4d4d8";
  const accentText = isDark ? "#d6b89c" : "#3b2314";
  const mutedText = isDark ? "#a1a1aa" : "#666666";

  return (
    <PolicyLayout
      title="Shipping Policy &amp; Aramex Zone Rates"
      subtitle={`How ${brandNameCompact} calculates exact Aramex Express shipping by destination zone and parcel weight from our workshops in Marrakech, Morocco.`}
      lastUpdated="December 27, 2026"
    >
      <PolicySection heading="1. Origin &amp; Ethical Fulfillment">
        <p>
          <strong>{brandNameCompact}</strong> (established in 2018, registered as a <strong>US LLC</strong> at{" "}
          <strong>{usAddressDisplay || "the United States"}</strong>) partners directly
          with skilled artisans in our <strong>Marrakech, Morocco</strong> workshop—where every order is handcrafted,
          inspected, and supported directly by our Marrakech customer care team.
        </p>
        <p>
          All orders <strong>dispatch directly from Morocco via Aramex International Express</strong> to the United
          States, Canada, the United Kingdom, Europe, the Middle East, Australia, Asia, and destinations worldwide.
        </p>
      </PolicySection>

      <PolicySection heading="2. How Shipping Weight &amp; Cost Are Calculated">
        <p>
          Unlike arbitrary flat fees, our checkout calculates your exact <strong>Aramex Express</strong> rate based on
          two transparent factors: <strong>your total order weight (kg)</strong> and your{" "}
          <strong>destination country&rsquo;s Aramex Zone (Zones 1–11)</strong>.
        </p>
        <ul>
          <li>
            <strong>Standard Size Unit Weight — 0.5 kg:</strong> Every standard-sized item (e.g., Small, Medium, EU
            shoe sizes, or standard woven pieces) counts as <strong>0.5 kg per unit</strong>.
          </li>
          <li>
            <strong>Large &amp; XL Size Unit Weight — 1.0 kg:</strong> Any item selected in{" "}
            <strong>Large (L)</strong> or <strong>XL / Extra Large</strong> counts as{" "}
            <strong>1.0 kg per unit</strong> due to its larger artisan dimensions and protective packaging.
          </li>
          <li>
            <strong>Multi-Item &amp; Bulk Quantity Summation:</strong> When you order multiple pieces (retail or
            wholesale), total parcel weight equals the sum of all unit weights{" "}
            (<code>Standard Qty × 0.5 kg + Large/XL Qty × 1.0 kg</code>). Up to <strong>5 kg</strong>, rates increase in{" "}
            <strong>0.5 kg steps</strong>; above <strong>5 kg</strong>, weights round up to the nearest{" "}
            <strong>1 kg</strong> bracket up to the zone&rsquo;s table maximum (<strong>30 kg</strong> for Europe Zones
            5–6, and <strong>50 kg</strong> for all other zones).
          </li>
          <li>
            <strong>Heavy / Bulk Orders Over 30 kg or 50 kg:</strong> Larger wholesale shipments above{" "}
            <strong>30 kg</strong> (Zones 5–6) or <strong>50 kg</strong> (Zones 1–4 &amp; 7–11) automatically apply
            each zone&rsquo;s discounted <strong>Per-kg Bulk Rate</strong> on top of the maximum bracket, so heavy
            retail/boutique orders always receive exact carrier pricing at checkout.
          </li>
          <li>
            <strong>Currency Conversion:</strong> Official Aramex Morocco export tariffs are published in Moroccan
            Dirhams (MAD) and converted automatically at <strong>1 USD = {MAD_PER_USD} MAD</strong>, then displayed and
            charged in your selected currency (USD, EUR, GBP, or AED).
          </li>
        </ul>

        {/* Live Aramex Shipping Estimator */}
        <div
          style={{
            marginTop: "18px",
            padding: "18px",
            borderRadius: "14px",
            background: cardBg,
            border: cardBorder,
          }}
        >
          <div style={{ fontSize: "15px", fontWeight: "700", color: accentText, marginBottom: "6px" }}>
            Live Aramex Shipping Estimator
          </div>
          <p style={{ margin: "0 0 14px", fontSize: "12.5px", color: mutedText }}>
            Select your country and quantities below to preview the exact weight, Aramex Zone, and shipping fee used at
            checkout.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "12px",
              marginBottom: "14px",
            }}
          >
            <div>
              <label style={{ display: "block", fontSize: "11.5px", fontWeight: "700", marginBottom: "4px" }}>
                Destination Country
              </label>
              <select
                value={calcCountry}
                onChange={(e) => setCalcCountry(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 10px",
                  borderRadius: "9px",
                  border: inputBorder,
                  background: inputBg,
                  color: isDark ? "#f5f5f4" : "#111",
                  fontSize: "13px",
                }}
              >
                {countryOptions.map((c) => (
                  <option key={`${c.code}-${c.name}`} value={c.code}>
                    {c.name} (Zone {c.zone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "11.5px", fontWeight: "700", marginBottom: "4px" }}>
                Standard Units (0.5 kg each)
              </label>
              <input
                type="number"
                min={0}
                max={500}
                value={calcStdQty}
                onChange={(e) => setCalcStdQty(Math.max(0, Math.min(500, parseInt(e.target.value || "0", 10) || 0)))}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "9px 10px",
                  borderRadius: "9px",
                  border: inputBorder,
                  background: inputBg,
                  color: isDark ? "#f5f5f4" : "#111",
                  fontSize: "13px",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "11.5px", fontWeight: "700", marginBottom: "4px" }}>
                Large / XL Units (1.0 kg each)
              </label>
              <input
                type="number"
                min={0}
                max={500}
                value={calcLargeQty}
                onChange={(e) => setCalcLargeQty(Math.max(0, Math.min(500, parseInt(e.target.value || "0", 10) || 0)))}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "9px 10px",
                  borderRadius: "9px",
                  border: inputBorder,
                  background: inputBg,
                  color: isDark ? "#f5f5f4" : "#111",
                  fontSize: "13px",
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "10px",
              paddingTop: "12px",
              borderTop: cardBorder,
              fontSize: "13px",
            }}
          >
            <div>
              <div style={{ fontSize: "11px", color: mutedText, textTransform: "uppercase" }}>Aramex Zone</div>
              <div style={{ fontWeight: "700", color: accentText }}>{calcQuote.zoneName}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: mutedText, textTransform: "uppercase" }}>Total Parcel Weight</div>
              <div style={{ fontWeight: "700" }}>
                {calcQuote.weightKg} kg
                {calcQuote.billedWeightKg !== calcQuote.weightKg ? ` (billed ${calcQuote.billedWeightKg} kg)` : ""}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: mutedText, textTransform: "uppercase" }}>Estimated Transit</div>
              <div style={{ fontWeight: "700" }}>{calcQuote.transitDays}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: mutedText, textTransform: "uppercase" }}>Exact Shipping Fee</div>
              <div style={{ fontWeight: "700", fontSize: "15px", color: accentText }}>
                {formatUsd(calcQuote.shippingUsd)}{" "}
                <span style={{ fontSize: "11.5px", fontWeight: "500", color: mutedText }}>
                  ({calcQuote.madAmount} MAD)
                </span>
              </div>
            </div>
          </div>
        </div>
      </PolicySection>

      <PolicySection heading="3. Official Aramex Worldwide Zones (Zones 1–11)">
        <p>
          Below is the complete rate overview for all <strong>11 Aramex Zones</strong> from Morocco, including starting
          rates for <strong>1 standard item (0.5 kg)</strong>, <strong>1 Large/XL or 2 standard items (1 kg)</strong>,
          sample multi-item weights, and the bulk <strong>Per-kg rate</strong> for large orders.
        </p>

        <div style={{ overflowX: "auto", marginTop: "12px", borderRadius: "12px", border: cardBorder }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "12.5px",
              minWidth: "680px",
            }}
          >
            <thead>
              <tr style={{ background: isDark ? "#231914" : "#f4efe9", textAlign: "left" }}>
                <th style={{ padding: "10px 12px", borderBottom: cardBorder }}>Zone</th>
                <th style={{ padding: "10px 12px", borderBottom: cardBorder }}>Countries / Region</th>
                <th style={{ padding: "10px 12px", borderBottom: cardBorder }}>0.5 kg (Std)</th>
                <th style={{ padding: "10px 12px", borderBottom: cardBorder }}>1 kg (L/XL)</th>
                <th style={{ padding: "10px 12px", borderBottom: cardBorder }}>2 kg</th>
                <th style={{ padding: "10px 12px", borderBottom: cardBorder }}>5 kg</th>
                <th style={{ padding: "10px 12px", borderBottom: cardBorder }}>10 kg</th>
                <th style={{ padding: "10px 12px", borderBottom: cardBorder }}>30 kg</th>
                <th style={{ padding: "10px 12px", borderBottom: cardBorder }}>Bulk / kg*</th>
              </tr>
            </thead>
            <tbody>
              {ARAMEX_ZONES.map((z) => {
                const countries = zoneCountriesMap[z.id] || [];
                const previewList =
                  z.id === 8 && !showAllCountries
                    ? `${countries.slice(0, 10).join(", ")} + ${countries.length - 10} more destinations`
                    : countries.join(", ");

                const r05 = lookupAramexTariffMad(z.id, 0.5).madAmount;
                const r1 = lookupAramexTariffMad(z.id, 1).madAmount;
                const r2 = lookupAramexTariffMad(z.id, 2).madAmount;
                const r5 = lookupAramexTariffMad(z.id, 5).madAmount;
                const r10 = lookupAramexTariffMad(z.id, 10).madAmount;
                const r30 = lookupAramexTariffMad(z.id, 30).madAmount;

                return (
                  <tr key={z.id} style={{ borderBottom: cardBorder, verticalAlign: "top" }}>
                    <td style={{ padding: "10px 12px", fontWeight: "700", whiteSpace: "nowrap", color: accentText }}>
                      Zone {z.id}
                      <div style={{ fontSize: "10.5px", fontWeight: "500", color: mutedText }}>{z.transitDays}</div>
                    </td>
                    <td style={{ padding: "10px 12px", maxWidth: "250px", lineHeight: 1.45 }}>
                      <div style={{ fontWeight: "600", marginBottom: "2px" }}>{z.region}</div>
                      <div style={{ fontSize: "11.5px", color: mutedText }}>{previewList}</div>
                      {z.id === 8 && countries.length > 10 && (
                        <button
                          type="button"
                          onClick={() => setShowAllCountries((v) => !v)}
                          style={{
                            marginTop: "4px",
                            border: "none",
                            background: "transparent",
                            color: accentText,
                            fontSize: "11px",
                            fontWeight: "600",
                            textDecoration: "underline",
                            cursor: "pointer",
                            padding: 0,
                          }}
                        >
                          {showAllCountries ? "Show fewer Zone 8 countries" : `View all ${countries.length} Zone 8 destinations`}
                        </button>
                      )}
                    </td>
                    <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                      <strong>{formatMadAsUsd(r05)}</strong>
                      <div style={{ fontSize: "10.5px", color: mutedText }}>{r05} MAD</div>
                    </td>
                    <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                      <strong>{formatMadAsUsd(r1)}</strong>
                      <div style={{ fontSize: "10.5px", color: mutedText }}>{r1} MAD</div>
                    </td>
                    <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                      {formatMadAsUsd(r2)}
                      <div style={{ fontSize: "10.5px", color: mutedText }}>{r2} MAD</div>
                    </td>
                    <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                      {formatMadAsUsd(r5)}
                      <div style={{ fontSize: "10.5px", color: mutedText }}>{r5} MAD</div>
                    </td>
                    <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                      {formatMadAsUsd(r10)}
                      <div style={{ fontSize: "10.5px", color: mutedText }}>{r10} MAD</div>
                    </td>
                    <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                      {formatMadAsUsd(r30)}
                      <div style={{ fontSize: "10.5px", color: mutedText }}>{r30} MAD</div>
                    </td>
                    <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                      +{formatMadAsUsd(z.perKgMad)}/kg
                      <div style={{ fontSize: "10.5px", color: mutedText }}>over {z.maxTableKg} kg</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: "12px", color: mutedText, marginTop: "8px" }}>
          *Rates above 30 kg (Zones 5 &amp; 6) or above 50 kg (Zones 1–4 &amp; 7–11) add the listed per-kg bulk rate for
          each extra kilogram. Every intermediate weight bracket (0.5 kg steps up to 5 kg; 1 kg steps from 6 kg to 30/50
          kg) is calculated automatically at checkout.
        </p>
      </PolicySection>

      <PolicySection heading="4. Processing, Fulfillment &amp; Handling Time">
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

      <PolicySection heading="5. Retail &amp; Wholesale Minimums">
        <ul>
          <li>
            <strong>Regular Retail Orders (No Minimum):</strong> Individual shoppers can purchase{" "}
            <strong>1 unit or more</strong> at the regular retail price displayed on each product page — no minimum
            order required.
          </li>
          <li>
            <strong>Direct Wholesale (50% Off):</strong> To unlock our 50% off wholesale pricing directly on this
            website, the minimum merchandise order is <strong>{formatUsd(100)} at wholesale price</strong> (equivalent to{" "}
            <strong>{formatUsd(200)} at retail price</strong>), plus weight-calculated Aramex shipping.
          </li>
        </ul>
        <p>
          By checking the policy acceptance box at checkout, you confirm that you have read and accept both our
          Shipping Policy and Return Policy.
        </p>
      </PolicySection>

      <PolicySection heading="6. Tracking, Customs, Duties &amp; Taxes">
        <ul>
          <li>
            <strong>Tracking:</strong> Once your parcel is handed to Aramex Express, a tracking number is sent to your
            order confirmation email and posted inside your Account orders page so you can follow delivery end-to-end.
          </li>
          <li>
            <strong>Refundability of Shipping:</strong> Initial outbound shipping fees are non-refundable once an
            order has shipped, except when items arrive damaged or defective.
          </li>
          <li>
            <strong>International Customs:</strong> Because shipments dispatch from Morocco, cross-border orders may be
            subject to local import duties, VAT, or customs clearance fees depending on your country&rsquo;s
            regulations. Any applicable customs charges are the responsibility of the recipient unless explicitly
            stated as included at checkout.
          </li>
        </ul>
      </PolicySection>

      <PolicySection heading="7. Sustainable Packaging &amp; Shipping Support">
        <p>
          We pack every order carefully using protective, eco-conscious materials to safeguard handmade leather and
          woven items during international transit. If your shipment is delayed, appears lost in transit, or arrives
          damaged or missing items, please contact us at{" "}
          <a href={`mailto:${supportEmail}`} style={{ color: accentText }}>
            {supportEmail}
          </a>
          {supportPhone ? (
            <>
              {" "}or call{" "}
              <a href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`} style={{ color: accentText }}>
                {supportPhone}
              </a>
            </>
          ) : null}{" "}
          or open a ticket inside your Account orders page with your order number and photos of the package/items so
          we can resolve the issue quickly.
        </p>
        <p style={{ marginTop: "10px" }}>
          <strong>{brandNameCompact}</strong> (US LLC) · Business Address:{" "}
          <strong>{usAddressDisplay || "United States"}</strong> · Workshop &amp; Dispatch: Marrakech, Morocco
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}

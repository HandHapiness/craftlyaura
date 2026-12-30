// src/components/blog/JournalLayout.jsx
import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Moon, ShoppingBag, Sun } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";
import { useCustomer } from "@/context/CustomerContext";

export default function JournalLayout({
  children,
  backHref = "/",
  backLabel = "3D Storefront",
  wide = false,
}) {
  const { isDark, toggleTheme, brandName, t } = useStorefront();
  const { cartSummary, setCartDrawerOpen } = useCustomer();
  const cartQty = cartSummary?.totalQty || 0;

  return (
    <div
      style={{
        minHeight: "100vh",
        paddingTop: "var(--hbs-top-bar-offset, 28px)",
        background: isDark ? "#0d0d11" : "#faf7f2",
        color: isDark ? "#f4f1ea" : "#1f1812",
        transition: "background 0.25s ease, color 0.25s ease",
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
      }}
    >
      {/* Top Editorial Bar */}
      <header
        style={{
          position: "sticky",
          top: "var(--hbs-top-bar-offset, 28px)",
          zIndex: 50,
          background: isDark ? "rgba(13, 13, 17, 0.94)" : "rgba(250, 247, 242, 0.94)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          transform: "translateZ(0)",
          willChange: "transform",
          borderBottom: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(59, 35, 20, 0.1)",
        }}
      >
        <div
          style={{
            maxWidth: wide ? "1320px" : "1140px",
            margin: "0 auto",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
            <Link
              href={backHref}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                textDecoration: "none",
                color: isDark ? "#e5ddd1" : "#3b2314",
                fontSize: "12.5px",
                fontWeight: "600",
                letterSpacing: "0.02em",
              }}
            >
              <ArrowLeft size={15} />
              <span>{backLabel}</span>
            </Link>

            <span style={{ opacity: 0.25 }}>|</span>

            <Link
              href="/blog"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                textDecoration: "none",
                color: isDark ? "#f5f5f4" : "#1f1812",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "16px",
                fontWeight: "600",
                letterSpacing: "0.03em",
              }}
            >
              <BookOpen size={15} />
              <span>{brandName} Journal</span>
            </Link>
          </div>

          <nav
            aria-label="Journal navigation"
            style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}
          >
            <Link
              href="/"
              style={{
                fontSize: "12px",
                fontWeight: "600",
                textDecoration: "none",
                color: isDark ? "#cfcac0" : "#5a493c",
              }}
            >
              {t("nav.home")}
            </Link>
            <Link
              href="/about-us"
              style={{
                fontSize: "12px",
                fontWeight: "600",
                textDecoration: "none",
                color: isDark ? "#cfcac0" : "#5a493c",
              }}
            >
              {t("nav.about")}
            </Link>
            <Link
              href="/blog"
              style={{
                fontSize: "12px",
                fontWeight: "600",
                textDecoration: "none",
                color: isDark ? "#cfcac0" : "#5a493c",
              }}
            >
              {t("nav.journal")}
            </Link>
            <Link
              href="/faq"
              style={{
                fontSize: "12px",
                fontWeight: "600",
                textDecoration: "none",
                color: isDark ? "#cfcac0" : "#5a493c",
              }}
            >
              {t("nav.faq")}
            </Link>
            <Link
              href="/contact"
              style={{
                fontSize: "12px",
                fontWeight: "600",
                textDecoration: "none",
                color: isDark ? "#cfcac0" : "#5a493c",
              }}
            >
              {t("nav.contact")}
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open Shopping Cart"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                background: isDark ? "#3b2314" : "#2c1a0e",
                color: "#faf7f2",
                border: "none",
                borderRadius: "8px",
                padding: "6px 11px",
                fontSize: "11.5px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              <ShoppingBag size={13} />
              <span>{t("nav.cart")} ({cartQty})</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? t("theme.toggleToLight") : t("theme.toggleToDark")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "30px",
                height: "30px",
                borderRadius: "8px",
                border: isDark ? "1px solid rgba(255,255,255,0.14)" : "1px solid rgba(59, 35, 20, 0.16)",
                background: "transparent",
                color: isDark ? "#f4f1ea" : "#2c1a0e",
                cursor: "pointer",
              }}
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </nav>
        </div>
      </header>

      <main
        style={{
          maxWidth: wide ? "1320px" : "1140px",
          margin: "0 auto",
          padding: "44px 20px 72px",
        }}
      >
        {children}
      </main>

      <footer
        style={{
          borderTop: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(59, 35, 20, 0.1)",
          padding: "28px 20px 40px",
          textAlign: "center",
          fontSize: "12.5px",
          color: isDark ? "#9f998e" : "#6c5d51",
        }}
      >
        <div style={{ maxWidth: "780px", margin: "0 auto", lineHeight: 1.65 }}>
          <strong style={{ color: isDark ? "#f4f1ea" : "#2c1a0e" }}>{brandName}</strong> · Operated by CraftlyAura LLC (United States) ·
          Artisan Workshop, Sourcing &amp; Support based in Marrakech, Morocco.
          <div style={{ marginTop: "10px", display: "flex", justifyContent: "center", gap: "18px", flexWrap: "wrap" }}>
            <Link href="/about-us" style={{ color: "inherit" }}>About Us</Link>
            <Link href="/shipping-policy" style={{ color: "inherit" }}>Shipping</Link>
            <Link href="/return-policy" style={{ color: "inherit" }}>Returns</Link>
            <Link href="/terms-of-service" style={{ color: "inherit" }}>Terms</Link>
            <Link href="/privacy-policy" style={{ color: "inherit" }}>Privacy</Link>
            <Link href="/become-a-partner" style={{ color: "inherit" }}>Wholesale</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

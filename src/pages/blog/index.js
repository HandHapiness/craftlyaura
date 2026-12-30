// src/pages/blog/index.js
import React, { useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Search, Utensils } from "lucide-react";
import JournalLayout from "@/components/blog/JournalLayout";
import { useStorefront } from "@/context/StorefrontContext";
import { ARTICLE_SECTIONS } from "@/lib/initialArticles";
import { getArticlesLive } from "@/lib/articlesStore";
import { getProductsLive } from "@/lib/productsStore";
import { matchesProductCategory, getCategoryMetaByBrandOrName } from "@/lib/catalogCategories";

export async function getServerSideProps() {
  const [{ articles }, { products }] = await Promise.all([
    getArticlesLive({ includeNonPublished: false }),
    getProductsLive().catch(() => ({ products: [] })),
  ]);

  const kitchenCat = getCategoryMetaByBrandOrName("Moroccan Kitchen");
  const activeProducts = Array.isArray(products) ? products.filter((p) => p && p.status !== "draft") : [];
  const kitchenCount = kitchenCat
    ? activeProducts.filter((p) => matchesProductCategory(p, kitchenCat)).length
    : 0;

  return {
    props: {
      articles: JSON.parse(JSON.stringify(articles)),
      kitchenCount,
      totalActiveCount: activeProducts.length,
    },
  };
}

export default function BlogJournalIndex({
  articles = [],
  kitchenCount = 0,
  totalActiveCount = 0,
}) {
  const { isDark, brandName } = useStorefront();
  const [selectedSection, setSelectedSection] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const featuredPantry = useMemo(() => {
    return articles
      .filter((a) => a.featured)
      .sort((a, b) => (a.order || 999) - (b.order || 999))
      .slice(0, 5);
  }, [articles]);

  const sectionCounts = useMemo(() => {
    const counts = { All: articles.length };
    for (const sec of ARTICLE_SECTIONS) {
      counts[sec] = articles.filter((a) => a.section === sec).length;
    }
    return counts;
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      if (selectedSection !== "All" && a.section !== selectedSection) return false;
      if (!q) return true;
      const hay = [
        a.title,
        a.subtitle,
        a.excerpt,
        a.section,
        a.badge,
        ...(a.relatedKeywords || []),
        ...(a.recipe?.ingredients || []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [articles, selectedSection, searchQuery]);

  const showFeaturedSection = selectedSection === "All" && !searchQuery.trim() && featuredPantry.length > 0;
  const featuredIds = new Set(featuredPantry.map((a) => a.id));
  const archiveGridArticles = showFeaturedSection
    ? filteredArticles.filter((a) => !featuredIds.has(a.id))
    : filteredArticles;

  const surface = isDark ? "#15151b" : "#ffffff";
  const borderCol = isDark ? "rgba(255,255,255,0.09)" : "rgba(59,35,20,0.12)";
  const mutedText = isDark ? "#a8a298" : "#6b5a4d";
  const headingColor = isDark ? "#f5f1e9" : "#22160e";
  const accentColor = isDark ? "#d6b89c" : "#8b5a2b";

  return (
    <JournalLayout wide>
      <Head>
        <title>{`Journal & Moroccan Cuisine — ${brandName}`}</title>
        <meta
          name="description"
          content="Explore the CraftlyAura Marrakech Journal: ancestral origins of Argan oil, Amlou, Taliouine saffron, mountain honey, olive oil, 17 authentic Moroccan dishes with step-by-step recipes, and artisan brass & textile craft."
        />
      </Head>

      {/* Editorial Hero */}
      <section
        style={{
          paddingBottom: "28px",
          marginBottom: "32px",
          borderBottom: `1px solid ${borderCol}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "11.5px",
            fontWeight: "700",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: accentColor,
            marginBottom: "10px",
          }}
        >
          <BookOpen size={14} />
          <span>Marrakech Workshop Journal · Craft, Pantry &amp; Cuisine</span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "24px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ maxWidth: "740px" }}>
            <h1
              style={{
                margin: 0,
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                fontWeight: "600",
                lineHeight: 1.12,
                color: headingColor,
              }}
            >
              Moroccan Craft, Pantry Origins &amp; Living Cuisine
            </h1>
            <p
              style={{
                margin: "12px 0 0",
                fontSize: "15.5px",
                lineHeight: 1.65,
                color: mutedText,
              }}
            >
              Stories, histories, and kitchen guides documented alongside our master artisans (maâlems) in
              Marrakech—complete with live 3D studio pieces paired beside every chapter.
            </p>
          </div>

          <div
            style={{
              fontSize: "12.5px",
              color: mutedText,
              textAlign: "right",
              lineHeight: 1.55,
            }}
          >
            <div>
              <strong style={{ color: headingColor }}>{articles.length}</strong> published chapters
            </div>
            <div>
              {kitchenCount > 0
                ? `${kitchenCount} Moroccan Kitchen pieces synced to sidebar`
                : `${totalActiveCount} artisan workshop pieces active`}
            </div>
          </div>
        </div>
      </section>

      {/* First Chapters Showcase: 5 Pantry Origins */}
      {showFeaturedSection && (
        <section style={{ marginBottom: "46px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "18px",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "700",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: accentColor,
                }}
              >
                First Articles · Moroccan Pantry Essentials
              </div>
              <h2
                style={{
                  margin: "4px 0 0",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "1.65rem",
                  fontWeight: "600",
                  color: headingColor,
                }}
              >
                Argan Oil, Amlou, Saffron, Pure Honey &amp; Olive Oil
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSelectedSection("Pantry Origins")}
              style={{
                background: "transparent",
                border: "none",
                color: accentColor,
                fontSize: "12.5px",
                fontWeight: "600",
                cursor: "pointer",
                padding: 0,
              }}
            >
              View all Pantry Origins →
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "18px",
            }}
          >
            {featuredPantry.map((art, idx) => (
              <Link
                key={art.id}
                href={`/blog/${art.slug}`}
                style={{
                  textDecoration: "none",
                  background: surface,
                  border: `1px solid ${borderCol}`,
                  borderRadius: "14px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                }}
              >
                <div style={{ position: "relative", aspectRatio: "16 / 10", overflow: "hidden", background: "#2a1f18" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={art.coverImage || "/images/blog/moroccan-pantry.jpg"}
                    alt={art.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </div>
                <div style={{ padding: "16px", display: "flex", flexDirection: "column", flex: 1, gap: "8px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: "11px",
                      fontWeight: "700",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: accentColor,
                    }}
                  >
                    <span>{art.badge || `First Chapter · 0${idx + 1}`}</span>
                    <span style={{ color: mutedText, fontWeight: "500" }}>{art.readTime}</span>
                  </div>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      fontSize: "17px",
                      fontWeight: "600",
                      lineHeight: 1.32,
                      color: headingColor,
                    }}
                  >
                    {art.title}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "13px",
                      lineHeight: 1.55,
                      color: mutedText,
                      flex: 1,
                    }}
                  >
                    {art.excerpt}
                  </p>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      fontSize: "12px",
                      fontWeight: "600",
                      color: headingColor,
                      marginTop: "4px",
                    }}
                  >
                    <span>Read history &amp; craft</span>
                    <ArrowRight size={13} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Filter Bar + Search */}
      <section
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "14px",
          flexWrap: "wrap",
          marginBottom: "24px",
          padding: "14px 16px",
          borderRadius: "12px",
          background: surface,
          border: `1px solid ${borderCol}`,
        }}
      >
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {["All", ...ARTICLE_SECTIONS].map((sec) => {
            const active = selectedSection === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSection(sec)}
                style={{
                  border: active
                    ? `1px solid ${isDark ? "#d6b89c" : "#2c1a0e"}`
                    : `1px solid ${borderCol}`,
                  background: active ? (isDark ? "#d6b89c" : "#2c1a0e") : "transparent",
                  color: active ? (isDark ? "#19120d" : "#faf7f2") : headingColor,
                  borderRadius: "8px",
                  padding: "7px 12px",
                  fontSize: "12.5px",
                  fontWeight: active ? "700" : "500",
                  cursor: "pointer",
                }}
              >
                {sec === "All" ? "All Chapters" : sec} ({sectionCounts[sec] || 0})
              </button>
            );
          })}
        </div>

        <div style={{ position: "relative", minWidth: "240px", flex: "0 1 300px" }}>
          <Search
            size={14}
            style={{
              position: "absolute",
              left: "11px",
              top: "50%",
              transform: "translateY(-50%)",
              color: mutedText,
              pointerEvents: "none",
            }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search couscous, brass, argan, saffron..."
            aria-label="Search journal articles"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "8px 12px 8px 32px",
              borderRadius: "8px",
              border: `1px solid ${borderCol}`,
              background: isDark ? "#0e0e13" : "#faf7f2",
              color: headingColor,
              fontSize: "13px",
              outline: "none",
            }}
          />
        </div>
      </section>

      {/* Main Articles Archive Grid */}
      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginBottom: "18px",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "1.55rem",
              fontWeight: "600",
              color: headingColor,
            }}
          >
            {selectedSection === "All"
              ? showFeaturedSection
                ? "Moroccan Cuisine Recipes & Artisan Chapters"
                : "Matching Journal Chapters"
              : selectedSection}
          </h2>
          <span style={{ fontSize: "12.5px", color: mutedText }}>
            Showing {archiveGridArticles.length} chapter{archiveGridArticles.length === 1 ? "" : "s"}
          </span>
        </div>

        {archiveGridArticles.length === 0 ? (
          <div
            style={{
              padding: "42px 24px",
              textAlign: "center",
              borderRadius: "14px",
              background: surface,
              border: `1px solid ${borderCol}`,
              color: mutedText,
            }}
          >
            No articles match your current filter.{" "}
            <button
              type="button"
              onClick={() => {
                setSelectedSection("All");
                setSearchQuery("");
              }}
              style={{
                background: "transparent",
                border: "none",
                color: accentColor,
                fontWeight: "600",
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
              gap: "22px",
            }}
          >
            {archiveGridArticles.map((art) => {
              const hasRecipe = Boolean(art.recipe && Array.isArray(art.recipe.steps) && art.recipe.steps.length > 0);
              return (
                <article
                  key={art.id}
                  style={{
                    background: surface,
                    border: `1px solid ${borderCol}`,
                    borderRadius: "14px",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Link href={`/blog/${art.slug}`} style={{ textDecoration: "none", color: "inherit", display: "flex", flexDirection: "column", flex: 1 }}>
                    <div style={{ aspectRatio: "16 / 9", overflow: "hidden", background: "#231a14" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={art.coverImage || "/images/blog/moroccan-crafts.jpg"}
                        alt={art.title}
                        decoding="async"
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </div>

                    <div style={{ padding: "18px", display: "flex", flexDirection: "column", flex: 1, gap: "9px" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          fontSize: "11px",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          fontWeight: "700",
                          color: accentColor,
                        }}
                      >
                        <span>{art.section}</span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: mutedText, fontWeight: "500" }}>
                          <Clock size={11} />
                          {art.readTime || "5 min"}
                        </span>
                      </div>

                      <h3
                        style={{
                          margin: 0,
                          fontFamily: "Georgia, 'Times New Roman', serif",
                          fontSize: "18.5px",
                          fontWeight: "600",
                          lineHeight: 1.3,
                          color: headingColor,
                        }}
                      >
                        {art.title}
                      </h3>

                      {art.subtitle && (
                        <div style={{ fontSize: "12.5px", color: accentColor, fontWeight: "500" }}>
                          {art.subtitle}
                        </div>
                      )}

                      <p
                        style={{
                          margin: 0,
                          fontSize: "13.5px",
                          lineHeight: 1.6,
                          color: mutedText,
                          flex: 1,
                        }}
                      >
                        {art.excerpt}
                      </p>

                      <div
                        style={{
                          marginTop: "6px",
                          paddingTop: "12px",
                          borderTop: `1px solid ${borderCol}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          fontSize: "12px",
                          fontWeight: "600",
                          color: headingColor,
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", color: mutedText }}>
                          {hasRecipe ? (
                            <>
                              <Utensils size={12} />
                              <span>Recipe + 3D Shop</span>
                            </>
                          ) : (
                            <span>History + 3D Shop</span>
                          )}
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                          Read Chapter <ArrowRight size={13} />
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </JournalLayout>
  );
}

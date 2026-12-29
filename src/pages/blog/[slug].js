// src/pages/blog/[slug].js
import React from "react";
import Head from "next/head";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight, ChefHat, Clock, Layers, Users } from "lucide-react";
import JournalLayout from "@/components/blog/JournalLayout";
import { useStorefront } from "@/context/StorefrontContext";
import { getArticlesLive, getRelatedProductsForArticle } from "@/lib/articlesStore";
import { getProductsLive } from "@/lib/productsStore";

const ArticleProducts3DSidebar = dynamic(
  () => import("@/components/blog/ArticleProducts3DSidebar"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: "480px",
          borderRadius: "16px",
          border: "1px solid rgba(59,35,20,0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "13px",
          opacity: 0.65,
        }}
      >
        Loading 3D product grid...
      </div>
    ),
  }
);

export async function getServerSideProps({ params }) {
  const slug = String(params?.slug || "").trim();
  if (!slug) {
    return { notFound: true };
  }

  const [{ articles }, { products }] = await Promise.all([
    getArticlesLive({ includeNonPublished: false }),
    getProductsLive().catch(() => ({ products: [] })),
  ]);

  const index = articles.findIndex(
    (a) => String(a.slug || "").toLowerCase() === slug.toLowerCase()
  );
  if (index === -1) {
    return { notFound: true };
  }

  const article = articles[index];
  const { items: relatedProducts, matchType } = getRelatedProductsForArticle(article, products, 16);

  const prevArticle = index > 0 ? articles[index - 1] : null;
  const nextArticle = index < articles.length - 1 ? articles[index + 1] : null;
  const sameSection = articles
    .filter((a) => a.id !== article.id && a.section === article.section)
    .slice(0, 3);

  return {
    props: {
      article: JSON.parse(JSON.stringify(article)),
      relatedProducts: JSON.parse(JSON.stringify(relatedProducts)),
      matchType,
      prevArticle: prevArticle
        ? { slug: prevArticle.slug, title: prevArticle.title, section: prevArticle.section }
        : null,
      nextArticle: nextArticle
        ? { slug: nextArticle.slug, title: nextArticle.title, section: nextArticle.section }
        : null,
      sameSection: sameSection.map((a) => ({
        id: a.id,
        slug: a.slug,
        title: a.title,
        coverImage: a.coverImage,
        readTime: a.readTime,
      })),
    },
  };
}

export default function BlogArticlePage({
  article,
  relatedProducts = [],
  matchType = "category",
  prevArticle = null,
  nextArticle = null,
  sameSection = [],
}) {
  const { isDark, brandName } = useStorefront();

  if (!article) return null;

  const surface = isDark ? "#15151b" : "#ffffff";
  const subSurface = isDark ? "#1b1b22" : "#f5efe6";
  const borderCol = isDark ? "rgba(255,255,255,0.1)" : "rgba(59,35,20,0.12)";
  const headingColor = isDark ? "#f5f1e9" : "#22160e";
  const bodyColor = isDark ? "#d6d0c6" : "#382c23";
  const mutedText = isDark ? "#9f978c" : "#6c5d51";
  const accentColor = isDark ? "#d6b89c" : "#8b5a2b";

  const hasRecipe = Boolean(
    article.recipe &&
      ((Array.isArray(article.recipe.ingredients) && article.recipe.ingredients.length > 0) ||
        (Array.isArray(article.recipe.steps) && article.recipe.steps.length > 0))
  );

  const schemaData = {
    "@context": "https://schema.org",
    "@type": hasRecipe ? "Recipe" : "Article",
    headline: article.title,
    name: article.title,
    description: article.excerpt || article.subtitle || article.title,
    image: article.coverImage ? [article.coverImage] : undefined,
    author: {
      "@type": "Organization",
      name: article.author || `${brandName} Marrakech Workshop`,
    },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    ...(hasRecipe && article.recipe
      ? {
          recipeCategory: article.section,
          recipeCuisine: "Moroccan",
          recipeYield: article.recipe.servings || undefined,
          recipeIngredient: article.recipe.ingredients || [],
          recipeInstructions: (article.recipe.steps || []).map((step, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            text: step,
          })),
        }
      : {}),
  };

  return (
    <JournalLayout backHref="/blog" backLabel="All Journal Chapters" wide>
      <Head>
        <title>{`${article.title} — ${brandName} Journal`}</title>
        <meta
          name="description"
          content={article.excerpt || article.subtitle || article.title}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
        />
      </Head>

      <div className="article-split-layout">
        {/* LEFT COLUMN: Editorial Story, Craft & Recipe */}
        <article style={{ minWidth: 0 }}>
          {/* Breadcrumb & Meta */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              flexWrap: "wrap",
              fontSize: "12px",
              fontWeight: "600",
              color: accentColor,
              marginBottom: "12px",
            }}
          >
            <Link href="/blog" style={{ color: "inherit", textDecoration: "none" }}>
              Journal
            </Link>
            <span style={{ opacity: 0.45 }}>/</span>
            <span>{article.section}</span>
            {article.badge && (
              <>
                <span style={{ opacity: 0.45 }}>/</span>
                <span>{article.badge}</span>
              </>
            )}
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "clamp(1.85rem, 3.6vw, 2.75rem)",
              fontWeight: "600",
              lineHeight: 1.15,
              color: headingColor,
            }}
          >
            {article.title}
          </h1>

          {article.subtitle && (
            <p
              style={{
                margin: "10px 0 0",
                fontSize: "17px",
                lineHeight: 1.5,
                color: mutedText,
              }}
            >
              {article.subtitle}
            </p>
          )}

          <div
            style={{
              marginTop: "16px",
              paddingBottom: "18px",
              borderBottom: `1px solid ${borderCol}`,
              display: "flex",
              alignItems: "center",
              gap: "18px",
              flexWrap: "wrap",
              fontSize: "12.5px",
              color: mutedText,
            }}
          >
            <span>By {article.author || `${brandName} Marrakech Workshop`}</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
              <Clock size={13} />
              {article.readTime || "5 min read"}
            </span>
            {Array.isArray(article.relatedCategories) && article.relatedCategories.length > 0 && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: accentColor }}>
                <Layers size={13} />
                Linked Category: {article.relatedCategories.join(", ")}
              </span>
            )}
          </div>

          {/* Cover Media */}
          <figure style={{ margin: "22px 0 26px" }}>
            <div
              style={{
                borderRadius: "16px",
                overflow: "hidden",
                aspectRatio: "16 / 9",
                background: "#231a14",
                border: `1px solid ${borderCol}`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.coverImage || "/images/blog/moroccan-crafts.jpg"}
                alt={article.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>
          </figure>

          {/* Lead Excerpt */}
          {article.excerpt && (
            <p
              style={{
                margin: "0 0 28px",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "19px",
                lineHeight: 1.65,
                color: headingColor,
              }}
            >
              {article.excerpt}
            </p>
          )}

          {/* History & Origins */}
          {article.historyBody && (
            <section style={{ marginBottom: "30px" }}>
              <h2
                style={{
                  margin: "0 0 10px",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "23px",
                  fontWeight: "600",
                  color: headingColor,
                }}
              >
                {article.historyTitle || "History & Origins"}
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "15.5px",
                  lineHeight: 1.78,
                  color: bodyColor,
                  whiteSpace: "pre-line",
                }}
              >
                {article.historyBody}
              </p>
            </section>
          )}

          {/* Traditional Craft & Preparation */}
          {Array.isArray(article.craftSteps) && article.craftSteps.length > 0 && (
            <section
              style={{
                marginBottom: "32px",
                padding: "22px 24px",
                borderRadius: "14px",
                background: surface,
                border: `1px solid ${borderCol}`,
              }}
            >
              <h2
                style={{
                  margin: "0 0 14px",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "21px",
                  fontWeight: "600",
                  color: headingColor,
                }}
              >
                {article.craftTitle || "Artisanal Craft & Preparation"}
              </h2>
              <ol
                style={{
                  margin: 0,
                  paddingLeft: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  fontSize: "15px",
                  lineHeight: 1.7,
                  color: bodyColor,
                }}
              >
                {article.craftSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </section>
          )}

          {/* Recipe Card (Moroccan Cuisine dishes & pastries) */}
          {hasRecipe && (
            <section
              aria-label="Traditional Moroccan Recipe"
              style={{
                marginBottom: "34px",
                padding: "26px",
                borderRadius: "16px",
                background: subSurface,
                border: `1px solid ${borderCol}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "11.5px",
                  fontWeight: "700",
                  letterSpacing: "0.09em",
                  textTransform: "uppercase",
                  color: accentColor,
                  marginBottom: "6px",
                }}
              >
                <ChefHat size={15} />
                <span>Traditional Kitchen Method</span>
              </div>

              <h2
                style={{
                  margin: "0 0 14px",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "24px",
                  fontWeight: "600",
                  color: headingColor,
                }}
              >
                How to Prepare {article.title.split(":")[0]}
              </h2>

              <div
                style={{
                  display: "flex",
                  gap: "18px",
                  flexWrap: "wrap",
                  paddingBottom: "16px",
                  marginBottom: "18px",
                  borderBottom: `1px solid ${borderCol}`,
                  fontSize: "13px",
                  color: mutedText,
                }}
              >
                {article.recipe.prepTime && (
                  <div>
                    <strong style={{ color: headingColor }}>Prep:</strong> {article.recipe.prepTime}
                  </div>
                )}
                {article.recipe.cookTime && (
                  <div>
                    <strong style={{ color: headingColor }}>Cook:</strong> {article.recipe.cookTime}
                  </div>
                )}
                {article.recipe.servings && (
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Users size={13} />
                    <span>
                      <strong style={{ color: headingColor }}>Yield:</strong> {article.recipe.servings}
                    </span>
                  </div>
                )}
              </div>

              {Array.isArray(article.recipe.ingredients) && article.recipe.ingredients.length > 0 && (
                <div style={{ marginBottom: "22px" }}>
                  <h3
                    style={{
                      margin: "0 0 10px",
                      fontSize: "15px",
                      fontWeight: "700",
                      color: headingColor,
                    }}
                  >
                    Ingredients
                  </h3>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "18px",
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: "8px 18px",
                      fontSize: "14px",
                      lineHeight: 1.55,
                      color: bodyColor,
                    }}
                  >
                    {article.recipe.ingredients.map((ing, idx) => (
                      <li key={idx}>{ing}</li>
                    ))}
                  </ul>
                </div>
              )}

              {Array.isArray(article.recipe.steps) && article.recipe.steps.length > 0 && (
                <div>
                  <h3
                    style={{
                      margin: "0 0 12px",
                      fontSize: "15px",
                      fontWeight: "700",
                      color: headingColor,
                    }}
                  >
                    Step-by-Step Preparation
                  </h3>
                  <ol
                    style={{
                      margin: 0,
                      paddingLeft: "20px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                      fontSize: "15px",
                      lineHeight: 1.72,
                      color: bodyColor,
                    }}
                  >
                    {article.recipe.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}
            </section>
          )}

          {/* Extra Sections */}
          {Array.isArray(article.sections) &&
            article.sections.map((sec, idx) => (
              <section key={idx} style={{ marginBottom: "26px" }}>
                {sec.heading && (
                  <h2
                    style={{
                      margin: "0 0 8px",
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      fontSize: "21px",
                      fontWeight: "600",
                      color: headingColor,
                    }}
                  >
                    {sec.heading}
                  </h2>
                )}
                {sec.body && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: "15.5px",
                      lineHeight: 1.76,
                      color: bodyColor,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {sec.body}
                  </p>
                )}
              </section>
            ))}

          {/* Prev / Next Navigation */}
          <nav
            aria-label="Chapter navigation"
            style={{
              marginTop: "36px",
              paddingTop: "22px",
              borderTop: `1px solid ${borderCol}`,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "14px",
            }}
          >
            {prevArticle ? (
              <Link
                href={`/blog/${prevArticle.slug}`}
                style={{
                  textDecoration: "none",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  background: surface,
                  border: `1px solid ${borderCol}`,
                  color: headingColor,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11px", color: accentColor, fontWeight: "700", textTransform: "uppercase" }}>
                  <ArrowLeft size={12} /> Previous Chapter
                </div>
                <div style={{ marginTop: "4px", fontSize: "14px", fontWeight: "600", lineHeight: 1.35 }}>
                  {prevArticle.title}
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextArticle && (
              <Link
                href={`/blog/${nextArticle.slug}`}
                style={{
                  textDecoration: "none",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  background: surface,
                  border: `1px solid ${borderCol}`,
                  color: headingColor,
                  textAlign: "right",
                }}
              >
                <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11px", color: accentColor, fontWeight: "700", textTransform: "uppercase" }}>
                  Next Chapter <ArrowRight size={12} />
                </div>
                <div style={{ marginTop: "4px", fontSize: "14px", fontWeight: "600", lineHeight: 1.35 }}>
                  {nextArticle.title}
                </div>
              </Link>
            )}
          </nav>

          {/* More from this section */}
          {sameSection.length > 0 && (
            <section style={{ marginTop: "36px" }}>
              <h3
                style={{
                  margin: "0 0 14px",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "20px",
                  fontWeight: "600",
                  color: headingColor,
                }}
              >
                More in {article.section}
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))",
                  gap: "14px",
                }}
              >
                {sameSection.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/blog/${rel.slug}`}
                    style={{
                      textDecoration: "none",
                      borderRadius: "12px",
                      overflow: "hidden",
                      border: `1px solid ${borderCol}`,
                      background: surface,
                      color: headingColor,
                    }}
                  >
                    <div style={{ aspectRatio: "16 / 10", overflow: "hidden" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={rel.coverImage || "/images/blog/moroccan-cuisine.jpg"}
                        alt={rel.title}
                        loading="lazy"
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </div>
                    <div style={{ padding: "12px" }}>
                      <div style={{ fontSize: "13.5px", fontWeight: "600", lineHeight: 1.35 }}>{rel.title}</div>
                      <div style={{ fontSize: "11.5px", color: mutedText, marginTop: "4px" }}>{rel.readTime}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* RIGHT COLUMN: Interactive 3D Product Grid (Moroccan Kitchen & Related Pieces) */}
        <div className="article-sidebar-col">
          <ArticleProducts3DSidebar
            products={relatedProducts}
            matchType={matchType}
            relatedCategories={article.relatedCategories || []}
          />
        </div>
      </div>

      <style jsx>{`
        .article-split-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 410px;
          gap: 34px;
          align-items: start;
        }
        @media (max-width: 1024px) {
          .article-split-layout {
            grid-template-columns: 1fr;
            gap: 28px;
          }
        }
      `}</style>
    </JournalLayout>
  );
}

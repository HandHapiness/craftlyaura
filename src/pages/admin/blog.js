// src/pages/admin/blog.js
import Head from "next/head";
import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { ARTICLE_SECTIONS } from "@/lib/initialArticles";
import { mergeAdminCategories } from "@/lib/catalogCategories";

const COVER_PRESETS = [
  { label: "Pantry & Oils", url: "/images/blog/moroccan-pantry.jpg" },
  { label: "Moroccan Cuisine", url: "/images/blog/moroccan-cuisine.jpg" },
  { label: "Pastries & Tea", url: "/images/blog/moroccan-pastries.jpg" },
  { label: "Brass & Lanterns", url: "/images/blog/moroccan-brass.jpg" },
  { label: "Rugs, Poufs & Leather", url: "/images/blog/moroccan-crafts.jpg" },
];

const EMPTY_FORM = {
  id: "",
  title: "",
  slug: "",
  subtitle: "",
  section: "Moroccan Cuisine",
  badge: "",
  featured: false,
  order: 10,
  readTime: "6 min read",
  coverImage: "/images/blog/moroccan-cuisine.jpg",
  status: "published",
  author: "CraftlyAura Marrakech Workshop",
  excerpt: "",
  historyTitle: "History & Moroccan Heritage",
  historyBody: "",
  craftTitle: "Traditional Craft & Method",
  craftStepsText: "",
  hasRecipe: true,
  prepTime: "",
  cookTime: "",
  servings: "",
  ingredientsText: "",
  recipeStepsText: "",
  sections: [],
  relatedCategories: ["Moroccan Kitchen"],
  relatedKeywordsText: "",
  relatedProductIdsText: "",
};

function slugifyLocal(text) {
  return (
    String(text || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_]+/g, "-")
      .replace(/^-+|-+$/g, "") || ""
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  background: "#121216",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "8px",
  padding: "9px 12px",
  color: "#f5f5f5",
  fontSize: "13px",
  outline: "none",
};

const labelStyle = {
  display: "block",
  fontSize: "11.5px",
  fontWeight: "600",
  color: "#a1a1aa",
  marginBottom: "5px",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

export default function AdminBlogPage() {
  const [articles, setArticles] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sectionFilter, setSectionFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [autoSlug, setAutoSlug] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const categories = useMemo(() => mergeAdminCategories([]), []);

  useEffect(() => {
    let cancelled = false;
    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
    if (!token) return () => {};

    Promise.all([
      fetch("/api/admin/articles", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }).then((r) => r.json()),
      fetch("/api/admin/products", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
        .then((r) => r.json())
        .catch(() => []),
    ])
      .then(([artData, prodData]) => {
        if (cancelled) return;
        setArticles(Array.isArray(artData?.articles) ? artData.articles : []);
        setProducts(Array.isArray(prodData) ? prodData : []);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Could not load journal articles.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshArticles = async () => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;
    const res = await fetch("/api/admin/articles", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.articles)) {
      setArticles(data.articles);
    }
  };

  const counts = useMemo(() => {
    return {
      all: articles.length,
      published: articles.filter((a) => a.status === "published").length,
      draft: articles.filter((a) => a.status === "draft").length,
      archived: articles.filter((a) => a.status === "archived").length,
    };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (sectionFilter !== "All" && a.section !== sectionFilter) return false;
      if (!q) return true;
      const hay = `${a.title || ""} ${a.slug || ""} ${a.section || ""} ${a.subtitle || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [articles, statusFilter, sectionFilter, search]);

  const openCreateModal = () => {
    setError("");
    setNotice("");
    setAutoSlug(true);
    setForm({
      ...EMPTY_FORM,
      order: articles.length + 1,
    });
    setModalOpen(true);
  };

  const openEditModal = (art) => {
    setError("");
    setNotice("");
    setAutoSlug(false);
    setForm({
      id: art.id || "",
      title: art.title || "",
      slug: art.slug || "",
      subtitle: art.subtitle || "",
      section: art.section || "Moroccan Cuisine",
      badge: art.badge || "",
      featured: Boolean(art.featured),
      order: Number.isFinite(Number(art.order)) ? Number(art.order) : 10,
      readTime: art.readTime || "6 min read",
      coverImage: art.coverImage || "/images/blog/moroccan-crafts.jpg",
      status: art.status || "published",
      author: art.author || "CraftlyAura Marrakech Workshop",
      excerpt: art.excerpt || "",
      historyTitle: art.historyTitle || "History & Origins",
      historyBody: art.historyBody || "",
      craftTitle: art.craftTitle || "Craft & Preparation",
      craftStepsText: Array.isArray(art.craftSteps) ? art.craftSteps.join("\n") : "",
      hasRecipe: Boolean(
        art.recipe &&
          ((Array.isArray(art.recipe.ingredients) && art.recipe.ingredients.length > 0) ||
            (Array.isArray(art.recipe.steps) && art.recipe.steps.length > 0))
      ),
      prepTime: art.recipe?.prepTime || "",
      cookTime: art.recipe?.cookTime || "",
      servings: art.recipe?.servings || "",
      ingredientsText: Array.isArray(art.recipe?.ingredients)
        ? art.recipe.ingredients.join("\n")
        : "",
      recipeStepsText: Array.isArray(art.recipe?.steps) ? art.recipe.steps.join("\n") : "",
      sections: Array.isArray(art.sections) ? art.sections : [],
      relatedCategories: Array.isArray(art.relatedCategories) ? art.relatedCategories : [],
      relatedKeywordsText: Array.isArray(art.relatedKeywords)
        ? art.relatedKeywords.join(", ")
        : "",
      relatedProductIdsText: Array.isArray(art.relatedProductIds)
        ? art.relatedProductIds.join(", ")
        : "",
    });
    setModalOpen(true);
  };

  const handleUploadCover = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    setUploadingCover(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Cover upload failed");
      }
      setForm((prev) => ({ ...prev, coverImage: data.url }));
    } catch (err) {
      setError(err.message || "Could not upload image.");
    } finally {
      setUploadingCover(false);
    }
  };

  const toggleCategoryTag = (brandKey) => {
    setForm((prev) => {
      const exists = prev.relatedCategories.includes(brandKey);
      return {
        ...prev,
        relatedCategories: exists
          ? prev.relatedCategories.filter((c) => c !== brandKey)
          : [...prev.relatedCategories, brandKey],
      };
    });
  };

  const addPinnedProduct = (prodKey) => {
    if (!prodKey) return;
    setForm((prev) => {
      const existing = prev.relatedProductIdsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (existing.includes(prodKey)) return prev;
      return {
        ...prev,
        relatedProductIdsText: [...existing, prodKey].join(", "),
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("admin_token");
    if (!token) return;
    if (!form.title.trim()) {
      setError("Please enter an article title.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    const craftSteps = form.craftStepsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const ingredients = form.ingredientsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const recipeSteps = form.recipeStepsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      ...(form.id ? { id: form.id } : {}),
      title: form.title.trim(),
      slug: (form.slug || slugifyLocal(form.title)).trim(),
      subtitle: form.subtitle.trim(),
      section: form.section,
      badge: form.badge.trim(),
      featured: Boolean(form.featured),
      order: Number(form.order) || 10,
      readTime: form.readTime.trim() || "5 min read",
      coverImage: form.coverImage.trim() || "/images/blog/moroccan-crafts.jpg",
      status: form.status,
      author: form.author.trim() || "CraftlyAura Marrakech Workshop",
      excerpt: form.excerpt.trim(),
      historyTitle: form.historyTitle.trim() || "History & Origins",
      historyBody: form.historyBody.trim(),
      craftTitle: form.craftTitle.trim() || "Craft & Preparation",
      craftSteps,
      recipe: form.hasRecipe
        ? {
            prepTime: form.prepTime.trim(),
            cookTime: form.cookTime.trim(),
            servings: form.servings.trim(),
            ingredients,
            steps: recipeSteps,
          }
        : undefined,
      sections: (form.sections || [])
        .map((s) => ({
          heading: String(s.heading || "").trim(),
          body: String(s.body || "").trim(),
        }))
        .filter((s) => s.heading || s.body),
      relatedCategories: form.relatedCategories,
      relatedKeywords: form.relatedKeywordsText
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
      relatedProductIds: form.relatedProductIdsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      const isEdit = Boolean(form.id);
      const res = await fetch("/api/admin/articles", {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ article: payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Save failed");
      }
      await refreshArticles();
      setModalOpen(false);
      setNotice(isEdit ? `Updated "${payload.title}"` : `Published "${payload.title}"`);
    } catch (err) {
      setError(err.message || "Could not save article.");
    } finally {
      setSaving(false);
    }
  };

  const runQuickPatch = async (action, id, label) => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/articles", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action, id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      await refreshArticles();
      setConfirmDeleteId(null);
      setNotice(label);
    } catch (err) {
      setError(err.message || "Update failed");
    }
  };

  return (
    <AdminLayout>
      <Head>
        <title>Blog &amp; Editorial Journal CMS — Admin</title>
      </Head>

      <div style={{ maxWidth: "1240px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "16px",
            flexWrap: "wrap",
            marginBottom: "22px",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: "#fff" }}>
              Blog &amp; Journal Manager
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: "13.5px", color: "#a1a1aa" }}>
              Create, edit, publish, draft, or archive Moroccan Heritage &amp; Cuisine chapters and bind related
              products or categories to each article&apos;s interactive 3D sidebar.
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <a
              href="/blog"
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "10px 14px",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "#e4e4e7",
                textDecoration: "none",
                fontSize: "13px",
                fontWeight: "600",
              }}
            >
              Open Live Journal ↗
            </a>
            <button
              type="button"
              onClick={openCreateModal}
              style={{
                background: "#a855f7",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "10px 16px",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              + New Article
            </button>
          </div>
        </div>

        {(notice || error) && (
          <div
            style={{
              marginBottom: "16px",
              padding: "11px 14px",
              borderRadius: "8px",
              background: error ? "rgba(239,68,68,0.12)" : "rgba(34,197,94,0.12)",
              border: error ? "1px solid rgba(239,68,68,0.3)" : "1px solid rgba(34,197,94,0.3)",
              color: error ? "#fca5a5" : "#86efac",
              fontSize: "13px",
            }}
          >
            {error || notice}
          </div>
        )}

        {/* Filter Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
            padding: "14px",
            borderRadius: "12px",
            background: "#141418",
            border: "1px solid rgba(255,255,255,0.08)",
            marginBottom: "18px",
          }}
        >
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {[
              { id: "all", label: `All (${counts.all})` },
              { id: "published", label: `Published (${counts.published})` },
              { id: "draft", label: `Draft (${counts.draft})` },
              { id: "archived", label: `Archived (${counts.archived})` },
            ].map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  style={{
                    background: active ? "#a855f7" : "rgba(255,255,255,0.05)",
                    color: "#fff",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "7px",
                    padding: "6px 12px",
                    fontSize: "12.5px",
                    fontWeight: active ? "700" : "500",
                    cursor: "pointer",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", flex: "1 1 320px", justifyContent: "flex-end" }}>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              style={{ ...inputStyle, width: "auto", minWidth: "170px" }}
            >
              <option value="All">All Sections</option>
              {ARTICLE_SECTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              style={{ ...inputStyle, width: "220px" }}
            />
          </div>
        </div>

        {/* Articles List Table */}
        <div
          style={{
            borderRadius: "12px",
            background: "#141418",
            border: "1px solid rgba(255,255,255,0.08)",
            overflowX: "auto",
          }}
        >
          {loading ? (
            <div style={{ padding: "36px", textAlign: "center", color: "#888" }}>
              Loading articles...
            </div>
          ) : filteredArticles.length === 0 ? (
            <div style={{ padding: "36px", textAlign: "center", color: "#888" }}>
              No journal articles match this filter.
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", textAlign: "left", color: "#a1a1aa" }}>
                  <th style={{ padding: "12px 14px" }}>Order</th>
                  <th style={{ padding: "12px 14px" }}>Article</th>
                  <th style={{ padding: "12px 14px" }}>Section</th>
                  <th style={{ padding: "12px 14px" }}>3D Synced Categories</th>
                  <th style={{ padding: "12px 14px" }}>Status</th>
                  <th style={{ padding: "12px 14px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredArticles.map((art) => {
                  const statusCol =
                    art.status === "published"
                      ? "#86efac"
                      : art.status === "archived"
                      ? "#fca5a5"
                      : "#fcd34d";
                  return (
                    <tr
                      key={art.id}
                      style={{
                        borderBottom: "1px solid rgba(255,255,255,0.05)",
                        verticalAlign: "middle",
                      }}
                    >
                      <td style={{ padding: "12px 14px", color: "#a1a1aa", whiteSpace: "nowrap" }}>
                        #{art.order ?? "-"}
                        {art.featured && (
                          <div style={{ fontSize: "10px", color: "#d8b4fe", fontWeight: "700" }}>
                            FEATURED
                          </div>
                        )}
                      </td>

                      <td style={{ padding: "12px 14px", minWidth: "260px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={art.coverImage || "/images/blog/moroccan-crafts.jpg"}
                            alt=""
                            style={{
                              width: "56px",
                              height: "38px",
                              borderRadius: "6px",
                              objectFit: "cover",
                              flexShrink: 0,
                              background: "#222",
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: "600", color: "#fff", lineHeight: 1.35 }}>
                              {art.title}
                            </div>
                            <div style={{ fontSize: "11.5px", color: "#888" }}>
                              /blog/{art.slug} {art.recipe ? "· Recipe" : ""}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: "12px 14px", color: "#d4d4d8", whiteSpace: "nowrap" }}>
                        {art.section}
                      </td>

                      <td style={{ padding: "12px 14px", color: "#a1a1aa", fontSize: "12px" }}>
                        {Array.isArray(art.relatedCategories) && art.relatedCategories.length > 0
                          ? art.relatedCategories.join(", ")
                          : "—"}
                      </td>

                      <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                        <span
                          style={{
                            color: statusCol,
                            fontWeight: "700",
                            fontSize: "12px",
                            textTransform: "uppercase",
                          }}
                        >
                          {art.status}
                        </span>
                      </td>

                      <td style={{ padding: "12px 14px", textAlign: "right", whiteSpace: "nowrap" }}>
                        <div style={{ display: "inline-flex", gap: "6px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                          <button
                            type="button"
                            onClick={() => openEditModal(art)}
                            style={{
                              background: "rgba(168,85,247,0.16)",
                              color: "#e9d5ff",
                              border: "1px solid rgba(168,85,247,0.3)",
                              borderRadius: "6px",
                              padding: "5px 10px",
                              fontSize: "12px",
                              cursor: "pointer",
                            }}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              runQuickPatch(
                                "toggle_featured",
                                art.id,
                                `Updated featured flag for "${art.title}"`
                              )
                            }
                            style={{
                              background: "rgba(255,255,255,0.06)",
                              color: art.featured ? "#fde047" : "#a1a1aa",
                              border: "1px solid rgba(255,255,255,0.12)",
                              borderRadius: "6px",
                              padding: "5px 9px",
                              fontSize: "12px",
                              cursor: "pointer",
                            }}
                          >
                            {art.featured ? "★ Unfeature" : "☆ Feature"}
                          </button>

                          {art.status !== "published" ? (
                            <button
                              type="button"
                              onClick={() =>
                                runQuickPatch("publish", art.id, `Published "${art.title}"`)
                              }
                              style={{
                                background: "rgba(34,197,94,0.14)",
                                color: "#86efac",
                                border: "1px solid rgba(34,197,94,0.28)",
                                borderRadius: "6px",
                                padding: "5px 9px",
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Publish
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                runQuickPatch("draft", art.id, `Moved "${art.title}" to drafts`)
                              }
                              style={{
                                background: "rgba(245,158,11,0.14)",
                                color: "#fcd34d",
                                border: "1px solid rgba(245,158,11,0.28)",
                                borderRadius: "6px",
                                padding: "5px 9px",
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Draft
                            </button>
                          )}

                          {art.status !== "archived" && (
                            <button
                              type="button"
                              onClick={() =>
                                runQuickPatch("archive", art.id, `Archived "${art.title}"`)
                              }
                              style={{
                                background: "rgba(255,255,255,0.06)",
                                color: "#d4d4d8",
                                border: "1px solid rgba(255,255,255,0.12)",
                                borderRadius: "6px",
                                padding: "5px 9px",
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Archive
                            </button>
                          )}

                          {art.status === "published" && (
                            <a
                              href={`/blog/${art.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                padding: "5px 9px",
                                borderRadius: "6px",
                                border: "1px solid rgba(255,255,255,0.12)",
                                color: "#e4e4e7",
                                textDecoration: "none",
                                fontSize: "12px",
                              }}
                            >
                              View ↗
                            </a>
                          )}

                          {confirmDeleteId === art.id ? (
                            <button
                              type="button"
                              onClick={() =>
                                runQuickPatch("delete", art.id, `Deleted "${art.title}"`)
                              }
                              style={{
                                background: "#dc2626",
                                color: "#fff",
                                border: "none",
                                borderRadius: "6px",
                                padding: "5px 9px",
                                fontSize: "12px",
                                fontWeight: "700",
                                cursor: "pointer",
                              }}
                            >
                              Confirm Delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(art.id)}
                              style={{
                                background: "rgba(239,68,68,0.12)",
                                color: "#fca5a5",
                                border: "1px solid rgba(239,68,68,0.28)",
                                borderRadius: "6px",
                                padding: "5px 9px",
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 999,
            background: "rgba(0,0,0,0.78)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <form
            onSubmit={handleSave}
            style={{
              width: "100%",
              maxWidth: "880px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#18181f",
              border: "1px solid rgba(255,255,255,0.14)",
              borderRadius: "16px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: "19px", fontWeight: "700", color: "#fff" }}>
                {form.id ? "Edit Journal Article" : "Create New Journal Article"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#a1a1aa",
                  fontSize: "18px",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: val,
                      ...(autoSlug ? { slug: slugifyLocal(val) } : {}),
                    }));
                  }}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>URL Slug</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setAutoSlug(false);
                    setForm((prev) => ({ ...prev, slug: e.target.value }));
                  }}
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Subtitle</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
                style={inputStyle}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
              <div>
                <label style={labelStyle}>Section</label>
                <select
                  value={form.section}
                  onChange={(e) => setForm((prev) => ({ ...prev, section: e.target.value }))}
                  style={inputStyle}
                >
                  {ARTICLE_SECTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                  style={inputStyle}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Display Order</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm((prev) => ({ ...prev, order: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Read Time</label>
                <input
                  type="text"
                  value={form.readTime}
                  onChange={(e) => setForm((prev) => ({ ...prev, readTime: e.target.value }))}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "12px", alignItems: "end" }}>
              <div>
                <label style={labelStyle}>Badge / Chapter Tag</label>
                <input
                  type="text"
                  value={form.badge}
                  placeholder="e.g. First Chapter · 01"
                  onChange={(e) => setForm((prev) => ({ ...prev, badge: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Author</label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", paddingBottom: "9px", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                />
                <span>Featured First Chapter</span>
              </label>
            </div>

            {/* Cover Image */}
            <div style={{ padding: "12px", borderRadius: "10px", background: "#121216", border: "1px solid rgba(255,255,255,0.08)" }}>
              <label style={labelStyle}>Cover Image</label>
              <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                <input
                  type="text"
                  value={form.coverImage}
                  onChange={(e) => setForm((prev) => ({ ...prev, coverImage: e.target.value }))}
                  style={{ ...inputStyle, flex: 1, minWidth: "220px" }}
                />
                <label
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  {uploadingCover ? "Uploading..." : "Upload Image"}
                  <input type="file" accept="image/*" onChange={handleUploadCover} style={{ display: "none" }} />
                </label>
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "8px" }}>
                {COVER_PRESETS.map((p) => (
                  <button
                    key={p.url}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, coverImage: p.url }))}
                    style={{
                      background: form.coverImage === p.url ? "#a855f7" : "rgba(255,255,255,0.06)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      padding: "4px 9px",
                      fontSize: "11.5px",
                      cursor: "pointer",
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Excerpt & History */}
            <div>
              <label style={labelStyle}>Lead Excerpt</label>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                style={inputStyle}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "10px" }}>
              <div>
                <label style={labelStyle}>History Section Heading</label>
                <input
                  type="text"
                  value={form.historyTitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, historyTitle: e.target.value }))}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>History &amp; Cultural Story</label>
                <textarea
                  rows={4}
                  value={form.historyBody}
                  onChange={(e) => setForm((prev) => ({ ...prev, historyBody: e.target.value }))}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "10px" }}>
              <div>
                <label style={labelStyle}>Craft / Preparation Heading</label>
                <input
                  type="text"
                  value={form.craftTitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, craftTitle: e.target.value }))}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Craft / Technique Steps (One per line)</label>
                <textarea
                  rows={4}
                  value={form.craftStepsText}
                  onChange={(e) => setForm((prev) => ({ ...prev, craftStepsText: e.target.value }))}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Optional Recipe Block */}
            <div style={{ padding: "14px", borderRadius: "10px", background: "#121216", border: "1px solid rgba(255,255,255,0.08)" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "700", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={form.hasRecipe}
                  onChange={(e) => setForm((prev) => ({ ...prev, hasRecipe: e.target.checked }))}
                />
                <span>Include Moroccan Cuisine Recipe Card</span>
              </label>

              {form.hasRecipe && (
                <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                    <div>
                      <label style={labelStyle}>Prep Time</label>
                      <input
                        type="text"
                        placeholder="30 mins"
                        value={form.prepTime}
                        onChange={(e) => setForm((prev) => ({ ...prev, prepTime: e.target.value }))}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Cook Time</label>
                      <input
                        type="text"
                        placeholder="1 hr 15 mins"
                        value={form.cookTime}
                        onChange={(e) => setForm((prev) => ({ ...prev, cookTime: e.target.value }))}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Servings / Yield</label>
                      <input
                        type="text"
                        placeholder="6 servings"
                        value={form.servings}
                        onChange={(e) => setForm((prev) => ({ ...prev, servings: e.target.value }))}
                        style={inputStyle}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>Ingredients (One per line)</label>
                    <textarea
                      rows={4}
                      value={form.ingredientsText}
                      onChange={(e) => setForm((prev) => ({ ...prev, ingredientsText: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Preparation Steps (One step per line)</label>
                    <textarea
                      rows={5}
                      value={form.recipeStepsText}
                      onChange={(e) => setForm((prev) => ({ ...prev, recipeStepsText: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Extra Editorial Sections */}
            <div style={{ padding: "14px", borderRadius: "10px", background: "#121216", border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Additional Sections</label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      sections: [...(prev.sections || []), { heading: "", body: "" }],
                    }))
                  }
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "4px 10px",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  + Add Section
                </button>
              </div>
              {(form.sections || []).map((sec, idx) => (
                <div key={idx} style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px", paddingTop: "8px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="text"
                      placeholder="Section Heading"
                      value={sec.heading}
                      onChange={(e) => {
                        const next = [...form.sections];
                        next[idx] = { ...next[idx], heading: e.target.value };
                        setForm((prev) => ({ ...prev, sections: next }));
                      }}
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          sections: prev.sections.filter((_, i) => i !== idx),
                        }))
                      }
                      style={{
                        background: "rgba(239,68,68,0.16)",
                        color: "#fca5a5",
                        border: "none",
                        borderRadius: "6px",
                        padding: "0 10px",
                        cursor: "pointer",
                      }}
                    >
                      Remove
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Section Paragraph"
                    value={sec.body}
                    onChange={(e) => {
                      const next = [...form.sections];
                      next[idx] = { ...next[idx], body: e.target.value };
                      setForm((prev) => ({ ...prev, sections: next }));
                    }}
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>

            {/* 3D Sidebar Relationship Linking */}
            <div style={{ padding: "14px", borderRadius: "10px", background: "#121216", border: "1px solid rgba(168,85,247,0.28)" }}>
              <label style={{ ...labelStyle, color: "#d8b4fe" }}>
                3D Product Grid Sidebar Sync (Categories, Keywords &amp; Pinned Items)
              </label>

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", margin: "8px 0 12px" }}>
                {categories.map((cat) => {
                  const checked = form.relatedCategories.includes(cat.brand);
                  return (
                    <label
                      key={cat.id}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "5px 10px",
                        borderRadius: "7px",
                        background: checked ? "rgba(168,85,247,0.22)" : "rgba(255,255,255,0.05)",
                        border: checked
                          ? "1px solid rgba(168,85,247,0.5)"
                          : "1px solid rgba(255,255,255,0.1)",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategoryTag(cat.brand)}
                      />
                      <span>{cat.name}</span>
                    </label>
                  );
                })}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label style={labelStyle}>Related Keywords (comma-separated)</label>
                  <input
                    type="text"
                    value={form.relatedKeywordsText}
                    placeholder="tagine, ceramic, argan, teapot"
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, relatedKeywordsText: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Pinned Product SKUs / IDs (comma-separated)</label>
                  <input
                    type="text"
                    value={form.relatedProductIdsText}
                    placeholder="CA-KITCHEN-01, CA-BRASS-02"
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, relatedProductIdsText: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              {products.length > 0 && (
                <div style={{ marginTop: "10px" }}>
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      addPinnedProduct(e.target.value);
                      e.target.value = "";
                    }}
                    style={inputStyle}
                  >
                    <option value="">+ Quick-pin an existing product to this article&apos;s 3D sidebar...</option>
                    {products
                      .filter((p) => p && p.title)
                      .slice(0, 120)
                      .map((p) => {
                        const key = p.sku || p.id;
                        return (
                          <option key={key} value={key}>
                            {p.title} ({p.brand || "Craft"}) [{key}]
                          </option>
                        );
                      })}
                  </select>
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "6px" }}>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{
                  background: "transparent",
                  border: "1px solid rgba(255,255,255,0.16)",
                  color: "#d4d4d8",
                  borderRadius: "8px",
                  padding: "9px 16px",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  background: "#a855f7",
                  border: "none",
                  color: "#fff",
                  borderRadius: "8px",
                  padding: "9px 20px",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                {saving ? "Saving..." : form.id ? "Save Article Changes" : "Create Article"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}

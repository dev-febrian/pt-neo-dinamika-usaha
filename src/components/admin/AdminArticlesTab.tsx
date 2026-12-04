"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Newspaper,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  ARTICLE_COVER_PRESETS,
  estimateReadTimeMinutes,
  formatArticleDate,
  parseArticleSections,
  serializeArticleSections,
  slugifyArticleTitle,
  type BlogArticle,
} from "@/lib/blog-articles";
import {
  resetBlogArticles,
  saveBlogArticles,
  useBlogArticles,
} from "@/lib/blog-articles-store";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  type ConfirmDialogState,
} from "@/components/admin/admin-types";
import {
  AdminEmptyState,
  AdminSlideOver,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";

interface AdminArticlesTabProps {
  onNotify: (type: "success" | "error", message: string) => void;
  onRequestConfirm: (state: ConfirmDialogState) => void;
}

interface ArticleDraftForm {
  id: string | null;
  titleId: string;
  titleEn: string;
  slug: string;
  publishedAt: string;
  author: string;
  coverImage: string;
  status: "PUBLISHED" | "DRAFT";
  featured: boolean;
  excerptId: string;
  excerptEn: string;
  bodyId: string;
  bodyEn: string;
}

function createEmptyForm(): ArticleDraftForm {
  return {
    id: null,
    titleId: "",
    titleEn: "",
    slug: "",
    publishedAt: new Date().toISOString().slice(0, 10),
    author: "Tim Teknis PT. Neo Dinamika Usaha",
    coverImage: ARTICLE_COVER_PRESETS[0].src,
    status: "PUBLISHED",
    featured: false,
    excerptId: "",
    excerptEn: "",
    bodyId: "",
    bodyEn: "",
  };
}

export function AdminArticlesTab({
  onNotify,
  onRequestConfirm,
}: AdminArticlesTabProps) {
  const articles = useBlogArticles();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<ArticleDraftForm>(createEmptyForm);

  const publishedCount = articles.filter((a) => a.status === "PUBLISHED").length;
  const draftCount = articles.filter((a) => a.status === "DRAFT").length;
  const featuredArticle =
    articles.find((a) => a.status === "PUBLISHED" && a.featured) ??
    articles.find((a) => a.status === "PUBLISHED") ??
    null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...articles]
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.publishedAt.localeCompare(a.publishedAt);
      })
      .filter((a) => {
        if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
        if (!q) return true;
        return (
          a.title.id.toLowerCase().includes(q) ||
          a.title.en.toLowerCase().includes(q) ||
          a.slug.toLowerCase().includes(q)
        );
      });
  }, [articles, search, statusFilter]);

  function openCreateDrawer() {
    setForm(createEmptyForm());
    setSlugTouched(false);
    setDrawerOpen(true);
  }

  function openEditDrawer(article: BlogArticle) {
    setForm({
      id: article.id,
      titleId: article.title.id,
      titleEn: article.title.en,
      slug: article.slug,
      publishedAt: article.publishedAt,
      author: article.author,
      coverImage: article.coverImage,
      status: article.status,
      featured: article.featured,
      excerptId: article.excerpt.id,
      excerptEn: article.excerpt.en,
      bodyId: serializeArticleSections(article.content.id),
      bodyEn: serializeArticleSections(article.content.en),
    });
    setSlugTouched(true);
    setDrawerOpen(true);
  }

  function handleSaveArticle(e: React.FormEvent) {
    e.preventDefault();
    const titleId = form.titleId.trim();
    const titleEn = form.titleEn.trim() || titleId;
    const excerptId = form.excerptId.trim();
    const excerptEn = form.excerptEn.trim() || excerptId;
    const bodyIdRaw = form.bodyId.trim();
    const bodyEnRaw = form.bodyEn.trim() || bodyIdRaw;

    if (!titleId || !excerptId || !bodyIdRaw) {
      onNotify("error", "Judul (ID), ringkasan (ID), dan isi artikel (ID) wajib diisi.");
      return;
    }

    const cleanSlug =
      slugifyArticleTitle(form.slug.trim() || titleId) || `article-${Date.now()}`;
    const duplicateSlug = articles.some(
      (a) => a.slug === cleanSlug && a.id !== form.id
    );
    if (duplicateSlug) {
      onNotify("error", `Slug "${cleanSlug}" sudah dipakai artikel lain. Gunakan slug berbeda.`);
      return;
    }

    const parsedId = parseArticleSections(bodyIdRaw);
    const parsedEn = parseArticleSections(bodyEnRaw);
    const readTimeMinutes = estimateReadTimeMinutes(parsedId);

    const nextItem: BlogArticle = {
      id: form.id ?? `art-${Date.now()}`,
      slug: cleanSlug,
      category: "Informasi Perusahaan",
      publishedAt: form.publishedAt || new Date().toISOString().slice(0, 10),
      readTimeMinutes,
      author: form.author.trim() || "Tim Teknis PT. Neo Dinamika Usaha",
      coverImage: form.coverImage.trim() || ARTICLE_COVER_PRESETS[0].src,
      status: form.status,
      featured: form.featured,
      title: { id: titleId, en: titleEn },
      excerpt: { id: excerptId, en: excerptEn },
      content: { id: parsedId, en: parsedEn },
    };

    const nextList = form.id
      ? articles.map((a) => {
          if (a.id === form.id) return nextItem;
          return nextItem.featured ? { ...a, featured: false } : a;
        })
      : [
          nextItem,
          ...articles.map((a) => (nextItem.featured ? { ...a, featured: false } : a)),
        ];

    saveBlogArticles(nextList);
    setDrawerOpen(false);
    onNotify(
      "success",
      form.id
        ? `Artikel "${titleId}" berhasil diperbarui & langsung tayang.`
        : `Artikel baru "${titleId}" berhasil ditambahkan.`
    );
  }

  function handlePinFeatured(article: BlogArticle) {
    const nextList = articles.map((a) => ({
      ...a,
      featured: a.id === article.id,
      status: a.id === article.id ? "PUBLISHED" : a.status,
    }));
    saveBlogArticles(nextList);
    onNotify(
      "success",
      `"${article.title.id}" dijadikan Artikel Utama (#1) di Homepage.`
    );
  }

  function handleToggleStatus(article: BlogArticle) {
    const nextStatus = article.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const nextList = articles.map((a) =>
      a.id === article.id
        ? {
            ...a,
            status: nextStatus as "PUBLISHED" | "DRAFT",
            featured: nextStatus === "DRAFT" ? false : a.featured,
          }
        : a
    );
    saveBlogArticles(nextList);
    onNotify(
      "success",
      `Artikel "${article.title.id}" diubah ke status ${nextStatus}.`
    );
  }

  function handleDeleteArticle(article: BlogArticle) {
    onRequestConfirm({
      title: `Hapus artikel "${article.title.id}"?`,
      description:
        "Artikel ini akan dihapus dari daftar Homepage (#articles) dan halaman /articles.",
      confirmLabel: "Hapus Artikel",
      tone: "danger",
      onConfirm: () => {
        const nextList = articles.filter((a) => a.id !== article.id);
        saveBlogArticles(nextList);
        onNotify("success", `Artikel "${article.title.id}" telah dihapus.`);
      },
    });
  }

  function handleResetDefaults() {
    onRequestConfirm({
      title: "Kembalikan ke 5 artikel default?",
      description:
        "Seluruh perubahan custom artikel akan dikembalikan ke 5 artikel resmi awal PT. Neo Dinamika Usaha.",
      confirmLabel: "Reset Artikel",
      tone: "danger",
      onConfirm: () => {
        resetBlogArticles();
        onNotify("success", "Daftar artikel dikembalikan ke 5 artikel default.");
      },
    });
  }

  return (
    <div className="space-y-5">
      {/* Top KPI Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-executive rounded-2xl p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Articles
          </p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0B2C5F]">
            {articles.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Synced live with Homepage &amp; /articles
          </p>
        </div>

        <div className="card-executive rounded-2xl p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Published Live
          </p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0B2C5F]">
            {publishedCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Homepage displays max 6 published items
          </p>
        </div>

        <div className="card-executive rounded-2xl p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
            Drafts Hidden
          </p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0B2C5F]">
            {draftCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Not visible to public visitors
          </p>
        </div>

        <div className="card-executive rounded-2xl p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D62B2]">
            Homepage Lead (#1)
          </p>
          <p className="mt-1 line-clamp-2 text-xs font-extrabold text-[#0B2C5F]">
            {featuredArticle ? featuredArticle.title.id : "None selected"}
          </p>
        </div>
      </div>

      {/* Filter & Action Toolbar */}
      <div className="card-executive flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or slug..."
              aria-label="Search articles"
              className={`${ADMIN_INPUT_CLASS} py-2 pl-9 text-xs`}
            />
          </div>

          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | "PUBLISHED" | "DRAFT")
            }
            className={ADMIN_SELECT_CLASS}
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/articles"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B2C5F] transition hover:border-[#0D62B2]/40 hover:bg-[#F4F8FD]"
          >
            <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
            View /articles
          </a>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            Reset Defaults
          </button>

          <button
            type="button"
            onClick={openCreateDrawer}
            className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <Plus aria-hidden="true" className="h-3.5 w-3.5" />
            New Article
          </button>
        </div>
      </div>

      {/* Articles List */}
      {filtered.length === 0 ? (
        <AdminEmptyState
          icon={Newspaper}
          title="No matching articles"
          description="Create a new corporate article or adjust your search and filter controls."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((article, idx) => (
            <div
              key={article.id}
              className="card-executive flex flex-col gap-4 rounded-2xl p-4 transition-colors hover:border-[#0D62B2]/35 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-4">
                <div className="w-28 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-[#F4F7FB]">
                  <img
                    src={article.coverImage}
                    alt={article.title.id}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      status={article.status}
                      tone={article.status === "PUBLISHED" ? "emerald" : "amber"}
                    />
                    {article.featured && article.status === "PUBLISHED" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF3FA] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0D62B2]">
                        <Star aria-hidden="true" className="h-3 w-3 fill-[#0D62B2]" />
                        Featured #1
                      </span>
                    )}
                    {article.status === "PUBLISHED" && idx < 6 && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        Homepage Slot #{idx + 1}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 text-sm font-extrabold text-[#0B2C5F]">
                    {article.title.id}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                    {article.excerpt.id}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500">
                    <span className="tabular-nums">
                      {formatArticleDate(article.publishedAt, "id")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock aria-hidden="true" className="h-3 w-3 text-[#22A7E0]" />
                      {article.readTimeMinutes} min read
                    </span>
                    <span className="truncate font-mono text-[10.5px] text-slate-400">
                      /articles/{article.slug}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                {!article.featured && (
                  <button
                    type="button"
                    onClick={() => handlePinFeatured(article)}
                    title="Pin as Homepage Lead (#1)"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA] hover:text-[#0B2C5F]"
                  >
                    <Star aria-hidden="true" className="h-3.5 w-3.5 text-amber-500" />
                    Pin #1
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleToggleStatus(article)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:border-[#0D62B2]/40 hover:bg-[#F4F8FD]"
                >
                  {article.status === "PUBLISHED" ? (
                    <>
                      <EyeOff aria-hidden="true" className="h-3.5 w-3.5 text-amber-600" />
                      Set Draft
                    </>
                  ) : (
                    <>
                      <Eye aria-hidden="true" className="h-3.5 w-3.5 text-emerald-600" />
                      Publish
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openEditDrawer(article)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0B2C5F] transition hover:border-[#0D62B2]/40 hover:bg-[#EBF3FA]"
                >
                  <Pencil aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                  Edit
                </button>

                <a
                  href={`/articles/${article.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${article.title.id}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-[#0D62B2]/40 hover:bg-[#F4F8FD] hover:text-[#0B2C5F]"
                >
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => handleDeleteArticle(article)}
                  aria-label={`Delete ${article.title.id}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide-Over Create / Edit Article Drawer */}
      <AdminSlideOver
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={form.id ? "Edit Corporate Article" : "Publish New Corporate Article"}
        subtitle="Changes synchronize immediately to Homepage (#articles, max 6) and /articles."
      >
        <form onSubmit={handleSaveArticle} className="space-y-5">
          {/* Titles */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="art-title-id"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Judul Artikel (Bahasa Indonesia) *
              </label>
              <input
                id="art-title-id"
                type="text"
                required
                value={form.titleId}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    titleId: val,
                    slug: slugTouched ? prev.slug : slugifyArticleTitle(val),
                  }));
                }}
                placeholder="Contoh: Pentingnya Inspeksi Kargo Sebelum Pengapalan"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="art-title-en"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Article Title (English — Optional)
              </label>
              <input
                id="art-title-en"
                type="text"
                value={form.titleEn}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, titleEn: e.target.value }))
                }
                placeholder="Defaults to Indonesian title if left blank"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          {/* Slug, Date, Status */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="art-slug"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                URL Slug *
              </label>
              <input
                id="art-slug"
                type="text"
                required
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({
                    ...prev,
                    slug: slugifyArticleTitle(e.target.value),
                  }));
                }}
                placeholder="judul-artikel-perusahaan"
                className={`${ADMIN_INPUT_CLASS} font-mono text-xs`}
              />
            </div>

            <div>
              <label
                htmlFor="art-date"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Tanggal Terbit
              </label>
              <input
                id="art-date"
                type="date"
                value={form.publishedAt}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, publishedAt: e.target.value }))
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="art-status"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Status Publikasi
              </label>
              <select
                id="art-status"
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    status: e.target.value as "PUBLISHED" | "DRAFT",
                  }))
                }
                className={`${ADMIN_INPUT_CLASS} font-semibold`}
              >
                <option value="PUBLISHED">Published (Tayang di Website)</option>
                <option value="DRAFT">Draft (Disembunyikan)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="art-author"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Penulis / Unit Penerbit
              </label>
              <input
                id="art-author"
                type="text"
                value={form.author}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, author: e.target.value }))
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-bold text-[#0B2C5F]">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, featured: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#0D62B2] focus:ring-[#0D62B2]"
                />
                <span>Jadikan Artikel Utama (#1 di Homepage)</span>
              </label>
            </div>
          </div>

          {/* Cover Image Picker */}
          <div className="space-y-2.5 rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B2C5F]">
                <ImageIcon aria-hidden="true" className="h-4 w-4 text-[#0D62B2]" />
                Foto Sampul Artikel
              </span>
              <span className="text-[11px] text-slate-500">
                Pilih foto lokal atau masukkan URL
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {ARTICLE_COVER_PRESETS.map((preset) => {
                const selected = form.coverImage === preset.src;
                return (
                  <button
                    key={preset.src}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, coverImage: preset.src }))
                    }
                    title={preset.label}
                    className={`group relative overflow-hidden rounded-lg border-2 transition ${
                      selected
                        ? "border-[#0D62B2] ring-2 ring-[#0D62B2]/25"
                        : "border-transparent hover:border-slate-300"
                    }`}
                  >
                    <img
                      src={preset.src}
                      alt={preset.label}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={form.coverImage}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, coverImage: e.target.value }))
              }
              aria-label="Custom cover image URL"
              placeholder="/images/services/07-steel-product-inspection.webp"
              className={`${ADMIN_INPUT_CLASS} bg-white font-mono text-xs`}
            />
          </div>

          {/* Excerpts */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="art-excerpt-id"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Ringkasan Singkat (Bahasa Indonesia) *
              </label>
              <textarea
                id="art-excerpt-id"
                rows={2}
                required
                value={form.excerptId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, excerptId: e.target.value }))
                }
                placeholder="Ringkasan 1–2 kalimat yang tampil pada kartu artikel..."
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="art-excerpt-en"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Short Excerpt (English — Optional)
              </label>
              <textarea
                id="art-excerpt-en"
                rows={2}
                value={form.excerptEn}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, excerptEn: e.target.value }))
                }
                placeholder="Defaults to Indonesian excerpt if left blank"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          {/* Rich Structured Content Editor */}
          <div className="space-y-3">
            <div className="rounded-xl border border-[#0D62B2]/20 bg-[#F4F8FD] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#0B2C5F]">
              <strong className="inline-flex items-center gap-1">
                <FileText aria-hidden="true" className="h-3.5 w-3.5 text-[#0D62B2]" />
                Format Penulisan Otomatis:
              </strong>{" "}
              Gunakan <code className="rounded bg-white px-1 py-0.5 font-mono">## Subjudul</code>{" "}
              untuk membuat bab &amp; Daftar Isi,{" "}
              <code className="rounded bg-white px-1 py-0.5 font-mono">1. Judul Poin: Penjelasan</code>{" "}
              untuk daftar bernomor terstruktur, atau tulis paragraf biasa.
            </div>

            <div>
              <label
                htmlFor="art-body-id"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Isi Lengkap Artikel (Bahasa Indonesia) *
              </label>
              <textarea
                id="art-body-id"
                rows={9}
                required
                value={form.bodyId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bodyId: e.target.value }))
                }
                placeholder={`Paragraf pembuka artikel...\n\n## Poin Penting\n1. Pemeriksaan Awal: Penjelasan poin pertama...\n2. Dokumentasi: Penjelasan poin kedua...\n\n## Penutup\nRingkasan penutup artikel.`}
                className={`${ADMIN_INPUT_CLASS} font-mono text-xs leading-relaxed`}
              />
            </div>

            <div>
              <label
                htmlFor="art-body-en"
                className="mb-1.5 block text-xs font-bold text-[#0B2C5F]"
              >
                Full Article Content (English — Optional)
              </label>
              <textarea
                id="art-body-en"
                rows={5}
                value={form.bodyEn}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bodyEn: e.target.value }))
                }
                placeholder="Optional English version (defaults to Indonesian content if blank)"
                className={`${ADMIN_INPUT_CLASS} font-mono text-xs leading-relaxed`}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ndu-gradient-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
            >
              <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
              {form.id ? "Save Article Changes" : "Publish Article"}
            </button>
          </div>
        </form>
      </AdminSlideOver>
    </div>
  );
}

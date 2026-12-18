"use client";
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
  Suspense,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

import HeaderFour from "~/components/Section/Common/Header/HeaderFour";
import FooterFour from "~/components/Section/Common/FooterFour";

const isBrowser = typeof window !== "undefined";

const API_BASE = "https://waveserver.waveled.com";
const IMG_HOST = "https://waveserver.waveled.com";

function normalizeImg(src) {
  if (!src) return "";
  const s = String(src);
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `${IMG_HOST}${s.startsWith("/") ? "" : "/"}${s}`;
}

async function fetchJson(url) {
  const r = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data?.error || "Falha ao carregar");
  return data;
}

const ALL = "all";
const PAGE_SIZE = 12;

// ─────────────────────────────────────────────────────────────────────────────
// Inner component — safe to call useSearchParams() here because it will
// always be rendered inside a <Suspense> boundary (see ServicePage below).
// ─────────────────────────────────────────────────────────────────────────────
function ServicePageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ── Read initial state from URL ──────────────────────────────────────────
  const initialCategory = searchParams.get("category") || ALL;
  const initialSubcategory = searchParams.get("subcategory") || ALL;
  const initialSearch = searchParams.get("q") || "";
  const initialPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10));

  // ── Data ──────────────────────────────────────────────────────────────────
  const [cats, setCats] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // ── Filters ───────────────────────────────────────────────────────────────
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [subcategoryId, setSubcategoryId] = useState(initialSubcategory);
  const [search, setSearch] = useState(initialSearch);
  const [page, setPage] = useState(initialPage);

  // ── Key fix: track whether we've already applied the URL page after load ──
  const pendingPageRef = useRef(initialPage);
  const didApplyInitialPage = useRef(false);

  // Debounce ref for search
  const searchDebounceRef = useRef(null);

  // ── Sync state → URL (replace, not push, to keep history clean) ──────────
  const syncUrl = useCallback(
    (cat, sub, q, pg) => {
      const params = new URLSearchParams();
      if (cat && cat !== ALL) params.set("category", cat);
      if (sub && sub !== ALL) params.set("subcategory", sub);
      if (q && q.trim()) params.set("q", q.trim());
      if (pg && pg > 1) params.set("page", String(pg));
      const qs = params.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [router, pathname]
  );

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleCategoryChange = (val) => {
    setCategoryId(val);
    setSubcategoryId(ALL);
    setPage(1);
    didApplyInitialPage.current = true;
    syncUrl(val, ALL, search, 1);
  };

  const handleSubcategoryChange = (val) => {
    setSubcategoryId(val);
    setPage(1);
    didApplyInitialPage.current = true;
    syncUrl(categoryId, val, search, 1);
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
    didApplyInitialPage.current = true;
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      syncUrl(categoryId, subcategoryId, val, 1);
    }, 400);
  };

  const handlePageChange = (pg) => {
    const next = Math.min(Math.max(1, pg), totalPages);
    setPage(next);
    syncUrl(categoryId, subcategoryId, search, next);
    if (isBrowser) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Fetch data (with localStorage cache) ─────────────────────────────────
  useEffect(() => {
    let alive = true;
    const CACHE_REVALIDATE_MS = 60 * 60 * 1000;
    const CACHE_KEY = "wl_cache_cats_and_products_v1";

    const hasLocalStorage = () => {
      try {
        if (typeof window === "undefined") return false;
        const k = "__wl_ls_test__";
        window.localStorage.setItem(k, "1");
        window.localStorage.removeItem(k);
        return true;
      } catch {
        return false;
      }
    };

    const safeParseJSON = (s) => {
      try {
        return JSON.parse(s);
      } catch {
        return null;
      }
    };

    const readCache = () => {
      if (!hasLocalStorage()) return { hit: false };
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (!raw) return { hit: false };
      const parsed = safeParseJSON(raw);
      if (!parsed || typeof parsed !== "object") return { hit: false };
      const ts = Number(parsed.ts || 0);
      const age = Date.now() - ts;
      return { hit: true, fresh: age <= CACHE_REVALIDATE_MS, data: parsed.data };
    };

    const writeCache = (data) => {
      if (!hasLocalStorage()) return;
      try {
        window.localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ ts: Date.now(), data })
        );
      } catch {}
    };

    (async () => {
      setLoading(true);
      setErr("");
      try {
        const cached = readCache();
        if (cached.hit && cached.fresh) {
          const okCats = Array.isArray(cached?.data?.cats) ? cached.data.cats : [];
          const okProducts = Array.isArray(cached?.data?.products)
            ? cached.data.products
            : [];
          if (alive) {
            setCats(okCats);
            setAllProducts(okProducts);
            setLoading(false);
          }
          return;
        }

        const [catRes, prodRes] = await Promise.all([
          fetchJson(`${API_BASE}/api/categories-with-subcategories?_ts=${Date.now()}`),
          fetchJson(`${API_BASE}/api/products?_ts=${Date.now()}`),
        ]);

        const catList = Array.isArray(catRes?.data) ? catRes.data : [];
        const mappedCats = catList
          .map((c) => ({
            id: String(c?._id),
            label: String(c?.wl_name || "Categoria"),
            wl_order: typeof c?.wl_order === "number" ? c.wl_order : 0,
            subcategories: Array.isArray(c?.subcategories) ? c.subcategories : [],
          }))
          .sort((a, b) => (a.wl_order || 0) - (b.wl_order || 0));

        const productsList = Array.isArray(prodRes?.data) ? prodRes.data : [];

        writeCache({ cats: mappedCats, products: productsList });

        if (!alive) return;
        setCats(mappedCats);
        setAllProducts(productsList);
      } catch (e) {
        if (!alive) return;
        setErr(e?.message || "Erro ao carregar produtos.");
        setCats([]);
        setAllProducts([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  // ── Derived: active category + subcategory options ────────────────────────
  const activeCategory = useMemo(() => {
    if (categoryId === ALL) return null;
    return cats.find((c) => c.id === categoryId) || null;
  }, [cats, categoryId]);

  const subOptions = useMemo(() => {
    const subs = activeCategory?.subcategories || [];
    return subs
      .slice()
      .sort((a, b) =>
        String(a?.wl_name || "").localeCompare(String(b?.wl_name || ""), "pt")
      )
      .map((s) => ({ id: String(s?._id), label: String(s?.wl_name || "Subcategoria") }));
  }, [activeCategory]);

  // ── Filtered products ─────────────────────────────────────────────────────
  const filteredProducts = useMemo(() => {
    let list = Array.isArray(allProducts) ? allProducts : [];

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const name = String(p?.wl_name || "").toLowerCase();
        const desc = String(p?.wl_description || p?.wl_short_description || "").toLowerCase();
        const ref = String(p?.wl_ref || p?.wl_sku || "").toLowerCase();
        return name.includes(q) || desc.includes(q) || ref.includes(q);
      });
    }

    if (categoryId !== ALL) {
      list = list.filter((p) => {
        const cat = p?.wl_category?._id || p?.wl_category;
        const catsArr = Array.isArray(p?.wl_categories) ? p.wl_categories : [];
        const inMain = String(cat || "") === String(categoryId);
        const inArray = catsArr.some((x) => String(x?._id || x) === String(categoryId));
        return inMain || inArray;
      });

      if (subcategoryId !== ALL) {
        list = list.filter((p) => {
          const sub =
            p?.wl_subcategory?._id ||
            p?.wl_subcategory ||
            p?.wl_subcategories?.[0]?._id ||
            p?.wl_subcategories?.[0] ||
            p?.wl_sub_category?._id ||
            p?.wl_sub_category ||
            "";
          const subsArr = Array.isArray(p?.wl_subcategories) ? p.wl_subcategories : [];
          const inMain = String(sub || "") === String(subcategoryId);
          const inArray = subsArr.some(
            (x) => String(x?._id || x) === String(subcategoryId)
          );
          return inMain || inArray;
        });
      }
    }

    return list;
  }, [allProducts, categoryId, subcategoryId, search]);

  // ── Pagination ─────────────────────────────────────────────────────────────
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE)),
    [filteredProducts.length]
  );

  useEffect(() => {
    if (loading) return;

    if (!didApplyInitialPage.current) {
      didApplyInitialPage.current = true;
      const clamped = Math.min(Math.max(1, pendingPageRef.current), totalPages);
      if (clamped !== page) {
        setPage(clamped);
        syncUrl(categoryId, subcategoryId, search, clamped);
      }
      return;
    }

    if (page > totalPages) {
      setPage(totalPages);
      syncUrl(categoryId, subcategoryId, search, totalPages);
    }
  }, [loading, totalPages]); // eslint-disable-line react-hooks/exhaustive-deps

  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, page]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 3) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page === 1) return [1, 2, 3];
    if (page === totalPages) return [totalPages - 2, totalPages - 1, totalPages];
    return [page - 1, page, page + 1].filter((n) => n >= 1 && n <= totalPages);
  }, [page, totalPages]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <title>Produtos</title>

      <br />
      <br />
      <br />
      <br />

      <div className="product-area">
        <div className="container">
          <div className="tekup-section-title">
            <h2 className="text-dark">Produtos</h2>
          </div>

          {/* ── Filters ── */}
          <div className="wl-filters">
            <div className="wl-filter-card">

              {/* Search field */}
              <div className="wl-search-row">
                <div className="wl-search-wrap">
                  <input
                    type="text"
                    className="wl-search-input"
                    placeholder="Pesquisar produtos…"
                    value={search}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    aria-label="Pesquisar produtos"
                  />
                  {search && (
                    <button
                      type="button"
                      className="wl-search-clear"
                      onClick={() => handleSearchChange("")}
                      aria-label="Limpar pesquisa"
                    >
                      <i className="ri-close-line" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category + Subcategory selects */}
              <div className="wl-filter-row">
                <div className="wl-field">
                  <label className="wl-label">Categoria</label>
                  <select
                    className="wl-select"
                    value={categoryId}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                  >
                    <option value={ALL}>Ver todos os produtos</option>
                    {cats.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="wl-field">
                  <label className="wl-label">Subcategoria</label>
                  <select
                    className="wl-select"
                    value={subcategoryId}
                    onChange={(e) => handleSubcategoryChange(e.target.value)}
                    disabled={categoryId === ALL || !subOptions.length}
                  >
                    <option value={ALL}>
                      {categoryId === ALL ? "Selecione uma categoria" : "Ver todas"}
                    </option>
                    {subOptions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="wl-filter-meta">
                {loading ? (
                  <span className="wl-muted">A carregar…</span>
                ) : err ? (
                  <span className="wl-error">{err}</span>
                ) : (
                  <span className="wl-muted">
                    {filteredProducts.length} produto(s) encontrado(s)
                  </span>
                )}
              </div>
            </div>
          </div>

          <br />

          {/* ── Product grid ── */}
          <div className="row">
            {loading ? (
              Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="col-xl-3 col-lg-4 col-md-6">
                  <div className="tekup-shop-wrap wl-skel">
                    <div className="tekup-shop-thumb">
                      <div className="wl-skel-img" />
                    </div>
                    <div className="tekup-shop-data">
                      <div className="wl-skel-line" />
                      <div className="wl-skel-line sm" />
                    </div>
                  </div>
                </div>
              ))
            ) : err ? (
              <div className="col-12">
                <div style={{ padding: 16 }}>
                  <p className="wl-error" style={{ margin: 0 }}>
                    {err}
                  </p>
                </div>
              </div>
            ) : pageItems.length ? (
              pageItems.map((p) => {
                const id = p?._id;
                const name = p?.wl_name || "Produto";
                const img = normalizeImg(p?.wl_images?.[0] || "");

                const currentParams = new URLSearchParams();
                if (categoryId !== ALL) currentParams.set("category", categoryId);
                if (subcategoryId !== ALL) currentParams.set("subcategory", subcategoryId);
                if (search.trim()) currentParams.set("q", search.trim());
                if (page > 1) currentParams.set("page", String(page));
                const backQs = currentParams.toString();

                const href = `/single-shop?product=${encodeURIComponent(
                  id || ""
                )}${backQs ? `&back=${encodeURIComponent(`/products?${backQs}`)}` : ""}`;

                return (
                  <div key={id} className="col-xl-3 col-lg-4 col-md-6">
                    <div className="tekup-shop-wrap">
                      <div className="tekup-shop-thumb">
                        <Link href={href}>
                          <div className="image-prd">
                            <img src={img || "/images/shop/shop01.png"} alt={name} />
                          </div>
                        </Link>
                        <Link className="tekup-shop-btn" href={href}>
                          Ver detalhes
                        </Link>
                      </div>
                      <div className="tekup-shop-data">
                        <Link href={href}>
                          <h5>{name}</h5>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-12">
                <div style={{ padding: 16 }}>
                  <p style={{ margin: 0 }}>Sem produtos para os filtros selecionados.</p>
                </div>
              </div>
            )}
          </div>

          {/* ── Pagination ── */}
          {!loading && !err && totalPages > 1 ? (
            <div className="tekup-navigation">
              <nav
                className="navigation pagination center"
                aria-label="Produtos"
              >
                <div className="nav-links">
                  <button
                    type="button"
                    className="next page-numbers"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    aria-label="Anterior"
                  >
                    <i className="ri-arrow-left-s-line" />
                  </button>

                  {pageNumbers.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`page-numbers ${n === page ? "current" : ""}`}
                      aria-current={n === page ? "page" : undefined}
                      onClick={() => handlePageChange(n)}
                    >
                      {n}
                    </button>
                  ))}

                  <button
                    type="button"
                    className="next page-numbers"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    aria-label="Seguinte"
                  >
                    <i className="ri-arrow-right-s-line" />
                  </button>
                </div>
              </nav>
            </div>
          ) : null}
        </div>
      </div>

      <br />
      <br />
      <br />

      <style jsx global>{`
        /* ── Filters ──────────────────────────────────────────────────────── */
        .wl-filters {
          display: flex;
          justify-content: center;
          margin-bottom: 22px;
        }

        .tekup-section-title {
          margin-bottom: 0px !important;
        }

        .wl-filter-card {
          width: 100%;
          background: #fff;
          border: 1px solid rgba(17, 24, 39, 0.08);
          border-radius: 18px;
          padding: 16px 16px 12px;
        }

        /* ── Search ───────────────────────────────────────────────────────── */
        .wl-search-row {
          margin-bottom: 14px;
        }

        .wl-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .wl-search-icon {
          position: absolute;
          left: 14px;
          font-size: 18px;
          color: rgba(17, 24, 39, 0.45);
          pointer-events: none;
          z-index: 1;
        }

        .wl-search-input {
          width: 100%;
          height: 46px;
          border-radius: 12px;
          border: 1px solid rgba(17, 24, 39, 0.16);
          padding: 0 40px 0 42px;
          background: #fff;
          color: #111827;
          font-weight: 600;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .wl-search-input::placeholder {
          color: rgba(17, 24, 39, 0.4);
          font-weight: 400;
        }

        .wl-search-input:focus {
          border-color: #0019ff;
          box-shadow: 0 0 0 3px rgba(0, 25, 255, 0.12);
        }

        .wl-search-clear {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          cursor: pointer;
          color: rgba(17, 24, 39, 0.45);
          font-size: 18px;
          display: flex;
          align-items: center;
          padding: 0;
          line-height: 1;
          transition: color 0.15s;
        }

        .wl-search-clear:hover {
          color: #111827;
        }

        /* ── Category / Subcategory row ────────────────────────────────────── */
        .wl-filter-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          align-items: end;
        }

        .wl-field {
          display: grid;
          gap: 8px;
        }

        .wl-label {
          font-weight: 800;
          font-size: 14px;
          color: #111827;
          margin: 0;
        }

        .wl-select {
          height: 46px;
          border-radius: 12px;
          border: 1px solid rgba(17, 24, 39, 0.16);
          padding: 0 12px;
          background: #fff;
          color: #111827;
          font-weight: 700;
          outline: none;
        }

        .wl-select:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .wl-select:focus {
          border-color: #0019ff;
          box-shadow: 0 0 0 3px rgba(0, 25, 255, 0.12);
        }

        .wl-filter-meta {
          margin-top: 10px;
          display: flex;
          justify-content: space-between;
          gap: 10px;
        }

        .wl-muted {
          color: rgba(17, 24, 39, 0.7);
          font-weight: 700;
          font-size: 14px;
        }

        .wl-error {
          color: #dc2626;
          font-weight: 800;
          font-size: 14px;
        }

        /* ── Skeleton ─────────────────────────────────────────────────────── */
        .wl-skel .wl-skel-img {
          width: 100%;
          aspect-ratio: 1 / 1;
          background: rgba(17, 24, 39, 0.06);
          border-radius: 12px;
          animation: wlPulse 1.2s ease-in-out infinite;
        }

        .wl-skel .wl-skel-line {
          height: 14px;
          border-radius: 999px;
          background: rgba(17, 24, 39, 0.06);
          margin-top: 10px;
          animation: wlPulse 1.2s ease-in-out infinite;
        }

        .wl-skel .wl-skel-line.sm {
          width: 60%;
        }

        @keyframes wlPulse {
          0% { opacity: 0.55; }
          50% { opacity: 1; }
          100% { opacity: 0.55; }
        }

        /* ── Product images ───────────────────────────────────────────────── */
        .tekup-shop-thumb img {
          width: 100%;
          height: auto;
          display: block;
          object-fit: contain;
          background: #fff;
          border-radius: 12px;
        }

        /* ── Pagination ───────────────────────────────────────────────────── */
        .tekup-navigation .nav-links button.page-numbers,
        .tekup-navigation .nav-links button.next.page-numbers {
          border: 0;
          background: transparent;
        }

        .tekup-navigation .nav-links button:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        /* ── Mobile ───────────────────────────────────────────────────────── */
        @media (max-width: 767.98px) {
          .wl-filter-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Fallback shown while the inner component (and its useSearchParams) resolves
// ─────────────────────────────────────────────────────────────────────────────
function PageFallback() {
  return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ color: "rgba(17,24,39,0.5)", fontWeight: 700, fontSize: 14 }}>
        A carregar…
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Default export — wraps the inner component in Suspense so Next.js is happy
// ─────────────────────────────────────────────────────────────────────────────
export default function ServicePage() {
  return (
    <div>
      <HeaderFour />
      <Suspense fallback={<PageFallback />}>
        <ServicePageInner />
      </Suspense>
      <FooterFour />
    </div>
  );
}
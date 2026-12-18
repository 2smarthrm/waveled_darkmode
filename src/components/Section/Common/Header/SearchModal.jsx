 "use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Modal } from "react-bootstrap";

/* ─────────────────────────────────────────
   CONFIG
───────────────────────────────────────── */
const isBrowser = typeof window !== "undefined";
const protocol = isBrowser && window.location.protocol === "https:" ? "https" : "http";
const API_BASE = protocol === "https" ? "https://waveserver.waveled.com" : "https://waveserver.waveled.com";
const IMG_HOST = API_BASE;
const CACHE_KEY = "wl_cache_cats_and_products_v1";
const MAX_SUGGESTIONS = 8;

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
function normalizeImg(src) {
  if (!src) return "";
  const s = String(src);
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `${IMG_HOST}${s.startsWith("/") ? "" : "/"}${s}`;
}

/** Remove acentos + lowercase */
function accentFold(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Strip HTML tags e colapsa espaços */
function stripHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;/gi, " ")   // entidades HTML comuns (&amp; &nbsp; etc.)
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Pesquisa alargada — invisível ao utilizador.
 * O autocomplete só mostra imagem + nome do produto.
 *
 * Campos pesquisados:
 *  - wl_name                    → título (visível)
 *  - wl_description / wl_short_description / wl_details / wl_specs / wl_specs_text
 *  - wl_description_html        → strip de tags antes de comparar
 *  - wl_sku / wl_ref / wl_modelo / wl_marca / wl_material
 *  - wl_tags[]
 *  - wl_category  (nome + slug)
 *  - wl_categories[] (nome + slug de cada uma)
 *  - wl_subcategories[] (nome + slug — requer populate no endpoint)
 */
function matchProduct(product, query) {
  const q = accentFold(query);
  if (!q) return false;

  // ── Campos de texto simples ────────────────────────────────────
  const textFields = [
    product?.wl_name,
    product?.wl_description,
    product?.wl_short_description,
    product?.wl_details,
    product?.wl_specs,
    product?.wl_specs_text,
    product?.wl_sku,
    product?.wl_ref,
    product?.wl_modelo,
    product?.wl_marca,
    product?.wl_material,
  ];

  if (textFields.some((f) => f && accentFold(String(f)).includes(q))) return true;

  // ── Descrição HTML (strip de tags) ────────────────────────────
  const htmlRaw = product?.wl_description_html || "";
  if (htmlRaw && accentFold(stripHtml(htmlRaw)).includes(q)) return true;

  // ── Tags (array de strings) ────────────────────────────────────
  const tags = Array.isArray(product?.wl_tags) ? product.wl_tags : [];
  if (tags.some((t) => t && accentFold(String(t)).includes(q))) return true;

  // ── Categoria principal (objeto populado) ─────────────────────
  const cat = product?.wl_category;
  if (cat?.wl_name && accentFold(cat.wl_name).includes(q)) return true;
  if (cat?.wl_slug && accentFold(cat.wl_slug).includes(q)) return true;

  // ── Categorias secundárias (array populado) ────────────────────
  const cats = Array.isArray(product?.wl_categories) ? product.wl_categories : [];
  if (
    cats.some(
      (c) =>
        (c?.wl_name && accentFold(c.wl_name).includes(q)) ||
        (c?.wl_slug && accentFold(c.wl_slug).includes(q))
    )
  )
    return true;

  // ── Subcategorias (array populado — requer populate no endpoint) ──
  const subs = Array.isArray(product?.wl_subcategories) ? product.wl_subcategories : [];
  if (
    subs.some(
      (s) =>
        (s?.wl_name && accentFold(s.wl_name).includes(q)) ||
        (s?.wl_slug && accentFold(s.wl_slug).includes(q))
    )
  )
    return true;

  return false;
}

/** Lê produtos do cache do localStorage (mesmo cache da ServicePage) */
function readProductsFromCache() {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.data?.products) ? parsed.data.products : null;
  } catch {
    return null;
  }
}

async function fetchProducts() {
  const r = await fetch(`${API_BASE}/api/products?_ts=${Date.now()}`, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data?.error || "Falha ao carregar produtos");
  return Array.isArray(data?.data) ? data.data : [];
}

/* ─────────────────────────────────────────
   STYLES
───────────────────────────────────────── */
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Afacad:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');

/* ── Bootstrap Modal overrides ── */
.wl-sm-modal .modal-dialog {
  max-width: 620px;
  width: calc(100% - 32px);
  margin: 8vh auto 0;
}
.wl-sm-modal .modal-content {
  font-family: 'Afacad', sans-serif;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 64px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.08);
  border: none;
  overflow: hidden;
  animation: wlSmSlide .22s cubic-bezier(.34,1.46,.64,1) both;
}
.wl-sm-modal .modal-body { padding: 0; }
.wl-sm-modal .modal-header { display: none; }
.modal-backdrop.wl-sm-backdrop {
  background: rgba(0,0,0,0.08) !important;
  backdrop-filter: blur(5px);
}
.wl-sm-backdrop.show { opacity: 1 !important; }

@keyframes wlSmSlide {
  from { opacity:0; transform:translateY(16px) scale(.98); }
  to   { opacity:1; transform:translateY(0)    scale(1); }
}

/* ── Barra de pesquisa ── */
.wl-sm-bar {
  display: flex;
  align-items: center;
  padding: 0 14px 0 16px;
  border-bottom: 1.5px solid #E5E7EB;
  min-height: 58px;
}
.wl-sm-icon {
  flex-shrink: 0;
  color: #9CA3AF;
  display: flex;
  align-items: center;
  margin-right: 6px;
}
.wl-sm-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-family: 'Afacad', sans-serif;
  font-size: 17px;
  color: #111827;
  padding: 16px 8px;
  min-width: 0;
  -webkit-appearance: none;
  appearance: none;
}
.wl-sm-input::-webkit-search-cancel-button { display: none; }
.wl-sm-input::placeholder { color: #B0B7C3; }
.wl-sm-clear {
  flex-shrink: 0;
  background: #F3F4F6;
  border: none;
  cursor: pointer;
  color: #6B7280;
  font-size: 12.5px;
  line-height: 1;
  padding: 4px 10px;
  border-radius: 20px;
  transition: background .12s, color .12s;
  margin-right: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
.wl-sm-clear:hover { background: #E5E7EB; color: #111827; }
.wl-sm-close-btn {
  flex-shrink: 0;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #9CA3AF;
  line-height: 1;
  padding: 6px;
  border-radius: 8px;
  transition: color .12s, background .12s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.wl-sm-close-btn:hover { color: #111827; background: #F3F4F6; }

/* ── Lista de resultados ── */
.wl-sm-results {
  max-height: 400px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #E5E7EB transparent;
}
.wl-sm-results::-webkit-scrollbar { width: 4px; }
.wl-sm-results::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 2px; }

/* ── Item de resultado ── */
.wl-sm-item {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 10px 16px;
  text-decoration: none !important;
  color: #111827 !important;
  border-bottom: 1px solid #F3F4F6;
  transition: background .1s;
  cursor: pointer;
  outline: none;
}
.wl-sm-item:last-child { border-bottom: none; }
.wl-sm-item:hover,
.wl-sm-item:focus,
.wl-sm-item.wl-sm-active {
  background: #F5F6FA;
  text-decoration: none !important;
}

/* Thumbnail */
.wl-sm-thumb {
  width: 50px;
  height: 50px;
  flex-shrink: 0;
  border-radius: 9px;
  overflow: hidden;
  background: #F9FAFB;
  border: 1px solid #E5E7EB;
  display: flex;
  align-items: center;
  justify-content: center;
}
.wl-sm-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.wl-sm-thumb-ph {
  color: #D1D5DB;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

/* Nome + match hint */
.wl-sm-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.wl-sm-name {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}
/* Badge subtil que mostra a categoria/subcategoria quando o match não foi pelo nome */
.wl-sm-match-hint {
  font-size: 11.5px;
  color: #9CA3AF;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.2;
}

/* Seta */
.wl-sm-arrow {
  flex-shrink: 0;
  color: #D1D5DB;
  transition: color .1s, transform .1s;
}
.wl-sm-item:hover .wl-sm-arrow,
.wl-sm-item.wl-sm-active .wl-sm-arrow {
  color: #0019ff;
  transform: translateX(3px);
}

/* ── Estados ── */
.wl-sm-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 36px 20px;
  gap: 10px;
  min-height: 140px;
  text-align: center;
}
.wl-sm-state-icon { font-size: 30px; color: #D1D5DB; line-height: 1; }
.wl-sm-state-txt  { font-size: 14px; color: #9CA3AF; max-width: 280px; line-height: 1.55; }
.wl-sm-state-sub  { font-size: 12.5px; color: #C4C9D4; }
.wl-sm-spinner {
  width: 24px; height: 24px;
  border: 2.5px solid #E5E7EB;
  border-top-color: #0019ff;
  border-radius: 50%;
  animation: wlSmSpin .7s linear infinite;
}
@keyframes wlSmSpin { to { transform: rotate(360deg); } }

/* ── Footer de dicas ── */
.wl-sm-footer {
  padding: 7px 16px;
  border-top: 1px solid #F3F4F6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
}
.wl-sm-hints { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.wl-sm-hint  { display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; color: #9CA3AF; }
.wl-sm-kbd {
  display: inline-block;
  background: #F3F4F6;
  border: 1px solid #E5E7EB;
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 11px;
  color: #6B7280;
  font-family: monospace;
}
.wl-sm-count { font-size: 12px; color: #C4C9D4; }

/* ── Toggle ── */
.wl-sm-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: inherit;
  text-decoration: none;
  background: transparent;
  border: none;
  padding: 0;
  line-height: 1;
  transition: opacity .15s;
}
.wl-sm-toggle:hover { opacity: .7; }

/* ── Responsivo ── */
@media (max-width: 640px) {
  .wl-sm-modal .modal-dialog {
    max-width: 100%;
    width: calc(100% - 16px);
    margin: 5vh auto 0;
  }
  .wl-sm-modal .modal-content { border-radius: 14px; }
  .wl-sm-results { max-height: 52vh; }
  .wl-sm-hints { display: none; }
}
`;

/* ─────────────────────────────────────────
   MATCH HINT
   Mostra a razão do match quando não foi
   pelo nome (ex.: "Categoria: LED Strip")
   — invisível se o match foi pelo nome.
───────────────────────────────────────── */
function getMatchHint(product, query) {
  const q = accentFold(query);
  if (!q) return null;

  // Se o nome já bate, não precisamos de hint
  if (product?.wl_name && accentFold(String(product.wl_name)).includes(q)) return null;

  // SKU
  if (product?.wl_sku && accentFold(String(product.wl_sku)).includes(q))
    return `SKU: ${product.wl_sku}`;
  if (product?.wl_ref && accentFold(String(product.wl_ref)).includes(q))
    return `Ref: ${product.wl_ref}`;

  // Categoria principal
  const cat = product?.wl_category;
  if (cat?.wl_name && accentFold(cat.wl_name).includes(q))
    return `Categoria: ${cat.wl_name}`;

  // Categorias secundárias
  const cats = Array.isArray(product?.wl_categories) ? product.wl_categories : [];
  for (const c of cats) {
    if (c?.wl_name && accentFold(c.wl_name).includes(q))
      return `Categoria: ${c.wl_name}`;
  }

  // Subcategorias
  const subs = Array.isArray(product?.wl_subcategories) ? product.wl_subcategories : [];
  for (const s of subs) {
    if (s?.wl_name && accentFold(s.wl_name).includes(q))
      return `Subcategoria: ${s.wl_name}`;
  }

  // Descrição / specs / tags — hint genérico
  return "Corresponde à descrição";
}

/* ─────────────────────────────────────────
   COMPONENTE PRINCIPAL
───────────────────────────────────────── */
export default function SearchModal({
  open: openProp,
  onClose: onCloseProp,
  children,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = openProp !== undefined;
  const isOpen = isControlled ? openProp : internalOpen;
  const handleClose = useCallback(
    () => (isControlled ? onCloseProp?.() : setInternalOpen(false)),
    [isControlled, onCloseProp]
  );

  const [query, setQuery]               = useState("");
  const [products, setProducts]         = useState([]);
  const [loadingProds, setLoadingProds] = useState(false);
  const [activeIdx, setActiveIdx]       = useState(-1);

  const inputRef = useRef(null);
  const listRef  = useRef(null);

  /* Carrega produtos ao abrir */
  useEffect(() => {
    if (!isOpen) return;
    setQuery("");
    setActiveIdx(-1);

    const cached = readProductsFromCache();
    if (cached) { setProducts(cached); return; }

    setLoadingProds(true);
    fetchProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoadingProds(false));
  }, [isOpen]);

  /* Foca o input ao abrir */
  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [isOpen]);

  /* Suggestions filtradas */
  const suggestions =
    query.trim().length >= 1
      ? products.filter((p) => matchProduct(p, query)).slice(0, MAX_SUGGESTIONS)
      : [];

  /* Reset cursor quando query muda */
  useEffect(() => setActiveIdx(-1), [query]);

  /* Fechar com Escape */
  useEffect(() => {
    if (!isOpen) return;
    const fn = (e) => { if (e.key === "Escape") handleClose(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [isOpen, handleClose]);

  /* Navegação teclado */
  const onKeyDown = (e) => {
    if (!suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      const prod = suggestions[activeIdx];
      if (prod?._id) {
        handleClose();
        window.location.href = `/single-shop?product=${encodeURIComponent(prod._id)}`;
      }
    }
  };

  /* Scroll automático do item activo */
  useEffect(() => {
    if (activeIdx < 0 || !listRef.current) return;
    const items = listRef.current.querySelectorAll(".wl-sm-item");
    items[activeIdx]?.scrollIntoView({ block: "nearest" });
  }, [activeIdx]);

  /* ── Render do painel de resultados ── */
  const renderPanel = () => {
    if (loadingProds) {
      return (
        <div className="wl-sm-state">
          <div className="wl-sm-spinner" />
          <span className="wl-sm-state-txt">A carregar produtos…</span>
        </div>
      );
    }

    if (!query.trim()) {
      return <div />;
    }

    if (!suggestions.length) {
      return (
        <div className="wl-sm-state">
          <div className="wl-sm-state-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              <line x1="8" y1="8" x2="14" y2="14"/><line x1="14" y1="8" x2="8" y2="14"/>
            </svg>
          </div>
          <span className="wl-sm-state-txt">
            Nenhum produto encontrado para <strong>"{query}"</strong>
          </span>
          <span className="wl-sm-state-sub">Tente outros termos ou verifique a ortografia</span>
        </div>
      );
    }

    return (
      <div className="wl-sm-results" ref={listRef} role="listbox" aria-label="Sugestões de produtos">
        {suggestions.map((prod, idx) => {
          const id   = prod?._id;
          const name = prod?.wl_name || "Produto";
          const img  = normalizeImg(prod?.wl_images?.[0] || "");
          const href = `/single-shop?product=${encodeURIComponent(id || "")}`;
          const hint = getMatchHint(prod, query);

          return (
            <Link
              key={id}
              href={href}
              className={`wl-sm-item${idx === activeIdx ? " wl-sm-active" : ""}`}
              role="option"
              aria-selected={idx === activeIdx}
              onClick={handleClose}
              onMouseEnter={() => setActiveIdx(idx)}
            >
              {/* Thumbnail */}
              <div className="wl-sm-thumb">
                {img ? (
                  <img src={img} alt={name} loading="lazy" />
                ) : (
                  <div className="wl-sm-thumb-ph">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2"/>
                      <circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                  </div>
                )}
              </div>

              {/* Info: nome + hint subtil */}
              <div className="wl-sm-info">
                <span className="wl-sm-name">{name}</span>
                {hint && (
                  <span className="wl-sm-match-hint">{hint}</span>
                )}
              </div>

              {/* Seta */}
              <svg className="wl-sm-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <style>{STYLES}</style>

      <a
        className="wl-sm-toggle"
        href="#search"
        role="button"
        aria-label="Abrir pesquisa de produtos"
        onClick={(e) => {
          e.preventDefault();
          setInternalOpen(true);
        }}
      >
        {children ?? (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
        )}
      </a>

      <Modal
        show={isOpen}
        onHide={handleClose}
        centered={false}
        dialogClassName="wl-sm-modal"
        backdropClassName="wl-sm-backdrop"
        animation={false}
        scrollable={false}
        aria-label="Pesquisa de produtos Waveled"
      >
        <Modal.Body style={{ padding: 0 }}>

          {/* ── Barra de pesquisa ── */}
          <div className="wl-sm-bar" role="search">
            <span className="wl-sm-icon" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>

            <input
              ref={inputRef}
              className="wl-sm-input"
              type="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="Pesquisar produtos…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              aria-autocomplete="list"
              aria-haspopup="listbox"
            />

            {query && (
              <button
                className="wl-sm-clear"
                type="button"
                onClick={() => { setQuery(""); inputRef.current?.focus(); }}
                aria-label="Limpar pesquisa"
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
                Limpar
              </button>
            )}

            <button
              className="wl-sm-close-btn"
              type="button"
              onClick={handleClose}
              aria-label="Fechar pesquisa"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* ── Resultados / estados ── */}
          {renderPanel()}

        </Modal.Body>
      </Modal>
    </>
  );
}
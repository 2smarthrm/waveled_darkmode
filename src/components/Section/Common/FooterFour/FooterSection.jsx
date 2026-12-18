"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react"; 
import PhoneInput from "../PhoneInput/PhoneInput";

const isBrowser = typeof window !== "undefined";
const protocol =
  isBrowser && window.location.protocol === "https:" ? "https" : "http";
const API_BASE =
  protocol === "https"
    ? "https://waveserver.waveled.com"
    : "https://waveserver.waveled.com";

const LOGO_URL =
  "https://ik.imagekit.io/fsobpyaa5i/Waveled_logo-02%20(1)%20(4).png";
const LOGO_URL_LIGHT =
  "https://ik.imagekit.io/fsobpyaa5i/Waveled_logo-03%20(1).png";

/* ─── helpers ─────────────────────────────────────────────────────────── */
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const PHONE_DIGITS_MIN = 9;
const PHONE_DIGITS_MAX = 15;
const countDigits = (s) => (s.match(/\d/g) ?? []).length;

const toArray = (raw) =>
  Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.data)
    ? raw.data
    : Array.isArray(raw?.items)
    ? raw.items
    : [];

async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function getUtmFromUrl() {
  if (typeof window === "undefined") return null;
  const p = new URLSearchParams(window.location.search);
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  const out = {};
  let has = false;
  keys.forEach((k) => {
    const v = p.get(k);
    if (v) { out[k] = v; has = true; }
  });
  return has ? out : null;
}

/* ─── estados iniciais ───────────────────────────────────────────────── */
const ctaInitial = {
  nome: "",
  email: "",
  telefone: "",
  mensagem: "",
  setor: "",
  _hp: "",
};

/* ─── setores de atuação ─────────────────────────────────────────────── */
const SETORES = [
  { value: "retalho",     label: "Retalho" },
  { value: "hotelaria",   label: "Hotelaria" },
  { value: "restauracao", label: "Restauração" },
  { value: "saude",       label: "Saúde" },
  { value: "educacao",    label: "Educação" },
  { value: "desporto",    label: "Desporto" },
  { value: "eventos",     label: "Eventos" },
  { value: "industria",   label: "Indústria" },
  { value: "servicos",    label: "Serviços" },
  { value: "corporativo", label: "Corporativo" },
  { value: "outro",       label: "Outro" },
];

/* ─── parse de erros de campo vindos do servidor ─────────────────────── */
const toFieldErrors = (json) => {
  const fieldErrors = {};
  if (Array.isArray(json?.errors)) {
    json.errors.forEach((i) => {
      const field = i?.param || i?.path?.[0] || i?.field || "";
      if (field) fieldErrors[field] = i?.msg || i?.message || "Campo inválido !";
    });
  }
  if (Array.isArray(json?.issues)) {
    json.issues.forEach((i) => {
      const path = i?.path;
      const field = (Array.isArray(path) && path[path.length - 1]) || i?.param || i?.field || "";
      if (field) fieldErrors[field] = i?.message || i?.msg || "Campo inválido !";
    });
  }
  if (Array.isArray(json?.details)) {
    json.details.forEach((i) => {
      const path = i?.path;
      const field = (Array.isArray(path) && path[path.length - 1]) || i?.context?.key || i?.param || "";
      if (field) fieldErrors[field] = i?.message || "Campo inválido !";
    });
  }
  return fieldErrors;
};

/* ─── palavras animadas ──────────────────────────────────────────────── */
const WORDS = [
  { label: "loja",        artDef: "a",  artIndef: "uma" },
  { label: "hotel",       artDef: "o",  artIndef: "um"  },
  { label: "clínica",     artDef: "a",  artIndef: "uma" },
  { label: "escola",      artDef: "a",  artIndef: "uma" },
  { label: "agência",     artDef: "a",  artIndef: "uma" },
  { label: "empresa",     artDef: "a",  artIndef: "uma" },
  { label: "marca",       artDef: "a",  artIndef: "uma" },
  { label: "farmácia",    artDef: "a",  artIndef: "uma" },
  { label: "ginásio",     artDef: "o",  artIndef: "um"  },
  { label: "restaurante", artDef: "o",  artIndef: "um"  },
  { label: "espaço",      artDef: "o",  artIndef: "um"  },
  { label: "stand",       artDef: "o",  artIndef: "um"  },
  { label: "evento",      artDef: "o",  artIndef: "um"  },
  { label: "superfície",  artDef: "a",  artIndef: "uma" },
  { label: "fachada",     artDef: "a",  artIndef: "uma" },
  { label: "vitrine",     artDef: "a",  artIndef: "uma" },
];

/* capitaliza a primeira letra mantendo o resto intacto */
const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : str;

function useWordCycle(words, interval = 2800, fadeDuration = 500) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % words.length);
        setVisible(true);
      }, fadeDuration);
    }, interval);
    return () => clearInterval(timer);
  }, [words, interval, fadeDuration]);
  return { entry: words[index], visible };
}

const wordStyle = (visible) => ({
  display: "inline-block",
  opacity: visible ? 1 : 0,
  transform: visible ? "translateY(0)" : "translateY(8px)",
  transition: "opacity 0.5s ease, transform 0.5s ease",
  willChange: "opacity, transform",
});

export default function FooterFore() {
  const [areasList, setAreasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // ─── Newsletter state ──────────────────────────────────────────────
  const [nlEmail, setNlEmail] = useState("");
  const [nlState, setNlState] = useState({ status: "idle", msg: "" });
  const [nlSubmitting, setNlSubmitting] = useState(false);

  // ─── CTA form state ────────────────────────────────────────────────
  const [ctaForm, setCtaForm] = useState(ctaInitial);
  const [ctaErrors, setCtaErrors] = useState({});
  const [ctaSubmitting, setCtaSubmitting] = useState(false);
  const [ctaStatus, setCtaStatus] = useState("idle");
  const [ctaServerMsg, setCtaServerMsg] = useState("");
  const [meta, setMeta] = useState({ utm: null, page: "" });
  const [variant, setVariant] = useState(0);

  useEffect(() => { setVariant(Math.floor(Math.random() * 3)); }, []);

  const { entry, visible } = useWordCycle(WORDS);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMeta({ utm: getUtmFromUrl(), page: window.location.pathname || "" });
    }
  }, []);

  useEffect(() => {
    let abort = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        const raw = await fetchJson(`${API_BASE}/api/cms/application-areas`);
        if (abort) return;
        const items = toArray(raw);
        const list = (items || [])
          .map((a) => {
            const id = a?._id || a?.wl_slug || String(a?.wl_name || "");
            const name = a?.wl_solution_title || a?.wl_title || a?.wl_name || "Área";
            return { id, name, slug: a?.wl_slug || id };
          })
          .filter((x) => x.id && x.name)
          .sort((a, b) => a.name.localeCompare(b.name, "pt"))
          .slice(0, 5);
        if (!abort) setAreasList(list);
      } catch (e) {
        if (!abort) setErr(e?.message || "Erro ao carregar áreas de aplicação.");
      } finally {
        if (!abort) setLoading(false);
      }
    })();
    return () => { abort = true; };
  }, []);

  const footerStyle = useMemo(() => ({ backgroundColor: "#ffffff", color: "#111111", borderTop: "1px solid #eaeaea" }), []);
  const textStyle   = useMemo(() => ({ color: "#111111" }), []);
  const mutedStyle  = useMemo(() => ({ color: "#333333" }), []);
  const linkStyle   = useMemo(() => ({ color: "#111111" }), []);

  /* ── newsletter ─────────────────────────────────────────────────── */
  async function handleNewsletterSubmit(e) {
    e.preventDefault();
    const v = nlEmail.trim();
    if (!EMAIL_RX.test(v)) { setNlState({ status: "error", msg: "Indique um email válido." }); return; }
    setNlSubmitting(true);
    setNlState({ status: "idle", msg: "" });
    try {
      const res = await fetch(`${API_BASE}/api/public/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ tipo: "newsletter", email: v, utm: meta.utm, page: meta.page }),
      });
      let json = null;
      try { json = await res.json(); } catch { json = null; }
      if (!res.ok) { setNlState({ status: "error", msg: json?.error || json?.message || "Erro ao subscrever. Tente novamente." }); return; }
      setNlState({ status: "success", msg: "Subscrição registada com sucesso!" });
      setNlEmail("");
      setTimeout(() => setNlState({ status: "idle", msg: "" }), 5000);
    } catch {
      setNlState({ status: "error", msg: "Problema de ligação. Tente novamente." });
    } finally {
      setNlSubmitting(false);
    }
  }

  /* ── formulário CTA ─────────────────────────────────────────────── */
  const onCtaChange = (e) => {
    const { name, value } = e.target;
    setCtaForm((f) => ({ ...f, [name]: value }));
    if (ctaErrors[name]) setCtaErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateCta = () => {
    const e = {};
    if (!ctaForm.nome.trim()) e.nome = "Indique o seu nome.";
    if (!ctaForm.email.trim()) { e.email = "Indique o seu email."; }
    else if (!EMAIL_RX.test(ctaForm.email.trim())) { e.email = "Email inválido."; }
    if (!ctaForm.telefone.trim()) {
      e.telefone = "Indique um contacto telefónico.";
    } else {
      const digits = countDigits(ctaForm.telefone);
      if (digits < PHONE_DIGITS_MIN || digits > PHONE_DIGITS_MAX)
        e.telefone = "Telefone inválido (9–15 dígitos).";
    }
    if (!ctaForm.setor) e.setor = "Selecione o setor de atuação.";
    setCtaErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildCtaPayload = () => ({
    _hp: ctaForm._hp || "",
    nome: ctaForm.nome.trim(),
    telefone: ctaForm.telefone.trim(),
    email: ctaForm.email.trim(),
    setor: ctaForm.setor,
    mensagem: ctaForm.mensagem.trim() || "(sem mensagem)",
    consent: true,
    utm: meta.utm,
    page: meta.page,
    fromFooter: true,
  });

  const onCtaSubmit = async (e) => {
    e.preventDefault();
    setCtaStatus("idle"); setCtaServerMsg("");
    if (!validateCta()) return;
    const payload = buildCtaPayload();
    setCtaSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/public/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      let json = null;
      try { json = await res.json(); } catch { json = null; }
      if (!res.ok) {
        if (res.status === 422) {
          const fieldErrors = toFieldErrors(json);
          if (Object.keys(fieldErrors).length) setCtaErrors(fieldErrors);
          setCtaStatus("error");
          setCtaServerMsg(json?.error || json?.message || "Validação falhou. Verifique os campos assinalados.");
        } else if (res.status === 401 || res.status === 403) {
          setCtaStatus("error"); setCtaServerMsg("Não autorizado.");
        } else {
          setCtaStatus("error");
          setCtaServerMsg(json?.error || json?.message || "Falha no envio. Tente novamente.");
        }
        return;
      }
      setCtaStatus("success");
      setCtaServerMsg(json?.message || "Pedido recebido com sucesso.");
      setCtaForm(ctaInitial); setCtaErrors({});
      setTimeout(() => { setCtaStatus("idle"); setCtaServerMsg(""); }, 4000);
    } catch {
      setCtaStatus("error");
      setCtaServerMsg("Ocorreu um problema ao enviar. Verifique a sua ligação e tente novamente.");
    } finally {
      setCtaSubmitting(false);
    }
  };

  /* ── slot animado ──────────────────────────────────────────────── */
  const Slot = (
    <span className="rainbow-run rainbow-text" style={wordStyle(visible)}>
      {capitalize(entry.label)}
    </span>
  );

  /*
   * ── títulos CTA ────────────────────────────────────────────────
   *
   * Alterações feitas:
   *  1. capitalize(entry.label) → primeira letra da palavra em maiúscula
   *  2. <br /> após o Slot → o texto seguinte vai para a próxima linha
   */
  const renderCtaTitle = () => {
    const { artDef } = entry;
    const possDef   = artDef === "a" ? "A sua" : "O seu";
    const possDef_l = artDef === "a" ? "a sua" : "o seu";

    if (variant === 1)
      return (
        <h2 className="wl-cta-title">
          {possDef} {Slot}
          <br />
          merece maior visibilidade?
        </h2>
      );

    if (variant === 2)
      return (
        <h2 className="wl-cta-title">
          Pretende valorizar {possDef_l} {Slot}
          <br />
          com soluções LED?
        </h2>
      );

    return (
      <h2 className="wl-cta-title">
        {possDef} {Slot}
        <br />
        precisa de mais impacto visual?
      </h2>
    );
  };

  /* ── render ────────────────────────────────────────────────────── */
  return (
    <>
      {/* ── PRÉ-FOOTER CTA ──────────────────────────────────────── */}
      <section className="wl-prefooter-cta" aria-label="Chamada para contacto">
        <div className="wl-cta-bg"><span></span><em></em></div>
        <div className="container">
          <div className="wl-cta-inner">
            <div className="wl-cta-left">
              {renderCtaTitle()}
              <p className="wl-cta-sub">A Waveled dispõe das soluções adequadas às suas necessidades.</p>
            </div>

            <div className="wl-cta-right">
              {ctaStatus === "success" && (
                <div className="alert alert-success mb-3" role="alert" aria-live="polite">
                  {ctaServerMsg || "Obrigado. Recebemos a sua mensagem e entraremos em contacto brevemente."}
                </div>
              )}
              {ctaStatus === "error" && !Object.keys(ctaErrors).length && (
                <div className="alert alert-danger mb-3" role="alert" aria-live="polite">
                  {ctaServerMsg || "Ocorreu um problema no envio. Por favor, tente novamente."}
                </div>
              )}

              <form className="wl-footer-form" onSubmit={onCtaSubmit} noValidate>
                {/* honeypot */}
                <input
                  type="text" name="_hp" value={ctaForm._hp} onChange={onCtaChange}
                  style={{ position: "absolute", left: "-10000px", opacity: 0, height: 0, width: 0 }}
                  tabIndex={-1} aria-hidden="true" autoComplete="off"
                />

                {/* Nome + Email */}
                <div className="d-flex gap-2">
                  <div style={{ flex: 1 }}>
                    <input
                      type="text" name="nome"
                      className={`form-control${ctaErrors.nome ? " is-invalid" : ""}`}
                      placeholder="Nome" value={ctaForm.nome} onChange={onCtaChange}
                      aria-invalid={!!ctaErrors.nome} required
                    />
                    {ctaErrors.nome && <small className="text-danger d-block mt-1">{ctaErrors.nome}</small>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <input
                      type="email" name="email"
                      className={`form-control${ctaErrors.email ? " is-invalid" : ""}`}
                      placeholder="Email" value={ctaForm.email} onChange={onCtaChange}
                      aria-invalid={!!ctaErrors.email} required
                    />
                    {ctaErrors.email && <small className="text-danger d-block mt-1">{ctaErrors.email}</small>}
                  </div>
                </div>

                {/* Telefone + Setor */}
                <div className="d-flex gap-2 mt-2">
                  <div style={{ flex: 1 }}>
                    <PhoneInput
                      value={ctaForm.telefone}
                      onChange={(val) => {
                        setCtaForm((f) => ({ ...f, telefone: val }));
                        if (ctaErrors.telefone) setCtaErrors((p) => ({ ...p, telefone: "" }));
                      }}
                      error={ctaErrors.telefone}
                      placeholder="9xx xxx xxx"
                      className="form-control"
                    />
                    {ctaErrors.telefone && <small className="text-danger d-block mt-1">{ctaErrors.telefone}</small>}
                  </div>

                  <div style={{ flex: 1 }}>
                    <select
                      name="setor"
                      className={`form-control form-select${ctaErrors.setor ? " is-invalid" : ""}`}
                      value={ctaForm.setor}
                      onChange={onCtaChange}
                      aria-invalid={!!ctaErrors.setor}
                      required
                    >
                      <option value="" disabled>Setor de atuação</option>
                      {SETORES.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                    {ctaErrors.setor && <small className="text-danger d-block mt-1">{ctaErrors.setor}</small>}
                  </div>
                </div>

                {/* Mensagem */}
                <textarea
                  name="mensagem" className="mt-2 form-control"
                  placeholder="Mensagem (opcional)" value={ctaForm.mensagem}
                  onChange={onCtaChange} rows={3}
                />

                <button
                  type="submit" className="mt-2 tekup-default-btn"
                  disabled={ctaSubmitting} aria-busy={ctaSubmitting}
                >
                  {ctaSubmitting ? "A enviar…" : "Entrar em contacto"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER PRINCIPAL ──────────────────────────────────── */}
      <footer className="tekup-footer-section" style={footerStyle}>
        <div className="container">
          <div className="tekup-footer-top tekup-section-padding">
            <div className="row">
              {/* Bloco 1  logótipo + descrição + newsletter */}
              <div className="col-xl-3 col-lg-12">
                <div className="tekup-footer-textarea">
                  <Link href="/">
                    <img className="dark-logo"  src={LOGO_URL}       alt="Waveled" style={{ maxHeight: "65px", width: "auto" }} />
                    <img className="light-logo" src={LOGO_URL_LIGHT} alt="Waveled" style={{ maxHeight: "65px", width: "auto" }} />
                  </Link>
                  <p style={{ ...mutedStyle, marginTop: "14px" }}>
                    Waveled é uma empresa inovadora especializada em soluções
                    display led, unindo eficiência, qualidade e design moderno.
                  </p>
                  <form onSubmit={handleNewsletterSubmit} className="wl-newsletter" noValidate>
                    <div className="wl-newsletter-row">
                      <input
                        className="wl-newsletter-input"
                        type="email"
                        placeholder="Subscreva com o seu email"
                        value={nlEmail}
                        onChange={(e) => { setNlEmail(e.target.value); if (nlState.status !== "idle") setNlState({ status: "idle", msg: "" }); }}
                        disabled={nlSubmitting}
                        aria-label="Email para newsletter"
                      />
                      <button className="wl-newsletter-btn" type="submit" disabled={nlSubmitting}>
                        {nlSubmitting ? "…" : "Subscrever"}
                      </button>
                    </div>
                    {nlState.status !== "idle" && (
                      <div className="wl-newsletter-msg" style={{ color: nlState.status === "success" ? "#16a34a" : "#dc2626" }}>
                        {nlState.msg}
                      </div>
                    )}
                  </form>
                </div>
              </div>

              {/* Bloco 2  Empresa */}
              <div className="col-xl-2 offset-xl-1 col-md-3">
                <div className="tekup-footer-menu">
                  <div className="tekup-footer-title"><h5 style={textStyle}>Empresa</h5></div>
                  <ul>
                    <li><Link href="/about-us"   style={linkStyle}>Sobre Nós</Link></li>
                    <li><Link href="/service"     style={linkStyle}>Serviços</Link></li>
                    <li><Link href="/contact-us"  style={linkStyle}>Contatos</Link></li>
                  </ul>
                </div>
              </div>

              {/* Bloco 3  Soluções */}
              <div className="col-xl-3 col-md-4">
                <div className="tekup-footer-menu extar-margin">
                  <div className="tekup-footer-title"><h5 style={textStyle}>Soluções</h5></div>
                  {loading ? (
                    <ul><li><span style={mutedStyle}>A carregar…</span></li></ul>
                  ) : err ? (
                    <ul>
                      <li><span style={{ color: "#dc2626" }}>{err}</span></li>
                      <li><Link href="/shop" style={linkStyle}>Ver soluções</Link></li>
                    </ul>
                  ) : areasList.length === 0 ? (
                    <ul>
                      <li><span style={mutedStyle}>Sem áreas de aplicação.</span></li>
                      <li><Link href="/shop" style={linkStyle}>Ver soluções</Link></li>
                    </ul>
                  ) : (
                    <ul>
                      {areasList.map((a) => (
                        <li key={a.id}>
                          <Link href={`/solution?area=${encodeURIComponent(a.id)}`} style={linkStyle}>{a.name}</Link>
                        </li>
                      ))}
                      <li style={{ marginTop: "10px" }}>
                        <Link href="/solution?area=695b880b926032a07bbefef7" style={{ ...linkStyle, fontWeight: 500 }}>
                          Ver mais soluções
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
              </div>

              {/* Bloco 4  Contactos */}
              <div className="col-xl-3 col-md-4">
                <div className="tekup-footer-menu extar-margin">
                  <div className="tekup-footer-title"><h5 style={textStyle}>Contactos</h5></div>
                  <ul>
                    <li>
                      <div className="icon" />
                      <span style={mutedStyle}>Rua Fernando Farinha nº 2A e 2B Braço de Prata 1950-448 Lisboa</span>
                    </li>
                    <li>
                      <div className="icon" />
                      <span style={mutedStyle}>Email: <a href="mailto:sales@waveled.com" style={linkStyle}>sales@waveled.com</a></span>
                    </li>
                    <li>
                      <div className="icon" />
                      <span style={mutedStyle}>Tel: +351 210 353 555</span><br />
                      <span style={{ marginLeft: "25px", ...mutedStyle }}>+351 212 456 082</span><br />
                      <small style={{ fontSize: "12px", color: "#2563eb" }}>(Chamada para a Rede Fixa Nacional)</small>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Rodapé inferior */}
          <div className="tekup-footer-bottom" style={{ borderTop: "1px solid #eaeaea" }}>
            <div className="row">
              <div className="col-md-6">
                <div className="tekup-copywright right">
                  <p style={{ ...mutedStyle, margin: 0 }}>©{new Date().getFullYear()} Waveled , All rights reserved.</p>
                </div>
              </div>
              <div className="col-md-6">
                <div className="tekup-footer-menu style-two right mb-0">
                  <ul>
                    <li><Link href="/privacy_and_policy"    style={linkStyle}>Políticas de Privacidade</Link></li>
                    <li><Link href="/terms_and_conditions"  style={linkStyle}>Termos & Condições</Link></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
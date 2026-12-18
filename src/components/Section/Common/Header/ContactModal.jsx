 "use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { Modal } from "react-bootstrap";
import PhoneInput from "../PhoneInput/PhoneInput";

/* ─────────────────────────────────────────
   CONFIG
───────────────────────────────────────── */
const isBrowser = typeof window !== "undefined";
const protocol = isBrowser && window.location.protocol === "https:" ? "https" : "http";
const BaseUrl = protocol === "https" ? "https://waveserver.waveled.com" : "https://waveserver.waveled.com";

const WL_LOGO = "https://ik.imagekit.io/fsobpyaa5i/Waveled_logo-02%20(1)%20(4).png?updatedAt=1762860348103";
const SIDE_IMG = "https://ik.imagekit.io/6qxodon9t/Gemini_Generated_Image_fowyvafowyvafowy_upscayl_2x_high-fidelity-4x.png";
const WHATSAPP_NUMBER = "351210353555";

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const PHONE_DIGITS_MIN = 9;
const PHONE_DIGITS_MAX = 15;
const countDigits = (s) => (s.match(/\d/g) ?? []).length;

const initialState = {
  nome: "",
  telefone: "",
  email: "",
  tipo: "info",
  mensagem: "",
  solucao: "",
  datas: "",
  local: "",
  dimensoes: "",
  orcamentoPrevisto: "",
  precisaMontagem: "sim",
  consent: false,
  _hp: "",
};

function getUtm() {
  if (typeof window === "undefined") return null;
  const p = new URLSearchParams(window.location.search);
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  const out = {};
  let has = false;
  keys.forEach((k) => { const v = p.get(k); if (v) { out[k] = v; has = true; } });
  return has ? out : null;
}

async function registerNewsletter(email) {
  try {
    await fetch(`${BaseUrl}/api/public/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ tipo: "newsletter", email, page: typeof window !== "undefined" ? window.location.pathname : "" }),
    });
  } catch { /* fire-and-forget */ }
}

/* ─────────────────────────────────────────
   STYLES (scoped  idênticos ao original)
───────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Afacad:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');

  /* ── Overrides Bootstrap Modal para manter o design original ── */
  .cm-bs-modal .modal-dialog {
    max-width: 1100px;
    width: calc(100% - 32px);
    margin: 16px auto;
  }
  .cm-bs-modal .modal-content {
    font-family: 'Afacad', sans-serif;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 32px 80px rgba(0,0,0,0.22), 0 4px 16px rgba(0,0,0,0.10);
    border: none;
    overflow: hidden;
    animation: cmSlideUp .28s cubic-bezier(0.34,1.46,0.64,1) both;
  }
  .cm-bs-modal .modal-body {
    padding: 0;
  }
  /* Remove padding/border do header padrão Bootstrap */
  .cm-bs-modal .modal-header {
    display: none;
  }

  /* Backdrop: mesmo estilo do original */
  .cm-bs-modal .modal-backdrop,
  .modal-backdrop.cm-bs-backdrop {
    background: rgba(0,0,0,0.1) !important;
    backdrop-filter: blur(6px);
  }
  /* Sobrescrever opacity do Bootstrap */
  .cm-bs-backdrop.show { opacity: 1 !important; }

  @keyframes cmFadeIn { from { opacity:0 } to { opacity:1 } }
  @keyframes cmSlideUp {
    from { opacity:0; transform:translateY(28px) scale(.97) }
    to   { opacity:1; transform:translateY(0)    scale(1) }
  }

  /* ── Header ── */
  .cm-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 28px 16px;
    border-bottom: 1.5px solid #E5E7EB;
    flex-shrink: 0;
  }
  .cm-logo { height: 28px; object-fit: contain; }
  .cm-close-btn {
    background: transparent; border: none; cursor: pointer;
    color: #000000; font-size: 40px; line-height:1; padding: 4px 6px;
    border-radius: 6px; transition: color .15s, background .15s;
  }
  .cm-close-btn:hover { color: #111827; background: #F3F4F6; }

  /* ── Body layout ── */
  .cm-body {
    display: grid;
    grid-template-columns: 1fr 380px;
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  /* ── Left: form pane ── */
  .cm-form-pane {
    padding: 32px 40px 32px;
    overflow-y: auto;
    max-height: calc(92vh - 70px);
    scrollbar-width: thin;
    scrollbar-color: #E5E7EB transparent;
  }
  .cm-form-pane::-webkit-scrollbar { width: 5px; }
  .cm-form-pane::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 3px; }

  .cm-pane-title {
    font-size: 22px; font-weight: 700; color: #111827;
    margin: 0 0 4px; text-align:left;
  }
  .cm-pane-sub {
    font-size: 14px; color: #6B7280; margin: 0 0 22px; line-height: 1.55;
    text-align:left;
  }

  /* ── Type toggle ── */
  .cm-type-toggle {
    display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 22px;
  }
  .cm-type-btn {
    padding: 11px 14px; background: #fff; border: 1.5px solid #E5E7EB;
    border-radius: 8px; color: #6B7280;
    font-family: 'Afacad', sans-serif; font-size: 14px; font-weight: 500;
    cursor: pointer; text-align: center; transition: all .16s;
  }
  .cm-type-btn.active {
    background: #EFF6FF; border-color: #0019ff; color: #0019ff; font-weight: 700;
  }

  /* ── Form grid ── */
  .cm-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .cm-field { margin-bottom: 14px; }
  .cm-label {
    display: block; font-size: 16px; font-weight: 600;
    margin-bottom: 5px; letter-spacing: .2px;
  }
  .cm-req { color: #EF4444; margin-left: 2px; }

  .cm-input, .cm-select, .cm-textarea {
    width: 100%; background: #fff; border: 1.5px solid #E5E7EB;
    border-radius: 8px; color: #111827;
    font-family: 'Afacad', sans-serif; font-size: 17px;
    padding: 10px 13px; outline: none;
    transition: border-color .16s, box-shadow .16s;
  }
  .cm-input:focus, .cm-select:focus, .cm-textarea:focus {
    border-color: #0019ff; box-shadow: 0 0 0 3px rgba(0,25,255,.09);
  }
  .cm-input.err, .cm-select.err, .cm-textarea.err { border-color: #EF4444; }
  .cm-textarea { resize: vertical; min-height: 100px; }
  .cm-select { cursor: pointer; }
  .cm-err-msg { color: #EF4444; font-size: 11.5px; margin-top: 4px; }

  /* ── Radio group ── */
  .cm-radio-group { display: flex; gap: 18px; }
  .cm-radio-label { display: inline-flex; align-items: center; gap: 7px; font-size: 14px; cursor: pointer; }
  .cm-radio-label input[type=radio] { accent-color: #0019ff; width: 15px; height: 15px; }

  .cm-field { text-align:left; }

  /* ── Section separator ── */
  .cm-section {
    font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;
    color: #9CA3AF; margin: 18px 0 12px;
    display: flex; align-items: center; gap: 8px;
  }
  .cm-section::after { content:''; flex:1; height:1px; background:#E5E7EB; }

  /* ── Consent checkbox ── */
  .cm-consent-row {
    display: flex; align-items: flex-start; gap: 9px; margin-bottom: 6px;
  }
  .cm-consent-row input[type=checkbox] {
    appearance: none; width: 16px; min-width: 16px;
    border: 1.5px solid #96a7c0 !important; border-radius: 4px;
    background: #fff; cursor: pointer; position: relative;
    flex-shrink: 0; margin-top: 2px; transition: all .15s;
    max-height:20px !important; padding:0px !important;
  }
  .cm-consent-row input[type=checkbox]:checked {
    background: #0019ff; border-color: #0019ff;
  }
  .cm-consent-row input[type=checkbox]:checked::after {
    content: ''; position: absolute; inset: 2px;
    background: url("data:image/svg+xml,%3Csvg viewBox='0 0 10 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 4L3.5 6.5L9 1' stroke='white' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/contain no-repeat;
  }
  .cm-consent-text { font-size: 12.5px; color: #6B7280; line-height: 1.6; }
  .cm-consent-text a { color: #0019ff; text-decoration: underline; }

  /* ── Action buttons ── */
  .cm-actions { display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
  .cm-btn-primary { transition: all .18s; }
  .cm-btn-primary:disabled { opacity:.5; cursor:not-allowed; }
  .cm-btn-primary:not(:disabled):hover {
    background: #1447C0; transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(0,25,255,.30);
  }

  .cm-btn-whatsapp svg,
  .cm-btn-primary.tekup-default-btn svg { margin-right:10px !important; }

  .cm-btn-whatsapp {
    background: #25D366; border: none; border-radius: 9px; color: #fff;
  }
  .cm-btn-whatsapp:disabled { opacity:.5; cursor:not-allowed; }
  .cm-btn-whatsapp:not(:disabled):hover {
    background: #128C7E; transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(37,211,102,.35);
  }

  .cm-note { font-size: 11.5px; color: #9CA3AF; margin-top: 10px; line-height: 1.6; }

  /* ── Alerts ── */
  .cm-alert {
    border-radius: 8px; padding: 12px 15px;
    font-size: 13px; line-height: 1.6; margin-bottom: 16px;
  }
  .cm-alert.success { background: #F0FDF4; border: 1px solid #BBF7D0; color: #166534; }
  .cm-alert.error   { background: #FFF5F5; border: 1px solid #FED7D7; color: #c53030; }

  /* ── Loader overlay ── */
  .cm-loader-overlay {
    position: absolute; inset: 0; z-index: 10;
    background: rgba(255,255,255,0.82);
    backdrop-filter: blur(3px);
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    gap: 14px; border-radius: 16px;
  }
  .cm-spinner-ring {
    width: 38px; height: 38px;
    border: 3px solid #E5E7EB;
    border-top-color: #0019ff;
    border-radius: 50%;
    animation: cmSpin .75s linear infinite;
  }
  @keyframes cmSpin { to { transform: rotate(360deg); } }
  .cm-loader-text { font-size: 14px; color: #6B7280; font-family: 'Afacad', sans-serif; }

  /* ── Right: image pane ── */
  .cm-image-pane {
    position: relative; overflow: hidden;
    border-left: 1.5px solid #E5E7EB;
    flex-shrink: 0;
  }
  .cm-image-pane img {
    width: 100%; height: 100%;
    object-fit: cover; object-position: center;
    display: block; border-radius:0px;
  }
  .cm-image-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(0,25,255,0.18) 0%, rgba(0,0,0,0.55) 100%);
    display: flex; flex-direction: column;
    justify-content: flex-end; padding: 28px 22px;
  }
  .cm-image-badge {
    display: inline-flex; align-items: center; gap: 7px;
    background: rgba(255,255,255,0.14); backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 20px; padding: 6px 14px;
    font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.9);
    letter-spacing: .8px; text-transform: uppercase;
    margin-bottom: 12px; width: fit-content;
  }
  .cm-image-tagline {
    font-size: 19px; font-weight: 700; color: #fff;
    line-height: 1.35; margin-bottom: 8px;
  }
  .cm-image-sub {
    font-size: 12.5px; color: rgba(255,255,255,0.7); line-height: 1.6;
  }

  /* ── Success state ── */
  .cm-success-state {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    text-align: center; padding: 48px 32px;
    min-height: 300px;
  }
  .cm-success-icon {
    width: 64px; height: 64px; background: #EFF6FF;
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
    margin-bottom: 18px;
  }
  .cm-success-title { font-size: 20px; font-weight: 700; color: #111827; margin-bottom: 8px; }
  .cm-success-sub { font-size: 14px; color: #6B7280; max-width: 340px; line-height: 1.65; }

  /* ── Responsive ── */
  /* Tablet landscape: imagem mais estreita */
  @media (max-width: 960px) {
    .cm-bs-modal .modal-dialog { max-width: 98vw; }
    .cm-body { grid-template-columns: 1fr 280px; }
  }
  /* Tablet portrait: ocultar imagem, formulário full width */
  @media (max-width: 720px) {
    .cm-body { grid-template-columns: 1fr; }
    .cm-image-pane { display: none; }
    .cm-form-pane { padding: 24px 22px; max-height: calc(90vh - 70px); }
    .cm-row2 { grid-template-columns: 1fr; }
    .cm-actions { flex-direction: column; }
    .cm-btn-primary, .cm-btn-whatsapp { min-width: unset; width: 100%; }
    .cm-bs-modal .modal-dialog { margin: 8px; width: calc(100% - 16px); }
  }
  @media (max-width: 480px) {
    .cm-header { padding: 14px 18px; }
    .cm-pane-title { font-size: 19px; }
    .cm-form-pane { padding: 20px 16px; }
  }
`;

export default function ContactModal({
  open: openProp,
  onClose: onCloseProp,
  triggerButton,
  showWhatsapp = true,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = openProp !== undefined;
  const isOpen = isControlled ? openProp : internalOpen;
  const handleClose = isControlled ? onCloseProp : () => setInternalOpen(false);

  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("idle");
  const [serverMsg, setServerMsg] = useState("");
  const [meta, setMeta] = useState({ utm: null, page: "" });
  const formPaneRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMeta({ utm: getUtm(), page: window.location.pathname || "" });
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setForm(initialState);
      setErrors({});
      setStatus("idle");
      setServerMsg("");
    }
  }, [isOpen]);

  const showQuoteFields = form.tipo === "quote";

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const onPhoneChange = (val) => {
    setForm((f) => ({ ...f, telefone: val }));
    if (errors.telefone) setErrors((p) => ({ ...p, telefone: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.nome.trim())     e.nome = "Indique o seu nome.";
    if (!form.email.trim())    e.email = "Indique o seu endereço de email.";
    else if (!EMAIL_RX.test(form.email.trim())) e.email = "Endereço de email inválido.";
    if (!form.telefone.trim()) e.telefone = "Indique um contacto telefónico.";
    else {
      const d = countDigits(form.telefone);
      if (d < PHONE_DIGITS_MIN || d > PHONE_DIGITS_MAX) e.telefone = "Número de telefone inválido (9–15 dígitos).";
    }
    if (!form.mensagem.trim()) e.mensagem = "Por favor, descreva o que pretende.";
    if (!form.consent)         e.consent = "É necessário aceitar as condições para prosseguir.";
    if (showQuoteFields) {
      if (!form.solucao.trim())   e.solucao = "Selecione a solução pretendida.";
      if (!form.datas.trim())     e.datas = "Indique as datas ou período previsto.";
      if (!form.local.trim())     e.local = "Indique a cidade ou venue.";
      if (!form.dimensoes.trim()) e.dimensoes = "Indique as dimensões aproximadas.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildPayload = () => ({
    _hp: form._hp || "",
    tipo: form.tipo,
    nome: form.nome.trim(),
    telefone: form.telefone.trim(),
    email: form.email.trim(),
    solucao:           showQuoteFields ? form.solucao.trim()           : "outro",
    datas:             showQuoteFields ? form.datas.trim()             : "n/d",
    local:             showQuoteFields ? form.local.trim()             : "n/d",
    dimensoes:         showQuoteFields ? form.dimensoes.trim()         : "n/d",
    orcamentoPrevisto: showQuoteFields ? form.orcamentoPrevisto.trim() : "",
    precisaMontagem:   showQuoteFields ? form.precisaMontagem          : "nao",
    mensagem: form.mensagem.trim(),
    consent: true,
    utm: meta.utm,
    page: meta.page,
  });

  const toFieldErrors = (json) => {
    const fe = {};
    if (Array.isArray(json?.errors))  json.errors.forEach((i)  => { const f = i?.param||i?.path?.[0]||i?.field||""; if(f) fe[f]=i?.msg||i?.message||"Campo inválido"; });
    if (Array.isArray(json?.issues))  json.issues.forEach((i)  => { const f=(Array.isArray(i?.path)&&i?.path[i.path.length-1])||i?.param||i?.field||""; if(f) fe[f]=i?.message||i?.msg||"Campo inválido"; });
    if (Array.isArray(json?.details)) json.details.forEach((i) => { const f=(Array.isArray(i?.path)&&i?.path[i.path.length-1])||i?.context?.key||i?.param||""; if(f) fe[f]=i?.message||"Campo inválido"; });
    return fe;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("idle"); setServerMsg("");
    if (!validate()) return;
    const payload = buildPayload();
    setSubmitting(true);
    try {
      const res = await fetch(`${BaseUrl}/api/public/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      let json = null;
      try { json = await res.json(); } catch { json = null; }
      if (!res.ok) {
        if (res.status === 422) {
          const fe = toFieldErrors(json);
          if (Object.keys(fe).length) setErrors(fe);
          setStatus("error");
          setServerMsg(json?.error||json?.message||"Validação falhou. Verifique os campos assinalados.");
        } else {
          setStatus("error");
          setServerMsg(json?.error||json?.message||"Ocorreu um problema no envio. Por favor, tente novamente.");
        }
        return;
      }
      setStatus("success");
      setServerMsg(json?.message||"Pedido recebido com sucesso. Entraremos em contacto brevemente.");
      setForm(initialState); setErrors({});
    } catch {
      setStatus("error");
      setServerMsg("Não foi possível enviar a mensagem. Verifique a sua ligação e tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const onWhatsapp = async () => {
    if (!validate()) return;
    setLoading(true);
    await registerNewsletter(form.email.trim());
    setLoading(false);

    const tipoLabel = form.tipo === "quote" ? "Pedido de Orçamento" : "Pedido de Informação";
    let msg = `Olá, Waveled! 👋\n\n*${tipoLabel}*\n\n`;
    msg += `*Nome:* ${form.nome.trim()}\n`;
    msg += `*Email:* ${form.email.trim()}\n`;
    msg += `*Telefone:* ${form.telefone.trim()}\n`;
    if (showQuoteFields) {
      const solucaoMap = {
        "led-rental":     "Aluguer de painéis LED (eventos)",
        "led-fixed":      "Instalação fixa (lojas/empresas)",
        "led-iluminacao": "Iluminação LED (arquitetural/industrial)",
        "outro":          "Outra solução",
      };
      msg += `*Solução:* ${solucaoMap[form.solucao] || form.solucao}\n`;
      msg += `*Datas:* ${form.datas.trim()}\n`;
      msg += `*Local:* ${form.local.trim()}\n`;
      msg += `*Dimensões:* ${form.dimensoes.trim()}\n`;
      if (form.orcamentoPrevisto.trim()) msg += `*Orçamento previsto:* ${form.orcamentoPrevisto.trim()}\n`;
      msg += `*Necessita montagem:* ${form.precisaMontagem === "sim" ? "Sim" : "Não"}\n`;
    }
    msg += `\n*Mensagem:*\n${form.mensagem.trim()}`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, "_blank");
  };

  return (
    <>
      <style>{STYLES}</style>

      {/* Optional trigger button */}
      {triggerButton && (
        <span onClick={() => setInternalOpen(true)} style={{ cursor: "pointer", display: "inline-block" }}>
          {triggerButton}
        </span>
      )}

      {/*
        ──────────────────────────────────────────────────────────────
        React Bootstrap Modal
        - dialogClassName: aplica classe ao .modal-dialog
        - backdropClassName: aplica classe ao .modal-backdrop
        - scrollable: false (gerimos scroll internamente no form pane)
        - size="xl" é ignorado porque definimos max-width via CSS
        ──────────────────────────────────────────────────────────────
      */}
      <Modal
        show={isOpen}
        onHide={handleClose}
        centered
        size="xl"
        dialogClassName="cm-bs-modal"
        backdropClassName="cm-bs-backdrop"
        contentClassName=""
        animation={false}       /* desactivamos a animação Bootstrap  usamos a nossa */
        scrollable={false}
        aria-label="Formulário de contacto Waveled"
      >
        {/* Bootstrap usa Modal.Header / Modal.Body / Modal.Footer,
            mas como ocultamos o header Bootstrap via CSS e
            queremos controlo total do layout, pomos tudo num
            único Modal.Body sem padding (padding:0 via CSS). */}
        <Modal.Body style={{ padding: 0, position: "relative" }}>

          {/* Loading overlay (WhatsApp) */}
          {loading && (
            <div className="cm-loader-overlay">
              <div className="cm-spinner-ring" />
              <span className="cm-loader-text">A processar o seu pedido…</span>
            </div>
          )}

          {/* ── Header ── */}
          <div className="cm-header">
            <img className="cm-logo" src={WL_LOGO} alt="Waveled" />
            <button
              className="cm-close-btn"
              onClick={handleClose}
              aria-label="Fechar modal"
            >
              ×
            </button>
          </div>

          {/* ── Body ── */}
          <div className="cm-body">

            {/* ── Form pane ── */}
            <div className="cm-form-pane" ref={formPaneRef}>
              {status === "success" ? (
                <div className="cm-success-state">
                  <div className="cm-success-icon">
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#0019ff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <div className="cm-success-title">Mensagem enviada com sucesso!</div>
                  <div className="cm-success-sub">
                    {serverMsg || "Obrigado pelo contacto. A nossa equipa responderá brevemente ao seu pedido."}
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="cm-pane-title">Fale connosco</h2>
                  <p className="cm-pane-sub">Selecione o tipo de mensagem e partilhe os detalhes do seu projeto. Respondemos com brevidade.</p>

                  {status === "error" && (
                    <div className="cm-alert error" role="alert">
                      {serverMsg || "Ocorreu um problema no envio. Por favor, tente novamente."}
                    </div>
                  )}

                  {/* Type toggle */}
                  <div className="cm-type-toggle">
                    <button
                      type="button"
                      className={`cm-type-btn${form.tipo === "info" ? " active" : ""}`}
                      onClick={() => setForm((f) => ({ ...f, tipo: "info" }))}
                    >
                      Pedido de informação
                    </button>
                    <button
                      type="button"
                      className={`cm-type-btn${form.tipo === "quote" ? " active" : ""}`}
                      onClick={() => setForm((f) => ({ ...f, tipo: "quote" }))}
                    >
                      Pedido de orçamento
                    </button>
                  </div>

                  <form onSubmit={onSubmit} noValidate>
                    {/* Honeypot */}
                    <input
                      type="text" name="_hp" value={form._hp} onChange={onChange}
                      style={{ position: "absolute", left: "-10000px", opacity: 0, height: 0, width: 0 }}
                      tabIndex={-1} aria-hidden="true" autoComplete="off"
                    />

                    <div className="cm-row2">
                      {/* Nome */}
                      <div className="cm-field">
                        <label className="cm-label" htmlFor="cm-nome">Nome <span className="cm-req">*</span></label>
                        <input
                          id="cm-nome" name="nome" type="text" placeholder="O seu nome completo"
                          value={form.nome} onChange={onChange}
                          className={`cm-input${errors.nome ? " err" : ""}`}
                        />
                        {errors.nome && <div className="cm-err-msg">{errors.nome}</div>}
                      </div>

                      {/* Telefone */}
                      <div className="cm-field">
                        <label className="cm-label" htmlFor="cm-tel">Telefone <span className="cm-req">*</span></label>
                        <PhoneInput
                          value={form.telefone}
                          onChange={onPhoneChange}
                          error={errors.telefone}
                          placeholder="9xx xxx xxx"
                          className={`cm-input${errors.telefone ? " err" : ""}`}
                        />
                        {errors.telefone && <div className="cm-err-msg">{errors.telefone}</div>}
                      </div>
                    </div>

                    {/* Email */}
                    <div className="cm-field">
                      <label className="cm-label" htmlFor="cm-email">Email <span className="cm-req">*</span></label>
                      <input
                        id="cm-email" name="email" type="email" placeholder="o.seu@email.com"
                        value={form.email} onChange={onChange}
                        className={`cm-input${errors.email ? " err" : ""}`}
                      />
                      {errors.email && <div className="cm-err-msg">{errors.email}</div>}
                    </div>

                    {/* ── Quote fields ── */}
                    {showQuoteFields && (
                      <>
                        <div className="cm-section">Detalhes do Projeto</div>
                        <div className="cm-field">
                          <label className="cm-label" htmlFor="cm-solucao">Solução pretendida <span className="cm-req">*</span></label>
                          <select
                            id="cm-solucao" name="solucao" value={form.solucao} onChange={onChange}
                            className={`cm-select${errors.solucao ? " err" : ""}`}
                          >
                            <option value="">Selecione uma opção</option>
                            <option value="led-rental">Aluguer de painéis LED (eventos)</option>
                            <option value="led-fixed">Instalação fixa (lojas/empresas)</option>
                            <option value="led-iluminacao">Iluminação LED (arquitetural/industrial)</option>
                            <option value="outro">Outra solução</option>
                          </select>
                          {errors.solucao && <div className="cm-err-msg">{errors.solucao}</div>}
                        </div>
                        <div className="cm-row2">
                          <div className="cm-field">
                            <label className="cm-label" htmlFor="cm-datas">Datas / Período <span className="cm-req">*</span></label>
                            <input
                              id="cm-datas" name="datas" type="text" placeholder="Ex.: 12–14 out. ou mês previsto"
                              value={form.datas} onChange={onChange}
                              className={`cm-input${errors.datas ? " err" : ""}`}
                            />
                            {errors.datas && <div className="cm-err-msg">{errors.datas}</div>}
                          </div>
                          <div className="cm-field">
                            <label className="cm-label" htmlFor="cm-local">Local <span className="cm-req">*</span></label>
                            <input
                              id="cm-local" name="local" type="text" placeholder="Cidade / venue"
                              value={form.local} onChange={onChange}
                              className={`cm-input${errors.local ? " err" : ""}`}
                            />
                            {errors.local && <div className="cm-err-msg">{errors.local}</div>}
                          </div>
                        </div>
                        <div className="cm-row2">
                          <div className="cm-field">
                            <label className="cm-label" htmlFor="cm-dims">Dimensões / Área <span className="cm-req">*</span></label>
                            <input
                              id="cm-dims" name="dimensoes" type="text" placeholder="Ex.: 4 m × 2 m, 8 m²"
                              value={form.dimensoes} onChange={onChange}
                              className={`cm-input${errors.dimensoes ? " err" : ""}`}
                            />
                            {errors.dimensoes && <div className="cm-err-msg">{errors.dimensoes}</div>}
                          </div>
                          <div className="cm-field">
                            <label className="cm-label" htmlFor="cm-orc">Orçamento previsto</label>
                            <input
                              id="cm-orc" name="orcamentoPrevisto" type="text" placeholder="Ex.: até 3.000 €"
                              value={form.orcamentoPrevisto} onChange={onChange} className="cm-input"
                            />
                          </div>
                        </div>
                        <div className="cm-field">
                          <label className="cm-label">Necessita de montagem / operadores?</label>
                          <div className="cm-radio-group">
                            <label className="cm-radio-label">
                              <input type="radio" name="precisaMontagem" value="sim"
                                checked={form.precisaMontagem === "sim"} onChange={onChange} /> Sim
                            </label>
                            <label className="cm-radio-label">
                              <input type="radio" name="precisaMontagem" value="nao"
                                checked={form.precisaMontagem === "nao"} onChange={onChange} /> Não
                            </label>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Mensagem */}
                    <div className="cm-field">
                      <label className="cm-label" htmlFor="cm-msg">Mensagem <span className="cm-req">*</span></label>
                      <textarea
                        id="cm-msg" name="mensagem" rows={4}
                        placeholder={showQuoteFields
                          ? "Descreva o projeto: tipo de conteúdo, distância de visualização, horários, etc."
                          : "Como podemos ajudá-lo(a)?"}
                        value={form.mensagem} onChange={onChange}
                        className={`cm-textarea${errors.mensagem ? " err" : ""}`}
                      />
                      {errors.mensagem && <div className="cm-err-msg">{errors.mensagem}</div>}
                    </div>

                    {/* Consent */}
                    <div className="cm-consent-row">
                      <input id="cm-consent" name="consent" type="checkbox"
                        checked={form.consent} onChange={onChange} />
                      <label htmlFor="cm-consent" className="cm-consent-text">
                        Autorizo a Waveled a contactar-me no âmbito deste pedido. Li e aceito a{" "}
                        <Link href="/privacy_and_policy" target="_blank" rel="noopener noreferrer">
                          Política de Privacidade
                        </Link>
                        {" "}e o tratamento dos meus dados para este fim.
                      </label>
                    </div>
                    {errors.consent && <div className="cm-err-msg" style={{ marginBottom: 8 }}>{errors.consent}</div>}

                    {/* Actions */}
                    <div className="cm-actions">
                      <button type="submit" className="tekup-default-btn cm-btn-primary" disabled={submitting}>
                        {submitting ? (
                          <>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "cmSpin .7s linear infinite" }}>
                              <circle cx="12" cy="12" r="10" strokeOpacity=".25" />
                              <path d="M22 12a10 10 0 0 0-10-10" />
                            </svg>
                            A enviar…
                          </>
                        ) : (
                          <>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                            </svg>
                            Enviar mensagem
                          </>
                        )}
                      </button>

                      {showWhatsapp && (
                        <button type="button" className="tekup-default-btn cm-btn-whatsapp" disabled={submitting || loading} onClick={onWhatsapp}>
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.533 5.855L.057 23.744a.5.5 0 0 0 .626.601l6.101-1.599A11.942 11.942 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.806 9.806 0 0 1-5.032-1.386l-.36-.213-3.727.977.995-3.636-.236-.374A9.806 9.806 0 0 1 2.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z" />
                          </svg>
                          WhatsApp
                        </button>
                      )}
                    </div>
                  </form>
                </>
              )}
            </div>

            {/* ── Image pane ── */}
            <div className="cm-image-pane">
              <img src={SIDE_IMG} alt="Instalação de ecrã LED Waveled" />
            </div>

          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}
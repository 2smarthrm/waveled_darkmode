"use client";

import { useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import PhoneInput from "../PhoneInput/PhoneInput";

const isBrowser = typeof window !== "undefined";
const protocol =
  isBrowser && window.location.protocol === "https:" ? "https" : "http";
const BaseUrl =
  protocol === "https"
    ? "https://waveserver.waveled.com"
    : "https://waveserver.waveled.com";

const PHONE_DIGITS_MIN = 9;
const PHONE_DIGITS_MAX = 15;
const countDigits = (s) => (s.match(/\d/g) ?? []).length;

const SETORES = [
  { value: "retalho",     label: "Retalho" },
  { value: "hotelaria",   label: "Hotelaria" },
  { value: "religiao",    label: "Religião" },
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

const Required = () => <span className="text-danger ms-1">*</span>;

/* Mapa campo → label amigável (igual às mensagens do backend) */
const FIELD_LABELS = {
  nome:      "Nome",
  email:     "Email",
  telefone:  "Telefone",
  setor:     "Setor de atuação",
  descricao: "Descrição do projeto",
};

/* Devolve { campo, mensagem } a partir do array de erros do express-validator */
const parseServerErrors = (errors = []) => {
  const map = {};
  for (const err of errors) {
    const field = err.path ?? err.param ?? "";
    if (field && !map[field]) map[field] = err.msg;
  }
  return map;
};

export default function RequestModal({ item, toggle_button }) {
  const [show, setShow] = useState(false);

  const [nome,      setNome]      = useState("");
  const [email,     setEmail]     = useState("");
  const [telefone,  setTelefone]  = useState("");
  const [setor,     setSetor]     = useState("");
  const [descricao, setDescricao] = useState("");

  /* erros por campo  +  erro global  +  sucesso */
  const [fieldErrors,  setFieldErrors]  = useState({});
  const [globalError,  setGlobalError]  = useState("");
  const [successMsg,   setSuccessMsg]   = useState("");
  const [submitting,   setSubmitting]   = useState(false);

  const openModal  = () => setShow(true);
  const closeModal = () => { if (!submitting) setShow(false); };

  /* reset ao abrir */
  useEffect(() => {
    if (show && item) {
      setNome("");
      setEmail("");
      setTelefone("");
      setSetor("");
      setDescricao("");
      setFieldErrors({});
      setGlobalError("");
      setSuccessMsg("");
      setSubmitting(false);
    }
  }, [show, item]);

  if (!item) return null;

  const imageSrc =
    item?.wl_images?.length > 0
      ? item.wl_images[0].startsWith("http")
        ? item.wl_images[0]
        : BaseUrl + item.wl_images[0]
      : "";

  /* ─── validação client-side → devolve mapa de erros ─────────── */
  const validate = () => {
    const errs = {};
    if (!nome.trim())
      errs.nome = "O campo Nome é obrigatório.";
    else if (nome.trim().length < 2 || nome.trim().length > 120)
      errs.nome = "O Nome deve ter entre 2 e 120 caracteres.";

    if (!email.trim())
      errs.email = "O campo Email é obrigatório.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errs.email = "O campo Email é inválido.";

    if (!telefone.trim())
      errs.telefone = "O campo Telefone é obrigatório.";
    else {
      const d = countDigits(telefone);
      if (d < PHONE_DIGITS_MIN || d > PHONE_DIGITS_MAX)
        errs.telefone = "Telefone inválido. Utilize entre 9 e 15 dígitos.";
    }

    if (!setor)
      errs.setor = "O campo Setor de atuação é obrigatório.";

    if (!descricao.trim())
      errs.descricao = "O campo Descrição é obrigatório.";
    else if (descricao.trim().length < 5)
      errs.descricao = "A Descrição deve ter pelo menos 5 caracteres.";
    else if (descricao.trim().length > 1500)
      errs.descricao = "A Descrição deve ter no máximo 1500 caracteres.";

    return errs;
  };

  /* ─── submit ─────────────────────────────────────────────────── */
  const onSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setGlobalError("");
    setSuccessMsg("");

    /* validação local */
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);

    try {
      const produtoUrl =
        isBrowser && item?._id
          ? `${window.location.origin}/single-shop?product=${item._id}`
          : "";

      const payload = {
        nome:             nome.trim(),
        email:            email.trim(),
        telefone:         telefone.trim(),
        setor,
        descricao:        descricao.trim(),
        produtoId:        item?._id,
        produtoNome:      item?.wl_name,
        produtoCategoria: item?.wl_category?.wl_name || "",
        produtoImagem:    imageSrc || "",
        produtoUrl,
        origem:           "modal-orcamento",
        page:             isBrowser ? window.location.pathname || "" : "",
        utm:              null,
      };

      const res = await fetch(`${BaseUrl}/api/public/project-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => null);

      /* 422 → erros por campo vindos do express-validator */
      if (res.status === 422 && json?.errors?.length) {
        setFieldErrors(parseServerErrors(json.errors));
        setSubmitting(false);
        return;
      }

      if (!res.ok || !json?.ok) {
        setGlobalError(
          json?.message || "Não foi possível enviar o pedido. Por favor, tente novamente."
        );
        setSubmitting(false);
        return;
      }

      setSuccessMsg(
        json?.message || "O seu pedido foi enviado com sucesso. Entraremos em contacto brevemente."
      );
    } catch (err) {
      console.error("[RequestModal] Erro:", err);
      setGlobalError("Ocorreu um erro inesperado. Verifique a sua ligação e tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  /* helper: classe Bootstrap is-invalid se houver erro no campo */
  const fc = (field) =>
    `form-control${fieldErrors[field] ? " is-invalid" : ""}`;

  /* ─── render ─────────────────────────────────────────────────── */
  return (
    <>
      {typeof toggle_button === "function" && toggle_button(openModal)}

      <Modal
        className="request-modal"
        show={show}
        onHide={closeModal}
        centered
        size="lg"
        backdrop="static"
      >
        <Modal.Header closeButton={!submitting}>
          <Modal.Title>Solicitar Mais Informações</Modal.Title>
        </Modal.Header>

        {/* Body com scroll interno */}
        <Modal.Body
          style={{
            maxHeight: "570px",
            overflowY: "auto",
          }}
        >
          {/* Feedback global */}
          {successMsg && (
            <div className="alert alert-success" style={{ fontSize: "14px" }}>
              {successMsg}
            </div>
          )}
          {globalError && (
            <div className="alert alert-danger">{globalError}</div>
          )}

          <div className="row">
            {/* ── Imagem + Infos ── */}
            <div className="col-lg-5 mb-3">
              <div
                style={{
                  borderRadius: "10px",
                  overflow: "hidden",
                  border: "1px solid rgba(0,0,0,0.1)",
                }}
              >
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt={item?.wl_name}
                    style={{ width: "100%", height: "auto", objectFit: "cover" }}
                  />
                ) : (
                  <div className="text-center p-4">Imagem não disponível.</div>
                )}
              </div>
              <h5 className="mt-3 mb-1">{item?.wl_name}</h5>
              {item?.wl_specs_text && (
                <p style={{ fontSize: "14px" }}>
                  {item.wl_specs_text.length > 140
                    ? item.wl_specs_text.substring(0, 140) + "..."
                    : item.wl_specs_text}
                </p>
              )}
            </div>

            {/* ── Formulário ── */}
            <div className="col-lg-7">
              <form id="project-request-form" onSubmit={onSubmit} noValidate>
                {/* Nome */}
                <div className="mb-3">
                  <label className="form-label">
                    {FIELD_LABELS.nome} <Required />
                  </label>
                  <input
                    type="text"
                    className={fc("nome")}
                    placeholder="O seu nome completo"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    disabled={submitting}
                  />
                  {fieldErrors.nome && (
                    <div className="invalid-feedback">{fieldErrors.nome}</div>
                  )}
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label className="form-label">
                    {FIELD_LABELS.email} <Required />
                  </label>
                  <input
                    type="email"
                    className={fc("email")}
                    placeholder="o.seu.email@empresa.pt"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting}
                  />
                  {fieldErrors.email && (
                    <div className="invalid-feedback">{fieldErrors.email}</div>
                  )}
                </div>

                {/* Telefone */}
                <div className="mb-3">
                  <label className="form-label">
                    {FIELD_LABELS.telefone} <Required />
                  </label>
                  <PhoneInput
                    value={telefone}
                    onChange={(val) => setTelefone(val)}
                    placeholder="9xx xxx xxx"
                    className={fc("telefone")}
                    disabled={submitting}
                  />
                  {fieldErrors.telefone && (
                    <div className="invalid-feedback d-block">
                      {fieldErrors.telefone}
                    </div>
                  )}
                </div>

                {/* Setor */}
                <div className="mb-3">
                  <label className="form-label">
                    {FIELD_LABELS.setor} <Required />
                  </label>
                  <select
                    className={`form-select${fieldErrors.setor ? " is-invalid" : ""}`}
                    value={setor}
                    onChange={(e) => setSetor(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="" disabled>Selecione o setor</option>
                    {SETORES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.setor && (
                    <div className="invalid-feedback">{fieldErrors.setor}</div>
                  )}
                </div>

                {/* Descrição */}
                <div className="mb-3">
                  <label className="form-label">
                    {FIELD_LABELS.descricao} <Required />
                  </label>
                  <textarea
                    className={fc("descricao")}
                    rows={3}
                    maxLength={1500}
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    disabled={submitting}
                    placeholder="Ex.: Painel LED para montra de loja."
                  />
                  <small className="text-muted">{descricao.length}/1500</small>
                  {fieldErrors.descricao && (
                    <div className="invalid-feedback d-block">
                      {fieldErrors.descricao}
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        </Modal.Body>

        {/* Footer com o botão de submissão */}
        <Modal.Footer> 
          <Button
            variant="primary"
            className="tekup-default-btn"
            type="submit"
            form="project-request-form" 
          >
            {submitting ? "A enviar…" : "Enviar pedido"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
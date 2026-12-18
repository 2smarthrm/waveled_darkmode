"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { Alert } from "react-bootstrap";
import FooterFour from "~/components/Section/Common/FooterFour";
import ContactModal from "~/components/Section/Common/Header/ContactModal";
import HeaderFour from "~/components/Section/Common/Header/HeaderFour";

/* ════════════════════════════════════════════
   CABINET DATABASE
════════════════════════════════════════════ */
const CABINETS = {
  "uslimiii-mip-15-500x1000": { label: "Wave Slim III MIP 1.5", w: 500, h: 1000, pp: 1.5625, rw: 320, rh: 640, mp: 180, tp: 60, wt: 10.5 },
  "uslimiii-mip-15-500x500":  { label: "Wave Slim III MIP 1.5", w: 500, h: 500,  pp: 1.5625, rw: 320, rh: 320, mp: 130, tp: 45, wt: 6.5 },
  "uslimiii-mip-15-500x250":  { label: "Wave Slim III MIP 1.5", w: 500, h: 250,  pp: 1.5625, rw: 320, rh: 160, mp: 90,  tp: 30, wt: 4.0 },
  "uslimiii-mip-15-250x500":  { label: "Wave Slim III MIP 1.5", w: 250, h: 500,  pp: 1.5625, rw: 160, rh: 320, mp: 90,  tp: 30, wt: 4.0 },
  "uslimiii-mip-15-250x750":  { label: "Wave Slim III MIP 1.5", w: 250, h: 750,  pp: 1.5625, rw: 160, rh: 480, mp: 110, tp: 38, wt: 5.2 },
  "uslimiii-mip-15-750x250":  { label: "Wave Slim III MIP 1.5", w: 750, h: 250,  pp: 1.5625, rw: 480, rh: 160, mp: 110, tp: 38, wt: 5.2 },
  "uminiw-09-600x337":        { label: "Wave Mini W 0.9",       w: 600, h: 337.5, pp: 0.9375, rw: 640, rh: 360, mp: 220, tp: 80, wt: 8.5 },
  "uminiw-09-300x337":        { label: "Wave Mini W 0.9",       w: 300, h: 337.5, pp: 0.9375, rw: 320, rh: 360, mp: 120, tp: 42, wt: 5.0 },
};

const API = "https://led-api.unilumin-gtm.com";
const WL_LOGO = "https://ik.imagekit.io/fsobpyaa5i/Waveled_logo-02%20(1)%20(4).png?updatedAt=1762860348103";
const PDF_COVER = "https://ik.imagekit.io/fsobpyaa5i/compressedImage%20(2)%20(1)%20(1).jpeg?updatedAt=1777907267863";

const isBrowser = typeof window !== "undefined";
const protocol = isBrowser && window.location.protocol === "https:" ? "https" : "http";
const API_BASE = protocol === "https" ? "https://waveserver.waveled.com" : "https://waveserver.waveled.com";
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

/* ════════════════════════════════════════════
   SCOPED STYLES
   NOTE: All PDF gate styles use the prefix .wlgate__ to ensure
   complete isolation from Bootstrap modals and ContactModal styles.
════════════════════════════════════════════ */
const STYLES = `
  /* ── Reset scoped ── */
  .cfg-root *, .cfg-root *::before, .cfg-root *::after {
    box-sizing: border-box;
  }
  .cfg-root {
    --cfg-blue: #0019ff;
    --cfg-blue-dark: #1447C0;
    --cfg-blue-light: #EFF6FF;
    --cfg-blue-mid: #DBEAFE;
    --cfg-text: #111827;
    --cfg-muted: #6B7280;
    --cfg-mut2: #9CA3AF;
    --cfg-bg: #F9FAFB;
    --cfg-white: #ffffff;
    --cfg-border: #E5E7EB;
    --cfg-bord2: #D1D5DB;
    --cfg-near-black: #111827;
    --cfg-r: 12px;
    --cfg-r2: 8px;
    --cfg-r3: 6px;
    --cfg-shadow: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.05);
    --cfg-shadow-md: 0 4px 16px rgba(0,0,0,0.08);
    font-family: 'Afacad', sans-serif;
    font-size: 14px;
    color: var(--cfg-text);
    background: var(--cfg-bg);
    padding: 0 0 80px;
    width: 100%;
  }

  /* ── Tab bar ── */
  .cfg-tab-bar {
    display: flex;
    justify-content: center;
    gap: 0;
    padding: 0 24px;
    padding-top:50px;
    background: var(--cfg-white);
    border-bottom: 1.5px solid var(--cfg-border);
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .cfg-tab-bar::-webkit-scrollbar { display: none; }
  .cfg-tab-btn {
    padding: 14px 28px 13px;
    background: transparent;
    border: none;
    border-bottom: 4px solid transparent;
    color: var(--cfg-muted);
    font-family: 'Afacad', sans-serif;
    font-size: 18px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: color .18s, border-color .18s;
    margin-bottom: -1.5px;
  }
  .cfg-tab-btn:hover { color: var(--cfg-text); }
  .cfg-tab-btn.active { color: var(--cfg-blue); border-bottom-color: var(--cfg-blue); font-weight: 700; }

  /* ── Page ── */
  .cfg-page { max-width: 1220px; margin: 0 auto; padding: 28px 24px 0; }
  .cfg-pane { display: none; }
  .cfg-pane.active { display: block; animation: cfgFadeIn .25s ease both; }
  @keyframes cfgFadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

  /* ── Grid ── */
  .cfg-two-col { display: grid; grid-template-columns: 380px 1fr; gap: 20px; align-items: start; }
  @media(max-width: 900px) { .cfg-two-col { grid-template-columns: 1fr; } }

  /* ── Cards ── */
  .cfg-card { background: var(--cfg-white); border: 1.5px solid var(--cfg-border); border-radius: var(--cfg-r); box-shadow: var(--cfg-shadow); }
  .cfg-card-hd { padding: 20px 24px 18px; border-bottom: 1.5px solid var(--cfg-border); }
  .cfg-card-title { font-size: 17px; font-weight: 700; color: var(--cfg-text); margin-bottom: 3px; }
  .cfg-card-sub { font-size: 13px; color: var(--cfg-muted); line-height: 1.55; }
  .cfg-card-body { padding: 20px 24px 24px; }

  /* ── Section labels ── */
  .cfg-sec {
    font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;
    color: var(--cfg-muted); margin: 22px 0 12px;
    display: flex; align-items: center; gap: 8px;
  }
  .cfg-sec:first-child { margin-top: 0; }
  .cfg-sec::after { content: ''; flex: 1; height: 1px; background: var(--cfg-border); }

  /* ── Form controls ── */
  .cfg-field { margin-bottom: 12px; }
  .cfg-field-label { display: block; font-size: 11.5px; font-weight: 600; color: var(--cfg-muted); margin-bottom: 5px; letter-spacing: .3px; }
  .cfg-fi, .cfg-fs {
    width: 100%; background: var(--cfg-white); border: 1.5px solid var(--cfg-border); border-radius: var(--cfg-r2);
    color: var(--cfg-text); font-family: 'Afacad', sans-serif; font-size: 14px; padding: 9px 12px; outline: none;
    transition: border-color .16s, box-shadow .16s; -moz-appearance: textfield;
  }
  .cfg-fi::-webkit-inner-spin-button, .cfg-fi::-webkit-outer-spin-button { -webkit-appearance: none; }
  .cfg-fi:focus, .cfg-fs:focus { border-color: var(--cfg-blue); box-shadow: 0 0 0 3px rgba(26,86,219,.1); }
  .cfg-fs { cursor: pointer; }
  .cfg-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

  /* ── Checkboxes ── */
  .cfg-check-row { display: flex; align-items: center; gap: 9px; margin-bottom: 9px; cursor: pointer; user-select: none; }
  .cfg-check-row input[type=checkbox] {
    appearance: none; width: 16px; height: 16px; border: 1.5px solid var(--cfg-bord2);
    border-radius: 4px; background: var(--cfg-white); cursor: pointer; position: relative;
    flex-shrink: 0; transition: all .15s;
  }

  .send-btn.tekup-default-btn{
    font-size:16px !important;
  }

  .send-btn.tekup-default-btn svg{
     margin-right:8px;
  }

  .cfg-check-row input[type=checkbox]:checked { background: var(--cfg-blue); border-color: var(--cfg-blue); }
  .cfg-check-row input[type=checkbox]:checked::after {
    content: ''; position: absolute; inset: 2px;
    background: url("data:image/svg+xml,%3Csvg viewBox='0 0 10 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 4L3.5 6.5L9 1' stroke='white' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/contain no-repeat;
  }
  .cfg-check-row span { font-size: 13px; color: var(--cfg-text); }

  /* ── Preset ── */
  .cfg-preset-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .cfg-preset-btn {
    padding: 8px 6px; background: var(--cfg-white); border: 1.5px solid var(--cfg-border); border-radius: var(--cfg-r3);
    color: var(--cfg-muted); font-family: 'Afacad', sans-serif; font-size: 12px; font-weight: 500;
    cursor: pointer; text-align: center; transition: all .15s;
  }
  .cfg-preset-btn:hover { border-color: var(--cfg-blue); color: var(--cfg-blue); }
  .cfg-preset-btn.active { background: var(--cfg-blue-light); border-color: var(--cfg-blue); color: var(--cfg-blue); }

  /* ── Sub toggle ── */
  .cfg-sub-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 22px; }
  .cfg-sub-btn {
    padding: 11px 14px; background: var(--cfg-white); border: 1.5px solid var(--cfg-border); border-radius: var(--cfg-r2);
    color: var(--cfg-muted); font-family: 'Afacad', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; text-align: center; transition: all .16s;
  }
  .cfg-sub-btn.active { background: var(--cfg-blue-light); border-color: var(--cfg-blue); color: var(--cfg-blue); font-weight: 700; }

  /* ── Buttons ── */
  .cfg-calc-btn {
    width: 100%; padding: 12px; background: var(--cfg-blue); border: none; border-radius: var(--cfg-r2);
    color: #fff; font-family: 'Afacad', sans-serif; font-size: 14px; font-weight: 700; cursor: pointer;
    transition: all .18s; margin-top: 10px; display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .cfg-calc-btn:disabled { opacity: .45; cursor: not-allowed; }
  .cfg-calc-btn:not(:disabled):hover { background: var(--cfg-blue-dark); box-shadow: 0 4px 16px rgba(26,86,219,.3); transform: translateY(-1px); }
  .cfg-export-btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 9px 20px;
    background: var(--cfg-white); border: 1.5px solid var(--cfg-border); border-radius: var(--cfg-r2);
    color: var(--cfg-text); font-family: 'Afacad', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; transition: all .16s;
  }
  .cfg-export-btn:hover { border-color: var(--cfg-blue); color: var(--cfg-blue); background: var(--cfg-blue-light); }
  .cfg-export-btn:disabled { opacity: .5; cursor: not-allowed; }

  /* ── Auto-calc indicator ── */
  .cfg-auto-badge {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px; background: #EFF6FF; border: 1px solid #DBEAFE;
    border-radius: 20px; font-size: 11px; font-weight: 600; color: var(--cfg-blue);
    margin-bottom: 14px;
  }
  .cfg-auto-dot {
    width: 6px; height: 6px; border-radius: 50%; background: var(--cfg-blue);
    animation: cfgPulse 1.8s ease-in-out infinite;
  }
  @keyframes cfgPulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: .4; transform: scale(.7); }
  }

  /* ── Spinner ── */
  .cfg-spinner {
    width: 14px; height: 14px; border: 2px solid rgba(255,255,255,.3);
    border-top-color: #fff; border-radius: 50%;
    animation: cfgSpin .7s linear infinite;
  }
  .cfg-spinner-dark { border-color: rgba(26,86,219,.2); border-top-color: var(--cfg-blue); }
  @keyframes cfgSpin { to { transform: rotate(360deg); } }

  /* ── Result panel ── */
  .cfg-result-card { background: var(--cfg-white); border: 1.5px solid var(--cfg-border); border-radius: var(--cfg-r); box-shadow: var(--cfg-shadow); min-height: 480px; }
  .cfg-result-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 480px; gap: 10px; text-align: center; padding: 40px; }
  .cfg-result-empty-icon { width: 52px; height: 52px; border: 1.5px solid var(--cfg-border); border-radius: 14px; display: flex; align-items: center; justify-content: center; margin-bottom: 6px; background: var(--cfg-bg); }
  .cfg-result-empty-title { font-size: 15px; font-weight: 600; color: var(--cfg-muted); }
  .cfg-result-empty-sub { font-size: 12px; color: var(--cfg-mut2); max-width: 220px; line-height: 1.7; }
  .cfg-result-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 480px; gap: 14px; color: var(--cfg-muted); font-size: 13px; }
  .cfg-spinner-ring { width: 34px; height: 34px; border: 2.5px solid var(--cfg-border); border-top-color: var(--cfg-blue); border-radius: 50%; animation: cfgSpin .75s linear infinite; }
  .cfg-result-content { padding: 22px; animation: cfgFadeIn .25s ease both; }
  .cfg-result-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1.5px solid var(--cfg-border); }
  .cfg-result-title { font-size: 15px; font-weight: 700; color: var(--cfg-text); }

  /* ── Stats  light palette ── */
  .cfg-stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 18px; }
  .cfg-stat-card {
    background: #F8FAFF;
    border: 1.5px solid #DBEAFE;
    border-radius: var(--cfg-r2); padding: 14px 16px; transition: border-color .15s;
  }
  .cfg-stat-card:hover { border-color: var(--cfg-blue); }
  .cfg-stat-card.wide { grid-column: 1 / -1; }
  .cfg-stat-lbl { font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: var(--cfg-muted); margin-bottom: 6px; }
  .cfg-stat-val { font-size: 22px; font-weight: 700; color: #0019ff; line-height: 1; }
  .cfg-stat-unit { font-size: 10px; color: var(--cfg-muted); margin-top: 3px; }
  .cfg-stat-badge { display: inline-block; padding: 2px 8px; background: var(--cfg-blue); border-radius: 4px; font-size: 10px; font-weight: 700; color: #fff; letter-spacing: .5px; margin-bottom: 6px; }

  /* ── Preview ── */
  .cfg-preview-wrap {
    background: var(--cfg-bg); border: 1.5px solid var(--cfg-border); border-radius: var(--cfg-r2);
    padding: 16px; margin-top: 16px; overflow: hidden;
  }
  .cfg-preview-lbl { font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: var(--cfg-muted); margin-bottom: 10px; }
  .cfg-preview-wrap svg, .cfg-preview-wrap img { width: 100%; height: auto; display: block; border-radius: 6px; max-height: 400px; object-fit: contain; }

  /* ── Error ── */
  .cfg-err-box { background: #fff5f5; border: 1px solid #fed7d7; border-radius: var(--cfg-r2); padding: 13px 16px; color: #c53030; font-size: 13px; line-height: 1.6; margin: 16px 0; }

  /* ── JSON toggle ── */
  .cfg-json-toggle { background: transparent; border: 1px solid var(--cfg-border); border-radius: var(--cfg-r3); color: var(--cfg-muted); font-family: 'Afacad', sans-serif; font-size: 11.5px; padding: 5px 12px; cursor: pointer; margin-top: 14px; transition: all .14s; }
  .cfg-json-toggle:hover { border-color: var(--cfg-bord2); color: var(--cfg-text); }
  .cfg-json-pre { background: #f8f9fb; border: 1px solid var(--cfg-border); border-radius: var(--cfg-r2); padding: 14px; margin-top: 8px; overflow: auto; max-height: 280px; font-size: 11px; line-height: 1.7; color: #1e3a5f; white-space: pre; font-family: 'Courier New', monospace; }

  /* ═══════════════════════════
     WAVECONFIG TAB
  ═══════════════════════════ */
  .cfg-wc-stage {
    position: relative; border-radius: var(--cfg-r); overflow: hidden;
    background: #000; aspect-ratio: 16/9; min-height: 320px; max-height: 580px;
    border: 1.5px solid var(--cfg-border);
  }
  .cfg-wc-bg-video, .cfg-wc-bg-image {
    position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; z-index: 1;
  }
  .cfg-wc-led-grid {
    position: absolute; inset: 0; z-index: 2; pointer-events: none;
    transition: background-size .25s ease, background-image .25s ease;
  }
  .cfg-wc-overlay {
    position: absolute; inset: 0; z-index: 4;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 16px; pointer-events: none;
  }
  .cfg-wc-tag {
    align-self: flex-start; background: rgba(0,0,0,.55); backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,.12); border-radius: 6px; padding: 5px 12px;
    font-size: 11px; font-weight: 600; color: rgba(255,255,255,.85); letter-spacing: 1.5px; text-transform: uppercase;
  }
  .cfg-wc-dims {
    align-self: flex-end; background: rgba(0,0,0,.6); backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,.12); border-radius: 8px; padding: 10px 16px;
    font-size: 12px; color: rgba(255,255,255,.7); font-weight: 500; line-height: 1.7; min-width: 170px; text-align: right;
  }
  .cfg-wc-dims strong { color: #fff; font-size: 20px; font-weight: 700; display: block; line-height: 1.1; }

  .cfg-wc-controls { background: var(--cfg-white); border-radius: var(--cfg-r); box-shadow: var(--cfg-shadow); padding: 24px; margin-top: 16px; }
  .cfg-wc-controls-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; }
  @media(max-width: 900px) { .cfg-wc-controls-grid { grid-template-columns: 1fr 1fr; } }
  @media(max-width: 520px) { .cfg-wc-controls-grid { grid-template-columns: 1fr; } }
  .cfg-wc-ctrl-group { display: flex; flex-direction: column; gap: 8px; }
  .cfg-wc-ctrl-label { font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: var(--cfg-muted); }
  .cfg-wc-ctrl-val { font-size: 13px; font-weight: 700; color: var(--cfg-blue); }
  .cfg-wc-range {
    width: 100%; -webkit-appearance: none; height: 4px; background: var(--cfg-border); border-radius: 2px; outline: none; cursor: pointer;
  }
  .cfg-wc-range::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: var(--cfg-blue); cursor: pointer; transition: transform .12s; box-shadow: 0 0 0 3px rgba(26,86,219,.15); }
  .cfg-wc-range::-webkit-slider-thumb:hover { transform: scale(1.2); }
  .cfg-wc-range::-moz-range-thumb { width: 16px; height: 16px; border: none; border-radius: 50%; background: var(--cfg-blue); cursor: pointer; }
  .cfg-wc-bg-toggle { display: flex; gap: 6px; }
  .cfg-wc-bg-btn {
    flex: 1; padding: 8px 0; background: var(--cfg-white); border: 1.5px solid var(--cfg-border); border-radius: var(--cfg-r3);
    color: var(--cfg-muted); font-family: 'Afacad', sans-serif; font-size: 12px; font-weight: 500; cursor: pointer; text-align: center; transition: all .15s;
  }
  .cfg-wc-bg-btn.active { background: var(--cfg-blue-light); border-color: var(--cfg-blue); color: var(--cfg-blue); font-weight: 700; }

  /* ── WaveConfig Results ── */
  .cfg-wc-results {
    background: var(--cfg-white); border-radius: var(--cfg-r); box-shadow: var(--cfg-shadow);
    padding: 24px; margin-top: 16px;
  }
  .cfg-wc-results .cfg-sec { color: var(--cfg-muted); }
  .cfg-wc-results .cfg-sec::after { background: var(--cfg-border); }
  .cfg-wc-results-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  @media(max-width: 760px) { .cfg-wc-results-grid { grid-template-columns: 1fr 1fr; } }
  .cfg-wc-res-card {
    background: var(--cfg-white);
    border: 1px solid #ebebeb; border-radius: var(--cfg-r2); padding: 14px 16px; transition: border-color .15s;
  }
  .cfg-wc-res-card:hover { border-color: var(--cfg-blue); }
  .cfg-wc-res-lbl { font-size: 9px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: var(--cfg-muted); margin-bottom: 5px; }
  .cfg-wc-res-val { font-size: 20px; font-weight: 700; color: #0019ff; line-height: 1; }
  .cfg-wc-res-unit { font-size: 10px; color: var(--cfg-muted); margin-top: 2px; }
  .cfg-wc-export-row {
    display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap;
    gap: 10px; margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--cfg-border);
  }
  .cfg-wc-export-btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 9px 20px;
    background: var(--cfg-blue); border: none; border-radius: var(--cfg-r2);
    color: #fff; font-family: 'Afacad', sans-serif; font-size: 14px; font-weight: 600;
    cursor: pointer; transition: all .16s;
  }
  .cfg-wc-export-btn:hover { background: var(--cfg-blue-dark); transform: translateY(-1px); box-shadow: 0 4px 14px rgba(26,86,219,.4); }
  .cfg-wc-export-btn:disabled { opacity: .5; cursor: not-allowed; transform: none; }

  /* ── Multi stats ── */
  .cfg-combo-card { background: #F8FAFF; border: 1.5px solid #DBEAFE; border-radius: var(--cfg-r2); padding: 16px; margin-bottom: 10px; }
  .cfg-combo-title { font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: var(--cfg-blue); margin-bottom: 11px; }
  .cfg-combo-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--cfg-border); font-size: 13px; color: var(--cfg-text); }
  .cfg-combo-row:last-child { border-bottom: none; }
  .cfg-combo-row-label { color: var(--cfg-muted); }

  /* ── Mobile overrides ── */
  @media(max-width: 640px) {
    .cfg-page { padding: 16px 14px 0; }
    .cfg-tab-btn { padding: 10px 14px; font-size: 13px; }
    .cfg-stat-grid { grid-template-columns: 1fr 1fr; }
    .cfg-stat-val { font-size: 17px; }
    .cfg-stat-lbl { font-size: 9px; }
    .cfg-preset-grid { grid-template-columns: repeat(2, 1fr); }
    .cfg-row2 { grid-template-columns: 1fr; }
    .cfg-preview-wrap { padding: 10px; }
    .cfg-preview-wrap svg, .cfg-preview-wrap img { max-height: 220px; object-fit: contain; }
    .cfg-wc-stage { min-height: 190px; }
    .cfg-wc-dims strong { font-size: 14px; }
    .cfg-wc-dims { font-size: 10px; padding: 7px 10px; min-width: 110px; }
    .cfg-wc-export-row { flex-direction: column; align-items: stretch; }
    .cfg-wc-export-btn { width: 100%; justify-content: center; }
    .cfg-wc-res-val { font-size: 16px; }
    .cfg-result-card { min-height: 300px; }
    .cfg-result-empty { min-height: 300px; }
    .cfg-result-loading { min-height: 300px; }
  }

  /* ════════════════════════════════════
     PDF GATE MODAL  fully namespaced with wlgate__ prefix
     so it NEVER bleeds into Bootstrap modals or ContactModal
  ════════════════════════════════════ */
  .wlgate__backdrop {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0,0,0,.45);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    animation: cfgFadeIn .2s ease both;
    font-family: 'Afacad', sans-serif;
  }
  .wlgate__modal {
    background: #ffffff !important;
    border-radius: 6px !important;
    box-shadow: 0 24px 60px rgba(0,0,0,.18) !important;
    width: 100%;
    max-width: 560px;
    padding: 32px 28px 28px !important;
    position: relative;
    animation: cfgSlideUp .25s ease both;
    /* reset any inherited styles */
    color: #111827 !important;
    border: none !important;
    margin: 0 !important;
  }
  @keyframes cfgSlideUp {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .wlgate__close {
    position: absolute;
    top: 14px;
    right: 16px;
    background: transparent !important;
    border: none !important;
    color: #6B7280 !important;
    font-size: 40px;
    cursor: pointer;
    line-height: 1;
    padding: 4px;
    transition: color .14s;
    box-shadow: none !important;
    outline: none !important;
  }
  .wlgate__close:hover { color: #111827 !important; }
  .wlgate__logo {
    height: 32px;
    object-fit: contain;
    margin-bottom: 18px;
    display: block;
  }
  .wlgate__title {
    font-size: 17px !important;
    font-weight: 700 !important;
    color: #111827 !important;
    margin-bottom: 6px !important;
    margin-top: 0 !important;
    line-height: 1.3;
  }
  .wlgate__sub {
    font-size: 13px !important;
    color: #6B7280 !important;
    margin-bottom: 20px !important;
    line-height: 1.6;
  }
  .wlgate__input {
    width: 100%;
    background: #ffffff;
    border: 1.5px solid #E5E7EB !important;
    border-radius: 8px;
    color: #111827;
    font-family: 'Afacad', sans-serif;
    font-size: 14px;
    padding: 10px 13px;
    outline: none;
    transition: border-color .16s, box-shadow .16s;
    margin-bottom: 6px;
    box-shadow: none !important;
    display: block;
  }
  .wlgate__input:focus {
    border-color: #0019ff !important;
    box-shadow: 0 0 0 3px rgba(26,86,219,.1) !important;
  }
  .wlgate__input.wlgate__input--err {
    border-color: #ef4444 !important;
  }
  .wlgate__consent {
    font-size: 12px !important;
    color: #6B7280 !important;
    line-height: 1.65;
    margin-bottom: 18px !important;
    margin-top: 4px !important;
  }
  .wlgate__consent a {
    color: #0119FF !important;
    text-decoration: underline !important;
  }
  .wlgate__err {
    color: #c53030;
    font-size: 12px;
    margin-bottom: 10px;
    margin-top: 0;
  }
  .wlgate__submit {
    width: 100%;
    padding: 12px;
    background: #0019ff;
    border: none !important;
    border-radius: 8px;
    color: #fff !important;
    font-family: 'Afacad', sans-serif;
    font-size: 14px !important;
    font-weight: 700 !important;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all .18s;
    box-shadow: none;
  }
  .wlgate__submit:disabled { opacity: .5; cursor: not-allowed; }
  .wlgate__submit:not(:disabled):hover {
    background: #1447C0;
    transform: translateY(-1px);
    box-shadow: 0 4px 14px rgba(26,86,219,.35);
  }
  .wlgate__ok {
    text-align: center;
    padding: 10px 0 4px;
  }
  .wlgate__ok-icon { font-size: 36px; margin-bottom: 10px; }
  .wlgate__ok-title {
    font-size: 16px;
    font-weight: 700;
    color: #111827;
    margin-bottom: 6px;
  }
  .wlgate__ok-sub {
    font-size: 13px;
    color: #6B7280;
  }
`;

/* ════════════════════════════════════════════
   HELPERS
════════════════════════════════════════════ */
function cabSpec(key) {
  const c = CABINETS[key];
  if (!c) return null;
  return {
    dimensions: { width: c.w, height: c.h },
    display: { pixelPitch: c.pp, resolution: { width: c.rw, height: c.rh } },
    power: { maxPower: c.mp, typicalPower: c.tp },
    physical: { weight: c.wt },
  };
}

async function callApi(endpoint, body) {
  const res = await fetch(API + endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let data;
  try { data = await res.json(); } catch { data = {}; }
  if (!res.ok) throw new Error(data?.message || data?.error || `HTTP ${res.status}`);
  return data;
}

/* ════════════════════════════════════════════
   NEWSLETTER REGISTER (for PDF gate)
════════════════════════════════════════════ */
async function registerNewsletterEmail(email) {
  try {
    await fetch(`${API_BASE}/api/public/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ tipo: "newsletter", email, page: typeof window !== "undefined" ? window.location.pathname : "" }),
    });
  } catch { /* fire-and-forget */ }
}

/* ════════════════════════════════════════════
   PDF GATE MODAL
   Uses fully namespaced wlgate__ classes  zero interference
   with Bootstrap modals or ContactModal styles.
════════════════════════════════════════════ */
function PdfGateModal({ onConfirm, onClose }) {
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit() {
    const v = email.trim();
    if (!EMAIL_RX.test(v)) { setErr("Indique um email válido."); return; }
    setErr("");
    setSubmitting(true);
    await registerNewsletterEmail(v);
    setSubmitting(false);
    setDone(true);
    setTimeout(() => { onConfirm(); }, 1200);
  }

  return (
    <div
      className="wlgate__backdrop"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="wlgate__modal"
        role="dialog"
        aria-modal="true"
        aria-label="Download do relatório PDF"
      >
        <button className="wlgate__close" onClick={onClose} aria-label="Fechar">×</button>
        <img className="wlgate__logo" src={WL_LOGO} alt="Waveled" />

        {done ? (
          <div className="wlgate__ok">
            <div className="wlgate__ok-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="66" height="66" fill="#0019ff" viewBox="0 0 16 16">
                <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425z"/>
              </svg>
            </div>
            <div className="wlgate__ok-title">Tudo pronto!</div>
            <div className="wlgate__ok-sub">O download vai começar em instantes…</div>
          </div>
        ) : (
          <>
            <div className="wlgate__title">Descarregar Relatório de configuração</div>
            <div className="wlgate__sub">Introduza o seu email para descarregar o relatório de configuração.</div>
            <input
              className={`wlgate__input${err ? " wlgate__input--err" : ""}`}
              type="email"
              placeholder="O seu email"
              value={email}
              onChange={e => { setEmail(e.target.value); if (err) setErr(""); }}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              autoFocus
            />
            {err && <p className="wlgate__err">{err}</p>}
            <p className="wlgate__consent">
              Ao submeter o formulário, aceita as{" "}
              <a href="/privacy_and_policy" target="_blank" rel="noopener noreferrer">
                políticas de privacidade
              </a>
              {" "}e ser contactado pela equipa da Waveled.
            </p>
            <button className="send-btn tekup-default-btn" disabled={submitting} onClick={handleSubmit}>
              {submitting
                ? <><span className="cfg-spinner" />A processar…</>
                : <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                      <polyline points="7,10 12,15 17,10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Descarregar
                  </>}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   DEBOUNCE HOOK
════════════════════════════════════════════ */
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/* ════════════════════════════════════════════
   STAT CARD COMPONENT
════════════════════════════════════════════ */
function StatCard({ label, value, unit, wide, badge }) {
  return (
    <div className={`cfg-stat-card${wide ? " wide" : ""}`}>
      {badge && <div className="cfg-stat-badge">{badge}</div>}
      <div className="cfg-stat-lbl">{label}</div>
      <div className="cfg-stat-val">{value}</div>
      {unit && <div className="cfg-stat-unit">{unit}</div>}
    </div>
  );
}

/* ════════════════════════════════════════════
   RENDERERS
════════════════════════════════════════════ */
function SingleStats({ data }) {
  const d = data?.data || data;
  const L = d?.layout || d?.optimalLayout || d;
  const S = d?.statistics || d?.stats || {};
  const D = d?.actualDimensions || d?.dimensions || {};
  const cols = L?.columns ?? L?.cols ?? S?.columns ?? "";
  const rows = L?.rows ?? S?.rows ?? "";
  const total = L?.totalCabinets ?? L?.total ?? (typeof cols === "number" && typeof rows === "number" ? cols * rows : "");
  const R = d?.totalResolution || d?.resolution || S?.resolution || {};
  const pw = d?.totalPower || S?.totalPower;
  const wt = d?.totalWeight || S?.totalWeight;

  return (
    <div className="cfg-stat-grid">
      <StatCard label="Colunas" value={cols} unit="gabinetes" />
      <StatCard label="Linhas" value={rows} unit="gabinetes" />
      <StatCard label="Total de Gabinetes" value={total} unit="unidades" badge="WAVE" />
      {D.width !== undefined && <StatCard label="Largura Real" value={typeof D.width === "number" ? D.width.toFixed(2) : D.width} unit="m" />}
      {D.height !== undefined && <StatCard label="Altura Real" value={typeof D.height === "number" ? D.height.toFixed(2) : D.height} unit="m" />}
      {R.width && <StatCard label="Resolução Total" value={`${R.width} × ${R.height}`} unit="píxeis" wide />}
      {pw != null && <StatCard label="Potência Máx." value={typeof pw === "number" ? pw.toFixed(0) : pw} unit="W" />}
      {wt != null && <StatCard label="Peso Total" value={typeof wt === "number" ? wt.toFixed(1) : wt} unit="kg" />}
    </div>
  );
}

function MultiStats({ data }) {
  const d = data?.data || data;
  const combos = d?.combinations || d?.results || (Array.isArray(d) ? d : [d]);
  return (
    <div>
      {combos.slice(0, 5).map((c, i) => {
        const score = c?.score ?? c?.coverageScore ?? c?.coveragePercentage ?? "";
        const sd = typeof score === "number" ? score.toFixed(1) + "%" : score;
        const area = c?.totalArea ?? c?.coveredArea ?? "";
        const ad = typeof area === "number" ? area.toFixed(2) + " m²" : area;
        return (
          <div key={i} className="cfg-combo-card">
            <div className="cfg-combo-title">Combinação {i + 1}</div>
            {(c?.cabinets || c?.layout || []).map((cc, j) => (
              <div key={j} className="cfg-combo-row">
                <span className="cfg-combo-row-label">Gabinete {j + 1}</span>
                <span>{cc?.columns ?? cc?.cols ?? "?"} × {cc?.rows ?? "?"} unidades</span>
              </div>
            ))}
            <div className="cfg-combo-row">
              <span className="cfg-combo-row-label">Cobertura</span>
              <span style={{ color: "var(--cfg-blue)", fontWeight: 700 }}>{sd}</span>
            </div>
            <div className="cfg-combo-row">
              <span className="cfg-combo-row-label">Área Total</span>
              <span>{ad}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PreviewPanel({ data }) {
  const d = data?.data || data;
  const pv = d?.preview || d?.svgPreview || d?.visualization || {};
  const svgStr = pv?.svg || d?.svg || "";
  if (!svgStr && !pv?.url) return null;
  return (
    <div className="cfg-preview-wrap">
      <div className="cfg-preview-lbl">Pré-visualização</div>
      {svgStr
        ? <div dangerouslySetInnerHTML={{ __html: svgStr }} />
        : <img src={pv.url} alt="preview" />}
    </div>
  );
}

/* ════════════════════════════════════════════
   PDF EXPORT UTILITY
════════════════════════════════════════════ */
async function exportPdfUtil({ pane, wcCalc, statsEl, previewEl, cfg }) {
  const { jsPDF } = window.jspdf;

  let cfgHtml = "";
  let statsHtml = "";
  let previewHtml = "";

  const cfgCardStyle = `background:#EFF6FF;border:1.5px solid #DBEAFE;border-radius:8px;padding:10px 12px`;
  const cfgLblStyle  = `font-size:8px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#6B7280;margin-bottom:3px`;
  const cfgValStyle  = `font-size:12px;font-weight:700;color:#111827;word-break:break-all`;
  const statCardStyle = `background:#EFF6FF;border:1.5px solid #DBEAFE;border-radius:8px;padding:10px 12px`;
  const statLblStyle  = `font-size:8px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#6B7280;margin-bottom:3px`;
  const statValStyle  = `font-size:15px;font-weight:700;color:#0019ff;line-height:1`;
  const statUnitStyle = `font-size:8px;color:#6B7280;margin-top:2px`;

  if (pane === "wc") {
    const c = wcCalc;
    const rows = [
      ["Largura da Parede", `${c.wallW} m`], ["Altura da Parede", `${c.wallH} m`],
      ["Pixel Pitch", `${c.pitch} mm`], ["Largura Gabinete", `${c.cabW} mm`],
      ["Altura Gabinete", `${c.cabH} mm`], ["Colunas × Linhas", `${c.cols} × ${c.rows}`],
      ["Dimensão Real", `${c.realW} × ${c.realH} m`], ["Área do Ecrã", `${c.area} m²`],
      ["Resolução Total", `${c.resW} × ${c.resH} px`], ["Dist. Visualização", `${c.viewDist} m`],
    ];
    cfgHtml = `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px">${rows.map(([l, val]) =>
      `<div style="${cfgCardStyle}">
        <div style="${cfgLblStyle}">${l}</div>
        <div style="${cfgValStyle}">${val}</div>
      </div>`).join("")}</div>`;

    statsHtml = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px">${
      [["Colunas", c.cols, "gabinetes"], ["Linhas", c.rows, "gabinetes"], ["Total Gabinetes", c.total, "unidades"],
       ["Largura Real", c.realW + " m", "actual"], ["Altura Real", c.realH + " m", "actual"],
       ["Pixel Pitch", c.pitch, "mm"], ["Distância Ideal", c.viewDist, "m"], ["Área", c.area, "m²"]]
        .map(([l, val, u]) =>
          `<div style="${statCardStyle}">
            <div style="${statLblStyle}">${l}</div>
            <div style="${statValStyle}">${val}</div>
            <div style="${statUnitStyle}">${u}</div>
          </div>`).join("")}</div>`;

    if (window.html2canvas) {
      try {
        const stageEl = document.getElementById("cfg-wc-stage-el");
        if (stageEl) {
          const canvas = await window.html2canvas(stageEl, {
            scale: 1.5, useCORS: true, allowTaint: true, logging: false,
          });
          previewHtml = `<div style="border:1.5px solid #DBEAFE;border-radius:10px;overflow:hidden"><img src="${canvas.toDataURL("image/jpeg", 0.88)}" style="width:100%;height:auto;display:block"/></div>`;
        }
      } catch (e) { /* skip preview if capture fails */ }
    }
  } else {
    if (statsEl) {
      statsHtml = statsEl.innerHTML
        .replace(/cfg-stat-card/g, "x-stat-card")
        .replace(/cfg-stat-lbl/g, "x-stat-lbl")
        .replace(/cfg-stat-val/g, "x-stat-val")
        .replace(/cfg-stat-unit/g, "x-stat-unit")
        .replace(/cfg-stat-badge/g, "x-stat-badge");
      statsHtml = statsHtml.replace(/class="x-stat-card/g,
        `style="${statCardStyle}" class="x-stat-card`);
      statsHtml = statsHtml
        .replace(/class="x-stat-val"/g, `style="${statValStyle}"`)
        .replace(/class="x-stat-lbl"/g, `style="${statLblStyle}"`)
        .replace(/class="x-stat-unit"/g, `style="${statUnitStyle}"`);
      statsHtml = `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px">${statsHtml}</div>`;
    }
    if (previewEl) {
      const svgEl = previewEl.querySelector("svg");
      const imgEl = previewEl.querySelector("img");
      if (svgEl) {
        const s = new XMLSerializer();
        const enc = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s.serializeToString(svgEl));
        previewHtml = `<div style="border:1.5px solid #DBEAFE;border-radius:10px;overflow:hidden"><img src="${enc}" style="width:100%;height:auto;display:block;max-height:280px;object-fit:contain"/></div>`;
      } else if (imgEl) {
        previewHtml = `<div style="border:1.5px solid #DBEAFE;border-radius:10px;overflow:hidden"><img src="${imgEl.src}" style="width:100%;height:auto;display:block;max-height:280px;object-fit:contain"/></div>`;
      }
    }
    if (cfg) {
      const rows = cfg.type === "single" ? [
        ["Modelo de Gabinete", cfg.modelLabel || cfg.model || ""],
        ["Gabinete (L×A)", `${cfg.cabW || ""} × ${cfg.cabH || ""} mm`],
        ["Largura da Parede", `${cfg.wallW} ${cfg.unit === "meters" ? "m" : cfg.unit === "feet" ? "pés" : "mm"}`],
        ["Altura da Parede", `${cfg.wallH} ${cfg.unit === "meters" ? "m" : cfg.unit === "feet" ? "pés" : "mm"}`],
        ["Pixel Pitch", `${cfg.pixelPitch || cfg.pitch || ""} mm`],
        ["Peso/Gabinete", `${cfg.weight || ""} kg`],
        ["Potência Máxima", `${cfg.maxPower || ""} W`],
        ["Potência Típica", `${cfg.typPower || ""} W`],
      ] : [
        ["Largura da Parede", `${cfg.wallW} m`], ["Altura da Parede", `${cfg.wallH} m`],
        ["Pixel Pitch", `${cfg.pitch} mm`], ["Largura Gabinete", `${cfg.cabW} mm`],
      ];
      cfgHtml = `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px">${rows.map(([l, val]) =>
        `<div style="${cfgCardStyle}">
          <div style="${cfgLblStyle}">${l}</div>
          <div style="${cfgValStyle}">${val}</div>
        </div>`).join("")}</div>`;
    }
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString("pt-PT", { day: "2-digit", month: "long", year: "numeric" });

  let stage = document.getElementById("cfg-pdf-stage");
  if (!stage) {
    stage = document.createElement("div");
    stage.id = "cfg-pdf-stage";
    stage.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:794px;background:#fff;z-index:-1;font-family:sans-serif;";
    document.body.appendChild(stage);
  }

  stage.innerHTML = `
    <div style="width:794px;min-height:1123px;background:#fff;padding:52px 52px 44px;font-family:sans-serif">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:28px;padding-bottom:18px;border-bottom:3px solid #0019ff">
        <img src="${WL_LOGO}" style="height:38px;object-fit:contain" crossorigin="anonymous" alt="Waveled"/>
        <div style="font-size:10px;color:#9CA3AF;text-align:right;line-height:1.7">Relatório de Configuração LED<br/>Gerado em ${dateStr}</div>
      </div>
      <div style="height:4px;background:linear-gradient(90deg,#0019ff,#1447C0,#0019ff);border-radius:2px;margin-bottom:28px"></div>
      ${cfgHtml ? `<div style="font-size:9px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#9CA3AF;margin:24px 0 10px">Configuração do Projecto</div>${cfgHtml}` : ""}
      <div style="font-size:9px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#9CA3AF;margin:24px 0 10px">Resultados do Cálculo</div>
      ${statsHtml}
      ${previewHtml ? `<div style="font-size:9px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#9CA3AF;margin:24px 0 10px">Pré-visualização do Layout</div>${previewHtml}` : ""}
      <div style="margin-top:36px;padding-top:14px;border-top:1px solid #E5E7EB;display:flex;align-items:center;justify-content:space-between;font-size:9px;color:#9CA3AF">
        <span>Waveled  LED Display Solutions · waveled.com</span>
        <span>${dateStr}</span>
      </div>
    </div>`;

  await new Promise(r => setTimeout(r, 600));

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = 210, H = 297;

  await new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 794; c.height = 1123;
      c.getContext("2d").drawImage(img, 0, 0, 794, 1123);
      pdf.addImage(c.toDataURL("image/jpeg", 0.93), "JPEG", 0, 0, W, H);
      resolve();
    };
    img.onerror = () => {
      pdf.setFillColor(10, 10, 10);
      pdf.rect(0, 0, W, H, "F");
      resolve();
    };
    img.src = PDF_COVER + "&t=" + Date.now();
  });

  pdf.addPage();
  if (window.html2canvas) {
    const canvas2 = await window.html2canvas(stage.querySelector("div"), {
      scale: 2, useCORS: true, allowTaint: true, backgroundColor: "#ffffff", logging: false, width: 794,
    });
    const ratio = canvas2.width / canvas2.height;
    const pdfH = Math.min(H, W / ratio);
    pdf.addImage(canvas2.toDataURL("image/jpeg", 0.93), "JPEG", 0, 0, W, pdfH);
  }

  stage.innerHTML = "";
  pdf.save(`waveled-config-${Date.now()}.pdf`);
}

/* ════════════════════════════════════════════
   WAVECONFIG TAB
════════════════════════════════════════════ */
function WaveConfigTab({ onRequestExport }) {
  const [wallW, setWallW] = useState(5);
  const [wallH, setWallH] = useState(3);
  const [pitch, setPitch] = useState(1.5625);
  const [cabW, setCabW] = useState(500);
  const [cabH, setCabH] = useState(1000);
  const [bgMode, setBgMode] = useState("video");
  const [exporting, setExporting] = useState(false);
  const videoRef = useRef(null);

  const cols = Math.floor((wallW * 1000) / cabW);
  const rows = Math.floor((wallH * 1000) / cabH);
  const total = cols * rows;
  const realW = (cols * cabW / 1000).toFixed(2);
  const realH = (rows * cabH / 1000).toFixed(2);
  const pxPerCabW = Math.round(cabW / pitch);
  const pxPerCabH = Math.round(cabH / pitch);
  const resW = cols * pxPerCabW;
  const resH = rows * pxPerCabH;
  const viewDist = (pitch * 3000 / 1000).toFixed(1);
  const area = (parseFloat(realW) * parseFloat(realH)).toFixed(2);
  const pixelSize = Math.max(2, pitch * 1.8);
  const gridOpacity = Math.min(0.45, Math.max(0.06, (pitch - 0.5) / 12));

  const wcCalc = { wallW, wallH, pitch, cabW, cabH, cols, rows, total, realW, realH, resW, resH, viewDist, area };

  useEffect(() => {
    if (bgMode === "video" && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [bgMode]);

  function handleExportClick() {
    const doActualExport = async () => {
      setExporting(true);
      try {
        await exportPdfUtil({ pane: "wc", wcCalc });
      } catch (e) {
        alert("Erro ao exportar: " + e.message);
      } finally {
        setExporting(false);
      }
    };
    onRequestExport(doActualExport);
  }

  return (
    <div>
      <div className="cfg-wc-stage" id="cfg-wc-stage-el">
        <video
          ref={videoRef}
          className="cfg-wc-bg-video"
          src="https://www.pexels.com/pt-br/download/video/5865597/"
          autoPlay loop muted playsInline
          style={{ display: bgMode === "video" ? "" : "none" }}
        />
        <img
          className="cfg-wc-bg-image"
          src="https://images.pexels.com/photos/7782949/pexels-photo-7782949.jpeg"
          alt="background" crossOrigin="anonymous"
          style={{ display: bgMode === "image" ? "block" : "none" }}
        />
        <div className="cfg-wc-led-grid" style={{
          backgroundSize: `${pixelSize}px ${pixelSize}px`,
          backgroundImage: `linear-gradient(rgba(0,0,0,${gridOpacity}) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,${gridOpacity}) 1px, transparent 1px)`,
        }} />
        <div className="cfg-wc-overlay">
          <div className="cfg-wc-tag">Waveled  WaveConfig</div>
          <div className="cfg-wc-dims">
            <strong>{cols && rows ? `${realW} × ${realH} m` : " × "}</strong>
            <span>{cols && rows ? `${cols}×${rows} gabinetes · ${resW}×${resH}px` : "Configure para ver dimensões"}</span>
          </div>
        </div>
      </div>
      <br/>
      <Alert variant="primary">
        <Alert.Heading className="text-primary">Serviço de Renting</Alert.Heading>
        <p>
          Disponibilizamos soluções de renting para painéis LED, permitindo acesso
          a tecnologia moderna e de alta qualidade sem necessidade de um investimento
          inicial elevado. Uma solução prática, flexível e adaptada às necessidades
          do seu negócio.
        </p>
        <hr />
        <ContactModal triggerButton={
          <button className="tekup-default-btn">
            Solicitar Agora
          </button>
        } />
      </Alert>

      <div className="cfg-wc-controls">
        <div className="cfg-sec" style={{ marginTop: 0 }}>Configuração do Ecrã</div>
        <div className="cfg-wc-controls-grid">
          {[
            { label: "Largura da Parede (m)", val: wallW.toFixed(1) + " m", min: 1, max: 20, step: 0.5, value: wallW, set: setWallW },
            { label: "Altura da Parede (m)", val: wallH.toFixed(1) + " m", min: 0.5, max: 12, step: 0.5, value: wallH, set: setWallH },
            { label: "Pixel Pitch (mm)", val: pitch.toFixed(2) + " mm", min: 0.9, max: 6, step: 0.1, value: pitch, set: setPitch },
            { label: "Largura Gabinete (mm)", val: cabW + " mm", min: 100, max: 1000, step: 50, value: cabW, set: setCabW },
            { label: "Altura Gabinete (mm)", val: cabH + " mm", min: 100, max: 1500, step: 50, value: cabH, set: setCabH },
          ].map(({ label, val, min, max, step, value, set }) => (
            <div key={label} className="cfg-wc-ctrl-group">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="cfg-wc-ctrl-label">{label}</span>
                <span className="cfg-wc-ctrl-val">{val}</span>
              </div>
              <input type="range" className="cfg-wc-range" min={min} max={max} step={step} value={value}
                onChange={e => set(parseFloat(e.target.value))} />
            </div>
          ))}
          <div className="cfg-wc-ctrl-group">
            <div className="cfg-wc-ctrl-label" style={{ marginBottom: 8 }}>Fundo da Pré-visualização</div>
            <div className="cfg-wc-bg-toggle">
              <button className={`cfg-wc-bg-btn${bgMode === "video" ? " active" : ""}`} onClick={() => setBgMode("video")}>▶ Vídeo</button>
              <button className={`cfg-wc-bg-btn${bgMode === "image" ? " active" : ""}`} onClick={() => setBgMode("image")}>⬛ Imagem</button>
            </div>
          </div>
        </div>
      </div>

      <div className="cfg-wc-results">
        <div className="cfg-sec" style={{ marginTop: 0 }}>Resultado em Tempo Real</div>
        <div className="cfg-wc-results-grid">
          {[
            ["Colunas", cols || "", "gabinetes"],
            ["Linhas", rows || "", "gabinetes"],
            ["Total Gabinetes", total || "", "unidades"],
            ["Resolução Total", cols && rows ? `${resW}×${resH}` : "", "píxeis"],
            ["Dimensão Real", cols && rows ? `${realW}×${realH}` : "", "m × m"],
            ["Pixel Pitch", pitch.toFixed(2), "mm"],
            ["Dist. Visualização", viewDist, "metros"],
            ["Área do Ecrã", cols && rows ? area : "", "m²"],
          ].map(([lbl, val, unit]) => (
            <div key={lbl} className="cfg-wc-res-card">
              <div className="cfg-wc-res-lbl">{lbl}</div>
              <div className="cfg-wc-res-val">{val}</div>
              <div className="cfg-wc-res-unit">{unit}</div>
            </div>
          ))}
        </div>
        <div className="cfg-wc-export-row">
          <button className="cfg-wc-export-btn" disabled={exporting} onClick={handleExportClick}>
            {exporting
              ? <><span className="cfg-spinner" />A exportar...</>
              : <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>Exportar PDF</>}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   PAINEL ÚNICO TAB
════════════════════════════════════════════ */
function PainelUnicoTab({ onRequestExport }) {
  const [model, setModel] = useState("");
  const [wallW, setWallW] = useState("5");
  const [wallH, setWallH] = useState("3");
  const [unit, setUnit] = useState("meters");
  const [power, setPower] = useState(true);
  const [weight, setWeight] = useState(true);
  const [state, setState] = useState("empty");
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [showJson, setShowJson] = useState(false);
  const [exporting, setExporting] = useState(false);
  const statsRef = useRef(null);
  const previewRef = useRef(null);
  const storedCfg = useRef(null);
  const abortRef = useRef(null);

  const dModel  = useDebounce(model,  600);
  const dWallW  = useDebounce(wallW,  600);
  const dWallH  = useDebounce(wallH,  600);
  const dUnit   = useDebounce(unit,   600);
  const dPower  = useDebounce(power,  600);
  const dWeight = useDebounce(weight, 600);

  useEffect(() => {
    if (!dModel) { setState("empty"); setResult(null); return; }
    const w = parseFloat(dWallW);
    const h = parseFloat(dWallH);
    if (!w || !h || w <= 0 || h <= 0) return;

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState("loading");

    const c = CABINETS[dModel];
    const cfg = {
      type: "single",
      model: dModel,
      modelLabel: c?.label || dModel,
      wallW: dWallW,
      wallH: dWallH,
      unit: dUnit,
      cabW: c?.w,
      cabH: c?.h,
      pixelPitch: c?.pp,
      weight: c?.wt,
      maxPower: c?.mp,
      typPower: c?.tp,
      includePower: dPower,
      includeWeight: dWeight,
    };

    (async () => {
      try {
        const data = await callApi("/api/calculate/optimal-layout-with-preview", {
          cabinetSpecs: cabSpec(dModel),
          roomConfig: { dimensions: { width: w, height: h }, unit: dUnit },
          options: { includePower: dPower, includeWeight: dWeight },
        });
        if (controller.signal.aborted) return;
        storedCfg.current = cfg;
        setResult(data);
        setState("content");
      } catch (e) {
        if (controller.signal.aborted) return;
        setErrorMsg(e.message);
        setState("error");
      }
    })();

    return () => controller.abort();
  }, [dModel, dWallW, dWallH, dUnit, dPower, dWeight]);

  function handleExportClick() {
    const doActualExport = async () => {
      setExporting(true);
      try {
        await exportPdfUtil({ pane: "single", statsEl: statsRef.current, previewEl: previewRef.current, cfg: storedCfg.current });
      } catch (e) {
        alert("Erro: " + e.message);
      } finally {
        setExporting(false);
      }
    };
    onRequestExport(doActualExport);
  }

  return (
    <div className="cfg-two-col">
      <div className="cfg-card">
        <div className="cfg-card-hd">
          <div className="cfg-card-title">Layout de Painel Único</div>
          <div className="cfg-card-sub">O cálculo actualiza-se automaticamente ao alterar qualquer configuração.</div>
        </div>
        <div className="cfg-card-body">
          <div className="cfg-sec">Selecção de Gabinete</div>
          <div className="cfg-field">
            <label className="cfg-field-label">Modelo de Gabinete</label>
            <select className="cfg-fs" value={model} onChange={e => setModel(e.target.value)}>
              <option value="">Seleccionar modelo...</option>
              <optgroup label="Wave Slim III MIP 1.5">
                {["uslimiii-mip-15-500x1000","uslimiii-mip-15-500x500","uslimiii-mip-15-500x250","uslimiii-mip-15-250x500","uslimiii-mip-15-250x750","uslimiii-mip-15-750x250"].map(k => (
                  <option key={k} value={k}>{CABINETS[k].label}  {CABINETS[k].w}×{CABINETS[k].h} mm</option>
                ))}
              </optgroup>
              <optgroup label="Wave Mini W 0.9">
                {["uminiw-09-600x337","uminiw-09-300x337"].map(k => (
                  <option key={k} value={k}>{CABINETS[k].label}  {CABINETS[k].w}×{CABINETS[k].h} mm</option>
                ))}
              </optgroup>
            </select>
          </div>
          <div className="cfg-sec">Dimensões da Parede</div>
          <div className="cfg-row2">
            <div className="cfg-field">
              <label className="cfg-field-label">Largura</label>
              <input type="number" className="cfg-fi" value={wallW} onChange={e => setWallW(e.target.value)} step="0.1" min="0.1"/>
            </div>
            <div className="cfg-field">
              <label className="cfg-field-label">Altura</label>
              <input type="number" className="cfg-fi" value={wallH} onChange={e => setWallH(e.target.value)} step="0.1" min="0.1"/>
            </div>
          </div>
          <div className="cfg-field">
            <label className="cfg-field-label">Unidade</label>
            <select className="cfg-fs" value={unit} onChange={e => setUnit(e.target.value)}>
              <option value="meters">Metros</option>
              <option value="feet">Pés</option>
            </select>
          </div>
          <div className="cfg-sec">Parâmetros Opcionais</div>
          <label className="cfg-check-row">
            <input type="checkbox" checked={power} onChange={e => setPower(e.target.checked)}/>
            <span>Incluir Consumo Energético</span>
          </label>
          <label className="cfg-check-row">
            <input type="checkbox" checked={weight} onChange={e => setWeight(e.target.checked)}/>
            <span>Incluir Dados de Peso</span>
          </label>
        </div>
      </div>

      <div className="cfg-result-card">
        {state === "empty" && (
          <div className="cfg-result-empty">
            <div className="cfg-result-empty-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                <rect x="3" y="3" width="18" height="18" rx="3"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="3" y1="15" x2="21" y2="15"/>
                <line x1="9" y1="9" x2="9" y2="21"/>
                <line x1="15" y1="9" x2="15" y2="21"/>
              </svg>
            </div>
            <div className="cfg-result-empty-title">Seleccione um modelo</div>
            <div className="cfg-result-empty-sub">Os resultados aparecerão automaticamente assim que seleccionar um gabinete.</div>
          </div>
        )}
        {state === "loading" && (
          <div className="cfg-result-loading">
            <div className="cfg-spinner-ring"/>
            <span>A calcular layout...</span>
          </div>
        )}
        {state === "error" && (
          <div className="cfg-result-empty">
            <div className="cfg-err-box" style={{ margin: 0 }}>{errorMsg}</div>
          </div>
        )}
        {state === "content" && result && (
          <div className="cfg-result-content">
            <div className="cfg-result-header">
              <div className="cfg-result-title">Resultados do Layout</div>
              <button className="cfg-export-btn" disabled={exporting} onClick={handleExportClick}>
                {exporting
                  ? <><span className="cfg-spinner cfg-spinner-dark"/>A exportar...</>
                  : <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>Exportar PDF</>}
              </button>
            </div>
            <div ref={statsRef}><SingleStats data={result} /></div>
            <div ref={previewRef}><PreviewPanel data={result} /></div>
            <button style={{display:"none"}} className="cfg-json-toggle" onClick={() => setShowJson(v => !v)}>
              {showJson ? "Ocultar JSON" : "Ver JSON"}
            </button>
            {showJson && <pre className="cfg-json-pre">{JSON.stringify(result, null, 2)}</pre>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   UM CLIQUE TAB
════════════════════════════════════════════ */
function UmCliqueTab({ onRequestExport }) {
  const [mode, setMode] = useState("single");
  const [sModel, setSModel] = useState("");
  const [sWallW, setSWallW] = useState("5");
  const [sWallH, setSWallH] = useState("3");
  const [sUnit, setSUnit] = useState("meters");
  const [mMain, setMMain] = useState("");
  const [mWallW, setMWallW] = useState("5000");
  const [mWallH, setMWallH] = useState("3000");
  const [preset, setPreset] = useState("custom");
  const [showDims, setShowDims] = useState(true);
  const [showPerson, setShowPerson] = useState(false);
  const [power, setPower] = useState(true);
  const [weight, setWeight] = useState(true);
  const [state, setState] = useState("empty");
  const [result, setResult] = useState(null);
  const [resultTitle, setResultTitle] = useState("Resultados");
  const [errorMsg, setErrorMsg] = useState("");
  const [showJson, setShowJson] = useState(false);
  const [exporting, setExporting] = useState(false);
  const statsRef = useRef(null);
  const previewRef = useRef(null);
  const storedCfg = useRef(null);
  const abortRef = useRef(null);

  const dMode      = useDebounce(mode,      300);
  const dSModel    = useDebounce(sModel,    600);
  const dSWallW    = useDebounce(sWallW,    600);
  const dSWallH    = useDebounce(sWallH,    600);
  const dSUnit     = useDebounce(sUnit,     600);
  const dMMain     = useDebounce(mMain,     600);
  const dMWallW    = useDebounce(mWallW,    600);
  const dMWallH    = useDebounce(mWallH,    600);
  const dShowDims  = useDebounce(showDims,  600);
  const dShowPerson= useDebounce(showPerson,600);
  const dPower     = useDebounce(power,     600);
  const dWeight    = useDebounce(weight,    600);

  useEffect(() => {
    if (dMode === "single") {
      if (!dSModel) { setState("empty"); setResult(null); return; }
      const w = parseFloat(dSWallW);
      const h = parseFloat(dSWallH);
      if (!w || !h || w <= 0 || h <= 0) return;
    } else {
      if (!dMMain) { setState("empty"); setResult(null); return; }
      const w = parseFloat(dMWallW);
      const h = parseFloat(dMWallH);
      if (!w || !h || w <= 0 || h <= 0) return;
    }

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState("loading");
    const previewOpts = { showDimensions: dShowDims, showPersonReference: dShowPerson };
    const optParams   = { includePower: dPower, includeWeight: dWeight };

    (async () => {
      try {
        let endpoint, body, cfg;

        if (dMode === "single") {
          const c = CABINETS[dSModel];
          endpoint = "/api/calculate/optimal-layout-with-preview";
          body = {
            cabinetSpecs: cabSpec(dSModel),
            roomConfig: { dimensions: { width: parseFloat(dSWallW), height: parseFloat(dSWallH) }, unit: dSUnit },
            previewOptions: previewOpts,
            options: optParams,
          };
          cfg = {
            type: "single", model: dSModel, modelLabel: c?.label || dSModel,
            wallW: dSWallW, wallH: dSWallH, unit: dSUnit,
            cabW: c?.w, cabH: c?.h, pixelPitch: c?.pp, weight: c?.wt, maxPower: c?.mp, typPower: c?.tp,
            ...optParams,
          };
        } else {
          const mc = CABINETS[dMMain];
          endpoint = "/api/calculate/smart-combination-with-preview";
          body = {
            cabinetSpecs: [cabSpec(dMMain)],
            roomConfig: { dimensions: { width: parseFloat(dMWallW), height: parseFloat(dMWallH) }, unit: "millimeters" },
            previewOptions: previewOpts,
            options: optParams,
          };
          cfg = {
            type: "multi", mainModel: dMMain, mainLabel: mc?.label || dMMain,
            wallW: dMWallW, wallH: dMWallH, ...optParams,
          };
        }

        const data = await callApi(endpoint, body);
        if (controller.signal.aborted) return;
        setResultTitle(dMode === "single" ? "Resultados  Painel Único" : "Resultados  Multi-Painel");
        storedCfg.current = cfg;
        setResult(data);
        setState("content");
      } catch (e) {
        if (controller.signal.aborted) return;
        setErrorMsg(e.message);
        setState("error");
      }
    })();

    return () => controller.abort();
  }, [dMode, dSModel, dSWallW, dSWallH, dSUnit, dMMain, dMWallW, dMWallH, dShowDims, dShowPerson, dPower, dWeight]);

  useEffect(() => {
    setState("empty");
    setResult(null);
  }, [mode]);

  function handleExportClick() {
    const doActualExport = async () => {
      setExporting(true);
      try {
        await exportPdfUtil({ pane: "oc", statsEl: statsRef.current, previewEl: previewRef.current, cfg: storedCfg.current });
      } catch (e) {
        alert("Erro: " + e.message);
      } finally {
        setExporting(false);
      }
    };
    onRequestExport(doActualExport);
  }

  const presets = ["custom", "fhd", "uhd", "8k"];

  return (
    <div>
      <div className="cfg-two-col">
        <div className="cfg-card">
          <div className="cfg-card-hd">
            <div className="cfg-card-title">Calcular + Pré-visualizar</div>
            <div className="cfg-card-sub">Resultados e pré-visualização SVG actualizados automaticamente.</div>
          </div>
          <div className="cfg-card-body">
            {mode === "single" ? (
              <>
                <div className="cfg-sec">Selecção de Gabinete</div>
                <div className="cfg-field">
                  <select className="cfg-fs" value={sModel} onChange={e => setSModel(e.target.value)}>
                    <option value="">Seleccionar modelo...</option>
                    <optgroup label="Wave Slim III MIP 1.5">
                      {["uslimiii-mip-15-500x1000","uslimiii-mip-15-500x500","uslimiii-mip-15-500x250","uslimiii-mip-15-250x500"].map(k => (
                        <option key={k} value={k}>{CABINETS[k].label}  {CABINETS[k].w}×{CABINETS[k].h} mm</option>
                      ))}
                    </optgroup>
                    <optgroup label="Wave Mini W 0.9">
                      {["uminiw-09-600x337","uminiw-09-300x337"].map(k => (
                        <option key={k} value={k}>{CABINETS[k].label}  {CABINETS[k].w}×{CABINETS[k].h} mm</option>
                      ))}
                    </optgroup>
                  </select>
                </div>
                <div className="cfg-sec">Preset de Resolução</div>
                <div className="cfg-preset-grid">
                  {presets.map(p => (
                    <button key={p} className={`cfg-preset-btn${preset === p ? " active" : ""}`} onClick={() => setPreset(p)}>
                      {p === "custom" ? "Personalizado" : p.toUpperCase()}
                    </button>
                  ))}
                </div>
                <div className="cfg-sec">Dimensões da Parede</div>
                <div className="cfg-row2">
                  <div className="cfg-field">
                    <label className="cfg-field-label">Largura</label>
                    <input type="number" className="cfg-fi" value={sWallW} onChange={e => setSWallW(e.target.value)} step="0.1" min="0.1"/>
                  </div>
                  <div className="cfg-field">
                    <label className="cfg-field-label">Altura</label>
                    <input type="number" className="cfg-fi" value={sWallH} onChange={e => setSWallH(e.target.value)} step="0.1" min="0.1"/>
                  </div>
                </div>
                <div className="cfg-field">
                  <label className="cfg-field-label">Unidade</label>
                  <select className="cfg-fs" value={sUnit} onChange={e => setSUnit(e.target.value)}>
                    <option value="meters">Metros</option>
                    <option value="feet">Pés</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="cfg-sec">Gabinete Principal</div>
                <div className="cfg-field">
                  <select className="cfg-fs" value={mMain} onChange={e => setMMain(e.target.value)}>
                    <option value="">Seleccionar gabinete principal...</option>
                    <optgroup label="Wave Slim III MIP 1.5">
                      {["uslimiii-mip-15-500x1000","uslimiii-mip-15-500x500"].map(k => (
                        <option key={k} value={k}>{CABINETS[k].label}  {CABINETS[k].w}×{CABINETS[k].h} mm</option>
                      ))}
                    </optgroup>
                    <optgroup label="Wave Mini W 0.9">
                      <option value="uminiw-09-600x337">{CABINETS["uminiw-09-600x337"].label}  600×337.5 mm</option>
                    </optgroup>
                  </select>
                </div>
                <div className="cfg-sec">Dimensões da Parede (mm)</div>
                <div className="cfg-row2">
                  <div className="cfg-field">
                    <label className="cfg-field-label">Largura (mm)</label>
                    <input type="number" className="cfg-fi" value={mWallW} onChange={e => setMWallW(e.target.value)} min="100"/>
                  </div>
                  <div className="cfg-field">
                    <label className="cfg-field-label">Altura (mm)</label>
                    <input type="number" className="cfg-fi" value={mWallH} onChange={e => setMWallH(e.target.value)} min="100"/>
                  </div>
                </div>
              </>
            )}
            <div className="cfg-sec">Opções de Pré-visualização</div>
            <label className="cfg-check-row">
              <input type="checkbox" checked={showDims} onChange={e => setShowDims(e.target.checked)}/>
              <span>Mostrar Dimensões</span>
            </label>
            <label className="cfg-check-row">
              <input type="checkbox" checked={showPerson} onChange={e => setShowPerson(e.target.checked)}/>
              <span>Mostrar Referência Humana</span>
            </label>
            <div className="cfg-sec">Parâmetros Opcionais</div>
            <label className="cfg-check-row">
              <input type="checkbox" checked={power} onChange={e => setPower(e.target.checked)}/>
              <span>Incluir Consumo Energético</span>
            </label>
            <label className="cfg-check-row">
              <input type="checkbox" checked={weight} onChange={e => setWeight(e.target.checked)}/>
              <span>Incluir Dados de Peso</span>
            </label>
          </div>
        </div>

        <div className="cfg-result-card">
          {state === "empty" && (
            <div className="cfg-result-empty">
              <div className="cfg-result-empty-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="cfg-result-empty-title">Seleccione um gabinete</div>
              <div className="cfg-result-empty-sub">Os resultados aparecerão automaticamente assim que seleccionar um gabinete.</div>
            </div>
          )}
          {state === "loading" && (
            <div className="cfg-result-loading">
              <div className="cfg-spinner-ring"/>
              <span>A processar pedido...</span>
            </div>
          )}
          {state === "error" && (
            <div className="cfg-result-empty">
              <div className="cfg-err-box" style={{ margin: 0 }}>{errorMsg}</div>
            </div>
          )}
          {state === "content" && result && (
            <div className="cfg-result-content">
              <div className="cfg-result-header">
                <div className="cfg-result-title">{resultTitle}</div>
                <button className="cfg-export-btn" disabled={exporting} onClick={handleExportClick}>
                  {exporting
                    ? <><span className="cfg-spinner cfg-spinner-dark"/>A exportar...</>
                    : <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>Exportar PDF</>}
                </button>
              </div>
              <div ref={statsRef}>
                {mode === "single" ? <SingleStats data={result} /> : <MultiStats data={result} />}
              </div>
              <div ref={previewRef}><PreviewPanel data={result} /></div>
              <button className="cfg-json-toggle" onClick={() => setShowJson(v => !v)}>
                {showJson ? "Ocultar JSON" : "Ver JSON"}
              </button>
              {showJson && <pre className="cfg-json-pre">{JSON.stringify(result, null, 2)}</pre>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   LOAD EXTERNAL SCRIPTS
════════════════════════════════════════════ */
function useExternalScripts() {
  useEffect(() => {
    const scripts = [
      "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
      "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
    ];
    scripts.forEach(src => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const s = document.createElement("script");
        s.src = src;
        document.head.appendChild(s);
      }
    });

    if (!document.querySelector('link[href*="Afacad"]')) {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Afacad:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap";
      document.head.appendChild(l);
    }
  }, []);
}

/* ════════════════════════════════════════════
   MAIN CONFIGURATOR PAGE
════════════════════════════════════════════ */
const Configurator = () => {
  const [activeTab, setActiveTab] = useState("wc");
  const [gateOpen, setGateOpen] = useState(false);
  const pendingExport = useRef(null);

  useExternalScripts();

  function handleRequestExport(exportFn) {
    pendingExport.current = exportFn;
    setGateOpen(true);
  }

  async function handleGateConfirm() {
    setGateOpen(false);
    if (pendingExport.current) {
      try {
        await pendingExport.current();
      } catch (e) {
        alert("Erro ao exportar PDF: " + e.message);
      } finally {
        pendingExport.current = null;
      }
    }
  }

  function handleGateClose() {
    setGateOpen(false);
    pendingExport.current = null;
  }

  return (
    <>
      <title>Configurador de Painéis LED</title>
      <style>{STYLES}</style>

      {/* PDF Gate Modal  rendered at root, uses wlgate__ namespace */}
      {gateOpen && (
        <PdfGateModal
          onConfirm={handleGateConfirm}
          onClose={handleGateClose}
        />
      )}

      <HeaderFour className="tekup-header-top bg-light1" />

      <br /><br />
      <section id="configurator-area">
        <div className="cfg-root">
          <div className="cfg-tab-bar">
            {[
              { id: "wc",     label: "WaveConfig" },
              { id: "single", label: "Painel Único" },
              { id: "oc",     label: "Um Clique" },
            ].map(tab => (
              <button
                key={tab.id}
                className={`cfg-tab-btn${activeTab === tab.id ? " active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="cfg-page">
            <div className={`cfg-pane${activeTab === "wc" ? " active" : ""}`}>
              <WaveConfigTab onRequestExport={handleRequestExport} />
            </div>
            <div className={`cfg-pane${activeTab === "single" ? " active" : ""}`}>
              <PainelUnicoTab onRequestExport={handleRequestExport} />
            </div>
            <div className={`cfg-pane${activeTab === "oc" ? " active" : ""}`}>
              <UmCliqueTab onRequestExport={handleRequestExport} />
            </div>
          </div>
        </div>
      </section>
      <FooterFour />
    </>
  );
};

export default Configurator;
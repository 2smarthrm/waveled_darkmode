"use client";
// ─── PhoneInput.jsx  Shared country phone selector ───────────────────────────
// Drop this file in your components folder and import from all three forms.
// Usage:
//   <PhoneInput value={form.telefone} onChange={(val) => setForm(f=>({...f, telefone: val}))} error={errors.telefone} />
// The `value` returned always includes the full international prefix, e.g. "+351 912345678"

import { useState, useRef, useEffect, useCallback } from "react";

/* ── 253 countries ─────────────────────────────────────────────────────────── */
export const COUNTRIES = [
  { name: "Afghanistan", code: "AF", phone: 93 },
  { name: "Åland Islands", code: "AX", phone: 358 },
  { name: "Albania", code: "AL", phone: 355 },
  { name: "Algeria", code: "DZ", phone: 213 },
  { name: "American Samoa", code: "AS", phone: 1684 },
  { name: "Andorra", code: "AD", phone: 376 },
  { name: "Angola", code: "AO", phone: 244 },
  { name: "Anguilla", code: "AI", phone: 1264 },
  { name: "Antarctica", code: "AQ", phone: 672 },
  { name: "Antigua and Barbuda", code: "AG", phone: 1268 },
  { name: "Argentina", code: "AR", phone: 54 },
  { name: "Armenia", code: "AM", phone: 374 },
  { name: "Aruba", code: "AW", phone: 297 },
  { name: "Australia", code: "AU", phone: 61 },
  { name: "Austria", code: "AT", phone: 43 },
  { name: "Azerbaijan", code: "AZ", phone: 994 },
  { name: "Bahamas", code: "BS", phone: 1242 },
  { name: "Bahrain", code: "BH", phone: 973 },
  { name: "Bangladesh", code: "BD", phone: 880 },
  { name: "Barbados", code: "BB", phone: 1246 },
  { name: "Belarus", code: "BY", phone: 375 },
  { name: "Belgium", code: "BE", phone: 32 },
  { name: "Belize", code: "BZ", phone: 501 },
  { name: "Benin", code: "BJ", phone: 229 },
  { name: "Bermuda", code: "BM", phone: 1441 },
  { name: "Bhutan", code: "BT", phone: 975 },
  { name: "Bolivia", code: "BO", phone: 591 },
  { name: "Bosnia and Herzegovina", code: "BA", phone: 387 },
  { name: "Botswana", code: "BW", phone: 267 },
  { name: "Brazil", code: "BR", phone: 55 },
  { name: "British Indian Ocean Territory", code: "IO", phone: 246 },
  { name: "Brunei", code: "BN", phone: 673 },
  { name: "Bulgaria", code: "BG", phone: 359 },
  { name: "Burkina Faso", code: "BF", phone: 226 },
  { name: "Burundi", code: "BI", phone: 257 },
  { name: "Cambodia", code: "KH", phone: 855 },
  { name: "Cameroon", code: "CM", phone: 237 },
  { name: "Canada", code: "CA", phone: 1 },
  { name: "Cape Verde", code: "CV", phone: 238 },
  { name: "Cayman Islands", code: "KY", phone: 1345 },
  { name: "Central African Republic", code: "CF", phone: 236 },
  { name: "Chad", code: "TD", phone: 235 },
  { name: "Chile", code: "CL", phone: 56 },
  { name: "China", code: "CN", phone: 86 },
  { name: "Colombia", code: "CO", phone: 57 },
  { name: "Comoros", code: "KM", phone: 269 },
  { name: "Congo", code: "CG", phone: 242 },
  { name: "Congo, DR", code: "CD", phone: 243 },
  { name: "Cook Islands", code: "CK", phone: 682 },
  { name: "Costa Rica", code: "CR", phone: 506 },
  { name: "Côte d'Ivoire", code: "CI", phone: 225 },
  { name: "Croatia", code: "HR", phone: 385 },
  { name: "Cuba", code: "CU", phone: 53 },
  { name: "Curaçao", code: "CW", phone: 599 },
  { name: "Cyprus", code: "CY", phone: 357 },
  { name: "Czech Republic", code: "CZ", phone: 420 },
  { name: "Denmark", code: "DK", phone: 45 },
  { name: "Djibouti", code: "DJ", phone: 253 },
  { name: "Dominica", code: "DM", phone: 1767 },
  { name: "Dominican Republic", code: "DO", phone: 1809 },
  { name: "Ecuador", code: "EC", phone: 593 },
  { name: "Egypt", code: "EG", phone: 20 },
  { name: "El Salvador", code: "SV", phone: 503 },
  { name: "Equatorial Guinea", code: "GQ", phone: 240 },
  { name: "Eritrea", code: "ER", phone: 291 },
  { name: "Estonia", code: "EE", phone: 372 },
  { name: "Ethiopia", code: "ET", phone: 251 },
  { name: "Falkland Islands", code: "FK", phone: 500 },
  { name: "Faroe Islands", code: "FO", phone: 298 },
  { name: "Fiji", code: "FJ", phone: 679 },
  { name: "Finland", code: "FI", phone: 358 },
  { name: "France", code: "FR", phone: 33 },
  { name: "French Guiana", code: "GF", phone: 594 },
  { name: "French Polynesia", code: "PF", phone: 689 },
  { name: "Gabon", code: "GA", phone: 241 },
  { name: "Gambia", code: "GM", phone: 220 },
  { name: "Georgia", code: "GE", phone: 995 },
  { name: "Germany", code: "DE", phone: 49 },
  { name: "Ghana", code: "GH", phone: 233 },
  { name: "Gibraltar", code: "GI", phone: 350 },
  { name: "Greece", code: "GR", phone: 30 },
  { name: "Greenland", code: "GL", phone: 299 },
  { name: "Grenada", code: "GD", phone: 1473 },
  { name: "Guadeloupe", code: "GP", phone: 590 },
  { name: "Guam", code: "GU", phone: 1671 },
  { name: "Guatemala", code: "GT", phone: 502 },
  { name: "Guernsey", code: "GG", phone: 44 },
  { name: "Guinea", code: "GN", phone: 224 },
  { name: "Guinea-Bissau", code: "GW", phone: 245 },
  { name: "Guyana", code: "GY", phone: 592 },
  { name: "Haiti", code: "HT", phone: 509 },
  { name: "Honduras", code: "HN", phone: 504 },
  { name: "Hong Kong", code: "HK", phone: 852 },
  { name: "Hungary", code: "HU", phone: 36 },
  { name: "Iceland", code: "IS", phone: 354 },
  { name: "India", code: "IN", phone: 91 },
  { name: "Indonesia", code: "ID", phone: 62 },
  { name: "Iran", code: "IR", phone: 98 },
  { name: "Iraq", code: "IQ", phone: 964 },
  { name: "Ireland", code: "IE", phone: 353 },
  { name: "Isle of Man", code: "IM", phone: 44 },
  { name: "Israel", code: "IL", phone: 972 },
  { name: "Italy", code: "IT", phone: 39 },
  { name: "Jamaica", code: "JM", phone: 1876 },
  { name: "Japan", code: "JP", phone: 81 },
  { name: "Jersey", code: "JE", phone: 44 },
  { name: "Jordan", code: "JO", phone: 962 },
  { name: "Kazakhstan", code: "KZ", phone: 7 },
  { name: "Kenya", code: "KE", phone: 254 },
  { name: "Kiribati", code: "KI", phone: 686 },
  { name: "North Korea", code: "KP", phone: 850 },
  { name: "South Korea", code: "KR", phone: 82 },
  { name: "Kosovo", code: "XK", phone: 383 },
  { name: "Kuwait", code: "KW", phone: 965 },
  { name: "Kyrgyzstan", code: "KG", phone: 996 },
  { name: "Laos", code: "LA", phone: 856 },
  { name: "Latvia", code: "LV", phone: 371 },
  { name: "Lebanon", code: "LB", phone: 961 },
  { name: "Lesotho", code: "LS", phone: 266 },
  { name: "Liberia", code: "LR", phone: 231 },
  { name: "Libya", code: "LY", phone: 218 },
  { name: "Liechtenstein", code: "LI", phone: 423 },
  { name: "Lithuania", code: "LT", phone: 370 },
  { name: "Luxembourg", code: "LU", phone: 352 },
  { name: "Macao", code: "MO", phone: 853 },
  { name: "North Macedonia", code: "MK", phone: 389 },
  { name: "Madagascar", code: "MG", phone: 261 },
  { name: "Malawi", code: "MW", phone: 265 },
  { name: "Malaysia", code: "MY", phone: 60 },
  { name: "Maldives", code: "MV", phone: 960 },
  { name: "Mali", code: "ML", phone: 223 },
  { name: "Malta", code: "MT", phone: 356 },
  { name: "Marshall Islands", code: "MH", phone: 692 },
  { name: "Martinique", code: "MQ", phone: 596 },
  { name: "Mauritania", code: "MR", phone: 222 },
  { name: "Mauritius", code: "MU", phone: 230 },
  { name: "Mayotte", code: "YT", phone: 262 },
  { name: "Mexico", code: "MX", phone: 52 },
  { name: "Micronesia", code: "FM", phone: 691 },
  { name: "Moldova", code: "MD", phone: 373 },
  { name: "Monaco", code: "MC", phone: 377 },
  { name: "Mongolia", code: "MN", phone: 976 },
  { name: "Montenegro", code: "ME", phone: 382 },
  { name: "Montserrat", code: "MS", phone: 1664 },
  { name: "Morocco", code: "MA", phone: 212 },
  { name: "Mozambique", code: "MZ", phone: 258 },
  { name: "Myanmar", code: "MM", phone: 95 },
  { name: "Namibia", code: "NA", phone: 264 },
  { name: "Nauru", code: "NR", phone: 674 },
  { name: "Nepal", code: "NP", phone: 977 },
  { name: "Netherlands", code: "NL", phone: 31 },
  { name: "New Caledonia", code: "NC", phone: 687 },
  { name: "New Zealand", code: "NZ", phone: 64 },
  { name: "Nicaragua", code: "NI", phone: 505 },
  { name: "Niger", code: "NE", phone: 227 },
  { name: "Nigeria", code: "NG", phone: 234 },
  { name: "Niue", code: "NU", phone: 683 },
  { name: "Norfolk Island", code: "NF", phone: 672 },
  { name: "Northern Mariana Islands", code: "MP", phone: 1670 },
  { name: "Norway", code: "NO", phone: 47 },
  { name: "Oman", code: "OM", phone: 968 },
  { name: "Pakistan", code: "PK", phone: 92 },
  { name: "Palau", code: "PW", phone: 680 },
  { name: "Palestine", code: "PS", phone: 970 },
  { name: "Panama", code: "PA", phone: 507 },
  { name: "Papua New Guinea", code: "PG", phone: 675 },
  { name: "Paraguay", code: "PY", phone: 595 },
  { name: "Peru", code: "PE", phone: 51 },
  { name: "Philippines", code: "PH", phone: 63 },
  { name: "Poland", code: "PL", phone: 48 },
  { name: "Portugal", code: "PT", phone: 351 },
  { name: "Puerto Rico", code: "PR", phone: 1787 },
  { name: "Qatar", code: "QA", phone: 974 },
  { name: "Réunion", code: "RE", phone: 262 },
  { name: "Romania", code: "RO", phone: 40 },
  { name: "Russia", code: "RU", phone: 7 },
  { name: "Rwanda", code: "RW", phone: 250 },
  { name: "Saint Helena", code: "SH", phone: 290 },
  { name: "Saint Kitts and Nevis", code: "KN", phone: 1869 },
  { name: "Saint Lucia", code: "LC", phone: 1758 },
  { name: "Saint Vincent and the Grenadines", code: "VC", phone: 1784 },
  { name: "Samoa", code: "WS", phone: 685 },
  { name: "San Marino", code: "SM", phone: 378 },
  { name: "São Tomé and Príncipe", code: "ST", phone: 239 },
  { name: "Saudi Arabia", code: "SA", phone: 966 },
  { name: "Senegal", code: "SN", phone: 221 },
  { name: "Serbia", code: "RS", phone: 381 },
  { name: "Seychelles", code: "SC", phone: 248 },
  { name: "Sierra Leone", code: "SL", phone: 232 },
  { name: "Singapore", code: "SG", phone: 65 },
  { name: "Sint Maarten", code: "SX", phone: 1721 },
  { name: "Slovakia", code: "SK", phone: 421 },
  { name: "Slovenia", code: "SI", phone: 386 },
  { name: "Solomon Islands", code: "SB", phone: 677 },
  { name: "Somalia", code: "SO", phone: 252 },
  { name: "South Africa", code: "ZA", phone: 27 },
  { name: "South Sudan", code: "SS", phone: 211 },
  { name: "Spain", code: "ES", phone: 34 },
  { name: "Sri Lanka", code: "LK", phone: 94 },
  { name: "Sudan", code: "SD", phone: 249 },
  { name: "Suriname", code: "SR", phone: 597 },
  { name: "Svalbard and Jan Mayen", code: "SJ", phone: 47 },
  { name: "Swaziland", code: "SZ", phone: 268 },
  { name: "Sweden", code: "SE", phone: 46 },
  { name: "Switzerland", code: "CH", phone: 41 },
  { name: "Syria", code: "SY", phone: 963 },
  { name: "Taiwan", code: "TW", phone: 886 },
  { name: "Tajikistan", code: "TJ", phone: 992 },
  { name: "Tanzania", code: "TZ", phone: 255 },
  { name: "Thailand", code: "TH", phone: 66 },
  { name: "Timor-Leste", code: "TL", phone: 670 },
  { name: "Togo", code: "TG", phone: 228 },
  { name: "Tonga", code: "TO", phone: 676 },
  { name: "Trinidad and Tobago", code: "TT", phone: 1868 },
  { name: "Tunisia", code: "TN", phone: 216 },
  { name: "Turkey", code: "TR", phone: 90 },
  { name: "Turkmenistan", code: "TM", phone: 993 },
  { name: "Turks and Caicos Islands", code: "TC", phone: 1649 },
  { name: "Tuvalu", code: "TV", phone: 688 },
  { name: "Uganda", code: "UG", phone: 256 },
  { name: "Ukraine", code: "UA", phone: 380 },
  { name: "United Arab Emirates", code: "AE", phone: 971 },
  { name: "United Kingdom", code: "GB", phone: 44 },
  { name: "United States", code: "US", phone: 1 },
  { name: "Uruguay", code: "UY", phone: 598 },
  { name: "Uzbekistan", code: "UZ", phone: 998 },
  { name: "Vanuatu", code: "VU", phone: 678 },
  { name: "Venezuela", code: "VE", phone: 58 },
  { name: "Vietnam", code: "VN", phone: 84 },
  { name: "Virgin Islands (British)", code: "VG", phone: 1284 },
  { name: "Virgin Islands (U.S.)", code: "VI", phone: 1340 },
  { name: "Wallis and Futuna", code: "WF", phone: 681 },
  { name: "Yemen", code: "YE", phone: 967 },
  { name: "Zambia", code: "ZM", phone: 260 },
  { name: "Zimbabwe", code: "ZW", phone: 263 },
];

const PT = COUNTRIES.find((c) => c.code === "PT");

/* ── Flag emoji helper ─────────────────────────────────────────────────────── */
export function flagEmoji(code) {
  return code
    .toUpperCase()
    .replace(/./g, (ch) => String.fromCodePoint(ch.charCodeAt(0) + 127397));
}

/* ── Styles injected once ─────────────────────────────────────────────────── */
const PHONE_STYLES = `
.wl-phone-wrap { position: relative; display: flex;height:50px; align-items: stretch; width: 100%; margin-top:2px;}

.wl-phone-trigger {
  display: flex; align-items: center; gap: 5px;
  padding: 0 10px 0 12px;
  background:#fff; 
  border:none;
  cursor: pointer; white-space: nowrap; transition: border-color .15s;
  font-size: 16px; color: #111827; user-select: none; min-width: 80px; 
  height:50px;
  border-bottom:1px solid #E5E7EB;
  border-radius:0px !important;
}

.wl-phone-trigger:hover { border-color: #9CA3AF; }
.wl-phone-trigger.open  { border-color: #0019ff; z-index: 2; }
.wl-phone-trigger.err   { border-color: #EF4444; }
.wl-phone-flag { font-size: 18px; line-height: 1; }
.wl-phone-code { font-weight: 600; font-size: 13px; }
.wl-phone-caret { font-size: 9px; opacity:.5; margin-left: 2px; }

.wl-phone-input {
  flex: 1; background: #fff;  
  border-left: none;  border-radius:0px !important;
  padding: 11px 12px; font-size: 15px; color: #111827; outline: none;
  transition: border-color .15s, box-shadow .15s; width: 100%;
}
.wl-phone-input:focus { border-color: #0019ff; box-shadow: 0 0 0 3px rgba(0,25,255,.08); z-index:1; }
.wl-phone-input.err   { border-color: #EF4444; }

/* matches Bootstrap form-control sizing when used in footer/contact */
.wl-phone-wrap .form-control.wl-phone-input {
  border-left: none; border-radius: 0 8px 8px 0; height: auto;
}

.wl-phone-dropdown {
  position: absolute; top: calc(100% + 4px); left: 0; z-index: 9999;
  background: #fff; border: 1.5px solid #E5E7EB; border-radius: 10px;
  box-shadow: 0 12px 40px rgba(0,0,0,.14); width: 290px; overflow: hidden;
  animation: wlDdIn .16s ease both;
}
@keyframes wlDdIn { from { opacity:0; transform:translateY(-6px) } to { opacity:1; transform:translateY(0) } }

.wl-phone-search {
  width: 100%; padding: 10px 14px; border: none; border-bottom: 1px solid #F3F4F6;
  font-size: 13px; outline: none; background: #FAFAFA; color: #111827;
}
.wl-phone-list {
  max-height: 220px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: #E5E7EB transparent;
}
.wl-phone-list::-webkit-scrollbar { width: 4px; }
.wl-phone-list::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 2px; }

.wl-phone-option {
  display: flex; align-items: center; gap: 9px;
  padding: 8px 14px; cursor: pointer; font-size: 13px; color: #111827;
  transition: background .1s;
}
.wl-phone-option:hover  { background: #EFF6FF; }
.wl-phone-option.active { background: #EFF6FF; font-weight: 600; }
.wl-phone-opt-flag  { font-size: 18px; line-height: 1; flex-shrink: 0; }
.wl-phone-opt-name  { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wl-phone-opt-code  { font-weight: 600; color: #6B7280; flex-shrink: 0; }
`;

let stylesInjected = false;
function injectStyles() {
  if (stylesInjected || typeof document === "undefined") return;
  const el = document.createElement("style");
  el.textContent = PHONE_STYLES;
  document.head.appendChild(el);
  stylesInjected = true;
}

/* ── PhoneInput component ──────────────────────────────────────────────────── */
// Props:
//   value        – full phone string, e.g. "+351 912345678"  (controlled)
//   onChange     – (fullValue: string) => void
//   error        – error message string | undefined
//   placeholder  – defaults to "9xx xxx xxx"
//   className    – extra class for the text input (e.g. "form-control")
//   defaultCountryCode – ISO2, defaults to "PT"
export function PhoneInput({
  value = "",
  onChange,
  error,
  placeholder,
  className = "",
  defaultCountryCode = "PT",
  id,
}) {
  injectStyles();

  const defaultCountry = COUNTRIES.find((c) => c.code === defaultCountryCode) ?? PT;
  const [country, setCountry] = useState(defaultCountry);
  const [localNumber, setLocalNumber] = useState("");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapRef = useRef(null);
  const searchRef = useRef(null);

  // Sync external value → parse prefix
  useEffect(() => {
    if (!value) { setLocalNumber(""); return; }
    // If value starts with + strip the prefix to get local part
    const match = value.match(/^(\+\d{1,4})\s*(.*)/);
    if (match) {
      const prefixNum = parseInt(match[1].replace("+", ""), 10);
      const found = COUNTRIES.find((c) => c.phone === prefixNum);
      if (found) { setCountry(found); setLocalNumber(match[2]); return; }
    }
    setLocalNumber(value);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = useCallback((c, num) => {
    const full = num ? `+${c.phone} ${num}` : "";
    onChange?.(full);
  }, [onChange]);

  const handleLocalChange = (e) => {
    const num = e.target.value;
    setLocalNumber(num);
    emit(country, num);
  };

  const handleSelect = (c) => {
    setCountry(c);
    setOpen(false);
    setSearch("");
    emit(c, localNumber);
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Focus search on open
  useEffect(() => { if (open) setTimeout(() => searchRef.current?.focus(), 50); }, [open]);

  const filtered = search
    ? COUNTRIES.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          String(c.phone).includes(search)
      )
    : COUNTRIES;

  const errClass = error ? " err" : "";

  return (
    <div className="wl-phone-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`wl-phone-trigger${open ? " open" : ""}${error ? " err" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        tabIndex={0}
      >
        <span className="wl-phone-flag">{flagEmoji(country.code)}</span>
        <span className="wl-phone-code">+{country.phone}</span>
        <span className="wl-phone-caret">▼</span>
      </button>

      <input
        id={id}
        type="tel"
        inputMode="tel"
        className={`wl-phone-input${errClass}${className ? " " + className : ""}`}
        placeholder={placeholder ?? "9xx xxx xxx"}
        value={localNumber}
        onChange={handleLocalChange}
        aria-invalid={!!error}
      />

      {open && (
        <div className="wl-phone-dropdown" role="listbox">
          <input
            ref={searchRef}
            className="wl-phone-search"
            placeholder="Pesquisar país…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="wl-phone-list">
            {filtered.map((c) => (
              <div
                key={c.code}
                role="option"
                aria-selected={c.code === country.code}
                className={`wl-phone-option${c.code === country.code ? " active" : ""}`}
                onClick={() => handleSelect(c)}
              >
                <span className="wl-phone-opt-flag">{flagEmoji(c.code)}</span>
                <span className="wl-phone-opt-name">{c.name}</span>
                <span className="wl-phone-opt-code">+{c.phone}</span>
              </div>
            ))}
            {filtered.length === 0 && (
              <div style={{ padding: "12px 14px", color: "#9CA3AF", fontSize: 13 }}>
                Sem resultados
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PhoneInput;
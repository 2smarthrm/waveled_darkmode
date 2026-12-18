 "use client";

import { useEffect, useRef, useState } from "react";
import { parseCookies, setCookie } from "nookies";
import { FaGlobeEurope } from "react-icons/fa";

const LANGUAGES = [
  { code: "pt", label: "Português", flag: "https://www.countryflags.com/wp-content/uploads/portugal-flag-400.png" },
  { code: "en", label: "Inglês", flag: "https://www.countryflags.com/wp-content/uploads/united-states-of-america-flag-png-large.png" },
  { code: "es", label: "Espanhol", flag: "https://www.countryflags.com/wp-content/uploads/spain-flag-png-large.png" },
  { code: "fr", label: "Francês", flag: "https://www.countryflags.com/wp-content/uploads/france-flag-png-large.png" },
];

const SUPPORTED_CODES = LANGUAGES.map((l) => l.code);
 
function detectBrowserLanguage(): string {
  if (typeof navigator === "undefined") return "pt";

  const preferred = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];

  for (const lang of preferred) {
    const code = lang.split("-")[0].toLowerCase(); 
    if (SUPPORTED_CODES.includes(code)) return code;
  }

  return "pt";
}

export default function LanguageSwitcher() {
  const [current, setCurrent] = useState("pt");
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cookies = parseCookies();
    const saved = cookies.googtrans?.split("/")[2];

    if (saved && SUPPORTED_CODES.includes(saved)) { 
      setCurrent(saved);
    } else { 
      const detected = detectBrowserLanguage();
      setCurrent(detected);
 
      setCookie(null, "googtrans", `/pt/${detected}`, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }
  }, []);
 
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function changeLanguage(lang: string) {
    setCookie(null, "googtrans", `/pt/${lang}`, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    setCurrent(lang);
    setOpen(false);
    window.location.reload();
  }

  const activeLang = LANGUAGES.find((l) => l.code === current);

  return (
    <div ref={wrapperRef} style={{ position: "relative" }}>
      <div id="google_translate_element" style={{ display: "none" }} />

      <button onClick={() => setOpen((v) => !v)} className="dropdown-lang">
        <FaGlobeEurope />
        <span>
          <img
            style={{ width: "20px", height: "20px", objectFit: "contain" }}
            src={activeLang?.flag}
            alt={activeLang?.label}
          />
        </span>
      </button>

      {open && (
        <div
          className="drop-downlanguage"
          style={{
            position: "absolute",
            top: "120%",
            right: 0,
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            padding: "6px",
            boxShadow: "0 10px 30px rgba(0,0,0,.1)",
            zIndex: 99,
            minWidth: "120px",
          }}
        >
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              className={current === lang.code ? "active-lang" : ""}
              onClick={() => changeLanguage(lang.code)}
              style={{
                width: "100%",
                padding: "4px 10px",
                borderRadius: "6px",
                background: current === lang.code ? "#f1f5f9" : "transparent",
                border: "none",
                textAlign: "left",
                cursor: "pointer",
                fontSize: "14px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <img
                style={{ width: "20px", height: "20px", objectFit: "contain" }}
                src={lang.flag}
                alt=""
              />
              {lang.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
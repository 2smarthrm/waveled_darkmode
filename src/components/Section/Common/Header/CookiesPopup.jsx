"use client";
import React, { useState, useEffect } from "react";

function CookiesPopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem("cookies_accepted");
    if (!accepted) { 
      const t = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookies_accepted", "true");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <>
      <style>{` 

        .cookie-popup { 
          position: fixed;
          bottom: 24px;
          right: 124px;
          z-index: 9999;
          width: 340px;
          background: #ffffff;
          border-radius: 20px;
          box-shadow:
            0 8px 32px rgba(0,0,0,0.12),
            0 2px 8px rgba(0,0,0,0.08);
          padding: 28px 24px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          animation: slideUp 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(40px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .cookie-popup.hide {
          animation: slideDown 0.3s ease-in forwards;
        }

        @keyframes slideDown {
          to {
            opacity: 0;
            transform: translateY(40px) scale(0.95);
          }
        }

        .cookie-icon {
          width: 80px;
          height: 80px;
          object-fit: contain;
          margin-bottom: 14px;
          filter: drop-shadow(0 4px 8px rgba(0,0,0,0.10));
          animation: wiggle 2.5s ease-in-out infinite;
        }

        @keyframes wiggle {
          0%, 100% { transform: rotate(-4deg); }
          50% { transform: rotate(4deg); }
        }

        .cookie-title {
          font-size: 22px;
          font-weight: 800;
          color: #2d2d2d;
          margin: 0 0 10px;
          line-height: 1.2;
        }

        .cookie-desc {
          font-size: 13.5px;
          color: #6b7280;
          line-height: 1.6;
          margin: 0 0 20px;
          font-weight: 400;
        }

        .cookie-desc a {
          color: #0119FF;
          text-decoration: underline;
          font-weight: 600;
          transition: color 0.2s;
        }

        .cookie-desc a:hover {
          color: #0119FF;
        }

        .cookie-btn {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #0119FF 0%, #0119FF 100%);
          color: #ffffff;
          font-family: 'Nunito', sans-serif;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
        }

        .cookie-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
        }

        .cookie-btn:active {
          transform: translateY(0);
        }
      `}</style>
        <div className="cookie-popup" role="dialog" aria-label="Consentimento de cookies">
        <img
            className="cookie-icon"
            src="https://ik.imagekit.io/fsobpyaa5i/pngtree-cartoon-cookies-png-image_6516299.png"
            alt="Cookie"
        />
        <h2 className="cookie-title">Este site utiliza cookies </h2>
        <p className="cookie-desc">
            Utilizamos cookies para melhorar a sua experiência, personalizar conteúdo e
            analisar o tráfego do website. Ao continuar a navegar, concorda com a nossa
            utilização de cookies. Pode{" "}
            <a href="/privacy_and_policy">
            consultar a nossa Política de Privacidade e Cookies
            </a>{" "}
            a qualquer momento.
        </p>

        <button className="cookie-btn" onClick={handleAccept}>
            Aceitar e continuar
        </button>
        </div>
    </>
  );
}

export default CookiesPopup;
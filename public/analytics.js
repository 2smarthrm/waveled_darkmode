// Waveled: Google Tag Manager só depois de o visitante aceitar os cookies, com opção de recusar.
(function () {
  var ID = "GTM-PZQZPJZL";
  var CHAVE = "cookies_accepted"; // a mesma chave que o aviso de cookies do site já usa
  var carregado = false;

  function ler() {
    try { return localStorage.getItem(CHAVE); } catch (e) { return null; }
  }

  function carregar() {
    if (carregado) return;
    carregado = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + ID;
    document.head.appendChild(s);
  }

  function juntarRecusar() {
    var aviso = document.querySelector(".cookie-popup");
    if (!aviso || aviso.querySelector("[data-recusar]")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("data-recusar", "");
    b.textContent = "Recusar";
    b.style.cssText = "width:100%;margin-top:10px;padding:12px;background:#fff;color:#374151;border:1px solid #d1d5db;border-radius:12px;font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;cursor:pointer";
    b.addEventListener("click", function () {
      try { localStorage.setItem(CHAVE, "false"); } catch (e) {}
      aviso.style.display = "none"; // o elemento é do React: esconde-se, não se remove
    });
    aviso.appendChild(b);
  }

  if (ler() === "true") carregar();

  // captura: o botão "Aceitar" desaparece logo a seguir ao clique
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".cookie-popup .cookie-btn")) carregar();
  }, true);

  new MutationObserver(juntarRecusar).observe(document.documentElement, { childList: true, subtree: true });
  juntarRecusar();
})();

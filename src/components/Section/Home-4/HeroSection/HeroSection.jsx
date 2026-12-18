"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { GoArrowRight } from "react-icons/go";
import DOMPurify from "dompurify";

export default function HeroSection() {
  const router = useRouter();

  const isBrowser = typeof window !== "undefined";
  const protocol = isBrowser && window.location.protocol === "https:" ? "https" : "http";
  const API_BASE =
    protocol === "https" ? "https://waveserver.waveled.com" : "https://waveserver.waveled.com";

  const AUTOPLAY_MS = 6000;

  const [slides, setSlides] = useState([]);
  const [slidesLoading, setSlidesLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [progress, setProgress] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [fadeState, setFadeState] = useState("idle"); // "idle" | "fading-out" | "fading-in"

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const rafRef = useRef(null);
  const startRef = useRef(0);
  const pausedRef = useRef(false);
  const mouseStartX = useRef(null);
  const isDragging = useRef(false);

  // ─── Load slides ──────────────────────────────────────────────────────────
  useEffect(() => {
    let alive = true;
    const loadSlides = async () => {
      try {
        setSlidesLoading(true);
        const res = await fetch(`${API_BASE}/api/cms/home-hero-slides`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const json = await res.json();
        const list = Array.isArray(json?.data) ? json.data : [];
        const mapped = list
          .filter((x) => x?.wl_enabled !== false)
          .sort((a, b) => (a?.wl_order ?? 0) - (b?.wl_order ?? 0))
          .map((x, idx) => ({
            id: String(x?._id || `s${idx + 1}`),
            image: String(x?.wl_image || ""),
            category: String(x?.wl_category || ""),
            title: String(x?.wl_title || ""),
            description: String(x?.wl_description || ""),
            button: String(x?.wl_link ? "Saber mais" : ""),
            link: String(x?.wl_link || ""),
          }))
          .filter((s) => s.image);

        if (!alive) return;

        setSlides(
          mapped.length
            ? mapped
            : [
                {
                  id: "fallback-1",
                  image:
                    "https://www.sryleddisplay.com/wp-content/uploads/2024/03/ra-series-application1.webp",
                  category: "Projetos personalizados",
                  title: "Painel publicitário exterior para aplicações publicitárias",
                  description:
                    "Soluções LED de alta performance para comunicação visual de impacto. Design robusto, certificações internacionais e suporte técnico especializado.",
                  button: "Solicitar projeto",
                  link: "/contact-us",
                },
              ]
        );
      } catch {
        if (!alive) return;
        setSlides([
          {
            id: "fallback-1",
            image:
              "https://www.sryleddisplay.com/wp-content/uploads/2024/03/ra-series-application1.webp",
            category: "Projetos personalizados",
            title: "Painel publicitário exterior para aplicações publicitárias",
            description:
              "Não foi possível carregar os slides. Tente novamente mais tarde.",
            button: "Contactar",
            link: "/contact-us",
          },
        ]);
      } finally {
        if (alive) setSlidesLoading(false);
      }
    };
    loadSlides();
    return () => { alive = false; };
  }, [API_BASE]);

  // ─── Autoplay progress ────────────────────────────────────────────────────
  const resetProgress = useCallback(() => {
    startRef.current = performance.now();
    setProgress(0);
  }, []);

  const goToSlide = useCallback(
    (idx) => {
      if (animating || slides.length <= 1) return;
      setAnimating(true);
      setFadeState("fading-out");

      // After fade-out (350ms), switch slide and fade in
      setTimeout(() => {
        setPrevIndex(activeIndex);
        setActiveIndex(idx);
        setFadeState("fading-in");
        resetProgress();

        // After fade-in (350ms), clear animation state
        setTimeout(() => {
          setFadeState("idle");
          setPrevIndex(null);
          setAnimating(false);
        }, 350);
      }, 350);
    },
    [animating, slides.length, resetProgress, activeIndex]
  );

  const goNext = useCallback(() => {
    if (slides.length <= 1) return;
    goToSlide((activeIndex + 1) % slides.length);
  }, [activeIndex, slides.length, goToSlide]);

  const goPrev = useCallback(() => {
    if (slides.length <= 1) return;
    goToSlide((activeIndex - 1 + slides.length) % slides.length);
  }, [activeIndex, slides.length, goToSlide]);

  useEffect(() => {
    pausedRef.current = userPaused;
  }, [userPaused]);

  useEffect(() => {
    if (slides.length <= 1) return;
    resetProgress();

    const tick = (t) => {
      if (!pausedRef.current) {
        const elapsed = t - startRef.current;
        const p = Math.min(1, elapsed / AUTOPLAY_MS);
        setProgress(p);
        if (p >= 1) {
          setActiveIndex((prev) => {
            const next = (prev + 1) % slides.length;
            // Trigger fade transition for autoplay
            setFadeState("fading-out");
            setTimeout(() => {
              setPrevIndex(prev);
              setFadeState("fading-in");
              setTimeout(() => {
                setFadeState("idle");
                setPrevIndex(null);
              }, 350);
            }, 350);
            return next;
          });
          startRef.current = t;
          setProgress(0);
        }
      } else {
        startRef.current = performance.now() - progress * AUTOPLAY_MS;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [slides.length]);

  // ─── Swipe handlers ───────────────────────────────────────────────────────
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      dx < 0 ? goNext() : goPrev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  // ─── Mouse drag ───────────────────────────────────────────────────────────
  const onMouseDown = (e) => {
    mouseStartX.current = e.clientX;
    isDragging.current = false;
  };

  const onMouseMove = (e) => {
    if (mouseStartX.current === null) return;
    if (Math.abs(e.clientX - mouseStartX.current) > 8) isDragging.current = true;
  };

  const onMouseUp = (e) => {
    if (mouseStartX.current === null) return;
    const dx = e.clientX - mouseStartX.current;
    if (isDragging.current && Math.abs(dx) > 40) {
      dx < 0 ? goNext() : goPrev();
    }
    mouseStartX.current = null;
    isDragging.current = false;
  };

  // ─── Link handler ─────────────────────────────────────────────────────────
  const handleLink = (link) => {
    if (isDragging.current) return;
    const href = String(link || "").trim();
    if (!href) return;
    if (/^https?:\/\//i.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }
    router.push(href);
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  const barWidth = `${progress * 100}%`;

  // Determine CSS class for content fade
  const getContentClass = (i) => {
    if (i !== activeIndex) return "hero-slide-content";
    if (fadeState === "fading-out") return "hero-slide-content active fading-out";
    if (fadeState === "fading-in") return "hero-slide-content active fading-in";
    return "hero-slide-content active";
  };

  const getImgClass = (i) => {
    if (i === activeIndex) {
      if (fadeState === "fading-out") return "hero-bg-img active fading-out";
      if (fadeState === "fading-in") return "hero-bg-img active fading-in";
      return "hero-bg-img active";
    }
    // Keep previous slide visible during fade-out phase
    if (i === prevIndex && (fadeState === "fading-out" || fadeState === "fading-in")) {
      return "hero-bg-img prev-visible";
    }
    return "hero-bg-img";
  };

  return (
    <section
      className="heroFull home-hero-full"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={() => {
        mouseStartX.current = null;
        isDragging.current = false;
      }}
    >
      <section className="home-hero-media-area">

        {slides.map((s, i) => (
          <img
            key={s.id}
            src={s.image}
            alt={s.title}
            className={getImgClass(i)}
            draggable={false}
          />
        ))}

        <div className="home-hero-over">
          <aside className="home-over-content">
            {slides.map((s, i) => (
              <article
                key={s.id}
                className={getContentClass(i)}
                aria-hidden={i !== activeIndex}
              >
                {s.category && <div className="box-cat">{s.category}</div>}
                <h1
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(s.title) }}
                />
                <p
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(s.description) }}
                />
                {s.button && (
                  <div className="d-flex">
                    <button
                      className="tekup-default-btn"
                      type="button"
                      onClick={() => handleLink(s.link || "/about-us")}
                    >
                      {s.button} <GoArrowRight />
                    </button>
                  </div>
                )}
              </article>
            ))}

            <div className="carousel-tracker">
              {slides.map((s, i) => (
                <div
                  key={s.id}
                  className={`dot ${i === activeIndex ? " active" : ""}`}
                  onClick={() => goToSlide(i)}
                  role="button"
                  aria-label={`Ir para slide ${i + 1}`}
                />
              ))}
            </div>
          </aside>
        </div>

        <div className="hero-bar-track">
          <div className="hero-bar-fill" style={{ width: barWidth }} />
        </div>

        {slidesLoading && <div className="loadingBadge placeholder-glow" />}

      </section>
    </section>
  );
}
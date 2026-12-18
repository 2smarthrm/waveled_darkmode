"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import axios from "axios";
import AccordionSection from "~/components/Section/Home-4/AccordionSection";
import HeroSection from "~/components/Section/Home-4/HeroSection";
import ItSolutionSection from "~/components/Section/Home-4/ItSolutionSection";
import TestimonialSection from "~/components/Section/Home-7/TestimonialSection";
import ServiceSection from "~/components/Section/Home-4/ServiceSection";
import RecentProjectsSection from "~/components/Section/Home-4/RecentProjectsSection";
import HeaderFour from "~/components/Section/Common/Header/HeaderFour";
import FooterFour from "~/components/Section/Common/FooterFour";
import CtaThreeSection from "~/components/Section/Common/CtaThree/CtaThreeSection";

/* ─── env ────────────────────────────────────────────────────────────────── */
const isBrowser = typeof window !== "undefined";
const protocol =
  isBrowser && window.location.protocol === "https:" ? "https" : "http";
const API_BASE =
  protocol === "https"
    ? "https://waveserver.waveled.com"
    : "https://waveserver.waveled.com";
const IMG_HOST =
  protocol === "https"
    ? "https://waveserver.waveled.com"
    : "https://waveserver.waveled.com";

/* ─── helpers ────────────────────────────────────────────────────────────── */
const isAbsoluteUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);
const withHost = (u) => (u ? (isAbsoluteUrl(u) ? u : `${IMG_HOST}${u}`) : "");
const safeText = (s, fb = "") => (typeof s === "string" && s.trim() ? s : fb);
const pickImage = (it) =>
  it?.image ||
  it?.cover ||
  it?.coverUrl ||
  it?.img ||
  it?.thumbnail ||
  it?.thumbUrl ||
  it?.photo;

const isMobileUA = () => {
  if (typeof navigator === "undefined") return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
};

const orderFirstOldestThenNewest = (arr) => {
  const items = Array.isArray(arr) ? arr.slice() : [];
  const getTime = (x) => {
    const d = x?.createdAt ? new Date(x.createdAt) : null;
    const t = d && !isNaN(d.getTime()) ? d.getTime() : 0;
    return t;
  };
  const oldestAsc = items.slice().sort((a, b) => getTime(a) - getTime(b));
  const newestDesc = items.slice().sort((a, b) => getTime(b) - getTime(a));
  const seen = new Set();
  const merged = [];
  for (const it of [...oldestAsc, ...newestDesc]) {
    const id = String(it?._id || "");
    if (!id || seen.has(id)) continue;
    seen.add(id);
    merged.push(it);
  }
  return merged;
};

function repeatToMin(items, minCount) {
  const src = Array.isArray(items) ? items : [];
  if (src.length === 0) return [];
  if (src.length >= minCount) return src;
  const out = [];
  while (out.length < minCount) out.push(...src);
  return out.slice(0, minCount);
}

const api = axios.create({ baseURL: API_BASE, timeout: 15000 });

/* ─── skeleton ───────────────────────────────────────────────────────────── */
const SkeletonCard = () => (
  <div className="cr-slide" aria-hidden="true">
    <div className="card-slider-vertical">
      <article className="card-inner skeleton-card-vertical">
        <div className="image">
          <div className="skeleton-box skeleton-media" />
        </div>
      </article>
    </div>
  </div>
);

/* ─── card ───────────────────────────────────────────────────────────────── */
function CardSliderVertical({ item }) {
  const title = safeText(item?.title, "Solução");
  const image = item?.image;
  const productId = item?._id;

  return (
    <div className="card-slider-vertical">
      <article className="card-inner">
        <div className="image">
          <div className="over-image">
            <small>
              {item?.category?.length > 24
                ? item?.category?.substring(0, 24) + " ..."
                : item?.category}
            </small>

            {productId ? (
              <Link href={`single-shop?product=${productId}`}>
                <h5>{item?.title}</h5>
              </Link>
            ) : (
              <h5 style={{ cursor: "default" }}>{title}</h5>
            )}

            {productId ? (
              <Link href={`single-shop?product=${productId}`}>
                <button className="bg-primary text-light">Saiba mais</button>
              </Link>
            ) : (
              <button
                className="bg-primary text-light"
                disabled
                style={{ opacity: 0.6 }}
              >
                Saiba mais
              </button>
            )}
          </div>

          {image ? (
            <img src={image} alt={title} />
          ) : (
            <div className="skeleton-box skeleton-media" />
          )}
        </div>
      </article>
    </div>
  );
}

/* ─── hook: getSlidesVisible ─────────────────────────────────────────────── */
function useSlidesVisible() {
  const [count, setCount] = useState(4);
  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      if (w <= 480) setCount(1);
      else if (w <= 600) setCount(1);
      else if (w <= 1024) setCount(3);
      else if (w <= 1584) setCount(4);
      else setCount(4);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  return count;
}

/* ─── pure-JS carousel ───────────────────────────────────────────────────── */
function PureCarousel({ items, loading, autoplayInterval = 3200 }) {
  const slidesVisible = useSlidesVisible();
  const trackRef = useRef(null);
  const dotsRef = useRef(null);
  const timerRef = useRef(null);
  const pausedRef = useRef(false);
  const currentRef = useRef(0);
  const [currentState, setCurrentState] = useState(0);

  /* total "pages" = items.length - slidesVisible + 1, clamped ≥ 0 */
  const maxIndex = Math.max(0, items.length - slidesVisible);

  /* ── translate ── */
  const applyTranslate = useCallback(
    (index, animated = true) => {
      const track = trackRef.current;
      if (!track) return;
      const slideEl = track.querySelector(".cr-slide");
      if (!slideEl) return;
      const sw = slideEl.getBoundingClientRect().width;
      track.style.transition = animated
        ? "transform 0.42s cubic-bezier(.4,0,.2,1)"
        : "none";
      track.style.transform = `translateX(${-(index * sw)}px)`;
    },
    []
  );

  /* ── go to index ── */
  const goTo = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(index, maxIndex));
      currentRef.current = clamped;
      setCurrentState(clamped);
      applyTranslate(clamped, true);
    },
    [maxIndex, applyTranslate]
  );

  const next = useCallback(
    () => goTo(currentRef.current >= maxIndex ? 0 : currentRef.current + 1),
    [goTo, maxIndex]
  );
  const prev = useCallback(
    () => goTo(currentRef.current <= 0 ? maxIndex : currentRef.current - 1),
    [goTo, maxIndex]
  );

  /* ── autoplay ── */
  useEffect(() => {
    if (items.length <= slidesVisible) return;
    timerRef.current = setInterval(() => {
      if (!pausedRef.current) next();
    }, autoplayInterval);
    return () => clearInterval(timerRef.current);
  }, [items.length, slidesVisible, autoplayInterval, next]);

  /* ── recalc on resize ── */
  useEffect(() => {
    applyTranslate(currentRef.current, false);
  }, [slidesVisible, applyTranslate]);

  /* ── reset when items change ── */
  useEffect(() => {
    currentRef.current = 0;
    setCurrentState(0);
    requestAnimationFrame(() => applyTranslate(0, false));
  }, [items, applyTranslate]);

  /* ── hover / focus pause ── */
  const onPause = () => { pausedRef.current = true; };
  const onResume = () => { pausedRef.current = false; };

  /* ── touch swipe ── */
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const touchDragging = useRef(false);
  const touchOffset = useRef(0);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchOffset.current = 0;
    touchDragging.current = true;
    if (trackRef.current) trackRef.current.style.transition = "none";
  };
  const onTouchMove = (e) => {
    if (!touchDragging.current) return;
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(touchOffset.current) < 5) {
      touchDragging.current = false;
      return;
    }
    touchOffset.current = dx;
    const track = trackRef.current;
    if (!track) return;
    const slideEl = track.querySelector(".cr-slide");
    const sw = slideEl ? slideEl.getBoundingClientRect().width : 0;
    track.style.transform = `translateX(${-(currentRef.current * sw) + dx}px)`;
  };
  const onTouchEnd = () => {
    if (!touchDragging.current) return;
    touchDragging.current = false;
    const track = trackRef.current;
    const slideEl = track?.querySelector(".cr-slide");
    const sw = slideEl ? slideEl.getBoundingClientRect().width : 200;
    const threshold = sw * 0.2;
    if (touchOffset.current < -threshold) next();
    else if (touchOffset.current > threshold) prev();
    else applyTranslate(currentRef.current, true);
    touchOffset.current = 0;
  };

  /* ── mouse drag ── */
  const mouseDown = useRef(false);
  const mouseStartX = useRef(0);
  const mouseDragOffset = useRef(0);

  const onMouseDown = (e) => {
    mouseDown.current = true;
    mouseStartX.current = e.clientX;
    mouseDragOffset.current = 0;
    if (trackRef.current) trackRef.current.style.transition = "none";
    e.preventDefault();
  };
  useEffect(() => {
    const onMove = (e) => {
      if (!mouseDown.current) return;
      mouseDragOffset.current = e.clientX - mouseStartX.current;
      const track = trackRef.current;
      if (!track) return;
      const slideEl = track.querySelector(".cr-slide");
      const sw = slideEl ? slideEl.getBoundingClientRect().width : 0;
      track.style.transform = `translateX(${-(currentRef.current * sw) + mouseDragOffset.current}px)`;
    };
    const onUp = () => {
      if (!mouseDown.current) return;
      mouseDown.current = false;
      const track = trackRef.current;
      const slideEl = track?.querySelector(".cr-slide");
      const sw = slideEl ? slideEl.getBoundingClientRect().width : 200;
      const threshold = sw * 0.15;
      if (mouseDragOffset.current < -threshold) next();
      else if (mouseDragOffset.current > threshold) prev();
      else applyTranslate(currentRef.current, true);
      mouseDragOffset.current = 0;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [next, prev, applyTranslate]);

  const dotCount = maxIndex + 1;

  return (
    <div className="cr-root">
      {/* track */}
      <div
        className="cr-outer"
        onMouseEnter={onPause}
        onMouseLeave={onResume}
        onFocus={onPause}
        onBlur={onResume}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        style={{ cursor: "grab" }}
      >
        <div
          ref={trackRef}
          className="cr-track"
          style={{ "--slides-visible": slidesVisible }}
        >
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div className="cr-slide" key={i}>
                  <SkeletonCard />
                </div>
              ))
            : items.map((item, index) => (
                <div
                  className="cr-slide"
                  key={`${item?._id || "it"}-${index}`}
                >
                  <CardSliderVertical item={item} />
                </div>
              ))}
        </div>
      </div>

      {/* dots */}
      {dotCount > 1 && (
        <div className="cr-dots" ref={dotsRef} role="tablist" aria-label="Carousel navigation">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === currentState}
              aria-label={`Slide ${i + 1}`}
              className={`cr-dot${i === currentState ? " cr-dot-active" : ""}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── page ───────────────────────────────────────────────────────────────── */
const HomeFour = ({ deviceType: deviceTypeProp }) => {
  const deviceType = deviceTypeProp || (isMobileUA() ? "mobile" : "desktop");

  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  const [verticalItems, setVerticalItems] = useState([]);
  const [verticalLoading, setVerticalLoading] = useState(true);
  const [verticalErr, setVerticalErr] = useState(null);

  /* ── fetch vertical solutions ── */
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        setVerticalLoading(true);
        setVerticalErr(null);
        const { data } = await api.get("/api/cms/vertical-solutions", {
          signal: ac.signal,
          headers: { Accept: "application/json" },
        });
        const list = Array.isArray(data?.data) ? data.data : [];
        const featured = list
          .filter((it) => !!it?.wl_featured_megamenu)
          .map((it) => {
            const productId = it?.wl_product?._id || it?.wl_product || "";
            return {
              solution: "Favoritos",
              category: safeText(it?.wl_product?.wl_name, "#"),
              title: safeText(it?.wl_title, "Solução"),
              image: withHost(it?.wl_image),
              _id: productId,
            };
          });
        setVerticalItems(featured);
      } catch (e) {
        if (axios.isCancel(e)) return;
        const status = e?.response?.status;
        const msg = status
          ? `HTTP ${status}${e?.response?.statusText ? `  ${e.response.statusText}` : ""}`
          : e?.message || "Erro ao carregar favoritos";
        setVerticalErr(msg);
        setVerticalItems([]);
      } finally {
        setVerticalLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  /* ── fetch solutions ── */
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const { data } = await api.get("/api/solutions", {
          signal: ac.signal,
          headers: { Accept: "application/json" },
        });
        const list = Array.isArray(data?.data) ? data.data : [];
        setSolutions(orderFirstOldestThenNewest(list));
      } catch (e) {
        if (axios.isCancel(e)) return;
        const status = e?.response?.status;
        const msg = status
          ? `HTTP ${status}${e?.response?.statusText ? `  ${e.response.statusText}` : ""}`
          : e?.message || "Erro ao carregar soluções";
        setErr(msg);
      } finally {
        setLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  /* repeat to min 12 for carousel */
  const carouselItems = useMemo(
    () => repeatToMin(verticalItems, 12),
    [verticalItems]
  );

  return (
    <div>
      <HeaderFour />
      <HeroSection />

      <section>
        <div className="section home-featured-items tekup-section-padding2 pt-5 pb-3">
          <div className="container-fluid">
            <br/>  
            <div className="tekup-section-title home-tt-section text-center">
              <h2 className="text-dark">Conheça as nossas Soluções</h2>
              <p className="text-muted">
                Destaque a sua Marca e Potencie o seu Negócio.
              </p>
            </div>

            <div
              className="row-featured"
              aria-live="polite"
              aria-busy={verticalLoading ? "true" : "false"}
            >
              <aside className="card-slides-vertical">
                {verticalLoading || verticalItems.length > 0 ? (
                  <PureCarousel
                    items={verticalLoading ? [] : carouselItems}
                    loading={verticalLoading}
                    autoplayInterval={3200}
                  />
                ) : (
                  <div className="wl-empty-vertical text-center">
                    <strong className="text-dark">
                      Sem favoritos no Megamenu
                    </strong>
                    <div className="text-muted small">
                      Marca soluções verticais como <b>Favorito</b> para
                      aparecerem aqui.
                    </div>
                    {verticalErr && (
                      <div
                        className="text-danger small"
                        style={{ marginTop: 6 }}
                      >
                        {verticalErr}
                      </div>
                    )}
                  </div>
                )}
              </aside>
            </div>
          </div>
        </div>
      </section>

      <ServiceSection />
      <ItSolutionSection />
      <RecentProjectsSection />
      <TestimonialSection />
      <AccordionSection />
      <CtaThreeSection />
      <FooterFour />

      {/* ── styles ─────────────────────────────────────────────────────────── */}
      <style jsx>{`
        /* skeleton */
        .skeleton-box {
          position: relative;
          overflow: hidden;
          background: #e9ecef;
        }
        .skeleton-box::after {
          content: "";
          position: absolute;
          inset: 0;
          transform: translateX(-100%);
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.6) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: shimmer 1.2s infinite;
        }
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
        .skeleton-card-vertical .image {
          border-radius: 14px;
          overflow: hidden;
        }
        .skeleton-media {
          width: 100%;
          height: 260px;
          border-radius: 14px;
        }

        /* empty state */
        .wl-empty-vertical {
          padding: 22px 10px;
          border-radius: 14px;
          background: #f8f9fb;
        }
      `}</style>

      <style jsx global>{`
        /* ── pure carousel ── */
        .cr-root {
          width: 100%;
        }

        .cr-outer {
          overflow: hidden;
          border-radius: 12px;
          width: 100%;
        }

        .cr-track {
          display: flex;
          align-items: stretch;
          will-change: transform;
          /* transform is applied via JS */
        }

        .cr-slide {
          flex: 0 0 calc(100% / var(--slides-visible, 4));
          min-width: 0;
          padding: 0 8px;
          box-sizing: border-box;
        }

        /* dots */
        .cr-dots {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin: 14px 0 0;
          padding: 0;
          list-style: none;
        }

        .cr-dot {
          width: 10px;
          height: 10px;
          border-radius: 999px;
          border: none;
          padding: 0;
          background: rgba(255, 255, 255, 0.18);
          cursor: pointer;
          transition: width 0.22s ease, background 0.22s ease;
          display: inline-block;
          -webkit-appearance: none;
        }

        .cr-dot-active {
          width: 26px;
          background: rgba(255, 255, 255, 0.55);
        }

        @media (max-width: 768px) {
          .cr-dot {
            width: 8px;
            height: 8px;
          }
          .cr-dot-active {
            width: 20px;
          }
        }

        /* responsive slide width via CSS var override */
        @media (max-width: 1584px) {
          .cr-slide {
            flex: 0 0 calc(100% / 4);
          }
        }
        @media (max-width: 1024px) {
          .cr-slide {
            flex: 0 0 calc(100% / 3);
          }
        }
        @media (max-width: 600px) {
          .cr-slide {
            flex: 0 0 100%;
          }
        }
        @media (max-width: 480px) {
          .cr-slide {
            flex: 0 0 100%;
          }
        }

        /* card styles (kept from original) */
        .card-slider-vertical {
          height: 100%;
        }
        .card-slider-vertical .card-inner {
          height: 100%;
          border-radius: 14px;
          overflow: hidden;
        }
        .card-slider-vertical .card-inner .image {
          position: relative;
          height: 100%;
        }
        .card-slider-vertical .card-inner .image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .card-slider-vertical .card-inner .over-image {
          position: absolute;
          inset: 0;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 18px 16px;
          background: linear-gradient(
            0deg,
            rgba(0, 0, 0, 0.62) 0%,
            rgba(0, 0, 0, 0) 60%
          );
        }
        .card-slider-vertical .card-inner .over-image small {
          color: rgba(255, 255, 255, 0.75);
          font-size: 12px;
          margin-bottom: 4px;
          display: block;
        }
        .card-slider-vertical .card-inner .over-image h5 {
          color: #fff;
          margin: 0 0 10px;
          font-size: 15px;
          font-weight: 500;
        }
        .card-slider-vertical .card-inner .over-image button {
          align-self: flex-start;
          font-size: 13px;
          padding: 6px 14px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default HomeFour;
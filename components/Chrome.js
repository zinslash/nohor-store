"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, ShoppingBag, X, Settings, Instagram, Facebook, Phone } from "lucide-react";
import { STORE_NAME, STORE_NAME_BN, TAGLINE, PHONE, INSTAGRAM, FACEBOOK } from "../lib/site";

export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.unobserve(el); } },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

export function Anchol({ color = "#D9B36A", opacity = 1, animate = true }) {
  const d = useMemo(() => {
    let p = "M0 12 ";
    for (let x = 0; x < 1200; x += 24) p += `L${x + 12} 3 L${x + 24} 12 `;
    return p;
  }, []);
  return (
    <svg className="anchol" viewBox="0 0 1200 14" preserveAspectRatio="none" style={{ opacity }} aria-hidden="true">
      <path className={animate ? "draw" : ""} d={d} fill="none" stroke={color} strokeWidth="1.1" />
      <line x1="0" y1="13.4" x2="1200" y2="13.4" stroke={color} strokeWidth=".7" opacity=".45" />
    </svg>
  );
}

export function Header({ query, setQuery, cartCount, bump, onCartClick }) {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={"hdr" + (stuck ? " stuck" : "")}>
      <div className="hdr-in">
        <a className="brand" href="/">
          <img src="/logo.jpg" alt={STORE_NAME} className="brand-logo" />
          <span>
            <span className="brand-name">{STORE_NAME}</span>
            <span className="brand-tag">{TAGLINE}</span>
          </span>
        </a>

        {setQuery && (
          <div className="search">
            <Search size={15} color="var(--muted)" />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search colour, fabric, name…" aria-label="Search sarees" />
            {query && <button className="li-trash" onClick={() => setQuery("")} aria-label="Clear search"><X size={14} /></button>}
          </div>
        )}

        <div className="hdr-actions">
          <a className="icon-btn" href="/admin" aria-label="Store admin"><Settings size={17} /></a>
          <button className="bag-btn" onClick={onCartClick}>
            <ShoppingBag size={17} /><span>Bag</span>
            {cartCount > 0 && <span key={bump} className="badge">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="ft">
      <Anchol opacity={0.6} animate={false} />
      <div className="ft-in">
        <div>
          <div className="disp" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/logo.jpg" alt={STORE_NAME} className="brand-logo" style={{ width: 34, height: 34 }} />
            {STORE_NAME}
          </div>
          <p>
            {TAGLINE}. Every listing is a single piece — once it&apos;s gone, it&apos;s gone.
            Advance is non-refundable; cancellations and returns aren&apos;t accepted.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a className="ig" href={`tel:${PHONE}`}><Phone size={16} /> {PHONE}</a>
          <a className="ig" href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noreferrer">
            <Instagram size={16} /> @{INSTAGRAM}
          </a>
          <a className="ig" href={`https://facebook.com/${FACEBOOK}`} target="_blank" rel="noreferrer">
            <Facebook size={16} /> Facebook
          </a>
        </div>
      </div>
    </footer>
  );
}

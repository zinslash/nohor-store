"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Search, ShoppingBag, X, Plus, Minus, Trash2, ChevronLeft, ChevronRight,
  Instagram, MessageCircle, Settings, Check, ArrowRight,
} from "lucide-react";
import { supabase } from "../lib/supabase";

/* ── Edit these two lines with your real details ───────── */
const WHATSAPP = "8801000000000";   // your number, country code, no + or spaces
const INSTAGRAM = "nohorr_";
/* ──────────────────────────────────────────────────────── */

const STORE_NAME = "Nohor";
const STORE_NAME_BN = "নহর";
const TAGLINE = "Thrift sarees, reloved";

const CATEGORIES = ["All", "Silk", "Katan", "Jamdani", "Cotton", "Georgette", "Chiffon", "Other"];

const taka = (n) => "৳" + Number(n).toLocaleString("en-IN");

function useReveal() {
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

function Anchol({ color = "#D9B36A", opacity = 1, animate = true }) {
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

export default function Store() {
  const [products, setProducts] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [checkout, setCheckout] = useState(false);
  const [toast, setToast] = useState(null);
  const [stuck, setStuck] = useState(false);
  const [bump, setBump] = useState(0);
  const gridRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) { setLoadError(error.message); setProducts([]); }
      else setProducts(data || []);
    })();
  }, []);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const esc = (e) => {
      if (e.key !== "Escape") return;
      if (checkout) setCheckout(false);
      else if (active) setActive(null);
      else if (cartOpen) setCartOpen(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [checkout, active, cartOpen]);

  const say = useCallback((m) => { setToast(m); setTimeout(() => setToast(null), 2600); }, []);

  const filtered = useMemo(() => {
    if (!products) return [];
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const c = category === "All" || p.category === category;
      const s = !q || [p.name, p.color, p.category, p.description].join(" ").toLowerCase().includes(q);
      return c && s;
    });
  }, [products, query, category]);

  function addToCart(p, qty = 1) {
    setCart((prev) => prev.some((c) => c.id === p.id)
      ? prev.map((c) => (c.id === p.id ? { ...c, qty: c.qty + qty } : c))
      : [...prev, { id: p.id, qty }]);
    setBump((b) => b + 1);
    say(`${p.name} — added to bag`);
  }
  const setQty = (id, qty) =>
    setCart((prev) => (qty <= 0 ? prev.filter((c) => c.id !== id) : prev.map((c) => (c.id === id ? { ...c, qty } : c))));
  const removeItem = (id) => setCart((prev) => prev.filter((c) => c.id !== id));

  const items = useMemo(() => {
    if (!products) return [];
    return cart.map((c) => { const p = products.find((x) => x.id === c.id); return p ? { ...p, qty: c.qty } : null; }).filter(Boolean);
  }, [cart, products]);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, c) => s + c.qty, 0);

  return (
    <>
      <header className={"hdr" + (stuck ? " stuck" : "")}>
        <div className="hdr-in">
          <button className="brand" onClick={() => { setCategory("All"); setQuery(""); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <span className="brand-mark">{STORE_NAME_BN}</span>
            <span>
              <span className="brand-name">{STORE_NAME}</span>
              <span className="brand-tag">{TAGLINE}</span>
            </span>
          </button>

          <div className="search">
            <Search size={15} color="var(--muted)" />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search colour, fabric, name…" aria-label="Search sarees" />
            {query && <button className="li-trash" onClick={() => setQuery("")} aria-label="Clear search"><X size={14} /></button>}
          </div>

          <div className="hdr-actions">
            <a className="icon-btn" href="/admin" aria-label="Store admin"><Settings size={17} /></a>
            <button className="bag-btn" onClick={() => setCartOpen(true)}>
              <ShoppingBag size={17} /><span>Bag</span>
              {count > 0 && <span key={bump} className="badge">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-in">
          <p className="eyebrow seq" style={{ animationDelay: ".05s" }}>Six yards · one careful owner</p>
          <h1>
            {["Every", "drape", "has", "a"].map((w, i) => (
              <span className="w" key={w} style={{ animationDelay: `${0.18 + i * 0.085}s` }}>{w}&nbsp;</span>
            ))}
            <span className="w" style={{ animationDelay: ".52s" }}><em>second story.</em></span>
          </h1>
          <p className="hero-sub seq" style={{ animationDelay: ".68s" }}>
            Hand-picked thrifted sarees — katan, jamdani, silk, georgette — chosen one at a time and priced at a
            fraction of retail. Each piece here is the only one of its kind.
          </p>
          <button className="hero-cta seq" style={{ animationDelay: ".82s" }}
            onClick={() => gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
            Browse the rack <ArrowRight size={15} />
          </button>
        </div>
        <Anchol opacity={0.85} />
      </section>

      <div className="marq">
        <div className="marq-track">
          {[0, 1].map((k) => (
            <React.Fragment key={k}>
              {["Katan", "Jamdani", "Tangail", "Georgette", "Chiffon", "Muslin", "Silk", "Cotton", "Benarasi", "Half-silk"].map((f) => (
                <span key={f + k}>{f}</span>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      <nav className="cats">
        <div className="cats-in">
          {CATEGORIES.map((c) => (
            <button key={c} className={"chip" + (category === c ? " on" : "")} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </nav>

      <main className="main" ref={gridRef}>
        {loadError ? (
          <div className="blank">
            <p className="disp">Couldn&apos;t load the shop</p>
            <p>{loadError}</p>
          </div>
        ) : products === null ? (
          <div className="grid">{Array.from({ length: 8 }).map((_, i) => <div className="skel" key={i} />)}</div>
        ) : filtered.length === 0 ? (
          <div className="blank">
            <p className="disp">Nothing on this rail yet</p>
            <p>Try another colour or fabric, or clear the search.</p>
          </div>
        ) : (
          <>
            <p className="count">
              {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}{category !== "All" ? ` · ${category}` : ""}
            </p>
            <div className="grid">
              {filtered.map((p, i) => (
                <Card key={p.id} product={p} delay={Math.min(i, 8) * 70}
                  onOpen={() => setActive(p)} onAdd={() => addToCart(p)} />
              ))}
            </div>
          </>
        )}
      </main>

      <footer className="ft">
        <Anchol opacity={0.6} animate={false} />
        <div className="ft-in">
          <div>
            <div className="disp">{STORE_NAME} · {STORE_NAME_BN}</div>
            <p>
              {TAGLINE}. Every listing is a single piece — once it&apos;s gone, it&apos;s gone.
              Advance is non-refundable; cancellations and returns aren&apos;t accepted.
            </p>
          </div>
          <a className="ig" href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noreferrer">
            <Instagram size={16} /> @{INSTAGRAM}
          </a>
        </div>
      </footer>

      {active && <Detail product={active} onClose={() => setActive(null)} onAdd={(q) => { addToCart(active, q); setActive(null); }} />}
      {cartOpen && (
        <Drawer items={items} total={total} onClose={() => setCartOpen(false)} onQty={setQty} onRemove={removeItem}
          onCheckout={() => { setCartOpen(false); setCheckout(true); }} />
      )}
      {checkout && (
        <Checkout items={items} total={total} onClose={() => setCheckout(false)}
          onPlaced={() => { setCheckout(false); setCart([]); say("Order saved — finish it in WhatsApp"); }} />
      )}
      {toast && <div className="toast"><Check size={15} color="var(--zari-lite)" />{toast}</div>}
    </>
  );
}

function Card({ product, onOpen, onAdd, delay }) {
  const ref = useReveal();
  const img = product.images?.[0];
  const off = product.original_price ? Math.round(100 - (product.price / product.original_price) * 100) : 0;
  return (
    <div className="card rv" ref={ref} style={{ transitionDelay: `${delay}ms` }}>
      <div className="card-img" onClick={onOpen} role="button" tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && onOpen()}>
        {img && <img src={img} alt={product.name} loading="lazy" />}
        <div className="card-veil" />
        {!product.available && <span className="pill pill-sold">Sold</span>}
        {off > 0 && product.available && <span className="pill pill-off">−{off}%</span>}
        {product.available && <button className="quick" onClick={(e) => { e.stopPropagation(); onAdd(); }}>Add to bag</button>}
      </div>
      <div className="card-body">
        <div className="card-name" onClick={onOpen}>{product.name}</div>
        <div className="card-meta">{product.category}{product.color ? ` · ${product.color}` : ""}</div>
        <div className="prices">
          <span className="price">{taka(product.price)}</span>
          {product.original_price && <span className="price-old">{taka(product.original_price)}</span>}
        </div>
      </div>
    </div>
  );
}

function Detail({ product, onClose, onAdd }) {
  const [i, setI] = useState(0);
  const [qty, setQty] = useState(1);
  const imgs = product.images?.length ? product.images : [];
  return (
    <div className="ov" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={product.name}>
        <button className="x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <div className="pdp">
          <div>
            <div className="pdp-media">
              {imgs.length > 0 && <img key={i} src={imgs[i]} alt={product.name} />}
              {imgs.length > 1 && (
                <>
                  <button className="arrow" style={{ left: 12 }} onClick={() => setI((i - 1 + imgs.length) % imgs.length)} aria-label="Previous photo"><ChevronLeft size={18} /></button>
                  <button className="arrow" style={{ right: 12 }} onClick={() => setI((i + 1) % imgs.length)} aria-label="Next photo"><ChevronRight size={18} /></button>
                </>
              )}
            </div>
            {imgs.length > 1 && (
              <div className="thumbs">
                {imgs.map((im, k) => <img key={k} src={im} className={k === i ? "on" : ""} onClick={() => setI(k)} alt="" />)}
              </div>
            )}
          </div>

          <div className="pdp-info">
            <span className="pdp-cat">{product.category}</span>
            <h2>{product.name}</h2>
            <div className="prices">
              <span className="price" style={{ fontSize: 22 }}>{taka(product.price)}</span>
              {product.original_price && <span className="price-old" style={{ fontSize: 14 }}>{taka(product.original_price)}</span>}
            </div>
            {product.description && <p className="pdp-desc">{product.description}</p>}
            <div className="specs">
              {product.color && <div className="spec"><span>Colour</span><span>{product.color}</span></div>}
              <div className="spec"><span>Condition</span><span>{product.condition}</span></div>
              <div className="spec"><span>Availability</span><span>{product.available ? "One available" : "Sold"}</span></div>
            </div>

            {product.available ? (
              <>
                <div className="qty">
                  <span className="qty-lbl">Quantity</span>
                  <div className="stepper">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease"><Minus size={14} /></button>
                    <span>{qty}</span>
                    <button onClick={() => setQty((q) => q + 1)} aria-label="Increase"><Plus size={14} /></button>
                  </div>
                </div>
                <button className="btn btn-primary" onClick={() => onAdd(qty)}>Add to bag · {taka(product.price * qty)}</button>
              </>
            ) : (
              <div className="sold-note" style={{ marginTop: 22 }}>This one has already found a new home.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Drawer({ items, total, onClose, onQty, onRemove, onCheckout }) {
  return (
    <div className="ov right" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Your bag">
        <div className="drawer-hd">
          <h3 className="disp">Your bag</h3>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        {items.length === 0 ? (
          <div className="blank" style={{ flex: 1, display: "grid", placeContent: "center" }}>
            <p className="disp">Nothing in the bag</p>
            <p>Pieces you add will collect here.</p>
            <button className="btn btn-ghost" style={{ marginTop: 18 }} onClick={onClose}>Keep browsing</button>
          </div>
        ) : (
          <>
            <div className="drawer-list">
              {items.map((it, i) => (
                <div className="line-item" key={it.id} style={{ animationDelay: `${i * 55}ms` }}>
                  <img src={it.images?.[0]} alt="" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="li-name">{it.name}</div>
                    <div className="li-price">{taka(it.price)} each</div>
                    <div className="stepper" style={{ display: "inline-flex" }}>
                      <button onClick={() => onQty(it.id, it.qty - 1)} aria-label="Decrease"><Minus size={13} /></button>
                      <span style={{ minWidth: 24, fontSize: 13 }}>{it.qty}</span>
                      <button onClick={() => onQty(it.id, it.qty + 1)} aria-label="Increase"><Plus size={13} /></button>
                    </div>
                  </div>
                  <button className="li-trash" onClick={() => onRemove(it.id)} aria-label={`Remove ${it.name}`}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
            <div className="drawer-ft">
              <div className="tot"><span>Subtotal</span><strong>{taka(total)}</strong></div>
              <p className="fine">Delivery charge is confirmed on WhatsApp based on your area.</p>
              <button className="btn btn-plum" onClick={onCheckout}><MessageCircle size={16} /> Continue to order</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function Checkout({ items, total, onClose, onPlaced }) {
  const [f, setF] = useState({ name: "", phone: "", address: "", note: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ok = f.name.trim() && f.phone.trim() && f.address.trim();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function send() {
    if (!ok || busy) return;
    setBusy(true); setErr("");

    const payload = items.map((it) => ({
      id: it.id, name: it.name, price: it.price, qty: it.qty, subtotal: it.price * it.qty,
    }));

    // 1. Save the order permanently in the database
    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: f.name.trim(),
        phone: f.phone.trim(),
        address: f.address.trim(),
        note: f.note.trim() || null,
        items: payload,
        total,
      })
      .select("order_number")
      .single();

    if (error) {
      setErr("Couldn't save your order. Please check your connection and try again.");
      setBusy(false);
      return;
    }

    // 2. Open WhatsApp so the owner gets pinged straight away
    const lines = items.map((it) => `• ${it.name} × ${it.qty} — ${taka(it.price * it.qty)}`).join("\n");
    const msg =
      `Hi ${STORE_NAME}! Order #${data.order_number}\n\n${lines}\n\nTotal: ${taka(total)}\n\n` +
      `Name: ${f.name}\nPhone: ${f.phone}\nAddress: ${f.address}` + (f.note.trim() ? `\nNote: ${f.note}` : "");
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");

    onPlaced();
  }

  return (
    <div className="ov" onClick={onClose}>
      <div className="sheet sheet-sm" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Confirm order">
        <button className="x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <h3 className="disp" style={{ fontSize: 25, margin: "0 0 6px" }}>Confirm your order</h3>
        <p style={{ color: "var(--muted)", fontSize: 13.5, margin: 0, lineHeight: 1.6 }}>
          We&apos;ll record your order and open WhatsApp so you can confirm with {STORE_NAME}. Nothing is charged here.
        </p>

        <div className="recap">
          {items.map((it) => (
            <div className="recap-row" key={it.id}>
              <span>{it.name} × {it.qty}</span><span>{taka(it.price * it.qty)}</span>
            </div>
          ))}
          <div className="recap-row recap-tot"><span>Total</span><span>{taka(total)}</span></div>
        </div>

        <input className="field" placeholder="Full name" value={f.name} onChange={set("name")} />
        <input className="field" placeholder="Phone number" value={f.phone} onChange={set("phone")} />
        <textarea className="field" style={{ minHeight: 70, resize: "vertical" }} placeholder="Delivery address" value={f.address} onChange={set("address")} />
        <textarea className="field" style={{ minHeight: 52, resize: "vertical" }} placeholder="Note — delivery time, blouse size, anything else (optional)" value={f.note} onChange={set("note")} />

        {err && <p className="err">{err}</p>}

        <button className="btn btn-plum" disabled={!ok || busy} onClick={send}>
          <MessageCircle size={16} /> {busy ? "Sending…" : "Place order"}
        </button>
        <p className="fine" style={{ textAlign: "center", margin: "14px 0 0" }}>
          Advance is non-refundable. Cancellations and returns aren&apos;t accepted.
        </p>
      </div>
    </div>
  );
}

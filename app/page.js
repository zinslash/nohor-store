"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { supabase } from "../lib/supabase";
import { CATEGORIES, taka } from "../lib/site";
import { Header, Footer, Anchol, useReveal } from "../components/Chrome";
import { useCart, resolveItems, CartDrawer, Checkout } from "../components/Cart";

export default function Store() {
  const [products, setProducts] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [toast, setToast] = useState(null);
  const gridRef = useRef(null);
  const cart = useCart();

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

  const filtered = useMemo(() => {
    if (!products) return [];
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const c = category === "All" || p.category === category;
      const s = !q || [p.name, p.color, p.category, p.description].join(" ").toLowerCase().includes(q);
      return c && s;
    });
  }, [products, query, category]);

  const items = resolveItems(cart.cart, products);
  const total = items.reduce((s, it) => s + it.price * it.qty, 0);

  function addToCart(p) {
    cart.add(p, 1);
    setToast(`${p.name} — added to bag`);
    setTimeout(() => setToast(null), 2400);
  }

  return (
    <>
      <Header query={query} setQuery={setQuery} cartCount={cart.count} bump={cart.bump} onCartClick={() => setCartOpen(true)} />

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
                <Card key={p.id} product={p} delay={Math.min(i, 8) * 70} onAdd={() => addToCart(p)} />
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />

      {cartOpen && (
        <CartDrawer items={items} total={total} onClose={() => setCartOpen(false)}
          onQty={cart.setQty} onRemove={cart.remove}
          onCheckout={() => { setCartOpen(false); setCheckout(true); }} />
      )}
      {checkout && (
        <Checkout items={items} total={total} onClose={() => setCheckout(false)}
          onPlaced={() => { cart.clear(); setToast("Order placed — check your email"); setTimeout(() => setToast(null), 2600); }} />
      )}
      {toast && <div className="toast"><Check size={15} color="var(--zari-lite)" />{toast}</div>}
    </>
  );
}

function Card({ product, onAdd, delay }) {
  const ref = useReveal();
  const img = product.images?.[0];
  const off = product.original_price ? Math.round(100 - (product.price / product.original_price) * 100) : 0;
  return (
    <div className="card rv" ref={ref} style={{ transitionDelay: `${delay}ms` }}>
      <a className="card-img" href={`/product/${product.id}`}>
        {img && <img src={img} alt={product.name} loading="lazy" />}
        <div className="card-veil" />
        {!product.available && <span className="pill pill-sold">Sold</span>}
        {off > 0 && product.available && <span className="pill pill-off">−{off}%</span>}
        {product.available && (
          <button className="quick" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onAdd(); }}>Add to bag</button>
        )}
      </a>
      <div className="card-body">
        <a className="card-name" href={`/product/${product.id}`} style={{ textDecoration: "none", color: "inherit" }}>{product.name}</a>
        <div className="card-meta">{product.category}{product.color ? ` · ${product.color}` : ""}</div>
        <div className="prices">
          <span className="price">{taka(product.price)}</span>
          {product.original_price && <span className="price-old">{taka(product.original_price)}</span>}
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus, Minus, ArrowLeft } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { taka } from "../../../lib/site";
import { Header, Footer } from "../../../components/Chrome";
import { useCart, resolveItems, CartDrawer, Checkout } from "../../../components/Cart";

export default function ProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(undefined); // undefined = loading, null = not found
  const [i, setI] = useState(0);
  const [qty, setQty] = useState(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [allProducts, setAllProducts] = useState(null);
  const [toast, setToast] = useState(null);
  const cart = useCart();

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("products").select("*").eq("id", id).single();
      setProduct(data || null);
    })();
    (async () => {
      const { data } = await supabase.from("products").select("*");
      setAllProducts(data || []);
    })();
  }, [id]);

  const items = resolveItems(cart.cart, allProducts);
  const total = items.reduce((s, it) => s + it.price * it.qty, 0);

  function addToBag() {
    cart.add(product, qty);
    setToast(`${product.name} — added to bag`);
    setTimeout(() => setToast(null), 2400);
  }

  if (product === undefined) {
    return (
      <>
        <Header cartCount={cart.count} bump={cart.bump} onCartClick={() => setCartOpen(true)} />
        <div className="blank"><p className="disp">Loading…</p></div>
      </>
    );
  }
  if (product === null) {
    return (
      <>
        <Header cartCount={cart.count} bump={cart.bump} onCartClick={() => setCartOpen(true)} />
        <div className="blank">
          <p className="disp">Couldn&apos;t find that saree</p>
          <p>It may have been removed. <a className="link" href="/">Back to the shop</a></p>
        </div>
        <Footer />
      </>
    );
  }

  const imgs = product.images?.length ? product.images : [];

  return (
    <>
      <Header cartCount={cart.count} bump={cart.bump} onCartClick={() => setCartOpen(true)} />

      <main className="main" style={{ paddingTop: 26 }}>
        <button className="link" onClick={() => router.back()} style={{ marginBottom: 18, display: "inline-flex", alignItems: "center", gap: 6 }}>
          <ArrowLeft size={14} /> Back
        </button>

        <div className="pdp" style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 3, overflow: "hidden" }}>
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
                <button className="btn btn-primary" onClick={addToBag}>Add to bag · {taka(product.price * qty)}</button>
              </>
            ) : (
              <div className="sold-note" style={{ marginTop: 22 }}>This one has already found a new home.</div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      {cartOpen && (
        <CartDrawer items={items} total={total} onClose={() => setCartOpen(false)}
          onQty={cart.setQty} onRemove={cart.remove}
          onCheckout={() => { setCartOpen(false); setCheckout(true); }} />
      )}
      {checkout && (
        <Checkout items={items} total={total} onClose={() => setCheckout(false)}
          onPlaced={() => cart.clear()} />
      )}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

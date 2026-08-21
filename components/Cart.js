"use client";

import React, { useEffect, useState } from "react";
import { X, Plus, Minus, Trash2, MessageCircle, Mail, Check } from "lucide-react";
import { supabase } from "../lib/supabase";
import { taka, STORE_NAME } from "../lib/site";

const CART_KEY = "nohor_cart_v1";

function readCart() {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch { return []; }
}
function writeCart(cart) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
}

/** Cart state, persisted to localStorage, synced across tabs. */
export function useCart() {
  const [cart, setCartState] = useState([]);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    setCartState(readCart());
    const onStorage = (e) => { if (e.key === CART_KEY) setCartState(readCart()); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function setCart(next) {
    setCartState(next);
    writeCart(next);
  }

  function add(product, qty = 1) {
    const next = cart.some((c) => c.id === product.id)
      ? cart.map((c) => (c.id === product.id ? { ...c, qty: c.qty + qty } : c))
      : [...cart, { id: product.id, qty }];
    setCart(next);
    setBump((b) => b + 1);
  }
  function setQty(id, qty) {
    setCart(qty <= 0 ? cart.filter((c) => c.id !== id) : cart.map((c) => (c.id === id ? { ...c, qty } : c)));
  }
  function remove(id) { setCart(cart.filter((c) => c.id !== id)); }
  function clear() { setCart([]); }

  const count = cart.reduce((s, c) => s + c.qty, 0);
  return { cart, add, setQty, remove, clear, count, bump };
}

/** Resolve cart entries {id,qty} against a live products list for names/prices/images. */
export function resolveItems(cart, products) {
  if (!products) return [];
  return cart.map((c) => {
    const p = products.find((x) => x.id === c.id);
    return p ? { ...p, qty: c.qty } : null;
  }).filter(Boolean);
}

export function CartDrawer({ items, total, onClose, onQty, onRemove, onCheckout }) {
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
              <p className="fine">Delivery charge is confirmed after checkout by email.</p>
              <button className="btn btn-plum" onClick={onCheckout}><Mail size={16} /> Continue to order</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function Checkout({ items, total: subtotal, onClose, onPlaced }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", address: "", note: "" });
  const [zone, setZone] = useState("inside"); // inside Dhaka ৳80 · outside ৳150
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(null); // order_number once placed
  const ok = f.name.trim() && f.email.trim() && f.phone.trim() && f.address.trim();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const deliveryFee = zone === "inside" ? 80 : 150;
  const total = subtotal + deliveryFee;

  async function send() {
    if (!ok || busy) return;
    setBusy(true); setErr("");

    const payload = items.map((it) => ({
      id: it.id, name: it.name, price: it.price, qty: it.qty, subtotal: it.price * it.qty,
    }));

    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: f.name.trim(),
        customer_email: f.email.trim(),
        phone: f.phone.trim(),
        address: f.address.trim(),
        note: f.note.trim() || null,
        items: payload,
        delivery_zone: zone,
        delivery_fee: deliveryFee,
        total,
      })
      .select("order_number")
      .single();

    if (error) {
      setErr("Couldn't save your order. Please check your details and try again.");
      setBusy(false);
      return;
    }

    // Fire the confirmation + owner-notification emails. Don't block the success
    // screen on this — the order is already safely saved either way.
    fetch("/api/send-order-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber: data.order_number,
        name: f.name.trim(),
        email: f.email.trim(),
        phone: f.phone.trim(),
        address: f.address.trim(),
        note: f.note.trim(),
        items: payload,
        deliveryZone: zone,
        deliveryFee,
        total,
      }),
    }).catch(() => {});

    setBusy(false);
    setDone(data.order_number);
  }

  if (done) {
    return (
      <div className="ov" onClick={() => { onClose(); onPlaced(); }}>
        <div className="sheet sheet-sm" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Order placed">
          <button className="x" onClick={() => { onClose(); onPlaced(); }} aria-label="Close"><X size={18} /></button>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "var(--card)", border: "1px solid var(--line)", display: "grid", placeItems: "center", margin: "0 auto 16px" }}>
              <Check size={24} color="var(--zari)" />
            </div>
            <h3 className="disp" style={{ fontSize: 23, margin: "0 0 8px" }}>Order #{done} placed</h3>
            <p style={{ color: "var(--muted)", fontSize: 13.5, lineHeight: 1.65 }}>
              A confirmation has been sent to your email. {STORE_NAME} will reach out shortly to confirm delivery details.
            </p>
            <button className="btn btn-plum" style={{ marginTop: 18 }} onClick={() => { onClose(); onPlaced(); }}>Done</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ov" onClick={onClose}>
      <div className="sheet sheet-sm" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Confirm order">
        <button className="x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <h3 className="disp" style={{ fontSize: 25, margin: "0 0 6px" }}>Confirm your order</h3>
        <p style={{ color: "var(--muted)", fontSize: 13.5, margin: 0, lineHeight: 1.6 }}>
          We&apos;ll email you a confirmation and {STORE_NAME} will follow up to arrange delivery. Nothing is charged here.
        </p>

        <div className="recap">
          {items.map((it) => (
            <div className="recap-row" key={it.id}>
              <span>{it.name} × {it.qty}</span><span>{taka(it.price * it.qty)}</span>
            </div>
          ))}
          <div className="recap-row"><span>Delivery ({zone === "inside" ? "inside Dhaka" : "outside Dhaka"})</span><span>{taka(deliveryFee)}</span></div>
          <div className="recap-row recap-tot"><span>Total</span><span>{taka(total)}</span></div>
        </div>

        <label className="label">Payment method</label>
        <div style={{ border: "1px solid var(--line)", borderRadius: 2, padding: "11px 14px", fontSize: 13.5, color: "var(--muted)", marginBottom: 11, background: "var(--card)" }}>
          Cash on Delivery — pay when your saree arrives
        </div>

        <label className="label">Delivery zone</label>
        <div className="two" style={{ marginBottom: 4 }}>
          <label style={{ flex: 1, border: "1px solid " + (zone === "inside" ? "var(--zari)" : "var(--line)"), borderRadius: 2, padding: "11px 14px", fontSize: 13.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 9, background: zone === "inside" ? "var(--card)" : "transparent" }}>
            <input type="radio" checked={zone === "inside"} onChange={() => setZone("inside")} style={{ margin: 0 }} />
            Inside Dhaka — ৳80
          </label>
          <label style={{ flex: 1, border: "1px solid " + (zone === "outside" ? "var(--zari)" : "var(--line)"), borderRadius: 2, padding: "11px 14px", fontSize: 13.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 9, background: zone === "outside" ? "var(--card)" : "transparent" }}>
            <input type="radio" checked={zone === "outside"} onChange={() => setZone("outside")} style={{ margin: 0 }} />
            Outside Dhaka — ৳150
          </label>
        </div>
        <p style={{ fontSize: 11.5, color: "var(--muted)", margin: "0 0 14px" }}>Choose based on your delivery address.</p>

        <input className="field" placeholder="Full name" value={f.name} onChange={set("name")} />
        <input className="field" type="email" placeholder="Email address" value={f.email} onChange={set("email")} />
        <input className="field" placeholder="Phone number" value={f.phone} onChange={set("phone")} />
        <textarea className="field" style={{ minHeight: 70, resize: "vertical" }} placeholder="Delivery address" value={f.address} onChange={set("address")} />
        <textarea className="field" style={{ minHeight: 52, resize: "vertical" }} placeholder="Note — delivery time, blouse size, anything else (optional)" value={f.note} onChange={set("note")} />

        {err && <p className="err">{err}</p>}

        <button className="btn btn-plum" disabled={!ok || busy} onClick={send}>
          <Mail size={16} /> {busy ? "Placing order…" : "Place order"}
        </button>
        <p className="fine" style={{ textAlign: "center", margin: "14px 0 0" }}>
          Advance is non-refundable. Cancellations and returns aren&apos;t accepted.
        </p>
      </div>
    </div>
  );
}

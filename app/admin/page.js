"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Lock, Check, X, UploadCloud, Loader2, Package, ClipboardList, LogOut, Phone, MapPin, Mail,
} from "lucide-react";
import { supabase, uploadPhoto } from "../../lib/supabase";

const CATEGORIES = ["Silk", "Katan", "Jamdani", "Cotton", "Georgette", "Chiffon", "Other"];
const CONDITIONS = ["Like new", "Excellent", "Good", "Fair"];

const taka = (n) => "৳" + Number(n).toLocaleString("en-IN");

const blankForm = () => ({
  id: null, name: "", price: "", original_price: "", category: "Silk", color: "",
  condition: "Good", images: [], description: "", available: true,
});

export default function AdminPage() {
  const [session, setSession] = useState(undefined); // undefined = still checking

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return <div className="gate"><Loader2 className="spin" size={26} color="var(--muted)" /></div>;
  }
  if (!session) return <Login />;
  return <Dashboard email={session.user.email} />;
}

/* ── login ───────────────────────────────────────────── */
function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true); setErr("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    if (error) setErr(error.message);
    setBusy(false);
  }

  return (
    <div className="gate">
      <div className="gate-card">
        <Lock size={26} color="var(--plum)" />
        <h2 className="disp">Store admin</h2>
        <p style={{ color: "var(--muted)", fontSize: 13, margin: "0 0 18px" }}>
          Sign in to manage listings and orders.
        </p>
        <input className="field" type="email" placeholder="Email" value={email}
          onChange={(e) => { setEmail(e.target.value); setErr(""); }} />
        <input className="field" type="password" placeholder="Password" value={pw}
          onChange={(e) => { setPw(e.target.value); setErr(""); }}
          onKeyDown={(e) => e.key === "Enter" && signIn()} />
        {err && <p className="err">{err}</p>}
        <button className="btn btn-plum" disabled={busy} onClick={signIn}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <a className="link" href="/" style={{ display: "inline-block", marginTop: 10 }}>← Back to the store</a>
      </div>
    </div>
  );
}

/* ── dashboard ───────────────────────────────────────── */
function Dashboard({ email }) {
  const [tab, setTab] = useState("list");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(blankForm());
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(null), 2600); };

  async function loadProducts() {
    const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    setProducts(data || []);
  }
  async function loadOrders() {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    setOrders(data || []);
  }

  useEffect(() => { loadProducts(); loadOrders(); }, []);

  function startNew() { setEditing(null); setForm(blankForm()); setTab("form"); }
  function startEdit(p) {
    setEditing(p.id);
    setForm({
      ...p,
      price: String(p.price),
      original_price: p.original_price ? String(p.original_price) : "",
      images: p.images || [],
    });
    setTab("form");
  }

  async function save() {
    if (!form.name.trim() || !form.price) { flash("Name and price are required."); return; }
    setBusy(true);
    const record = {
      name: form.name.trim(),
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : null,
      category: form.category,
      color: form.color.trim() || null,
      condition: form.condition,
      images: form.images,
      description: form.description.trim() || null,
      available: form.available,
    };
    const { error } = editing
      ? await supabase.from("products").update(record).eq("id", editing)
      : await supabase.from("products").insert(record);
    setBusy(false);
    if (error) { flash("Couldn't save: " + error.message); return; }
    flash(editing ? "Listing updated" : "Listing added");
    setForm(blankForm()); setEditing(null); setTab("list");
    loadProducts();
  }

  async function toggleAvailable(p) {
    await supabase.from("products").update({ available: !p.available }).eq("id", p.id);
    loadProducts();
  }
  async function remove(p) {
    if (!confirm(`Remove "${p.name}"?`)) return;
    await supabase.from("products").delete().eq("id", p.id);
    loadProducts();
  }
  async function setStatus(o, status) {
    await supabase.from("orders").update({ status }).eq("id", o.id);
    loadOrders();
  }

  const newCount = orders.filter((o) => o.status === "new").length;

  return (
    <>
      <div className="adm-hd">
        <div className="disp">Nohor · Admin</div>
        <div className="tabs">
          <button className={"tab" + (tab === "list" ? " on" : "")} onClick={() => setTab("list")}>
            <Package size={13} style={{ verticalAlign: -2, marginRight: 5 }} />Listings
          </button>
          <button className={"tab" + (tab === "form" ? " on" : "")} onClick={startNew}>Add saree</button>
          <button className={"tab" + (tab === "orders" ? " on" : "")} onClick={() => { setTab("orders"); loadOrders(); }}>
            <ClipboardList size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
            Orders{newCount > 0 ? ` (${newCount})` : ""}
          </button>
          <a className="tab-exit" href="/">View store</a>
          <button className="tab-exit" onClick={() => supabase.auth.signOut()}>
            <LogOut size={13} style={{ verticalAlign: -2, marginRight: 5 }} />Sign out
          </button>
        </div>
      </div>

      <div className="adm-body">
        {msg && <div className="toast" style={{ position: "static", transform: "none", marginBottom: 18, display: "inline-flex" }}>
          <Check size={15} color="var(--zari-lite)" />{msg}
        </div>}

        {tab === "list" && (
          <>
            {products.length === 0 && (
              <div className="blank">
                <p className="disp">No listings yet</p>
                <p>Click &ldquo;Add saree&rdquo; to put your first piece up.</p>
              </div>
            )}
            {products.map((p) => (
              <div className="row" key={p.id}>
                {p.images?.[0] ? <img src={p.images[0]} alt="" /> : <div style={{ width: 48, height: 60, background: "var(--line)", borderRadius: 2 }} />}
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontFamily: "'Fraunces',serif", fontSize: 15 }}>{p.name}</div>
                  <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 3 }}>
                    {p.category} · {taka(p.price)}{p.original_price ? ` · was ${taka(p.original_price)}` : ""}
                  </div>
                </div>
                <button className={"mini " + (p.available ? "mini-on" : "mini-off")} onClick={() => toggleAvailable(p)}>
                  {p.available ? "Available" : "Sold"}
                </button>
                <button className="mini mini-out" onClick={() => startEdit(p)}>Edit</button>
                <button className="mini mini-del" onClick={() => remove(p)}>Delete</button>
              </div>
            ))}
          </>
        )}

        {tab === "form" && (
          <div className="panel">
            <h3 className="disp">{editing ? "Edit listing" : "New listing"}</h3>

            <label className="label">Photos</label>
            <PhotoUploader
              images={form.images}
              onChange={(imgs) => setForm({ ...form, images: imgs })}
              onError={flash}
            />

            <label className="label">Name</label>
            <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Maroon Katan, Zari Border" />

            <div className="two">
              <div>
                <label className="label">Your price (৳)</label>
                <input className="field" inputMode="numeric" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="650" />
              </div>
              <div>
                <label className="label">Original retail price (optional)</label>
                <input className="field" inputMode="numeric" value={form.original_price}
                  onChange={(e) => setForm({ ...form, original_price: e.target.value })} placeholder="2200" />
              </div>
            </div>

            <div className="two">
              <div>
                <label className="label">Category</label>
                <select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Colour</label>
                <input className="field" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} placeholder="Maroon" />
              </div>
              <div>
                <label className="label">Condition</label>
                <select className="field" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                  {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <label className="label">Description</label>
            <textarea className="field" style={{ minHeight: 78 }} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Fabric, drape, occasion, any wear worth mentioning…" />

            <label style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 14, margin: "12px 0 4px" }}>
              <input type="checkbox" checked={form.available}
                onChange={(e) => setForm({ ...form, available: e.target.checked })} />
              Available for sale
            </label>

            <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 16 }}>
              <button className="btn btn-plum" style={{ width: "auto", padding: "14px 30px" }} disabled={busy} onClick={save}>
                {busy ? "Saving…" : editing ? "Save changes" : "Add listing"}
              </button>
              <button className="link" onClick={() => { setTab("list"); setEditing(null); setForm(blankForm()); }}>Cancel</button>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <>
            {orders.length === 0 && (
              <div className="blank">
                <p className="disp">No orders yet</p>
                <p>Orders customers place will land here automatically.</p>
              </div>
            )}
            {orders.map((o) => (
              <div className="ord" key={o.id}>
                <div className="ord-top">
                  <div>
                    <div className="ord-no">Order #{o.order_number} · {o.customer_name}</div>
                    <div className="ord-when">
                      {new Date(o.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button className={"status " + (o.status === "new" ? "st-new" : o.status === "done" ? "st-done" : "st-cancel")}>
                      {o.status}
                    </button>
                    {o.status !== "done" && <button className="mini mini-out" onClick={() => setStatus(o, "done")}>Mark done</button>}
                    {o.status !== "cancelled" && <button className="mini mini-del" onClick={() => setStatus(o, "cancelled")}>Cancel</button>}
                  </div>
                </div>

                <div style={{ marginTop: 10, fontSize: 13.5, display: "flex", gap: 18, flexWrap: "wrap", color: "var(--muted)" }}>
                  <a href={`tel:${o.phone}`} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                    <Phone size={13} />{o.phone}
                  </a>
                  {o.customer_email && (
                    <a href={`mailto:${o.customer_email}`} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                      <Mail size={13} />{o.customer_email}
                    </a>
                  )}
                  <span style={{ display: "inline-flex", gap: 6, alignItems: "flex-start" }}>
                    <MapPin size={13} style={{ marginTop: 3, flexShrink: 0 }} />{o.address}
                  </span>
                </div>
                {o.note && <p style={{ fontSize: 13, color: "var(--muted)", margin: "8px 0 0", fontStyle: "italic" }}>Note: {o.note}</p>}

                <div className="ord-items">
                  {o.items.map((it, k) => (
                    <div key={k}><span>{it.name} × {it.qty}</span><span>{taka(it.subtotal)}</span></div>
                  ))}
                  {o.delivery_fee != null && (
                    <div style={{ color: "var(--muted)" }}>
                      <span>Delivery ({o.delivery_zone === "inside" ? "inside Dhaka" : "outside Dhaka"})</span>
                      <span>{taka(o.delivery_fee)}</span>
                    </div>
                  )}
                  <div style={{ fontWeight: 700, borderTop: "1px solid var(--line)", marginTop: 6, paddingTop: 8 }}>
                    <span>Total (COD)</span><span>{taka(o.total)}</span>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </>
  );
}

/* ── photo uploader ──────────────────────────────────── */
function PhotoUploader({ images, onChange, onError }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(0);
  const [over, setOver] = useState(false);

  async function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    setUploading(files.length);
    const urls = [];
    for (const file of files) {
      try {
        if (file.size > 8 * 1024 * 1024) {
          onError(`${file.name} is over 8MB — please use a smaller photo.`);
          continue;
        }
        urls.push(await uploadPhoto(file));
      } catch (e) {
        onError("Upload failed: " + (e.message || "unknown error"));
      }
      setUploading((n) => n - 1);
    }
    setUploading(0);
    if (urls.length) onChange([...images, ...urls]);
  }

  return (
    <div>
      <div
        className={"drop" + (over ? " over" : "")}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); handleFiles(e.dataTransfer.files); }}
      >
        {uploading > 0 ? (
          <>
            <Loader2 size={22} color="var(--zari)" className="spin" />
            <p>Uploading {uploading} photo{uploading > 1 ? "s" : ""}…</p>
          </>
        ) : (
          <>
            <UploadCloud size={22} color="var(--zari)" />
            <p>Tap to choose photos from your phone, or drag them here</p>
          </>
        )}
      </div>
      <input
        ref={inputRef} type="file" accept="image/*" multiple hidden
        onChange={(e) => { handleFiles(e.target.files); e.target.value = ""; }}
      />

      {images.length > 0 && (
        <div className="shots">
          {images.map((src, i) => (
            <div className="shot" key={src}>
              <img src={src} alt="" />
              <button onClick={() => onChange(images.filter((_, k) => k !== i))} aria-label="Remove photo">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
      <p style={{ fontSize: 12, color: "var(--muted)", margin: "8px 0 0" }}>
        The first photo is the one shoppers see on the grid. Max 8MB each.
      </p>
      <style jsx global>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

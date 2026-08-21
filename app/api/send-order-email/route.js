import { NextResponse } from "next/server";
import { STORE_NAME, PHONE } from "../../../lib/site";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const OWNER_EMAIL = process.env.OWNER_EMAIL;
// Resend's shared sending domain — works with no setup. Swap for your own
// verified domain later (e.g. orders@nohor.com.bd) once you have one.
const FROM = "Nohor Orders <onboarding@resend.dev>";

const taka = (n) => "৳" + Number(n).toLocaleString("en-IN");

function itemsHtml(items) {
  return items
    .map(
      (it) =>
        `<tr><td style="padding:6px 0">${it.name} × ${it.qty}</td><td style="padding:6px 0;text-align:right">${taka(it.subtotal)}</td></tr>`
    )
    .join("");
}

async function sendEmail(to, subject, html) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM, to, subject, html }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend error (${res.status}): ${body}`);
  }
}

export async function POST(req) {
  if (!RESEND_API_KEY) {
    return NextResponse.json(
      { ok: false, error: "Email isn't set up yet (missing RESEND_API_KEY)." },
      { status: 200 } // don't fail the checkout over this — order is already saved
    );
  }

  const body = await req.json();
  const { orderNumber, name, email, phone, address, note, items, total, deliveryZone, deliveryFee } = body;

  const customerHtml = `
    <div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;color:#17150F">
      <h2 style="font-family:Georgia,serif;color:#2A1B26">Thank you, ${name}</h2>
      <p style="color:#6E6558;font-size:14px;line-height:1.6">
        Your order <strong>#${orderNumber}</strong> with ${STORE_NAME} has been received.
        Payment is <strong>Cash on Delivery</strong> — pay when it arrives.
        We'll reach out on ${phone ? phone : "your phone"} shortly to confirm delivery.
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin:18px 0">
        ${itemsHtml(items)}
        <tr><td style="padding:6px 0;color:#6E6558">Delivery (${deliveryZone === "inside" ? "inside Dhaka" : "outside Dhaka"})</td>
            <td style="padding:6px 0;text-align:right;color:#6E6558">${taka(deliveryFee)}</td></tr>
        <tr><td style="padding-top:10px;border-top:1px solid #DCD5C7;font-weight:700">Total (COD)</td>
            <td style="padding-top:10px;border-top:1px solid #DCD5C7;font-weight:700;text-align:right">${taka(total)}</td></tr>
      </table>
      <p style="color:#6E6558;font-size:13px;line-height:1.6">
        Delivering to: ${address}<br/>
        ${note ? `Note: ${note}<br/>` : ""}
      </p>
      <p style="color:#6E6558;font-size:12px;margin-top:24px">
        Advance is non-refundable. Cancellations and returns aren't accepted. Questions? Call ${PHONE}.
      </p>
    </div>`;

  const ownerHtml = `
    <div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;color:#17150F">
      <h2 style="font-family:Georgia,serif;color:#2A1B26">New order #${orderNumber} (COD)</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin:18px 0">
        ${itemsHtml(items)}
        <tr><td style="padding:6px 0;color:#6E6558">Delivery (${deliveryZone === "inside" ? "inside Dhaka" : "outside Dhaka"})</td>
            <td style="padding:6px 0;text-align:right;color:#6E6558">${taka(deliveryFee)}</td></tr>
        <tr><td style="padding-top:10px;border-top:1px solid #DCD5C7;font-weight:700">Total to collect</td>
            <td style="padding-top:10px;border-top:1px solid #DCD5C7;font-weight:700;text-align:right">${taka(total)}</td></tr>
      </table>
      <p style="font-size:14px;line-height:1.7">
        <strong>${name}</strong><br/>
        ${email}<br/>
        ${phone}<br/>
        ${address}<br/>
        ${note ? `Note: ${note}` : ""}
      </p>
    </div>`;

  try {
    await sendEmail(email, `Order #${orderNumber} confirmed — ${STORE_NAME}`, customerHtml);
    if (OWNER_EMAIL) {
      await sendEmail(OWNER_EMAIL, `New order #${orderNumber} — ${taka(total)}`, ownerHtml);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    // Order is already in the database regardless — surface but don't block the UI.
    return NextResponse.json({ ok: false, error: String(e) }, { status: 200 });
  }
}

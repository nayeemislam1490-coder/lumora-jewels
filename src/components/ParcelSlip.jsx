// "Veloria Parcel" slip: opens as a printable card for the order. Print it and put it inside the parcel.
import { useEffect, useState } from "react";
import { supabase } from "../supabase.js";

const MONEY = (n) => "৳" + Math.round(Number(n) || 0).toLocaleString("en-IN");

export default function ParcelSlip({ order, onClose }) {
  const [images, setImages] = useState({});

  useEffect(() => {
    setImages({});
    if (!order) return;
    const ids = (Array.isArray(order.items) ? order.items : []).map((i) => i && i.id).filter(Boolean);
    if (ids.length === 0) return;
    supabase.from("products").select("id,images").in("id", ids).then(({ data }) => {
      const m = {};
      (data || []).forEach((p) => (m[p.id] = p.images?.[0] || ""));
      setImages(m);
    });
  }, [order]);

  if (!order) return null;

  const firstImg = (Array.isArray(order.items) ? order.items : []).map((i) => i && images[i.id]).find(Boolean);

  return (
    <div className="slip-overlay">
      <style>{`
        .slip-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.55); display: grid; place-items: center; z-index: 99999; padding: 16px; overflow: auto; }
        .slip-card { width: 340px; background: #FFFDF8; color: #121A33; border-radius: 18px; padding: 22px; font-family: Inter, system-ui, sans-serif; border: 1px solid #D4B16A; }
        .slip-brand { text-align: center; font-family: Georgia, serif; font-size: 22px; letter-spacing: 0.12em; color: #121A33; }
        .slip-sub { text-align: center; font-size: 11px; letter-spacing: 0.3em; color: #8E6A2C; margin-top: 4px; }
        .slip-img { width: 100%; height: 200px; object-fit: cover; border-radius: 12px; margin: 16px 0; background: #EFE7D6; }
        .slip-row { display: flex; justify-content: space-between; font-size: 13px; padding: 6px 0; border-bottom: 1px dashed #E5DCC8; }
        .slip-thanks { text-align: center; font-family: Georgia, serif; font-style: italic; font-size: 16px; margin-top: 16px; color: #121A33; }
        .slip-actions { display: flex; gap: 10px; justify-content: center; margin-top: 16px; }
        .slip-actions button { padding: 10px 18px; border-radius: 10px; border: 1px solid #8E6A2C; background: #D4B16A; color: #121A33; font-weight: 600; cursor: pointer; }
        .slip-actions .close { background: transparent; color: #121A33; }
        @media print {
          body * { visibility: hidden !important; }
          .slip-card, .slip-card * { visibility: visible !important; }
          .slip-overlay { position: absolute; inset: 0; background: none; padding: 0; }
          .slip-card { width: 100mm; border: none; margin: 0; }
          .slip-actions { display: none !important; }
        }
      `}</style>

      <div className="slip-card">
        <div className="slip-brand">VELORIA HOUSE</div>
        <div className="slip-sub">THANK YOU FOR YOUR ORDER</div>

        {firstImg && <img className="slip-img" src={firstImg} alt="" />}

        <div className="slip-row"><span>Order</span><b>{order.id}</b></div>
        <div className="slip-row"><span>Name</span><b>{order.customer}</b></div>
        <div className="slip-row"><span>Items</span><b style={{ textAlign: "right", maxWidth: 200 }}>{order.item_text}</b></div>
        <div className="slip-row"><span>Total</span><b>{MONEY(order.total)}</b></div>
        <div className="slip-row"><span>Payment</span><b>{String(order.payment || "").startsWith("cod") ? "Cash on delivery" : "Paid by mobile"}</b></div>

        <div className="slip-thanks">We hope you love it. Thank you for choosing us.</div>

        <div className="slip-actions">
          <button type="button" onClick={() => window.print()}>Print</button>
          <button type="button" className="close" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
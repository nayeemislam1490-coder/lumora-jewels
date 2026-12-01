import { useState } from "react";
import { supabase } from "../supabase.js";
import { useLang } from "../i18n.jsx";

const STATUS = {
  Processing: "Order received",
  Packed: "Packed",
  "Shipping today": "Shipping today",
  Delivered: "Delivered",
  Cancelled: "Cancelled",
};

export default function TrackOrder() {
  const { lang } = useLang();
  const bn = lang === "bn";
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setRes(null);
    setBusy(true);
    const { data, error } = await supabase.rpc("track_order", { p_id: code.trim().toUpperCase(), p_phone: phone.trim() });
    setBusy(false);
    if (error) {
      setErr(bn ? "এখন তথ্য দেখানো যাচ্ছে না, একটু পরে আবার চেষ্টা করুন।" : "We could not check this right now. Please try again.");
      return;
    }
    if (!data) {
      setErr(bn ? "এই অর্ডার নম্বর ও ফোন নম্বর মিলছে না।" : "We could not find an order with this code and phone number.");
      return;
    }
    setRes(data);
  };

  return (
    <div className="container track-page">
      <h1>{bn ? "অর্ডার ট্র্যাক করুন" : "Track your order"}</h1>
      <p className="note">
        {bn ? "অর্ডার নম্বর আর চেকআউটে দেওয়া ফোন নম্বর লিখুন।" : "Enter your order code and the phone number you used at checkout."}
      </p>
      <form className="track-form" onSubmit={submit}>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={bn ? "অর্ডার নম্বর (VH-XXXXXX)" : "Order code (VH-XXXXXX)"} required />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={bn ? "চেকআউটের ফোন নম্বর" : "Phone used at checkout"} required />
        <button className="btn btn-gold" disabled={busy}>{busy ? "..." : bn ? "ট্র্যাক করুন" : "Track order"}</button>
      </form>
      {err ? <p className="warn">{err}</p> : null}
      {res ? (
        <div className="card track-result">
          <b>{res.id}</b>
          <p>{STATUS[res.status] || res.status}</p>
          <p>{res.item_text}</p>
          <p>Total: ৳{res.total}</p>
        </div>
      ) : null}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabase.js";
import { localizedList } from "../products.js";
import { useFavs } from "../favorites.js";
import { SITE } from "../config.js";
import { useLang } from "../i18n.jsx";

const STATUS = {
  Processing: { en: "Order received", bn: "অর্ডার পাওয়া গেছে" },
  Packed: { en: "Packed", bn: "প্যাক হয়েছে" },
  "Shipping today": { en: "Shipping today", bn: "আজ পাঠানো হবে" },
  Delivered: { en: "Delivered", bn: "পৌঁছে গেছে" },
  Cancelled: { en: "Cancelled", bn: "বাতিল" },
};

export default function Profile() {
  const { lang } = useLang();
  const bn = lang === "bn";
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [view, setView] = useState("home");
  const favIds = useFavs();
  const favProducts = localizedList().filter((p) => favIds.includes(p.id));
  const [addrs, setAddrs] = useState([]);
  const [addr, setAddr] = useState({ label: "", name: "", phone: "", district: "", address: "" });

  const loadAddrs = () => {
    supabase.from("customer_addresses").select("*").order("created_at", { ascending: false }).then(({ data }) => setAddrs(data || []));
  };
  const saveAddr = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from("customer_addresses").insert({ ...addr, user_id: user.id });
    if (error) return alert(error.message);
    setAddr({ label: "", name: "", phone: "", district: "", address: "" });
    loadAddrs();
  };
  const delAddr = async (id) => {
    await supabase.from("customer_addresses").delete().eq("id", id);
    loadAddrs();
  };
  const googleSignIn = async () => {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/profile" } });
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    loadAddrs();
    supabase
      .from("orders")
      .select("id,status,total,item_text,created_at")
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => setOrders(data || []));
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const result =
      mode === "register"
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() } } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (result.error) {
      const raw = result.error.message || "";
      setMsg(/invalid login/i.test(raw) ? (bn ? "ইমেইল বা পাসওয়ার্ড ভুল, অথবা ইমেইল এখনো কনফার্ম করা হয়নি।" : "Wrong email or password, or your email is not confirmed yet.") : raw);
      return;
    }
    if (mode === "register" && !result.data.session) {
      setMsg(bn ? "অ্যাকাউন্ট তৈরি হয়েছে। ইমেইল দেখে নিশ্চিত করুন, তারপর লগইন করুন।" : "Account created. Confirm your email, then sign in.");
    } else if (mode === "register") {
      setMsg(bn ? "অ্যাকাউন্ট তৈরি হয়েছে।" : "Account created.");
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setMsg("");
  };

  if (!ready) return <div className="container profile-page"><p className="note">{bn ? "লোড হচ্ছে..." : "Loading..."}</p></div>;

  if (user) {
    const name = user.user_metadata?.name || (bn ? "কাস্টমার" : "Customer");
    const back = (
      <button type="button" className="profile-back" onClick={() => setView("home")}>{bn ? "‹ ফিরে যান" : "‹ Back"}</button>
    );

    if (view === "orders") {
      return (
        <div className="container profile-page">
          {back}
          <h1 className="profile-title">{bn ? "আমার অর্ডার" : "My orders"}</h1>
          {orders.length === 0 ? (
            <p className="note">{bn ? "এখনো কোনো অর্ডার নেই।" : "No orders yet."} <Link to="/shop">{bn ? "কেনাকাটা করুন" : "Shop now"}</Link></p>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="card profile-order">
                <div className="profile-order-top">
                  <b>{o.id}</b>
                  <span>{STATUS[o.status] ? (bn ? STATUS[o.status].bn : STATUS[o.status].en) : o.status}</span>
                </div>
                <p>{o.item_text}</p>
                <p className="note">৳{o.total}</p>
              </div>
            ))
          )}
        </div>
      );
    }

    if (view === "favs") {
      return (
        <div className="container profile-page">
          {back}
          <h1 className="profile-title">{bn ? "পছন্দের তালিকা" : "My favorites"}</h1>
          {favProducts.length === 0 ? (
            <p className="note">{bn ? "পছন্দের প্রোডাক্টে ♡ চিহ্নে চাপ দিয়ে যোগ করুন।" : "Tap the ♡ on any product to save it here."} <Link to="/shop">{bn ? "শপে যান" : "Go to shop"}</Link></p>
          ) : (
            favProducts.map((p) => (
              <Link key={p.id} to={`/product/${p.id}`} className="card profile-fav">
                <span>{p.name}</span><span className="profile-row-arrow">›</span>
              </Link>
            ))
          )}
        </div>
      );
    }

    if (view === "addr") {
      return (
        <div className="container profile-page">
          {back}
          <h1 className="profile-title">{bn ? "ঠিকানা" : "Saved addresses"}</h1>
          {addrs.map((a) => (
            <div key={a.id} className="card profile-order">
              <div className="profile-order-top"><b>{a.label || (bn ? "ঠিকানা" : "Address")}</b><button type="button" className="pw-eye" onClick={() => delAddr(a.id)}>{bn ? "মুছুন" : "Delete"}</button></div>
              <p>{a.name} · {a.phone}</p>
              <p className="note">{a.address}, {a.district}</p>
            </div>
          ))}
          <form className="track-form" onSubmit={saveAddr}>
            <input value={addr.label} onChange={(e) => setAddr({ ...addr, label: e.target.value })} placeholder={bn ? "নাম দিন (যেমন বাসা, অফিস)" : "Label (e.g. Home, Office)"} />
            <input value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} placeholder={bn ? "গ্রহীতার নাম" : "Receiver name"} required />
            <input value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} placeholder={bn ? "ফোন নম্বর" : "Phone number"} required />
            <input value={addr.district} onChange={(e) => setAddr({ ...addr, district: e.target.value })} placeholder={bn ? "জেলা" : "District"} required />
            <input value={addr.address} onChange={(e) => setAddr({ ...addr, address: e.target.value })} placeholder={bn ? "পূর্ণ ঠিকানা" : "Full address"} required />
            <button className="btn btn-gold">{bn ? "ঠিকানা সেভ করুন" : "Save address"}</button>
          </form>
        </div>
      );
    }

    // Home view: account card, menu, email
    return (
      <div className="container profile-page">
        <div className="card profile-hero">
          <div className="profile-avatar">{String(name).charAt(0).toUpperCase()}</div>
          <b className="profile-name">{name}</b>
          <p className="note">{user.email}</p>
        </div>

        <div className="card profile-menu">
          <button type="button" className="profile-row" onClick={() => setView("orders")}>{bn ? "আমার অর্ডার" : "My orders"} <span>›</span></button>
          <Link to="/track" className="profile-row">{bn ? "অর্ডার ট্র্যাক করুন" : "Track order"} <span>›</span></Link>
          <a href={"https://wa.me/" + SITE.whatsapp} className="profile-row" target="_blank" rel="noreferrer">{bn ? "সাপোর্ট" : "Support"} <span>›</span></a>
          <button type="button" className="profile-row" onClick={() => setView("favs")}>{bn ? "পছন্দের তালিকা" : "My favorites"} <span>›</span></button>
          <button type="button" className="profile-row" onClick={() => setView("addr")}>{bn ? "ঠিকানা" : "Saved addresses"} <span>›</span></button>
          <button type="button" className="profile-row profile-logout" onClick={signOut}>{bn ? "লগ আউট" : "Logout"} <span>›</span></button>
        </div>

        <div className="card profile-info">
          <div className="profile-info-row"><span>{bn ? "ইমেইল" : "Email"}</span><b>{user.email}</b></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container profile-page">
      <h1>{mode === "register" ? (bn ? "রেজিস্ট্রেশন" : "Create account") : bn ? "লগইন" : "Sign in"}</h1>
      <p className="note">
        {mode === "register"
          ? bn ? "অ্যাকাউন্ট খুললে আপনার সব অর্ডার এখানে দেখতে পারবেন।" : "Create an account to see all your orders here."
          : bn ? "লগইন করে আপনার অর্ডার দেখুন।" : "Sign in to see your orders."}
      </p>
      <div className="profile-tabs">
        <button type="button" className={mode === "login" ? "on" : ""} onClick={() => setMode("login")}>{bn ? "লগইন" : "Sign in"}</button>
        <button type="button" className={mode === "register" ? "on" : ""} onClick={() => setMode("register")}>{bn ? "রেজিস্ট্রেশন" : "Register"}</button>
      </div>
      <form className="track-form" onSubmit={submit}>
        {mode === "register" ? (
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={bn ? "আপনার নাম" : "Your name"} required />
        ) : null}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={bn ? "ইমেইল" : "Email"} required />
        <div className="pw-wrap">
          <input type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={bn ? "পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)" : "Password (at least 6 characters)"} minLength={6} required />
          <button type="button" className="pw-eye" aria-label={showPw ? "Hide password" : "Show password"} onClick={() => setShowPw(!showPw)}>{showPw ? (bn ? "লুকান" : "Hide") : (bn ? "দেখুন" : "Show")}</button>
        </div>
        <button type="button" className="btn btn-google" onClick={googleSignIn}>{bn ? "গুগল দিয়ে চালিয়ে যান" : "Continue with Google"}</button>
        <button className="btn btn-gold" disabled={busy}>
          {busy ? "..." : mode === "register" ? (bn ? "অ্যাকাউন্ট খুলুন" : "Create account") : bn ? "লগইন" : "Sign in"}
        </button>
      </form>
      {msg ? <p className="warn">{msg}</p> : null}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabase.js";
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
    return (
      <div className="container profile-page">
        <h1>{bn ? "আমার প্রোফাইল" : "My profile"}</h1>
        <div className="card profile-card">
          <b>{name}</b>
          <p className="note">{user.email}</p>
          <button type="button" className="btn btn-ghost" onClick={signOut}>{bn ? "লগ আউট" : "Sign out"}</button>
        </div>

        <h2 className="profile-sub">{bn ? "আমার অর্ডার" : "My orders"}</h2>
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
        <button className="btn btn-gold" disabled={busy}>
          {busy ? "..." : mode === "register" ? (bn ? "অ্যাকাউন্ট খুলুন" : "Create account") : bn ? "লগইন" : "Sign in"}
        </button>
      </form>
      {msg ? <p className="warn">{msg}</p> : null}
    </div>
  );
}

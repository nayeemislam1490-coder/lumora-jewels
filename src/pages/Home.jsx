import { Link } from "react-router-dom";
import { SITE } from "../config.js";
import { CATEGORIES, localizedList } from "../products.js";
import { useLang } from "../i18n.jsx";
import { useEffect, useState } from "react";
import Reveal from "../components/Reveal.jsx";
import { FavButton } from "../favorites.jsx";
import "../home-redesign.css";

const catImage = (list, cat) => {
  const hit = list.find((p) => p.category === cat && p.featured) || list.find((p) => p.category === cat);
  return hit?.images?.[0] || "";
};

// One category tile: its photo changes by itself when the tile is the active one
function CatTile({ c, list, active, label }) {
  const imgs = list.filter((p) => p.category === c && p.images?.[0]).map((p) => p.images[0]).slice(0, 4);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active || imgs.length < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % imgs.length), 1700);
    return () => clearInterval(id);
  }, [active, imgs.length]);
  const src = imgs.length ? imgs[i % imgs.length] : "";
  return (
    <Link to={`/shop?cat=${c}`} className={`hr-cat ${active ? "is-active" : ""}`}>
      <span className="hr-cat-img">
        {src ? <img key={src} src={src} alt="" loading="lazy" /> : <span className="hr-cat-fallback">{label.charAt(0)}</span>}
      </span>
      <span className="hr-cat-name">{label}</span>
    </Link>
  );
}

// Shows one product's photos one after another (fades every 3 seconds)
function CycleImg({ images, alt }) {
  const list = (images || []).filter(Boolean).slice(0, 6);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (list.length < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % list.length), 3000);
    return () => clearInterval(id);
  }, [list.length]);
  if (!list.length) return null;
  return (
    <span className="cyc">
      {list.map((src, k) => (
        <img key={src} src={src} alt={alt} loading="lazy" className={k === i % list.length ? "is-on" : ""} />
      ))}
    </span>
  );
}

const HERO_SLIDES = ["/hero-1.jpg", "/hero-2.jpg", "/hero-3.jpg", "/hero-4.jpg", "/hero-5.jpg"];

export default function Home() {
  const { t, lang } = useLang();
  const [heroIdx, setHeroIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setHeroIdx((x) => (x + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(id);
  }, []);
  const [activeCat, setActiveCat] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setActiveCat((x) => (x + 1) % CATEGORIES.length), 2200);
    return () => clearInterval(id);
  }, []);
  const list = localizedList();
  // Featured products first, then the rest of the list, up to 8 items.
  const featured = list.filter((p) => p.featured);
  const others = list.filter((p) => !p.featured);
  const picks = [...featured, ...others].slice(0, 8);
  const catName = (c) => t("cat." + c.toLowerCase().replace(/ /g, "")) || c;
  const days = lang === "bn" ? "৩" : "3";

  return (
    <div className="hr">
      <section className="hr-hero">
        {HERO_SLIDES.map((src, i) => (<img key={src} className={`hr-hero-img ${i === heroIdx ? "is-on" : ""}`} src={src} alt="" />))}
        <div className="hr-hero-text">
          <span className="hr-hero-kicker">{t("home.eyebrow")}</span>
          <h1>{t("home.heroTitleBefore")} <em>{t("home.heroTitleEm")}</em> {t("home.heroTitleAfter")}</h1>
          <p>{t("home.heroDesc")}</p>
          <div className="hr-hero-btns">
            <Link to="/shop" className="hr-btn">{t("home.shopCta")}</Link>
            <Link to="/about" className="hr-btn ghost">{t("home.storyCta")}</Link>
          </div>
        </div>
      </section>

      <section className="hr-cats">
        {CATEGORIES.map((c, idx) => (
          <CatTile key={c} c={c} list={list} active={activeCat === idx} label={catName(c)} />
        ))}
      </section>

      <section className="hr-best">
        <Reveal className="hr-head">
          <span className="hr-kicker">{t("home.bestKicker")}</span>
          <h2>{t("home.bestTitleBefore")} <em>{t("home.bestTitleEm")}</em></h2>
          <Link to="/shop" className="hr-viewall">{t("home.viewAll")}</Link>
        </Reveal>
        <div className="hr-grid">
          {picks.map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) + 1}>
              <Link to={`/product/${p.id}`} className="hr-card">
                <div className="hr-card-img">
                  <CycleImg images={p.images} alt={p.name} />
                  <FavButton id={p.id} className="fav-btn" />
                </div>
                <div className="hr-card-meta">
                                    <h3>{p.name}</h3>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="hr-trust">
        <div><b>{days}</b><span>{t("home.factDays")} {t("home.factExchange")}</span></div>
        <div><b>{lang === "bn" ? "ফ্রি" : "Free"}</b><span>{lang === "bn" ? `৳${SITE.freeShippingOver}-এর উপরে ডেলিভারি` : `delivery over ৳${SITE.freeShippingOver}`}</span></div>
        <div><b>{lang === "bn" ? "দ্রুত" : "Fast"}</b><span>{lang === "bn" ? "ডেলিভারি সারা বাংলাদেশে" : "delivery across Bangladesh"}</span></div>
      </section>

      <section className="hr-story">
        <div className="hr-story-img"><img src="/home-story.jpg" alt="" loading="lazy" /></div>
        <div className="hr-story-text">
          <span className="hr-kicker">{lang === "bn" ? "আমাদের গল্প" : "Our story"}</span>
          <h2>{lang === "bn" ? "যত্নে রাখার মতো গয়না" : "Made to be treasured"}</h2>
          <p>{lang === "bn"
            ? "প্রতিটা Veloria গয়না প্রতিদিনের সৌন্দর্যের জন্য বাছাই করা, আর পাঠানোর আগে মান যাচাই করা।"
            : "Every Veloria piece is chosen for everyday elegance, and quality checked before it reaches you."}</p>
          <Link to="/shop" className="hr-btn">{lang === "bn" ? "সব গয়না দেখুন" : "Shop the collection"}</Link>
        </div>
      </section>

      <section className="hr-help">
        <span className="hr-kicker">{t("home.waKicker")}</span>
        <h2>{t("home.waTitleBefore")} <em>{t("home.waTitleEm")}</em></h2>
        <p>{t("home.waDesc")}</p>
        <a className="hr-btn" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">{t("home.messageUs")}</a>
      </section>

      <nav className="hr-tabbar" aria-label="Quick menu">
        <Link to="/" className="on"><i>⌂</i><span>{t("nav.home")}</span></Link>
        <Link to="/shop"><i>◇</i><span>{t("nav.shop")}</span></Link>
        <Link to="/track"><i>⌖</i><span>{lang === "bn" ? "ট্র্যাক" : "Track"}</span></Link>
        <Link to="/profile"><i>◎</i><span>{lang === "bn" ? "প্রোফাইল" : "Profile"}</span></Link>
      </nav>
    </div>
  );
}

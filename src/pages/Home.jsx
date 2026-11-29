import { Link } from "react-router-dom";
import { SITE } from "../config.js";
import { CATEGORIES, localizedList } from "../products.js";
import { useLang } from "../i18n.jsx";
import Reveal from "../components/Reveal.jsx";
import "../home-redesign.css";

const catImage = (list, cat) => {
  const hit = list.find((p) => p.category === cat && p.featured) || list.find((p) => p.category === cat);
  return hit?.images?.[0] || "";
};

export default function Home() {
  const { t, lang } = useLang();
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
        <img className="hr-hero-img" src="/home-hero.jpg" alt="" />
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
        {CATEGORIES.map((c) => (
          <Link key={c} to={`/shop?cat=${c}`} className="hr-cat">
            <span className="hr-cat-img">
              {catImage(list, c) ? <img src={catImage(list, c)} alt="" loading="lazy" /> : null}
            </span>
            <span className="hr-cat-name">{catName(c)}</span>
          </Link>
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
                  {p.images?.[0] ? <img src={p.images[0]} alt={p.name} loading="lazy" /> : null}
                </div>
                <div className="hr-card-meta">
                  <span className="hr-code">{p.code || ""}</span>
                  <h3>{p.name}</h3>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="hr-trust">
        <div><b>{days}</b><span>{t("home.factDays")} {t("home.factExchange")}</span></div>
        <div><b>{t("home.factDesigns")}</b><span>{t("home.factGiftBold")}</span></div>
        <div><b>{t("home.factGiftBold")}</b><span>{t("home.factGiftRest")}</span></div>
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
        <Link to="/cart"><i>▢</i><span>{t("nav.cart")}</span></Link>
        <Link to="/orders"><i>≡</i><span>{t("nav.orders")}</span></Link>
      </nav>
    </div>
  );
}

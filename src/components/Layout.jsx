import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { SITE, money } from "../config.js";
import { useCart } from "../cart.jsx";
import { CATEGORIES } from "../products.js";
import { LangToggle, useLang } from "../i18n.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function BrandLogo({ size = 34, children }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
      <img
        src="/logo.jpg"
        alt={SITE.name}
        width={size}
        height={size}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          objectFit: "cover",
          borderRadius: "8px",
          background: "#ffffff",
          display: "block",
          flexShrink: 0,
        }}
      />
      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>{children}</span>
    </span>
  );
}

// Floating contact button: opens 4 options (call, report an issue, WhatsApp, Messenger)
function FloatContact() {
  const [open, setOpen] = useState(false);
  const hello = encodeURIComponent(`Hi ${SITE.name}, I need help with an order.`);
  const report = encodeURIComponent(`Hi ${SITE.name}, I want to report an issue with my order.`);
  const messenger = SITE.facebook || "https://www.facebook.com/";
  return (
    <div className={`fc ${open ? "open" : ""}`}>
      <div className="fc-panel">
        <a className="fc-item" href={`tel:${String(SITE.phone).replace(/\s/g, "")}`}>Call</a>
        <a className="fc-item" href={`https://wa.me/${SITE.whatsapp}?text=${report}`} target="_blank" rel="noreferrer">Report an issue</a>
        <a className="fc-item" href={`https://wa.me/${SITE.whatsapp}?text=${hello}`} target="_blank" rel="noreferrer">WhatsApp</a>
        <Link className="fc-item" to="/profile" onClick={() => setOpen(false)}>My profile</Link>
        <a className="fc-item" href={messenger} target="_blank" rel="noreferrer">Messenger</a>
      </div>
      <button type="button" className="fc-btn" aria-label="Contact us" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "×" : "Chat"}
      </button>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const { pathname } = useLocation();
  const { t } = useLang();
  useEffect(() => setOpen(false), [pathname]);
  const [first, ...rest] = SITE.name.split(" ");

  const tr = (key, fallback) => {
    const val = t(key);
    return val && val !== key ? val : fallback;
  };

  return (
    <header className="header ag-layout-header">
      <div className="container header-in">
        <Link to="/" className="logo">
          <BrandLogo size={34}>
            <span>{first}</span> {rest.join(" ")}
          </BrandLogo>
        </Link>
        <nav className={`nav ${open ? "open" : ""}`}>
          <>
              <NavLink to="/" end>{tr("nav.home", "Home")}</NavLink>
              <NavLink to="/shop">{tr("nav.shop", "Shop")}</NavLink>
              <NavLink to="/about">{tr("nav.about", "Our Story")}</NavLink>
              <NavLink to="/help">{tr("nav.help", "Help Center")}</NavLink>
              <NavLink to="/contact">{tr("nav.contact", "Contact")}</NavLink>
              <NavLink to="/orders">My orders</NavLink>
              <NavLink to="/profile">Profile</NavLink>
          </>
        </nav>
        <div className="header-actions">
          <LangToggle />
          <Link to="/cart" className="cart-link">
            <span className="t">{tr("nav.cart", "Cart")}</span>
            <span className="cart-count">{count}</span>
          </Link>
          <button className="menu-btn" aria-label="Menu" onClick={() => setOpen(!open)}>
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { t } = useLang();
  const tr = (key, fallback) => {
    const val = t(key);
    return val && val !== key ? val : fallback;
  };

  return (
    <footer className="footer ag-layout-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="logo">
              <BrandLogo size={36}>{SITE.name}</BrandLogo>
            </Link>
            <p>{tr("footer.tagline", `${SITE.tagline}.`)}</p>
            <div className="socials">
              {SITE.facebook && <a href={SITE.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">f</a>}
              {SITE.instagram && <a href={SITE.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">ig</a>}
              {SITE.tiktok && <a href={SITE.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok">tt</a>}
              <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer" aria-label="WhatsApp">wa</a>
            </div>
          </div>
          <div>
            <h5>{tr("footer.shop", "Shop")}</h5>
            <ul>
              <li><Link to="/shop">{tr("footer.allJewelry", "All Jewelry")}</Link></li>
              <li><Link to="/shop?cat=Necklaces">{tr("cat.necklaces", "Necklaces")}</Link></li>
              <li><Link to="/shop?cat=Earrings">{tr("cat.earrings", "Earrings")}</Link></li>
              <li><Link to="/shop?cat=Rings">{tr("cat.rings", "Rings")}</Link></li>
              <li><Link to="/shop?cat=Sets">{tr("cat.sets", "Sets")}</Link></li>
              <li><Link to="/shop?cat=Bracelets">{tr("cat.bracelets", "Bracelets")}</Link></li>
              <li><Link to="/shop?cat=Nose Pins">{tr("cat.nosepins", "Nose Pins")}</Link></li>
            </ul>
          </div>
          <div>
            <h5>{tr("footer.help", "Help")}</h5>
            <ul>
              <li><Link to="/help">{tr("footer.helpCenter", "Help Center / FAQ")}</Link></li>
              <li><Link to="/contact">{tr("footer.contactUs", "Contact Us")}</Link></li>
              <li><Link to="/policy/shipping">{tr("footer.shipping", "Shipping & Delivery")}</Link></li>
              <li><Link to="/policy/returns">{tr("footer.returns", "Returns & Exchange")}</Link></li>
              <li><Link to="/policy/privacy">{tr("footer.privacy", "Privacy Policy")}</Link></li>
              <li><Link to="/policy/terms">{tr("footer.terms", "Terms & Conditions")}</Link></li>
            </ul>
          </div>
          <div>
            <h5>{tr("footer.contact", "Contact")}</h5>
            <ul>
              {SITE.address && <li>{SITE.address}</li>}
              <li><a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a></li>
              {SITE.email && <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>}
              <li>{SITE.hours}</li>
            </ul>
          </div>
        </div>
        <div className="copy" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <span>© {new Date().getFullYear()} {SITE.name}. {tr("footer.rights", "All rights reserved.")}</span>
        </div>
      </div>
    </footer>
  );
}

function FloatingWhatsApp() {
  if (!SITE.whatsapp || SITE.whatsapp.toUpperCase().includes("X")) return null;
  const text = encodeURIComponent(`Hi ${SITE.name}, I need help with an order.`);
  return (
    <>
      <style>{`
        .wa-float {
          position: fixed;
          right: 18px;
          bottom: 18px;
          z-index: 90;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 16px;
          border-radius: 999px;
          background: #1F3A32;
          color: #DFC89A !important;
          -webkit-text-fill-color: #DFC89A !important;
          border: 1px solid #DFC89A;
          font-weight: 600;
          font-size: 0.88rem;
          text-decoration: none;
          box-shadow: 0 10px 24px rgba(31, 58, 50, 0.28);
        }
        .wa-float svg { width: 22px; height: 22px; flex: none; }
        @media (max-width: 760px) {
          .wa-float {
            right: 14px;
            bottom: 88px;
            width: 56px;
            height: 56px;
            padding: 0;
            justify-content: center;
            gap: 0;
          }
          .wa-float span { display: none; }
          .wa-float svg { width: 26px; height: 26px; }
        }
      `}</style>
      <FloatContact />
    </>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/dashboard");
  const { t } = useLang();

  const fallbackAnnounce = `Free delivery on orders over ${money(SITE.freeShippingOver)} • Easy ${SITE.returnDays}-day exchange`;
  const hasTranslatedAnnounce = t("announce.bar") && t("announce.bar") !== "announce.bar";
  const announceText = SITE.announcement || (hasTranslatedAnnounce ? t("announce.bar") : fallbackAnnounce);

  return (
    <div className="ag-shell">
      <style>{`
        .ag-shell {
          background: #FAF5EE;
          color: #1F3A32;
          min-height: 100vh;
        }
        .ag-shell .announce {
          background: #1F3A32;
          background-image: none;
          color: #FAF5EE !important;
          -webkit-text-fill-color: #FAF5EE !important;
          border-bottom: 1px solid rgba(223, 200, 154, 0.35);
          font-size: 12px;
          letter-spacing: 0.04em;
        }
        .ag-shell .ag-layout-header {
          background: #FAF5EE;
          color: #1F3A32;
          border-bottom: 1px solid #E4D5C1;
        }
        .ag-shell .ag-layout-header .logo {
          color: #1F3A32;
          -webkit-text-fill-color: #1F3A32;
          font-family: Georgia, "Times New Roman", serif;
        }
        .ag-shell .ag-layout-header .logo span {
          color: #8E6D32 !important;
          -webkit-text-fill-color: #8E6D32 !important;
          background: none !important;
        }
        .ag-shell .ag-layout-header .nav a {
          color: #1F3A32 !important;
          -webkit-text-fill-color: #1F3A32 !important;
        }
        .ag-shell .ag-layout-header .nav a.active,
        .ag-shell .ag-layout-header .nav a:hover {
          color: #8E6D32 !important;
          -webkit-text-fill-color: #8E6D32 !important;
        }
        .ag-shell .ag-layout-header .cart-link {
          background: #1F3A32 !important;
          color: #FAF5EE !important;
          -webkit-text-fill-color: #FAF5EE !important;
          border: 1px solid #1F3A32;
        }
        .ag-shell .ag-layout-header .cart-count {
          background: #DFC89A !important;
          color: #152822 !important;
          -webkit-text-fill-color: #152822 !important;
        }
        .ag-shell .ag-layout-header .menu-btn {
          color: #1F3A32 !important;
          -webkit-text-fill-color: #1F3A32 !important;
          border-color: #DFC89A;
        }
        .ag-shell .ag-layout-footer {
          background: #152822 !important;
          color: #EAE4D7 !important;
          border-top: 1px solid rgba(223, 200, 154, 0.35);
        }
        .ag-shell .ag-layout-footer .logo {
          color: #FAF5EE !important;
          -webkit-text-fill-color: #FAF5EE !important;
        }
        .ag-shell .ag-layout-footer h5 {
          color: #DFC89A !important;
          -webkit-text-fill-color: #DFC89A !important;
          opacity: 1 !important;
        }
        .ag-shell .ag-layout-footer p,
        .ag-shell .ag-layout-footer li,
        .ag-shell .ag-layout-footer a,
        .ag-shell .ag-layout-footer .copy {
          color: #EAE4D7 !important;
          -webkit-text-fill-color: #EAE4D7 !important;
          opacity: 1 !important;
        }
        .ag-shell .ag-layout-footer a:hover {
          color: #DFC89A !important;
          -webkit-text-fill-color: #DFC89A !important;
        }
        .ag-shell .ag-layout-footer .socials a {
          background: #1F3A32 !important;
          color: #DFC89A !important;
          -webkit-text-fill-color: #DFC89A !important;
          border: 1px solid #DFC89A;
        }
      `}</style>
      <ScrollToTop />
      {!isAdmin && SITE.announcementOn !== false && (
        <div className="announce">
          {announceText}
        </div>
      )}
      {!isAdmin && <Header />}
      <main>
        <Outlet />
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <FloatingWhatsApp />}
    </div>
  );
}
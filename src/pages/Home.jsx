import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { SITE } from "../config.js";
import { CATEGORIES, PRODUCTS } from "../products.js";
import { useLang } from "../i18n.jsx";
import Reveal from "../components/Reveal.jsx";
import HeroArt from "../components/HeroArt.jsx";
import "../hero-mobile.css";
import "../home-v9.css";

const Hero3D = lazy(() => import("../components/Hero3D.jsx"));

function isInAppBrowser() {
  try {
    const ua = navigator.userAgent || "";
    return /FBAN|FBAV|Instagram|Messenger|TikTok|BytedanceWebview|Line|Snapchat|WhatsApp/i.test(ua);
  } catch {
    return false;
  }
}

function hasWebGL() {
  if (isInAppBrowser()) return false;
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch (e) {
    return false;
  }
}

const WIDE = "(min-width: 761px)";
function useWide() {
  const [wide, setWide] = useState(() => !isInAppBrowser() && window.matchMedia(WIDE).matches);
  useEffect(() => {
    if (isInAppBrowser()) {
      setWide(false);
      return;
    }
    const m = window.matchMedia(WIDE);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return wide;
}

const catImage = (cat) => {
  const hit = PRODUCTS.find((p) => p.category === cat && p.featured) || PRODUCTS.find((p) => p.category === cat);
  return hit?.images?.[0] || "";
};

const money = (n) => "৳" + Math.round(Number(n) || 0).toLocaleString("en-IN");

function FeaturedCard({ p, i }) {
  return (
    <Reveal delay={(i % 2) + 1}>
      <article className="ag-pcard">
        <Link to={`/product/${p.id}`} className="ag-pcard-media" aria-label={p.name}>
          <img src={p.images?.[0]} alt={p.name} loading="lazy" />
        </Link>
        <div className="ag-pcard-body">
          <Link to={`/product/${p.id}`} className="ag-pcard-title">
            {p.name}
          </Link>
          <div className="ag-pcard-price">
            <b>{money(p.price)}</b>
            {Number(p.old_price) > Number(p.price) ? <s>{money(p.old_price)}</s> : null}
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export default function Home() {
  const heroRef = useRef(null);
  const wide = useWide();
  const [inApp] = useState(() => isInAppBrowser());
  const [canWebGL] = useState(() => hasWebGL());
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const { t } = useLang();

  const tr = (key, fallback) => {
    const val = t(key);
    return val && val !== key ? val : fallback;
  };

  useEffect(() => {
    if (inApp || !heroRef.current) return;
    const targets = heroRef.current.querySelectorAll(".ag-anim");
    if (!targets.length) return;
    let ctx;
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          targets,
          { y: 16, opacity: 0.99 },
          { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.08, clearProps: "transform" }
        );
      }, heroRef);
    } catch {
      return;
    }
    return () => {
      try {
        ctx?.revert();
      } catch {
        // ignore cleanup mismatch
      }
    };
  }, [inApp]);

  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 4);
  const collectionList = featured.length >= 4 ? featured : PRODUCTS.slice(0, 4);
  const giftImg =
    PRODUCTS.find((p) => p.images?.[1])?.images?.[1] ||
    PRODUCTS.find((p) => p.images?.[0])?.images?.[0] ||
    "";

  return (
    <div className="home-v4 ag-home">
      <style>{`
        @media (max-width: 760px) { .wa-float { display: none !important; } }

        .home-v4.ag-home {
          --cream: #FAF5EE;
          --sand: #EFE5D8;
          --sand-line: #E4D5C1;
          --green: #1F3A32;
          --green-deep: #152822;
          --gold: #DFC89A;
          --gold-ink: #8E6D32;
          --ink: #1F3A32;
          --muted: #55645D;
          background: #FAF5EE !important;
          color: #1F3A32 !important;
          -webkit-text-fill-color: currentColor;
          font-family: Inter, system-ui, -apple-system, sans-serif;
          overflow-x: clip;
          padding-bottom: 72px;
        }
        @media (min-width: 761px) {
          .home-v4.ag-home { padding-bottom: 0; }
        }

        .home-v4.ag-home * {
          -webkit-text-fill-color: currentColor;
        }

        .home-v4.ag-home .ag-wrap {
          max-width: 1320px;
          margin: 0 auto;
          padding: 0 20px;
        }

        /* Editorial Full-Bleed Hero Section */
        .home-v4.ag-home section.ag-hero {
          position: relative;
          width: 100%;
          min-height: clamp(560px, 78vh, 740px);
          background:
            radial-gradient(circle at 76% 42%, rgba(235, 212, 162, 0.28) 0%, rgba(250, 245, 238, 0.06) 44%, rgba(26, 33, 29, 0.22) 100%),
            linear-gradient(112deg, rgba(252, 249, 244, 0.72) 0%, rgba(247, 240, 227, 0.36) 52%, rgba(223, 200, 154, 0.22) 100%) !important;
          border-bottom: 1px solid rgba(223, 200, 154, 0.85);
          display: flex !important;
          align-items: center;
          overflow: hidden;
          padding: 0 !important;
          text-align: left !important;
        }
        .home-v4.ag-home .ag-hero-bg-layer {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
        }
        .home-v4.ag-home .ag-hero-bg-layer img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 72% 18%;
          display: block;
        }
        .home-v4.ag-home .ag-hero-scrim {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background:
            linear-gradient(90deg, rgba(252, 249, 244, 0.92) 0%, rgba(252, 249, 244, 0.76) 38%, rgba(252, 249, 244, 0.24) 68%, rgba(252, 249, 244, 0.04) 100%),
            linear-gradient(180deg, rgba(252, 249, 244, 0.22) 0%, rgba(250, 245, 238, 0.08) 55%, rgba(235, 212, 162, 0.24) 100%);
        }
        .home-v4.ag-home .ag-hero-inner {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 1320px !important;
          margin: 0 auto !important;
          padding: 56px 20px !important;
          display: grid;
          grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
          align-items: center;
          gap: 32px;
        }
        .home-v4.ag-home .ag-hero-copy {
          max-width: 530px;
          text-align: left !important;
        }
        .home-v4.ag-home .ag-kicker {
          display: inline-block;
          font-size: 11px;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: #866324 !important;
          font-weight: 700;
          margin-bottom: 14px;
        }
        .home-v4.ag-home .ag-hero h1 {
          margin: 0 !important;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(38px, 4.9vw, 60px) !important;
          line-height: 1.07 !important;
          font-weight: 500;
          color: #1D2925 !important;
          background: none !important;
        }
        .home-v4.ag-home .ag-hero p {
          margin: 18px 0 28px !important;
          font-size: 15.5px !important;
          line-height: 1.68 !important;
          color: #48534E !important;
          max-width: 440px !important;
          text-align: left !important;
        }
        .home-v4.ag-home .ag-hero-actions {
          display: flex !important;
          gap: 12px;
          flex-wrap: wrap;
          align-items: center;
          justify-content: flex-start !important;
        }
        .home-v4.ag-home .ag-hero-media {
          position: relative;
          min-height: 430px;
          width: 100%;
          background: transparent !important;
          border: 0 !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          overflow: visible !important;
        }
        @keyframes agHeroFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        .home-v4.ag-home .ag-hero-accent-rule {
          display: inline-block;
          width: 44px;
          height: 1px;
          background: #C8A158;
          vertical-align: middle;
          margin-right: 10px;
        }
        .home-v4.ag-home .ag-hero-copy.ag-anim {
          animation: agHeroFloat 7s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .home-v4.ag-home .ag-hero-copy.ag-anim {
            animation: none !important;
          }
        }
        @media (max-width: 960px) and (min-width: 761px) {
          .home-v4.ag-home section.ag-hero {
            min-height: 490px;
          }
          .home-v4.ag-home .ag-hero-inner {
            grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
            padding: 44px 20px !important;
          }
          .home-v4.ag-home .ag-hero-media {
            min-height: 360px;
          }
        }
        @media (max-width: 760px) {
          .home-v4.ag-home section.ag-hero {
            min-height: 470px !important;
            display: flex !important;
            align-items: flex-end !important;
            padding: 0 !important;
          }
          .home-v4.ag-home .ag-hero-bg-layer img {
            object-position: 68% 14%;
          }
          .home-v4.ag-home .ag-hero-scrim {
            background:
              linear-gradient(180deg, rgba(252, 249, 244, 0.16) 0%, rgba(252, 249, 244, 0.68) 54%, rgba(252, 249, 244, 0.96) 100%);
          }
          .home-v4.ag-home .ag-hero-inner {
            display: block !important;
            padding: 150px 20px 28px !important;
          }
          .home-v4.ag-home .ag-hero-media {
            display: none !important;
          }
          .home-v4.ag-home .ag-hero-copy {
            max-width: 100% !important;
            width: 100%;
            text-align: left !important;
            animation: none !important;
          }
          .home-v4.ag-home .ag-hero h1 {
            font-size: 34px !important;
          }
          .home-v4.ag-home .ag-hero p {
            font-size: 14px !important;
            margin: 10px 0 18px !important;
            max-width: 100% !important;
            text-align: left !important;
          }
          .home-v4.ag-home .ag-hero-actions {
            justify-content: flex-start !important;
          }
        }

        /* Category Strip */
        .home-v4.ag-home section.ag-cats-sec {
          background: linear-gradient(180deg, #FCF9F4 0%, #FAF5EE 100%) !important;
          padding: 36px 0 !important;
          border-bottom: 1px solid rgba(223, 200, 154, 0.72);
        }
        .home-v4.ag-home .ag-cats-row {
          display: grid !important;
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          gap: 20px !important;
          text-align: center;
          background: transparent !important;
          border: 0 !important;
          border-radius: 0 !important;
          padding: 0 20px !important;
          max-width: 1320px !important;
          margin: 0 auto !important;
        }
        .home-v4.ag-home .ag-cat-item {
          text-decoration: none;
          color: #1D2925 !important;
          display: flex !important;
          flex-direction: column;
          align-items: center;
          gap: 11px;
          padding: 0 !important;
          min-width: 0;
        }
        .home-v4.ag-home .ag-cat-item + .ag-cat-item::before {
          display: none !important;
        }
        .home-v4.ag-home .ag-cat-box {
          width: 100% !important;
          aspect-ratio: 4 / 3 !important;
          height: auto !important;
          border-radius: 14px !important;
          background: #FFFDF9 !important;
          border: 1px solid rgba(223, 200, 154, 0.78) !important;
          display: block;
          overflow: hidden;
          padding: 0 !important;
          box-shadow: 0 6px 18px rgba(29, 41, 37, 0.04);
          transition: border-color 0.28s ease, box-shadow 0.28s ease;
        }
        .home-v4.ag-home .ag-cat-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          border-radius: 0 !important;
          display: block;
          transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (hover: hover) and (min-width: 761px) {
          .home-v4.ag-home .ag-cat-item:hover .ag-cat-box {
            border-color: #C8A158 !important;
            box-shadow: 0 10px 24px rgba(29, 41, 37, 0.08);
          }
          .home-v4.ag-home .ag-cat-item:hover .ag-cat-box img {
            transform: scale(1.045);
          }
          .home-v4.ag-home .ag-cat-item:hover > span:last-child {
            color: #866324 !important;
          }
        }
        .home-v4.ag-home .ag-cat-item > span:last-child {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 14px !important;
          font-weight: 500;
          letter-spacing: 0.03em !important;
          text-transform: none;
          color: #1D2925 !important;
          margin: 0 !important;
          transition: color 0.25s ease;
        }
        @media (max-width: 960px) and (min-width: 761px) {
          .home-v4.ag-home .ag-cats-row {
            gap: 16px !important;
          }
          .home-v4.ag-home .ag-cat-item > span:last-child {
            font-size: 13.5px !important;
          }
        }
        @media (max-width: 760px) {
          .home-v4.ag-home section.ag-cats-sec {
            padding: 14px 0 !important;
          }
          .home-v4.ag-home .ag-cats-row {
            display: grid !important;
            grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
            overflow-x: visible !important;
            overflow-y: visible !important;
            gap: 8px !important;
            padding: 0 12px !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
          }
          .home-v4.ag-home .ag-cat-item {
            flex: initial !important;
            width: 100% !important;
            min-width: 0 !important;
            gap: 5px;
          }
          .home-v4.ag-home .ag-cat-box {
            width: 100% !important;
            aspect-ratio: 1 / 1 !important;
            height: auto !important;
            max-width: 100% !important;
            border-radius: 10px !important;
          }
          .home-v4.ag-home .ag-cat-box img {
            transform: none !important;
          }
          .home-v4.ag-home .ag-cat-item > span:last-child {
            font-size: 11px !important;
            line-height: 1.2 !important;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 100%;
          }
        }

        /* Featured Collection */
        .home-v4.ag-home section.ag-feat-sec {
          padding: 56px 0 !important;
          background: #FAF5EE !important;
        }
        .home-v4.ag-home .ag-sec-head {
          text-align: center;
          margin-bottom: 34px;
        }
        .home-v4.ag-home .ag-sec-head h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(28px, 3.6vw, 38px);
          font-weight: 500;
          color: #1D2925 !important;
          background: none !important;
        }
        .home-v4.ag-home .ag-sec-head p {
          margin: 8px auto 0;
          font-size: 13.5px;
          color: #5C6863 !important;
          max-width: 480px;
        }
        .home-v4.ag-home .ag-feat-grid {
          display: grid !important;
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          gap: 24px !important;
          align-items: stretch;
        }
        .home-v4.ag-home .ag-feat-grid > .reveal {
          min-width: 0;
          height: 100%;
        }
        .home-v4.ag-home .ag-pcard {
          display: flex;
          flex-direction: column;
          height: 100%;
          color: #1D2925 !important;
          background: #FFFDF9 !important;
          border: 1px solid rgba(223, 200, 154, 0.72);
          border-radius: 14px;
          overflow: hidden;
          min-width: 0;
          box-shadow: 0 6px 20px rgba(29, 41, 37, 0.04);
        }
        .home-v4.ag-home .ag-pcard-media {
          display: block;
          aspect-ratio: 4 / 5;
          width: 100%;
          background: linear-gradient(180deg, #FCF9F4 0%, #F3EAE0 100%);
          border-bottom: 1px solid rgba(223, 200, 154, 0.45);
          overflow: hidden;
          position: relative;
        }
        .home-v4.ag-home .ag-pcard-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (hover: hover) and (min-width: 761px) {
          .home-v4.ag-home .ag-pcard:hover {
            border-color: #C8A158;
            box-shadow: 0 12px 26px rgba(29, 41, 37, 0.08);
          }
          .home-v4.ag-home .ag-pcard:hover .ag-pcard-media img {
            transform: scale(1.045);
          }
        }
        .home-v4.ag-home .ag-pcard-body {
          padding: 15px 14px 17px;
          text-align: center;
          background: #FFFDF9;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 7px;
          flex: 1;
        }
        .home-v4.ag-home a.ag-pcard-title {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          text-decoration: none;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 14.5px;
          line-height: 1.38;
          font-weight: 500;
          letter-spacing: 0.01em;
          color: #1D2925 !important;
        }
        .home-v4.ag-home a.ag-pcard-title:hover {
          color: #866324 !important;
        }
        .home-v4.ag-home .ag-pcard-price {
          font-size: 13.5px;
          line-height: 1.3;
          color: #866324 !important;
          font-weight: 600;
        }
        .home-v4.ag-home .ag-pcard-price b {
          color: #1D2925 !important;
          font-weight: 600;
        }
        .home-v4.ag-home .ag-pcard-price s {
          margin-left: 7px;
          color: #7A8580 !important;
          font-size: 12px;
          font-weight: 400;
        }
        .home-v4.ag-home .ag-view-all-wrap {
          text-align: center;
          margin-top: 32px;
        }
        @media (max-width: 960px) and (min-width: 761px) {
          .home-v4.ag-home .ag-feat-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 18px !important;
          }
        }
        @media (max-width: 760px) {
          .home-v4.ag-home section.ag-feat-sec {
            padding: 40px 0 !important;
          }
          .home-v4.ag-home .ag-sec-head {
            margin-bottom: 24px;
          }
          .home-v4.ag-home .ag-feat-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 14px !important;
          }
          .home-v4.ag-home .ag-pcard {
            border-radius: 12px;
          }
          .home-v4.ag-home .ag-pcard-media img {
            transform: none !important;
          }
          .home-v4.ag-home .ag-pcard-body {
            padding: 11px 10px 13px;
            gap: 5px;
          }
          .home-v4.ag-home a.ag-pcard-title {
            font-size: 13px;
            line-height: 1.34;
          }
          .home-v4.ag-home .ag-pcard-price {
            font-size: 12.5px;
          }
        }

        /* Gift Banner */
        .home-v4.ag-home section.ag-gift-sec {
          padding: 12px 0 52px !important;
          background: #FAF5EE !important;
        }
        .home-v4.ag-home .ag-gift-card {
          background: linear-gradient(110deg, #1F3A32 0%, #162B24 68%, #12221D 100%) !important;
          border-radius: 16px;
          padding: 32px 36px;
          display: grid !important;
          grid-template-columns: 1.15fr 0.85fr !important;
          gap: 28px;
          align-items: center;
          color: #FAF5EE !important;
          border: 1px solid rgba(223, 200, 154, 0.55);
          box-shadow: 0 12px 28px rgba(21, 40, 34, 0.1);
        }
        .home-v4.ag-home .ag-gift-eyebrow {
          display: inline-block;
          font-size: 10.5px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #DFC89A !important;
          font-weight: 700;
          margin-bottom: 8px;
        }
        .home-v4.ag-home .ag-gift-card h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(24px, 3vw, 34px);
          font-weight: 500;
          line-height: 1.18;
          color: #FAF5EE !important;
          background: none !important;
        }
        .home-v4.ag-home .ag-gift-card p {
          margin: 10px 0 20px;
          font-size: 13.5px;
          line-height: 1.62;
          color: #E7EFEA !important;
          max-width: 440px;
        }
        .home-v4.ag-home .ag-gift-img {
          height: 205px;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid rgba(223, 200, 154, 0.5);
          background: #152822;
        }
        .home-v4.ag-home .ag-gift-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }

        /* Trust Strip */
        .home-v4.ag-home section.ag-trust-sec {
          background: #FCF9F4 !important;
          border-top: 1px solid rgba(223, 200, 154, 0.65);
          border-bottom: 1px solid rgba(223, 200, 154, 0.65);
          padding: 32px 0 !important;
        }
        .home-v4.ag-home .ag-trust-grid {
          display: grid !important;
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          gap: 18px;
          text-align: center;
        }
        .home-v4.ag-home .ag-trust-box {
          padding: 14px 12px;
          background: #FFFDF9;
          border: 1px solid rgba(223, 200, 154, 0.55);
          border-radius: 12px;
        }
        .home-v4.ag-home .ag-trust-ico {
          width: 38px;
          height: 38px;
          margin: 0 auto 10px;
          border-radius: 50%;
          background: #FAF5EE;
          border: 1px solid #DFC89A;
          color: #866324 !important;
          display: grid;
          place-items: center;
          font-weight: 700;
          font-size: 14px;
        }
        .home-v4.ag-home .ag-trust-box b {
          display: block;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13.5px;
          font-weight: 500;
          color: #1D2925 !important;
        }
        .home-v4.ag-home .ag-trust-box span {
          display: block;
          font-size: 12px;
          color: #5C6863 !important;
          margin-top: 3px;
        }

        /* Brand Signature Banner */
        .home-v4.ag-home section.ag-brand-strip {
          background: #FAF5EE !important;
          padding: 36px 0 42px !important;
          text-align: center;
        }
        .home-v4.ag-home .ag-brand-box {
          background: #FFFDF9;
          border: 1px solid rgba(223, 200, 154, 0.65);
          border-radius: 14px;
          padding: 26px 22px;
        }
        .home-v4.ag-home .ag-brand-name {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 24px;
          font-weight: 500;
          color: #1D2925 !important;
          letter-spacing: 0.04em;
        }
        .home-v4.ag-home .ag-brand-tag {
          font-size: 13px;
          color: #5C6863 !important;
          margin: 6px auto 0;
          max-width: 520px;
          line-height: 1.55;
        }
        .home-v4.ag-home .ag-brand-actions {
          margin-top: 16px;
          display: flex;
          gap: 10px;
          justify-content: center;
          flex-wrap: wrap;
        }

        /* Mobile Tab Bar */
        .home-v4.ag-home .ag-tabbar {
          display: none;
        }
        @media (max-width: 760px) {
          .home-v4.ag-home .ag-feat-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 12px !important;
          }
          .home-v4.ag-home .ag-gift-card {
            grid-template-columns: 1fr !important;
            padding: 24px 20px;
          }
          .home-v4.ag-home .ag-trust-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .home-v4.ag-home .ag-tabbar {
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 40;
            background: #FAF5EE;
            border-top: 1px solid #E4D5C1;
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            padding: 6px 4px;
          }
          .home-v4.ag-home .ag-tabbar a {
            text-decoration: none;
            color: #55645D !important;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 2px;
            font-size: 11px;
            padding: 4px;
          }
          .home-v4.ag-home .ag-tabbar a.active {
            color: #1F3A32 !important;
            font-weight: 600;
          }
        }
      `}</style>

      {/* Luxury Editorial Image Hero Section */}
      <section className="ag-hero" ref={heroRef}>
        {!heroImgFailed ? (
          <div className="ag-hero-bg-layer" aria-hidden="true">
            <img
              src="/hero-model.jpg"
              alt=""
              loading="eager"
              onError={() => setHeroImgFailed(true)}
            />
          </div>
        ) : null}
        <div className="ag-hero-scrim" aria-hidden="true" />
        <div className="ag-wrap ag-hero-inner">
          <div className="ag-hero-copy ag-anim">
            <span className="ag-kicker">
              <span className="ag-hero-accent-rule" aria-hidden="true" />
              {tr("home.eyebrow", "TIMELESS BEAUTY")}
            </span>
            <h1>
              {tr("home.heroTitleBefore", "Jewellery")} {tr("home.heroTitleEm", "for Every")}{" "}
              {tr("home.heroTitleAfter", "You")}
            </h1>
            <p>
              {tr(
                "home.heroDesc",
                "Discover exquisite designs that make every moment special — crafted for everyday elegance and unforgettable gifting."
              )}
            </p>
            <div className="ag-hero-actions">
              <Link to="/shop" className="ag-btn-green">
                <span>{tr("home.exploreCta", "Explore Collection")} →</span>
              </Link>
              <Link to="/about" className="ag-outline-btn">
                <span>{tr("home.storyCta", "Our Story")}</span>
              </Link>
            </div>
          </div>

          <div className="ag-hero-media" aria-hidden="true">
            {heroImgFailed ? <HeroArt /> : null}
          </div>
        </div>
      </section>

      {/* Categories Row */}
      <section className="ag-cats-sec">
        <div className="ag-wrap ag-cats-row">
          {CATEGORIES.map((c) => (
            <Link key={c} to={`/shop?cat=${c}`} className="ag-cat-item">
              <div className="ag-cat-box">
                <img src={catImage(c)} alt={c} loading={inApp ? "eager" : "lazy"} />
              </div>
              <span>{tr(`cat.${c.toLowerCase()}`, c)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Collection */}
      <section className="ag-feat-sec">
        <div className="ag-wrap">
          <Reveal className="ag-sec-head">
            <h2>{tr("home.bestTitleBefore", "Our Featured")} {tr("home.bestTitleEm", "Collection")}</h2>
            <p>{tr("home.bestKicker", "A blend of tradition and modern elegance")}</p>
          </Reveal>

          <div className="ag-feat-grid">
            {collectionList.map((p, i) => (
              <FeaturedCard key={p.id} p={p} i={i} />
            ))}
          </div>

          <div className="ag-view-all-wrap">
            <Link to="/shop" className="ag-outline-btn">
              <span>{tr("home.viewAll", "View All Jewellery")} →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Gifting Banner */}
      <section className="ag-gift-sec">
        <div className="ag-wrap">
          <div className="ag-gift-card">
            <div>
              <span className="ag-gift-eyebrow">{tr("home.giftKicker", "CURATED GIFTING")}</span>
              <h2>{tr("home.giftTitle", "A Perfect Gift for Your Loved Ones")}</h2>
              <p>
                {tr(
                  "home.giftDesc",
                  "Celebrate love and milestones with gift-ready packaging and thoughtful pieces."
                )}
              </p>
              <Link to="/shop" className="ag-btn-gold">
                <span>{tr("home.giftCta", "Shop Gifting")} →</span>
              </Link>
            </div>
            {giftImg ? (
              <div className="ag-gift-img">
                <img src={giftImg} alt="Lumora Jewels gift collection" loading={inApp ? "eager" : "lazy"} />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="ag-trust-sec">
        <div className="ag-wrap ag-trust-grid">
          <div className="ag-trust-box">
            <div className="ag-trust-ico">✦</div>
            <b>{tr("home.trust1Bold", "Curated Jewellery")}</b>
            <span>{tr("home.trust1Sub", `${PRODUCTS.length}+ Handpicked Designs`)}</span>
          </div>
          <div className="ag-trust-box">
            <div className="ag-trust-ico">✓</div>
            <b>{tr("home.trust2Bold", "Secure Checkout")}</b>
            <span>{tr("home.trust2Sub", "COD & Mobile Banking")}</span>
          </div>
          <div className="ag-trust-box">
            <div className="ag-trust-ico">❖</div>
            <b>{tr("home.trust3Bold", "Gift-Ready Box")}</b>
            <span>{tr("home.trust3Sub", "Elegant Presentation")}</span>
          </div>
          <div className="ag-trust-box">
            <div className="ag-trust-ico">↻</div>
            <b>{tr("home.trust4Bold", `${SITE.returnDays}-Day Exchange`)}</b>
            <span>{tr("home.trust4Sub", "Friendly Support")}</span>
          </div>
        </div>
      </section>

      {/* Brand Signature & Quick Contact */}
      <section className="ag-brand-strip">
        <div className="ag-wrap">
          <div className="ag-brand-box">
            <div className="ag-brand-name">{SITE.name || "Lumora Jewels"}</div>
            <div className="ag-brand-tag">
              {tr("home.waDesc", "Need help choosing? Chat with us on WhatsApp for personalised recommendations.")}
            </div>
            <div className="ag-brand-actions">
              <a
                className="ag-btn-green"
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noreferrer"
              >
                <span>{tr("home.messageUs", "Message on WhatsApp")}</span>
              </a>
              <Link to="/help" className="ag-outline-btn">
                <span>{tr("nav.help", "Help Center")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Tab Bar */}
      <nav className="ag-tabbar" aria-label="Quick menu">
        <Link to="/" className="active">
          <i>⌂</i>
          <span>{tr("nav.home", "Home")}</span>
        </Link>
        <Link to="/shop">
          <i>◇</i>
          <span>{tr("nav.shop", "Shop")}</span>
        </Link>
        <Link to="/cart">
          <i>▢</i>
          <span>{tr("nav.cart", "Cart")}</span>
        </Link>
        <Link to="/orders">
          <i>≡</i>
          <span>{tr("nav.orders", "Orders")}</span>
        </Link>
      </nav>
    </div>
  );
}
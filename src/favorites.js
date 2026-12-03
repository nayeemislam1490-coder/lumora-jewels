// Favourite products, remembered on this phone.
// Written without JSX, so it works with the .js name that every page already imports.
import { createElement, useEffect, useState } from "react";

const KEY = "veloria_favs";

export function getFavs() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function toggleFav(id) {
  const list = getFavs();
  const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event("veloria-favs"));
  return next;
}

export function useFavs() {
  const [favs, setFavs] = useState(getFavs);
  useEffect(() => {
    const update = () => setFavs(getFavs());
    window.addEventListener("veloria-favs", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("veloria-favs", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return favs;
}

export function FavButton({ id, className = "fav-btn" }) {
  const favs = useFavs();
  const on = favs.includes(id);
  return createElement(
    "button",
    {
      type: "button",
      className: `${className} ${on ? "on" : ""}`,
      "aria-label": on ? "Remove from favourites" : "Add to favourites",
      "aria-pressed": on,
      onClick: (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFav(id);
      },
    },
    on ? "♥" : "♡"
  );
}

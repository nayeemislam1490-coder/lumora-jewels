import { useEffect, useState } from "react";
import { supabase } from "../supabase.js";

const FIELDS = [
  { group: "Store", items: [
    ["store_name", "Store name"], ["phone", "Phone"], ["whatsapp", "WhatsApp number (88017… format)"],
  ]},
  { group: "Payment", items: [
    ["bkash_number", "bKash number"], ["nagad_number", "Nagad number"],
  ]},
  { group: "Delivery (৳)", items: [
    ["delivery_inside", "Inside Dhaka city"], ["delivery_outside", "Outside Dhaka"], ["free_over", "Free delivery over"],
  ]},
  { group: "Social links", items: [
    ["facebook_url", "Facebook URL"], ["instagram_url", "Instagram URL"], ["tiktok_url", "TikTok URL"],
  ]},
];

const card = { background: "var(--ivory-card, #fff)", border: "1px solid rgba(18,26,51,0.12)", borderRadius: 16, padding: 18, marginBottom: 16 };
const input = { width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid rgba(18,26,51,0.2)", font: "inherit", marginTop: 4 };

export default function SiteSettings() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("site_settings").select("*").eq("id", "main").maybeSingle().then(({ data, error }) => {
      if (error) setMsg("Could not load settings: " + error.message);
      setS(data || {});
    });
  }, []);

  const set = (k, v) => setS({ ...s, [k]: v });

  const save = async () => {
    setSaving(true);
    setMsg("");
    const row = { ...s, id: "main", updated_at: new Date().toISOString() };
    ["delivery_inside", "delivery_outside", "free_over"].forEach((k) => (row[k] = Number(row[k]) || 0));
    const { error } = await supabase.from("site_settings").upsert(row);
    setSaving(false);
    setMsg(error ? "Save failed: " + error.message : "Saved. The website will show the new values.");
  };

  if (!s) return <div className="vd-card">Loading settings...</div>;

  return (
    <div>
      <h2 className="vd-h" style={{ marginBottom: 14 }}>Site settings</h2>

      <div style={card}>
        <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 600 }}>
          <input type="checkbox" checked={!!s.announcement_on} onChange={(e) => set("announcement_on", e.target.checked)} />
          Show announcement bar at the top
        </label>
        <label style={{ display: "block", marginTop: 12, fontSize: 13 }}>
          Announcement text
          <input style={input} value={s.announcement || ""} onChange={(e) => set("announcement", e.target.value)} />
        </label>
      </div>

      {FIELDS.map((g) => (
        <div key={g.group} style={card}>
          <b>{g.group}</b>
          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", marginTop: 10 }}>
            {g.items.map(([k, label]) => (
              <label key={k} style={{ fontSize: 13 }}>
                {label}
                <input style={input} value={s[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
              </label>
            ))}
          </div>
        </div>
      ))}

      <button type="button" onClick={save} disabled={saving} className="vd-ranges on" style={{ padding: "12px 22px", borderRadius: 10, fontWeight: 600 }}>
        {saving ? "Saving..." : "Save settings"}
      </button>
      {msg && <p className="vd-sub" style={{ marginTop: 12 }}>{msg}</p>}
    </div>
  );
}

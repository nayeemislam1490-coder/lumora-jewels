// Loads the Settings page values from Supabase and copies them onto SITE (config.js).
// Every component already reads SITE, so the website picks up the new values without other changes.
import { supabase } from "./supabase.js";
import { SITE, setPayNumbers } from "./config.js";

export async function loadSiteSettings() {
  try {
    const { data, error } = await supabase.from("site_settings").select("*").eq("id", "main").maybeSingle();
    if (error || !data) return;
    if (data.store_name) SITE.storeName = data.store_name;
    if (data.phone) SITE.phone = data.phone;
    if (data.whatsapp) SITE.whatsapp = String(data.whatsapp).replace(/\D/g, "");
    if (data.bkash_number) SITE.bkash = data.bkash_number;
    if (data.nagad_number) SITE.nagad = data.nagad_number;
    setPayNumbers(data.bkash_number, data.nagad_number);
    if (data.delivery_inside != null) SITE.shippingFee = Number(data.delivery_inside);
    if (data.delivery_outside != null) SITE.outsideDhakaFee = Number(data.delivery_outside);
    if (data.free_over != null) SITE.freeShippingOver = Number(data.free_over);
    if (data.facebook_url) SITE.facebook = data.facebook_url;
    if (data.instagram_url) SITE.instagram = data.instagram_url;
    if (data.tiktok_url) SITE.tiktok = data.tiktok_url;
    SITE.announcement = data.announcement || "";
    SITE.announcementOn = data.announcement_on !== false;
  } catch (e) {
    /* keep the defaults in config.js */
  }
}

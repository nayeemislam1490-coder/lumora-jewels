// ============================================================
//  SITE SETTINGS  –  edit everything here. The whole site updates.
// ============================================================
export const SITE = {
  name: "VELORIA HOUSE",              // <-- change your website name here
  tagline: "Timeless pieces, made to be treasured",

  // Contact details. Email, address and social links stay hidden on the site until you fill them in.
  phone: "+880 1822908002",
  whatsapp: "8801822908002",          // digits only, with country code, no + or spaces
  email: "veloriahouse.store@gmail.com",
  address: "Dhaka,Bangladesh",
  hours: "Every day, 10:00 am – 9:00 pm",

  // Social links
  facebook: "https://www.facebook.com/share/1APZerdMuN/",                      // e.g. your Facebook page link
  instagram: "https://www.instagram.com/veloriahouse.store?knvt=MXM3dnp3anUwbm84cA==",                     // e.g. your Instagram profile link

  // Money & delivery
  currency: "৳",
  shippingFee: 80,                   // delivery charge (Inside Dhaka)
  outsideDhakaFee: 120,              // delivery charge (Outside Dhaka)
  freeShippingOver: 999,             // free delivery above this order total
  deliveryTime: "2–4 working days",
  returnDays: 3,                      // exchange / return window in days

  // Mobile payment instruction shown at checkout (bKash / Nagad etc.)
  mobilePayment: "Send money to 01314415659 (bKash / Nagad), then enter the sender number and transaction ID below.",
};

export const BN_SITE = {
  tagline: "চিরন্তন সৌন্দর্য, যা যত্নে রাখার মতো।",
  address: "ঢাকা, বাংলাদেশ",
  hours: "প্রতিদিন, সকাল ১০:০০ টা – রাত ৯:০০ টা",
  deliveryTime: "২–৪ কর্মদিবস",
  mobilePayment: "01314415659 (বিকাশ / নগদ) নম্বরে সেন্ড মানি করে নিচে সেন্ডার নম্বর ও ট্রানজেকশন আইডি লিখুন।",
};

const isBn = () => {
  try {
    if (typeof document !== "undefined" && document.body?.classList.contains("lang-bn")) return true;
    return typeof localStorage !== "undefined" && localStorage.getItem("veloria_lang") === "bn";
  } catch {
    return false;
  }
};

// Called from siteSettings.js after the Settings page values load.
// Rewrites the checkout instruction with the bKash / Nagad numbers from the dashboard.
export const setPayNumbers = (bkash, nagad) => {
  const b = String(bkash || "").trim();
  const n = String(nagad || "").trim();
  if (!b && !n) return;
  const enNums = [b && `bKash ${b}`, n && n !== b && `Nagad ${n}`].filter(Boolean).join(" or ") || `bKash ${n}`;
  const bnNums = [b && `বিকাশ ${b}`, n && n !== b && `নগদ ${n}`].filter(Boolean).join(" বা ") || `নগদ ${n}`;
  SITE.mobilePayment = `Send money to ${enNums}, then enter the sender number and transaction ID below.`;
  BN_SITE.mobilePayment = `${bnNums} নম্বরে সেন্ড মানি করে নিচে সেন্ডার নম্বর ও ট্রানজেকশন আইডি লিখুন।`;
};

export const siteText = (key) => {
  if (isBn() && BN_SITE[key]) return BN_SITE[key];
  return SITE[key] ?? "";
};

export const BD_DISTRICTS = [
  "Dhaka",
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria",
  "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla",
  "Dinajpur", "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj",
  "Jamalpur", "Jashore", "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna",
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura",
  "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon", "Narail",
  "Narayanganj", "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur",
  "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail",
  "Thakurgaon",
];

export const getShippingFee = (district = "Dhaka", subtotal = 0) => {
  const cleanSubtotal = Math.max(0, Number(subtotal) || 0);
  if (cleanSubtotal > Number(SITE.freeShippingOver || 0)) return 0;
  const normalized = String(district || "Dhaka").trim().toLowerCase();
  return normalized === "dhaka"
    ? Number(SITE.shippingFee) || 80
    : Number(SITE.outsideDhakaFee) || 120;
};

export const money = (n) => `${SITE.currency} ${Number(n).toLocaleString("en-US")}`;

export const hasPlaceholderWhatsapp = () => SITE.whatsapp.toUpperCase().includes("X");
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Trophy, Users, CalendarClock, ClipboardList, BarChart3, Grid3x3,
  Settings, LogIn, CheckCircle2, Circle, Sparkles, MapPin, AlertTriangle,
  Crown, Shield, Eye, RefreshCw, ChevronRight, ChevronLeft, Clock, X, Bell, Home, Shirt, Plus, Sun, Moon, Mail, Phone, Cake, Paperclip
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, LineChart, Line, Legend
} from "recharts";
import buildVersion from "./buildVersion.json";
import AmericanoTool, { canSeeAmericano, isAmericanoFinished } from "./Americano.jsx";
import { Zap, UserPlus, Share2, Copy } from "lucide-react";

/* ============================================================
   Grunddata & konstanter
   ============================================================ */

const DAY_KEYS = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];
// Mørkt tema: scoped overrides af de lyse Tailwind-klasser under .pj-dark
const DARK_CSS = `
.pj-dark{background:radial-gradient(120% 80% at 50% -10%, #13261a 0%, #0b140e 38%, #070a08 70%, #050605 100%) !important;background-attachment:fixed !important;color:#EAF2EA;}
.pj-dark .bg-slate-50,.pj-dark .bg-slate-200{background:transparent !important;}
.pj-dark .bg-white{background:#10140f !important;border:1px solid rgba(198,242,78,0.14) !important;box-shadow:0 20px 48px -24px rgba(0,0,0,.9), inset 0 1px 0 rgba(255,255,255,0.03) !important;}
.pj-dark .bg-slate-100{background:rgba(255,255,255,0.05) !important;border:1px solid rgba(255,255,255,0.06);}
.pj-dark .bg-slate-800,.pj-dark .bg-slate-900{background:#070a08 !important;}
.pj-dark .bg-indigo-900,.pj-dark .bg-indigo-800{background:rgba(255,255,255,0.05) !important;}
.pj-dark .bg-indigo-50,.pj-dark .bg-lime-50,.pj-dark .bg-amber-50,.pj-dark .bg-rose-50,.pj-dark .bg-red-50{background:rgba(198,242,78,0.08) !important;}
.pj-dark .bg-indigo-600,.pj-dark .bg-indigo-700{background:linear-gradient(135deg,#a3e635,#4d7c0f) !important;color:#0a1200 !important;box-shadow:0 10px 26px -10px rgba(132,204,22,.75) !important;}
.pj-dark .bg-indigo-600 *,.pj-dark .bg-indigo-700 *{color:#0a1200 !important;}
.pj-dark .text-slate-900,.pj-dark .text-slate-800,.pj-dark .text-slate-700,.pj-dark .text-indigo-900{color:#F2F7F0 !important;}
.pj-dark .text-slate-600,.pj-dark .text-slate-500,.pj-dark .text-slate-400{color:#9FB29C !important;}
.pj-dark .text-indigo-600,.pj-dark .text-indigo-700,.pj-dark .text-indigo-800{color:#C6F24E !important;}
.pj-dark .border-slate-100,.pj-dark .border-slate-200,.pj-dark .border-slate-300{border-color:rgba(255,255,255,0.09) !important;}
.pj-dark .border-indigo-500,.pj-dark .border-indigo-600,.pj-dark .border-indigo-700{border-color:#C6F24E !important;}
.pj-dark .divide-slate-100 > * + *,.pj-dark .divide-slate-200 > * + *{border-color:rgba(255,255,255,0.09) !important;}
.pj-dark .hover\\:bg-slate-50:hover,.pj-dark .hover\\:bg-slate-100:hover{background:rgba(198,242,78,0.08) !important;}
.pj-dark input,.pj-dark select,.pj-dark textarea{background:rgba(0,0,0,0.35) !important;color:#F2F7F0 !important;border-color:rgba(255,255,255,0.12) !important;}
.pj-dark input::placeholder,.pj-dark textarea::placeholder{color:#6E8069 !important;}
.pj-dark .shadow-sm,.pj-dark .shadow,.pj-dark .shadow-lg,.pj-dark .shadow-xl{box-shadow:0 20px 48px -22px rgba(0,0,0,.85) !important;}
.hero-accent{color:#4d7c0f;}
.pj-dark .hero-accent{color:#C6F24E !important;}
`;

// Sticker Collage-skin (lyst tema). Re-skinner de fælles Tailwind-klasser.
export const STICKER_CSS = `
.skin{font-family:'Archivo',-apple-system,BlinkMacSystemFont,sans-serif;}
.skin, .skin .bg-slate-200{background-color:#ffdf3d !important;}
.skin{background-image:radial-gradient(rgba(0,0,0,.06) 1.5px,transparent 1.6px) !important;background-size:15px 15px !important;background-attachment:fixed !important;}
.skin h1,.skin h2,.skin h3,.skin h4,.skin .font-black,.skin .font-bold{font-family:'Archivo Black',sans-serif !important;letter-spacing:-.3px;}
.skin .bg-white{background:#ffffff !important;border:3px solid #101010 !important;box-shadow:7px 7px 0 #101010 !important;border-radius:2px !important;}
.skin .rounded-2xl,.skin .rounded-xl,.skin .rounded-3xl,.skin .rounded-lg,.skin .rounded-md{border-radius:2px !important;}
.skin .bg-slate-50{background:#fff7d6 !important;}
.skin .bg-slate-100{background:#fff !important;border:2px solid #101010 !important;}
.skin .rounded-full{border-radius:999px !important;}
.skin .shadow-sm,.skin .shadow,.skin .shadow-lg,.skin .shadow-xl{box-shadow:4px 4px 0 #101010 !important;}
.skin .bg-indigo-600,.skin .bg-indigo-700,.skin .bg-indigo-800,.skin .bg-indigo-900{background:#2f6bff !important;color:#fff !important;border:2.5px solid #101010 !important;box-shadow:5px 5px 0 #101010 !important;border-radius:2px !important;}
.skin .bg-indigo-600 *,.skin .bg-indigo-700 *{color:#fff !important;}
.skin .bg-lime-500,.skin .bg-lime-600,.skin .bg-lime-700{background:#7bf03a !important;color:#101010 !important;border:2.5px solid #101010 !important;box-shadow:5px 5px 0 #101010 !important;border-radius:2px !important;}
.skin .bg-lime-50,.skin .bg-lime-100{background:#eaf7c4 !important;border:2px solid #101010 !important;}
.skin .bg-amber-50,.skin .bg-rose-50,.skin .bg-indigo-50{background:#fff !important;}
.skin .text-indigo-600,.skin .text-indigo-700,.skin .text-indigo-800,.skin .text-indigo-900{color:#2f6bff !important;}
.skin .border-slate-100,.skin .border-slate-200,.skin .border-slate-300{border-color:#101010 !important;}
.skin input,.skin select,.skin textarea{border:2.5px solid #101010 !important;border-radius:2px !important;background:#fff !important;}
.skin .pill-sticker{border:2px solid #101010 !important;box-shadow:2px 2px 0 #101010 !important;}
.skin header{background:#ffdf3d !important;color:#101010 !important;border-bottom:3px solid #101010 !important;background-image:radial-gradient(rgba(0,0,0,.06) 1.5px,transparent 1.6px) !important;background-size:15px 15px !important;}
.skin header .pointer-events-none{display:none !important;}
.skin header .brand-logo{display:none !important;}
.skin .hero-title{text-transform:uppercase !important;color:#101010 !important;text-shadow:3px 3px 0 #7bf03a, 6px 6px 0 #2f6bff;letter-spacing:-1.5px !important;font-size:50px !important;line-height:.86 !important;}
.skin .nextmatch-card{background:#2f6bff !important;border:3px solid #101010 !important;box-shadow:7px 7px 0 #101010 !important;border-radius:2px !important;color:#fff !important;}
.skin .nextmatch-card > .absolute{display:none !important;}
.skin .nm-title{text-transform:uppercase !important;}
.skin .sticker-modal .uppercase{font-family:'Archivo Black',sans-serif !important;color:#101010 !important;letter-spacing:.2px !important;}
.skin .sticker-modal label{font-weight:700 !important;}
.skin .sticker-modal .bg-indigo-700,.skin .sticker-modal .bg-indigo-600{background:#7bf03a !important;color:#101010 !important;border:3px solid #101010 !important;box-shadow:4px 4px 0 #101010 !important;font-family:'Archivo Black',sans-serif !important;text-transform:uppercase;}
.skin header .text-white{color:#101010 !important;}
.skin header .font-black{background:#fff;border:3px solid #101010;box-shadow:4px 4px 0 #101010;border-radius:4px;padding:3px 12px;color:#101010 !important;transform:rotate(-2deg);display:inline-block;}
.skin header .font-black span{color:#2f6bff !important;}
.skin header .profile-trigger{background:#ff5cc8 !important;border:3px solid #101010 !important;box-shadow:3px 3px 0 #101010 !important;border-radius:4px !important;transform:rotate(2deg);}
.skin header .profile-trigger *{color:#101010 !important;}
`;

// Riso Poster-skin
const RISO_CSS = `
.skin-riso{font-family:'Archivo',-apple-system,sans-serif;}
.skin-riso, .skin-riso .bg-slate-200{background-color:#f2e7d0 !important;}
.skin-riso{background-image:radial-gradient(rgba(31,42,116,.12) 1.3px,transparent 1.4px) !important;background-size:9px 9px !important;background-attachment:fixed !important;}
.skin-riso h1,.skin-riso h2,.skin-riso h3,.skin-riso .font-black{font-family:'Anton',sans-serif !important;font-weight:400 !important;letter-spacing:.3px;}
.skin-riso .bg-white{background:#f7efda !important;border:2.5px solid #1a1530 !important;box-shadow:5px 5px 0 #1f2a74 !important;border-radius:4px !important;}
.skin-riso .bg-slate-50{background:#efe4c8 !important;}
.skin-riso .bg-slate-100{background:#f7efda !important;border:2px solid #1a1530 !important;}
.skin-riso .shadow-sm,.skin-riso .shadow,.skin-riso .shadow-lg,.skin-riso .shadow-xl{box-shadow:5px 5px 0 #1f2a74 !important;}
.skin-riso .bg-indigo-600,.skin-riso .bg-indigo-700,.skin-riso .bg-indigo-800,.skin-riso .bg-indigo-900{background:#1f2a74 !important;color:#f2e7d0 !important;border:2px solid #1a1530 !important;box-shadow:3px 3px 0 #ff5a3c !important;}
.skin-riso .bg-indigo-600 *,.skin-riso .bg-indigo-700 *{color:#f2e7d0 !important;}
.skin-riso .bg-lime-500,.skin-riso .bg-lime-600,.skin-riso .bg-lime-700{background:#ff5a3c !important;color:#3a0f07 !important;border:2px solid #1a1530 !important;box-shadow:3px 3px 0 #1f2a74 !important;}
.skin-riso .bg-lime-50,.skin-riso .bg-lime-100{background:#ffe3d7 !important;border:2px solid #1a1530 !important;}
.skin-riso .text-indigo-600,.skin-riso .text-indigo-700,.skin-riso .text-indigo-800,.skin-riso .text-indigo-900{color:#c2381c !important;}
.skin-riso .border-slate-100,.skin-riso .border-slate-200,.skin-riso .border-slate-300{border-color:#1a1530 !important;}
.skin-riso input,.skin-riso select,.skin-riso textarea{border:2.5px solid #1a1530 !important;border-radius:4px !important;background:#fff !important;}
.skin-riso header{background:#1f2a74 !important;border-bottom:3px solid #1a1530 !important;}
`;

// Padel Court-skin
const PADEL_CSS = `
.skin-padel{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}
.skin-padel, .skin-padel .bg-slate-200{background-color:#e9f0f9 !important;}
.skin-padel{background-image:radial-gradient(rgba(13,78,166,.07) 1.4px,transparent 1.5px) !important;background-size:16px 16px !important;background-attachment:fixed !important;}
.skin-padel .bg-white{background:#ffffff !important;border:1px solid #d7e0ee !important;box-shadow:0 12px 26px -16px rgba(10,60,128,.45) !important;border-radius:18px !important;}
.skin-padel .bg-slate-50{background:#f2f6fc !important;}
.skin-padel .bg-indigo-600,.skin-padel .bg-indigo-700,.skin-padel .bg-indigo-800,.skin-padel .bg-indigo-900{background:#0d4ea6 !important;color:#fff !important;}
.skin-padel .bg-indigo-600 *,.skin-padel .bg-indigo-700 *{color:#fff !important;}
.skin-padel .bg-lime-500,.skin-padel .bg-lime-600,.skin-padel .bg-lime-700{background:#d9f94f !important;color:#1c2a00 !important;}
.skin-padel .bg-lime-50,.skin-padel .bg-lime-100{background:#eefbc3 !important;}
.skin-padel .text-indigo-600,.skin-padel .text-indigo-700,.skin-padel .text-indigo-800,.skin-padel .text-indigo-900{color:#0d4ea6 !important;}
.skin-padel header{background:linear-gradient(160deg,#1560c6,#0d4ea6 55%,#0a3c80) !important;}
`;
const JS_DAY_TO_KEY = ["Søn", "Man", "Tir", "Ons", "Tor", "Fre", "Lør"]; // getDay() -> nøgle
const BLOCKS = [
  "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00",
];
// 2-timers vinduer; en kamp starter ved bloktidspunktet. blockLabel viser intervallet, fx "08–10".
const blockLabel = (block) => {
  const h = parseInt(block, 10);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(h)}–${pad(h + 2)}`;
};
// Halvtimes-tidspunkter til manuel tidsvalg (06:00 … 23:30)
const HALF_HOUR_TIMES = (() => {
  const out = []; const pad = (n) => String(n).padStart(2, "0");
  for (let h = 6; h <= 23; h++) { out.push(`${pad(h)}:00`, `${pad(h)}:30`); }
  return out;
})();
// Find det 2-timers heatmap-vindue, som et vilkårligt tidspunkt "HH:MM" falder i (til tilgængeligheds-opslag)
const blockForTime = (t) => {
  const h = parseInt(String(t).slice(0, 2), 10);
  for (let i = BLOCKS.length - 1; i >= 0; i--) { if (h >= parseInt(BLOCKS[i], 10)) return BLOCKS[i]; }
  return BLOCKS[0];
};
// Spillesteder oprettes af den enkelte kaptajn (navn + adresse) og gemmes på holdet.
// Adressen kan åbnes i Google Maps.
const mapsUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || "")}`;
// Sammensæt en spillesteds-adresse ud fra vej, postnummer og by
const fullAddress = (v) => v ? [v.address, [v.postalCode, v.city].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "";

// Afled en demo-email fra et navn, og lav simulerede invitationslinks
const emailFor = (name) => {
  const slug = (name || "spiller").toLowerCase()
    .replace(/æ/g, "ae").replace(/ø/g, "oe").replace(/å/g, "aa")
    .replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "");
  return `${slug || "spiller"}@padelmail.dk`;
};
const makeToken = () => Math.random().toString(36).slice(2, 10);
const inviteLink = (kind, token) => `https://padelliga.app/${kind}/${token || ""}`;

const DEFAULT_CONFIG = {
  playersPerTeam: 2,       // padel = par (2 spillere på banen pr. enkeltkamp)
  doubleRound: false,      // enkelt round-robin
  pointsWin: 1,
  pointsLossDeciding: 0,   // intet trøstpoint
  pointsLoss: 0,
  useDecidingBonus: false,
  // Kampafvikling af en holdkamp:
  teamSize: 4,                    // antal spillere pr. holdkamp (ikke holdets størrelse)
  matchesPerTie: 2,               // antal enkeltkampe pr. holdkamp (opsættes uafhængigt)
  partnerRule: "any",             // "any" = samme makker må gentages · "unique" = forskellig makker i hver kamp
  setsPerMatch: 3,                // 1 = ét sæt, 3 = bedst af 3 sæt
  thirdSetSuperTiebreak: true,    // 3. sæt afgøres som super-tiebreak
  decider: "superTiebreak",       // afgørende kamp ved uafgjort holdkamp: "superTiebreak" | "oneSet" | "bestOf3" | "none"
};

// Antal enkeltkampe i en holdkamp – opsættes uafhængigt, fallback til holdstørrelse/2
const matchesPerTie = (cfg) => {
  if (cfg && cfg.matchesPerTie != null) return Math.max(1, cfg.matchesPerTie);
  return Math.max(1, Math.floor((cfg?.teamSize || 2) / 2));
};
const partnerRuleLabel = (r) => r === "unique" ? "Forskellig makker i hver kamp" : "Samme makker må gerne gentages";
const setsLabel = (n) => (n >= 3 ? "bedst af 3 sæt" : "ét sæt");
const deciderLabel = (d) => d === "superTiebreak" ? "super-tiebreak"
  : d === "oneSet" ? "ét sæt"
  : d === "bestOf3" ? "bedst af 3 sæt"
  : "ingen (holdkampen kan ende uafgjort)";

// Officiel DPF-rangering (spiller-rating i halve trin fra 1,0 til 7,0)
const DPF_LEVELS = [
  { min: 1.0, max: 2.0, name: "Begynder", desc: "Du kender så småt reglerne, lærer at ramme bolden og brugen af glasvægge er begrænset." },
  { min: 2.0, max: 3.0, name: "Let øvet", desc: "Du kan holde bolden i spil, styre grundlæggende slag og begynde at bruge væggene aktivt i dueller." },
  { min: 3.0, max: 4.0, name: "Øvet", desc: "Du har god retningskontrol, mandsopdækning og spiller ofte med i lokale turneringer eller motionsturneringer som Lunar Liga." },
  { min: 4.0, max: 5.0, name: "Meget øvet", desc: "Du har stærke tekniske færdigheder, kan lave præcise bander, dominere ved nettet og fremprovokere fejl." },
  { min: 5.0, max: 7.0, name: "Eliten", desc: "Du spiller på højt nationalt eller internationalt plan med fuld kontrol over samtlige offensive og defensive slag." },
];
const dpfLevel = (r) => {
  if (r == null || r === "") return null;
  const x = +r; let lvl = DPF_LEVELS[0];
  for (const l of DPF_LEVELS) { if (x >= l.min) lvl = l; }
  return lvl;
};
const ratingOptions = () => { const out = []; for (let r = 1.0; r <= 7.0 + 1e-9; r += 0.5) out.push(Math.round(r * 10) / 10); return out; };
const fmtRating = (r) => (r == null || r === "") ? "" : (+r).toFixed(1).replace(".", ",");
// ── FIFA-stil spillerkort: OVR, tier og attributter afledt af niveau + stats ──
const ovrBase = (r) => (r == null ? null : Math.round(40 + (Math.max(1, Math.min(7, r)) - 1) / 6 * 59));
const cardTier = (r) => {
  if (r == null) return { label: "Ukendt", grad: "linear-gradient(145deg,#64748b,#334155)", fg: "#ffffff", chipBg: "rgba(255,255,255,0.22)" };
  if (r >= 6)    return { label: "Ikon",   grad: "linear-gradient(145deg,#93c5fd,#1e3a8a)", fg: "#ffffff", chipBg: "rgba(255,255,255,0.22)" };
  if (r >= 4.5)  return { label: "Guld",   grad: "linear-gradient(145deg,#fde68a,#d97706)", fg: "#422006", chipBg: "rgba(0,0,0,0.10)" };
  if (r >= 3)    return { label: "Sølv",   grad: "linear-gradient(145deg,#e2e8f0,#94a3b8)", fg: "#1e293b", chipBg: "rgba(0,0,0,0.08)" };
  return { label: "Bronze", grad: "linear-gradient(145deg,#f3c892,#b45309)", fg: "#3b1d06", chipBg: "rgba(0,0,0,0.10)" };
};
const fmtRange = (l) => `${l.min.toFixed(1).replace(".", ",")}–${l.max.toFixed(1).replace(".", ",")}`;

// Super-administratorer, identificeret på login-email (små bogstaver). Tilføj flere her.
const SUPER_ADMIN_EMAILS = ["andersriksted@me.com"];

// ── Stadion-tema: sort + elektrisk lime (energisk, sportsligt) ─────────────
const THEME = {
  heroGrad: "linear-gradient(160deg,#0f1a10 0%,#0a110c 45%,#060807 100%)", // near-black, svag grøn
  heroGlow: "radial-gradient(circle,rgba(198,242,78,0.40),transparent 68%)", // lime glow
  gold: "#C6F24E",        // elektrisk lime (primær accent)
  goldDeep: "#A3E635",    // lime, mættet
  goldGrad: "linear-gradient(135deg,#e4ff8f 0%,#C6F24E 50%,#84cc16 100%)",
  goldText: "#0a1200",    // næsten-sort tekst på lime
  podium: [
    { grad: "linear-gradient(135deg,#e4ff8f,#84cc16)", fg: "#0a1200", ring: "#C6F24E", label: "🥇" }, // 1. plads = lime
    { grad: "linear-gradient(135deg,#f1f5f9,#94a3b8)", fg: "#1e293b", ring: "#cbd5e1", label: "🥈" }, // sølv
    { grad: "linear-gradient(135deg,#f6cfa0,#b45309)", fg: "#3b1d06", ring: "#e9a86a", label: "🥉" }, // bronze
  ],
};

// ── Hold-crest: auto-genereret våbenskjold ud fra holdnavn ─────────────────
const _hashStr = (s) => { let h = 2166136261; for (let i = 0; i < (s || "").length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
const CREST_PALETTES = [["#f5c56b", "#8a4b00"], ["#7dd3fc", "#0c4a6e"], ["#f9a8d4", "#831843"], ["#86efac", "#14532d"], ["#c4b5fd", "#4c1d95"], ["#67e8f9", "#155e75"], ["#fda4af", "#881337"], ["#fcd34d", "#92400e"], ["#a5b4fc", "#312e81"], ["#5eead4", "#115e59"]];
const teamInitials = (name) => { try { return ((name || "?").replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?"); } catch (e) { return (name || "?").slice(0, 2).toUpperCase(); } };
const teamCrestSVG = (name, variant = 0) => {
  const h = _hashStr(name) + variant * 101;
  const pal = CREST_PALETTES[h % CREST_PALETTES.length];
  const pal2 = CREST_PALETTES[(h >> 3) % CREST_PALETTES.length];
  const inits = teamInitials(name);
  const emblem = h % 3;
  const shield = "M50 5 L93 19 L93 50 C93 77 73 92 50 97 C27 92 7 77 7 50 L7 19 Z";
  const emblemSVG = emblem === 0
    ? "<path d='M50 13 l3.3 6.7 7.4 1.1 -5.4 5.2 1.3 7.3 -6.6 -3.5 -6.6 3.5 1.3 -7.3 -5.4 -5.2 7.4 -1.1 Z' fill='rgba(255,255,255,0.95)'/>"
    : emblem === 1
    ? "<circle cx='50' cy='24' r='6' fill='rgba(255,255,255,0.95)'/>"
    : "<path d='M50 15 L58 24 L50 33 L42 24 Z' fill='rgba(255,255,255,0.95)'/>";
  return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>"
    + "<defs><linearGradient id='c' x1='0' y1='0' x2='0.3' y2='1'><stop offset='0' stop-color='" + pal[0] + "'/><stop offset='1' stop-color='" + pal2[1] + "'/></linearGradient></defs>"
    + "<path d='" + shield + "' fill='url(#c)' stroke='#C6F24E' stroke-width='3.5'/>"
    + "<path d='" + shield + "' fill='none' stroke='rgba(255,255,255,0.22)' stroke-width='1.2'/>"
    + emblemSVG
    + "<rect x='7' y='42' width='86' height='21' fill='rgba(0,0,0,0.20)'/>"
    + "<text x='50' y='59' text-anchor='middle' font-family='Arial,Helvetica,sans-serif' font-weight='800' font-size='27' fill='#ffffff'>" + inits + "</text>"
    + "</svg>";
};
const teamCrestUrl = (name, variant = 0) => "data:image/svg+xml;utf8," + encodeURIComponent(teamCrestSVG(name, variant));

function TeamLogo({ club, name, size = 40, ring = true, className = "" }) {
  const nm = (club && club.name) || name || "?";
  const src = (club && club.logo) ? club.logo : teamCrestUrl(nm, (club && club.logoVariant) || 0);
  return <img src={src} alt="" className={className} style={{ width: size, height: size, borderRadius: Math.round(size * 0.26), objectFit: "cover", boxShadow: ring ? "0 0 0 1.5px rgba(198,242,78,0.6)" : "none", background: "rgba(0,0,0,0.22)", flexShrink: 0 }} />;
}

function PlayerAvatar({ player, name, avatar, size = 36, ring = "rgba(198,242,78,0.65)" }) {
  const nm = (player && player.name) || name || "?";
  const av = (player && player.avatar) || avatar;
  const ini = (nm.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?");
  if (av) return <img src={av} alt="" style={{ width: size, height: size, borderRadius: "9999px", objectFit: "cover", boxShadow: `0 0 0 2px ${ring}`, flexShrink: 0 }} />;
  const hue = _hashStr(nm) % 360;
  return <div style={{ width: size, height: size, background: `linear-gradient(135deg,hsl(${hue} 55% 55%),hsl(${(hue + 40) % 360} 55% 38%))`, boxShadow: `0 0 0 2px ${ring}`, fontSize: Math.round(size * 0.38) }} className="rounded-full grid place-items-center font-bold text-white shrink-0">{ini}</div>;
}

function TeamLogoEditor({ club, onClose, onSave }) {
  const [logo, setLogo] = useState((club && club.logo) || null);
  const [variant, setVariant] = useState((club && club.logoVariant) || 0);
  const onFile = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setLogo(r.result); r.readAsDataURL(f); e.target.value = ""; };
  const previewSrc = logo || teamCrestUrl((club && club.name) || "?", variant);
  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-sm p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-slate-800 text-lg">Holdlogo</h3><button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X size={20} /></button></div>
        <div className="flex flex-col items-center gap-2">
          <img src={previewSrc} alt="" style={{ width: 120, height: 120, borderRadius: 30, objectFit: "cover", boxShadow: "0 0 0 2px rgba(245,197,107,0.6)", background: "rgba(0,0,0,0.15)" }} />
          <div className="text-xs text-slate-400 text-center">{logo ? "Dit uploadede logo" : "Auto-genereret våbenskjold"}</div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2">
          <label className="cursor-pointer text-center border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center justify-center gap-1.5"><Plus size={15} /> Upload eget logo<input type="file" accept="image/*" className="hidden" onChange={onFile} /></label>
          <button onClick={() => { setLogo(null); setVariant((v) => v + 1); }} className="rounded-xl px-3 py-2.5 text-sm font-bold inline-flex items-center justify-center gap-1.5" style={{ background: THEME.goldGrad, color: THEME.goldText }}><Sparkles size={15} /> Generér med AI</button>
          {logo && <button onClick={() => setLogo(null)} className="rounded-xl px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50">Brug auto-genereret i stedet</button>}
        </div>
        <p className="text-[11px] text-slate-400 mt-3 leading-snug">AI-forslaget genererer et unikt våbenskjold ud fra holdets navn — tryk igen for et nyt forslag. Har du et billedbaseret logo, kan du uploade det.</p>
        <div className="mt-4 flex gap-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm">Annullér</button>
          <button onClick={() => { onSave({ logo: logo || null, logoVariant: variant }); onClose(); }} className="flex-1 py-2.5 rounded-xl bg-indigo-700 text-white font-semibold text-sm">Gem</button>
        </div>
      </div>
    </div>
  );
}

/* Deterministisk RNG så demoen er stabil */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ============================================================
   Turneringslogik
   ============================================================ */

// Round-robin via cirkelmetoden. Håndterer ulige antal hold med "oversidder" (BYE).
function generateRounds(teamIds, doubleRound) {
  let ids = [...teamIds];
  if (ids.length % 2 !== 0) ids.push("BYE");
  const n = ids.length;
  const half = n / 2;
  let arr = ids.slice();
  const rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs = [];
    for (let i = 0; i < half; i++) {
      const a = arr[i], b = arr[n - 1 - i];
      if (a === "BYE" || b === "BYE") {
        pairs.push({ bye: a === "BYE" ? b : a });
      } else {
        // skift hjemme/ude hver runde for balance
        pairs.push(r % 2 === 0 ? { home: a, away: b } : { home: b, away: a });
      }
    }
    rounds.push(pairs);
    arr = [arr[0], arr[n - 1], ...arr.slice(1, n - 1)]; // roter, hold første fast
  }
  if (doubleRound) {
    const reversed = rounds.map((round) =>
      round.map((m) => (m.bye ? { bye: m.bye } : { home: m.away, away: m.home }))
    );
    return [...rounds, ...reversed];
  }
  return rounds;
}

function buildMatchesFromRounds(rounds) {
  const matches = [];
  let idc = 1;
  rounds.forEach((round, ri) => {
    round.forEach((m) => {
      if (m.bye) {
        matches.push({
          id: "m" + idc++, round: ri + 1, status: "bye", byeTeam: m.bye,
        });
      } else {
        matches.push({
          id: "m" + idc++, round: ri + 1, home: m.home, away: m.away,
          status: "unscheduled", date: null, block: null, venue: null,
          proposal: null, lineup: null, lastNote: null, result: null,
        });
      }
    });
  });
  return matches;
}

function setsWon(result) {
  // result.sets = [[homeGames, awayGames], ...]
  let h = 0, a = 0;
  result.sets.forEach(([hg, ag]) => { if (hg > ag) h++; else if (ag > hg) a++; });
  return { h, a };
}

// Vundne enkeltkampe i en holdkamp (det der afgør holdkampen). Fallback til sæt for gamle data.
function kampeWon(result) {
  if (!result) return { h: 0, a: 0 };
  if (Array.isArray(result.games) && result.games.length) {
    let h = 0, a = 0;
    result.games.forEach((g) => { let sh = 0, sa = 0; (g.sets || []).forEach(([x, y]) => { if (x > y) sh++; else if (y > x) sa++; }); if (sh > sa) h++; else if (sa > sh) a++; });
    return { h, a };
  }
  return setsWon(result);
}

// En spillers samlede resultater i én liga (på tværs af enkeltkampe i alle spillede holdkampe)
function personStatsInLeague(lg, personId) {
  const rec = (lg.players || []).find((p) => p.personId === personId);
  if (!rec) return null;
  const pid = rec.id;
  let played = 0, w = 0, l = 0, sf = 0, sa = 0, gf = 0, ga = 0;
  (lg.matches || []).forEach((m) => {
    if (m.status !== "played" || !m.result) return;
    (m.result.games || []).forEach((g) => {
      const inHome = (g.home || []).includes(pid);
      const inAway = (g.away || []).includes(pid);
      if (!inHome && !inAway) return;
      played++;
      let sh = 0, saw = 0, gh = 0, gaw = 0;
      (g.sets || []).forEach(([x, y], si) => {
        if (x > y) sh++; else if (y > x) saw++;
        if (!(g.tb && g.tb[si])) { gh += (+x || 0); gaw += (+y || 0); }
      });
      const won = inHome ? sh > saw : saw > sh;
      if (won) w++; else l++;
      if (inHome) { sf += sh; sa += saw; gf += gh; ga += gaw; } else { sf += saw; sa += sh; gf += gaw; ga += gh; }
    });
  });
  return { leagueId: lg.id, leagueName: lg.name, played, w, l, sf, sa, gf, ga };
}
// En spillers placering blandt ALLE ligaens spillere efter hver runde (til graf på spillerkortet)
// Alle enkeltkampe en spiller har spillet i en liga (med partner, modstandere og resultat)
function playerGamesInLeague(lg, pid) {
  const nameOf = (id) => shortName(((lg.players || []).find((p) => p.id === id) || {}).name) || "?";
  const out = [];
  (lg.matches || []).forEach((m) => {
    if (m.status !== "played" || !m.result) return;
    (m.result.games || []).forEach((g) => {
      const inHome = (g.home || []).includes(pid);
      const inAway = (g.away || []).includes(pid);
      if (!inHome && !inAway) return;
      const mineIds = (inHome ? g.home : g.away) || [];
      const oppIds = (inHome ? g.away : g.home) || [];
      let mineSets = 0, oppSets = 0;
      const setStr = (g.sets || []).map(([x, y]) => { const a = inHome ? x : y, b = inHome ? y : x; if (a > b) mineSets++; else if (b > a) oppSets++; return `${a}-${b}`; });
      out.push({ round: m.round, date: m.date || null, oppTeam: teamName(lg, inHome ? m.away : m.home), partners: mineIds.filter((x) => x !== pid).map(nameOf), opponents: oppIds.map(nameOf), setStr, won: mineSets > oppSets });
    });
  });
  return out.sort((a, b) => (b.round || 0) - (a.round || 0));
}
function playerRankOverRounds(lg, pid) {
  const rounds = Array.from(new Set((lg.matches || []).filter((m) => m.status === "played").map((m) => m.round))).sort((a, b) => a - b);
  if (!rounds.length) return { data: [], total: (lg.players || []).length };
  const statAt = (r) => {
    const map = {};
    (lg.players || []).forEach((pl) => { map[pl.id] = { id: pl.id, w: 0, l: 0, gf: 0, sf: 0, sa: 0 }; });
    (lg.matches || []).filter((m) => m.status === "played" && m.round <= r && m.result).forEach((m) => {
      (m.result.games || []).forEach((g) => {
        const proc = (ids, home) => (ids || []).forEach((id) => {
          const st = map[id]; if (!st) return;
          let sh = 0, saw = 0, gh = 0, gaw = 0;
          (g.sets || []).forEach(([x, y], si) => { if (x > y) sh++; else if (y > x) saw++; if (!(g.tb && g.tb[si])) { gh += (+x || 0); gaw += (+y || 0); } });
          const won = home ? sh > saw : saw > sh;
          if (won) st.w++; else st.l++;
          if (home) { st.sf += sh; st.sa += saw; st.gf += gh; } else { st.sf += saw; st.sa += sh; st.gf += gaw; }
        });
        proc(g.home, true); proc(g.away, false);
      });
    });
    return Object.values(map).sort((a, b) => b.w - a.w || (b.w - b.l) - (a.w - a.l) || b.gf - a.gf || (b.sf - b.sa) - (a.sf - a.sa));
  };
  const data = rounds.map((r) => { const ranked = statAt(r); const rank = ranked.findIndex((x) => x.id === pid) + 1; return { round: "R" + r, Placering: rank || null }; });
  return { data, total: (lg.players || []).length };
}
function computeStandings(teams, matches, config) {
  const row = {};
  teams.forEach((t) => {
    row[t.id] = {
      teamId: t.id, name: t.name, played: 0, w: 0, l: 0,
      sf: 0, sa: 0, gf: 0, ga: 0, byes: 0, pts: 0,
    };
  });
  matches.forEach((m) => {
    if (m.status === "bye" && row[m.byeTeam]) { row[m.byeTeam].byes++; return; }
    if (m.status !== "played" || !m.result) return;
    const rh = row[m.home], ra = row[m.away];
    if (!rh || !ra) return;
    let h = 0, a = 0, gh = 0, ga = 0;
    if (Array.isArray(m.result.games) && m.result.games.length) {
      m.result.games.forEach((g) => {
        (g.sets || []).forEach(([x, y], si) => {
          if (x > y) h++; else if (y > x) a++;                       // sæt: tæl alle (også super-tiebreak)
          if (!(g.tb && g.tb[si])) { gh += (+x || 0); ga += (+y || 0); } // partier: udelad super-tiebreak
        });
      });
    } else {
      const sw = setsWon(m.result); h = sw.h; a = sw.a;
      m.result.sets.forEach(([x, y]) => { gh += x; ga += y; });
    }
    const totalSets = h + a;
    rh.played++; ra.played++;
    rh.sf += h; rh.sa += a; ra.sf += a; ra.sa += h;
    rh.gf += gh; rh.ga += ga; ra.gf += ga; ra.ga += gh;
    // Holdkamp-vinder: efter vundne enkeltkampe hvis kamp-struktur findes, ellers efter sæt
    let homeWon;
    if (Array.isArray(m.result.games) && m.result.games.length) {
      const kk = kampeWon(m.result);
      homeWon = kk.h === kk.a ? (h >= a) : kk.h > kk.a;
    } else { homeWon = h > a; }
    if (homeWon) {
      rh.w++; ra.l++;
      rh.pts += config.pointsWin;
      ra.pts += (config.useDecidingBonus && totalSets === 3) ? config.pointsLossDeciding : config.pointsLoss;
    } else {
      ra.w++; rh.l++;
      ra.pts += config.pointsWin;
      rh.pts += (config.useDecidingBonus && totalSets === 3) ? config.pointsLossDeciding : config.pointsLoss;
    }
  });
  return Object.values(row).sort((x, y) =>
    y.pts - x.pts ||
    (y.sf - y.sa) - (x.sf - x.sa) ||
    (y.gf - y.ga) - (x.gf - x.ga) ||
    x.name.localeCompare(y.name)
  );
}

// Spillerpræstationer udledt af holdkort (lineup) og resultater i spillede kampe
function computePlayerStats(state) {
  const stats = {};
  const ensure = (pid) => {
    if (!stats[pid]) {
      const p = state.players.find((x) => x.id === pid);
      stats[pid] = { id: pid, name: shortName(p?.name) || "Ukendt", teamId: p?.teamId, played: 0, w: 0, l: 0, sf: 0, sa: 0, gf: 0, ga: 0 };
    }
    return stats[pid];
  };
  state.matches.forEach((m) => {
    if (m.status !== "played" || !m.result) return;
    // Kamp-struktur: attribuér pr. enkeltkamp til de 4 der spillede den
    if (Array.isArray(m.result.games) && m.result.games.length) {
      m.result.games.forEach((g) => {
        let gh = 0, ga = 0, sh = 0, sa = 0;
        (g.sets || []).forEach(([x, y], si) => { if (x > y) sh++; else if (y > x) sa++; if (!(g.tb && g.tb[si])) { gh += (+x || 0); ga += (+y || 0); } });
        const homeWon = sh > sa;
        const sides = [
          { players: g.home || [], sf: sh, sa: sa, gf: gh, ga: ga, won: homeWon },
          { players: g.away || [], sf: sa, sa: sh, gf: ga, ga: gh, won: !homeWon },
        ];
        sides.forEach((side) => side.players.forEach((pid) => {
          const st = ensure(pid);
          st.played++; if (side.won) st.w++; else st.l++;
          st.sf += side.sf; st.sa += side.sa; st.gf += side.gf; st.ga += side.ga;
        }));
      });
      return;
    }
    if (!m.lineup) return;
    const { h, a } = setsWon(m.result);
    let gh = 0, ga = 0;
    m.result.sets.forEach(([x, y]) => { gh += (+x || 0); ga += (+y || 0); });
    const homeWon = h > a;
    const sides = [
      { players: m.lineup[m.home] || [], sf: h, sa: a, gf: gh, ga: ga, won: homeWon },
      { players: m.lineup[m.away] || [], sf: a, sa: h, gf: ga, ga: gh, won: !homeWon },
    ];
    sides.forEach((side) => side.players.forEach((pid) => {
      const st = ensure(pid);
      st.played++; if (side.won) st.w++; else st.l++;
      st.sf += side.sf; st.sa += side.sa; st.gf += side.gf; st.ga += side.ga;
    }));
  });
  return Object.values(stats)
    .map((s) => ({ ...s, winPct: s.played ? Math.round((s.w / s.played) * 100) : 0 }))
    .sort((x, y) =>
      y.w - x.w ||
      y.winPct - x.winPct ||
      (y.sf - y.sa) - (x.sf - x.sa) ||
      (y.gf - y.ga) - (x.gf - x.ga) ||
      x.name.localeCompare(y.name)
    );
}

/* Udleder enkeltkampe (kampe) fra en holdkamps flade sæt-liste ud fra bedst-af-setsPerMatch. */
function splitIntoMatches(sets, spm) {
  const need = Math.floor((spm || 1) / 2) + 1;
  const out = []; let hs = 0, as = 0, cnt = 0;
  for (const [hg, ag] of (sets || [])) {
    if (hg > ag) hs++; else if (ag > hg) as++;
    cnt++;
    if (hs >= need || as >= need || cnt >= (spm || 1)) { out.push({ hs, as, homeWon: hs > as }); hs = 0; as = 0; cnt = 0; }
  }
  if (cnt > 0) out.push({ hs, as, homeWon: hs > as });
  return out;
}

/* Én robust tælling af en indkaldelse — matcher på personId, så klub-/liga-id-forskelle er ligegyldige.
   Returnerer lister af LIGA-spiller-id'er (til navne) fordelt på ja/nej/mangler. */
function callSignup(lg, clubs, call) {
  if (!call) return { yes: [], no: [], pend: [] };
  const team = (lg.teams || []).find((t) => t.id === call.team);
  const club = (clubs || []).find((c) => c.id === (team && team.clubId));
  const clubPlayers = (club && club.players) || [];
  const personOf = (id) => {
    const lp = (lg.players || []).find((p) => p.id === id); if (lp) return lp.personId;
    const cp = clubPlayers.find((p) => p.id === id); return cp ? cp.personId : id;
  };
  const leagueIdOfPerson = (pid) => { const lp = (lg.players || []).find((p) => p.personId === pid); return lp ? lp.id : pid; };
  const respByPerson = {};
  Object.entries(call.responses || {}).forEach(([id, ans]) => { respByPerson[personOf(id)] = ans; });
  const invPersons = [...new Set((call.invited || []).map(personOf))];
  const yes = [], no = [], pend = [];
  invPersons.forEach((pid) => { const rep = leagueIdOfPerson(pid); const a = respByPerson[pid]; if (a === "yes") yes.push(rep); else if (a === "no") no.push(rep); else pend.push(rep); });
  return { yes, no, pend };
}

/* Oversætter en indkaldelses invited-id'er til LIGA-spiller-id'er (gamle indkaldelser kan indeholde
   klub-spiller-id'er). Bruges når svar tælles, så de matcher de id'er svar gemmes under. */
function leagueInvitedIds(lg, clubs, call) {
  const inv = (call && call.invited) || [];
  const team = (lg.teams || []).find((t) => t.id === (call && call.team));
  const club = (clubs || []).find((c) => c.id === (team && team.clubId));
  const clubPlayers = (club && club.players) || [];
  return inv.map((id) => {
    if ((lg.players || []).some((p) => p.id === id)) return id;
    const cp = clubPlayers.find((p) => p.id === id);
    const lp = cp ? (lg.players || []).find((p) => p.personId === cp.personId) : null;
    return lp ? lp.id : id;
  });
}

/* ============================================================
   Intelligent kampplanlægger
   Finder fælles ledige tider mellem BEGGE holds spillere og
   rangerer forslagene. Banebooking sker eksternt (manuelt).
   ============================================================ */

function playersOfTeam(state, teamId) {
  return state.players.filter((p) => p.teamId === teamId);
}

// Pseudo-liga af alle klubber, så venskabskampe kan planlægges med den eksisterende planlægger
function buildFriendlyState(container) {
  const clubs = (container && container.clubs) || [];
  const teams = clubs.map((c) => ({ id: c.id, name: c.name, captainId: c.captainId, viceCaptainId: c.viceCaptainId || null, playerIds: c.playerIds, venues: c.venues || [], clubId: c.id }));
  const players = clubs.flatMap((c) => c.players);
  return { id: "friendlies", name: "Venskabskampe", status: "friendly", config: { ...DEFAULT_CONFIG }, teams, players, matches: (container && container.friendlies) || [], roundDeadlines: {} };
}

function teamHeat(state, teamId) {
  const h = {};
  playersOfTeam(state, teamId).forEach((p) =>
    (p.availability || []).forEach((k) => { h[k] = (h[k] || 0) + 1; })
  );
  return h;
}
// Samlet heatmap for begge hold i en kamp.
// Viser OVERLAP: pr. felt bruges det mindste af de to holds antal tilgængelige spillere,
// så et felt kun bliver varmt, når BEGGE hold har spillere der. Har ét hold 0, bliver feltet koldt.
function bothTeamsHeat(state, match) {
  const home = {}, away = {};
  playersOfTeam(state, match.home).forEach((p) => (p.availability || []).forEach((k) => { home[k] = (home[k] || 0) + 1; }));
  playersOfTeam(state, match.away).forEach((p) => (p.availability || []).forEach((k) => { away[k] = (away[k] || 0) + 1; }));
  const h = {};
  new Set([...Object.keys(home), ...Object.keys(away)]).forEach((k) => { h[k] = Math.min(home[k] || 0, away[k] || 0); });
  return h;
}

// En spiller er blokeret på en dato, hvis datoen falder i en blokeret periode
function isBlockedOn(player, dISO) {
  const b = player.blocked || [];
  return b.some((r) => dISO >= r.from && dISO <= (r.to || r.from));
}

function freeAt(state, teamId, dISO, block) {
  const dayKey = JS_DAY_TO_KEY[new Date(dISO + "T00:00:00").getDay()];
  const key = `${dayKey}-${block}`;
  return playersOfTeam(state, teamId).filter((p) => (p.availability || []).includes(key) && !isBlockedOn(p, dISO));
}

function isoDate(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function daysUntil(iso) {
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00");
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((d - t) / 86400000);
}

// Lægger n måneder til og klamper til månedens sidste dag (31. jan + 1 md = 28./29. feb)
function addMonths(date, n) {
  const d = new Date(date);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return d;
}

function roundDeadline(state, round) {
  return (state.roundDeadlines || {})[round] || null;
}
// Samlet, sorteret liste af alle deadline-milepæle i ligaen (til tidslinjen).
function leagueMilestones(lg) {
  const out = [];
  if (lg.registrationDeadline) out.push({ label: "Tilmeldingsfrist", date: lg.registrationDeadline, kind: "reg" });
  if (lg.proposalDeadline) out.push({ label: "Forslagsfrist (hjemmehold sender)", date: lg.proposalDeadline, kind: "proposal" });
  if (lg.responseDeadline) out.push({ label: "Svarfrist (udehold svarer)", date: lg.responseDeadline, kind: "response" });
  const rounds = Object.keys(lg.roundDeadlines || {}).map(Number).filter((n) => !isNaN(n)).sort((a, b) => a - b);
  const roundDates = rounds.map((r) => ({ r, date: (lg.roundDeadlines || {})[r] })).filter((x) => x.date);
  // Sidste (seneste) kampafviklingsfrist markerer ligaens afslutning
  let lastDate = null; roundDates.forEach((x) => { if (!lastDate || x.date > lastDate) lastDate = x.date; });
  let endMarked = false;
  roundDates.forEach(({ r, date }) => {
    const isEnd = !endMarked && date === lastDate;
    if (isEnd) endMarked = true;
    out.push({ label: isEnd ? `Runde ${r} · spilles inden – ligaens afslutning` : `Runde ${r} · spilles inden`, date, kind: isEnd ? "end" : "play", round: r });
  });
  return out.sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

function roundStatus(state, round) {
  const deadline = roundDeadline(state, round);
  const ms = state.matches.filter((m) => m.round === round && m.status !== "bye");
  const remaining = ms.filter((m) => m.status !== "played");
  const allPlayed = ms.length > 0 && remaining.length === 0;
  const overdue = !allPlayed && !!deadline && deadline < isoDate(new Date());
  return { deadline, allPlayed, overdue, remaining: remaining.length };
}

// Holdnavne er låst når ligaen er startet/afsluttet ELLER tilmeldingsfristen er overskredet
function teamNamesLocked(lg) {
  if (!lg) return false;
  if (lg.status === "started" || lg.status === "finished") return true;
  const dl = lg.registrationDeadline;
  return !!dl && isoDate(new Date()) > dl; // låst dagen efter tilmeldingsfristen
}
function teamNameLockReason(lg) {
  if (!lg) return "";
  if (lg.status === "started" || lg.status === "finished") return "ligaen er startet";
  if (lg.registrationDeadline) return `tilmeldingsfristen (${fmtDate(lg.registrationDeadline)}) er overskredet`;
  return "";
}

// Én liga = én status. Rækkefølge: kladde → open (aktiv) → started (igangværende) → finished (afsluttet); archived (arkiveret) er terminal.
const STATUS_META = {
  draft: { label: "Kladde", tone: "slate" },
  open: { label: "Åben for tilmelding", tone: "amber" },
  started: { label: "Igangværende", tone: "lime" },
  finished: { label: "Afsluttet", tone: "blue" },
  archived: { label: "Arkiveret", tone: "slate" },
};
const statusMeta = (s) => STATUS_META[s] || STATUS_META.draft;
// Alle kampe spillet?
function allMatchesPlayed(lg) {
  const real = (lg.matches || []).filter((m) => m.status !== "bye");
  return real.length > 0 && real.every((m) => m.status === "played");
}
// Hold status som ét felt: en igangværende liga forfremmes automatisk til afsluttet, når alle kampe er spillet.
// "finished" er "klæbrig" (nulstilles ikke automatisk) – den ophæves kun ved "Kør en runde mere".
function normalizeLeagueStatus(lg) {
  if (lg.status === "started" && allMatchesPlayed(lg)) return { ...lg, status: "finished" };
  return lg;
}

// Heatmap = PRÆFERENCE, ikke absolut. Vi regner med sandsynlighed for at et hold kan stilles.
// Markeret tidspunkt = høj sandsynlighed; ikke markeret = lavere (men ikke nul); blokeret dato = 0.
const SLOT_P_MARKED = 0.9;
const SLOT_P_UNMARKED = 0.35;
function playerSlotProb(player, dISO, slotKey) {
  if (isBlockedOn(player, dISO)) return 0;
  return (player.availability || []).includes(slotKey) ? SLOT_P_MARKED : SLOT_P_UNMARKED;
}
// Poisson-binomial: sandsynlighed for MINDST k tilgængelige blandt uafhængige spillere
function probAtLeast(probs, k) {
  if (k <= 0) return 1;
  let dp = [1];
  for (const p of probs) {
    const next = new Array(dp.length + 1).fill(0);
    for (let j = 0; j < dp.length; j++) {
      next[j] += dp[j] * (1 - p);
      next[j + 1] += dp[j] * p;
    }
    dp = next;
  }
  let s = 0;
  for (let j = k; j < dp.length; j++) s += dp[j];
  return s;
}
const probBadge = (prob) => prob >= 0.75 ? { t: "Høj sandsynlighed", tone: "lime" }
  : prob >= 0.5 ? { t: "Moderat sandsynlighed", tone: "blue" }
  : prob >= 0.3 ? { t: "Lav sandsynlighed", tone: "amber" }
  : { t: "Meget lav sandsynlighed", tone: "red" };
const probTextTone = (p) => p >= 0.75 ? "text-lime-700" : p >= 0.5 ? "text-indigo-700" : "text-amber-600";
const pct = (p) => Math.round(p * 100);

// Anbefaler tider ud fra SANDSYNLIGHEDEN for at begge hold kan stilles (heatmap = præference).
function suggestSlots(state, match, opts = {}) {
  const need = state.config.playersPerTeam;
  const horizonDays = opts.horizonDays || 21;
  const home = playersOfTeam(state, match.home);
  const away = playersOfTeam(state, match.away);
  const today = new Date();
  const all = [];

  for (let d = 1; d <= horizonDays; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    const dayKey = JS_DAY_TO_KEY[date.getDay()];
    const dISO = isoDate(date);

    for (const block of BLOCKS) {
      const slotKey = `${dayKey}-${block}`;
      const homeProbs = home.map((p) => playerSlotProb(p, dISO, slotKey));
      const awayProbs = away.map((p) => playerSlotProb(p, dISO, slotKey));
      const pHome = probAtLeast(homeProbs, need);
      const pAway = probAtLeast(awayProbs, need);
      const prob = pHome * pAway;
      const homeFree = home.filter((p) => (p.availability || []).includes(slotKey) && !isBlockedOn(p, dISO));
      const awayFree = away.filter((p) => (p.availability || []).includes(slotKey) && !isBlockedOn(p, dISO));
      const expHome = homeProbs.reduce((a, b) => a + b, 0);
      const expAway = awayProbs.reduce((a, b) => a + b, 0);
      const late = opts.deadline && dISO > opts.deadline;
      const score = prob * 100 - (late ? 1000 : 0) - d * 0.3;
      all.push({
        key: `${dISO}-${block}`, dISO, date: new Date(date), block,
        homeFree, awayFree, homeMarked: homeFree.length, awayMarked: awayFree.length,
        pHome, pAway, prob, expHome, expAway, daysAway: d, late, score,
      });
    }
  }

  all.sort((a, b) => b.score - a.score);
  const perDate = {};
  const picked = [];
  for (const s of all) {
    perDate[s.dISO] = (perDate[s.dISO] || 0) + 1;
    if (perDate[s.dISO] <= 2) picked.push(s);
    if (picked.length >= 6) break;
  }
  return picked;
}

/* ============================================================
   Seed-data (demo)
   ============================================================ */

function seedState() {
  const rng = mulberry32(20260806);
  const teamDefs = [
    { id: "t1", name: "Glasburet København", venues: [{ id: "t1-v1", name: "Padelklub København", address: "Sydhavnsgade 18, 2450 København" }], players: ["Mette Holm", "Jonas Bay", "Sara Lund", "Emil Krogh"] },
    { id: "t2", name: "Bandeja Brothers", venues: [{ id: "t2-v1", name: "Nørrebro Padel", address: "Heimdalsgade 35, 2200 København" }], players: ["Frederik Toft", "Anders Vig", "Camilla Reese", "Noah Dahl"] },
    { id: "t3", name: "Víbora Vejle", venues: [{ id: "t3-v1", name: "Vejle Padel Center", address: "Boulevarden 40, 7100 Vejle" }], players: ["Ida Munk", "Oscar Riis", "Line Brandt", "Kasper Elm"] },
    { id: "t4", name: "Smash & Match", venues: [{ id: "t4-v1", name: "Aarhus Padelhal", address: "Åhavevej 5, 8260 Viby J" }], players: ["Sofie Beck", "Malik Aziz", "Trine Holt", "Victor Storm"] },
    { id: "t5", name: "Padel Kongerne", venues: [{ id: "t5-v1", name: "Padel Kongerne Arena", address: "Silkeborgvej 260, 8230 Åbyhøj" }], players: ["Rasmus Lie", "Nadia Berg", "Peter Vinther", "Josephine Aaby"] },
  ];

  const players = [];
  const seedVen = seedVenues();
  const teams = teamDefs.map((t, ti) => {
    const pids = t.players.map((name, i) => {
      const pid = `${t.id}-p${i + 1}`;
      // Tildel en tilgængeligheds-profil
      const roll = rng();
      const profile = roll < 0.34 ? "aften" : roll < 0.67 ? "weekend" : "fleksibel";
      const availability = [];
      for (const day of DAY_KEYS) {
        const weekend = day === "Lør" || day === "Søn";
        for (const block of BLOCKS) {
          const hour = parseInt(block, 10);
          const evening = hour >= 17;
          const morning = hour <= 11;
          let prob = 0.15;
          if (profile === "aften") prob = evening ? 0.55 : morning ? 0.04 : 0.15;
          if (profile === "weekend") prob = weekend ? 0.6 : 0.1;
          if (profile === "fleksibel") prob = 0.32;
          if (rng() < prob) availability.push(`${day}-${block}`);
        }
      }
      players.push({ id: pid, personId: `pp-${pid}`, name, email: emailFor(name), invited: true, token: makeToken(), teamId: t.id, availability, blocked: [], rating: [2.5, 3, 3.5, 4, 4.5][Math.floor(rng() * 5)] });
      return pid;
    });
    return { id: t.id, name: t.name, code: String(2001 + ti), captainId: pids[0], playerIds: pids, venues: [{ ...seedVen[ti % seedVen.length], id: `${t.id}-v1` }] };
  });

  const venOf = (tid) => teams.find((t) => t.id === tid)?.venues[0];

  const config = { ...DEFAULT_CONFIG };
  const rounds = generateRounds(teams.map((t) => t.id), config.doubleRound);
  const matches = buildMatchesFromRounds(rounds);

  // Gør runde 1 spillet (så stilling/statistik ikke er tom)
  const today = new Date();
  matches.filter((m) => m.round === 1 && m.status === "unscheduled").forEach((m, i) => {
    const past = new Date(today); past.setDate(today.getDate() - (9 - i * 2));
    const setsCount = rng() < 0.4 ? 3 : 2;
    const sets = [];
    let homeWins = rng() < 0.5 ? 1 : 0;
    for (let s = 0; s < setsCount; s++) {
      const homeSet = (s === setsCount - 1 && setsCount === 3)
        ? (homeWins ? [1, 0] : [0, 1])
        : (rng() < 0.5 ? [6, rng() < 0.5 ? 3 : 4] : [rng() < 0.5 ? 2 : 4, 6]);
      sets.push(homeSet);
    }
    // sørg for en klar vinder
    const w = setsWon({ sets });
    if (w.h === w.a) sets.push([6, 3]);
    const hv = venOf(m.home);
    m.status = "played";
    m.date = isoDate(past);
    m.block = BLOCKS[5 + (i % 2)]; // 18:00 / 20:00
    m.venue = hv ? { name: hv.name, address: fullAddress(hv) } : null;
    // Holdkort: de spillere der spillede (2 pr. hold) – bruges til spillerstatistik
    const hTeam = teams.find((t) => t.id === m.home);
    const aTeam = teams.find((t) => t.id === m.away);
    m.lineup = { [m.home]: hTeam.playerIds.slice((i % 2), (i % 2) + 2), [m.away]: aTeam.playerIds.slice((i % 2), (i % 2) + 2) };
    m.result = { sets };
  });

  // Ét ventende forslag i runde 2, så forslags-flowet kan prøves med det samme
  const r2 = matches.filter((m) => m.round === 2 && m.status === "unscheduled");
  if (r2[0]) {
    const m = r2[0];
    const hv = venOf(m.home);
    const sugg = suggestSlots({ config, matches, players, teams }, m);
    if (sugg[0]) {
      const s0 = sugg[0];
      m.status = "proposed";
      m.venue = hv ? { name: hv.name, address: fullAddress(hv) } : null;
      m.proposal = {
        by: m.home, date: s0.dISO, block: s0.block,
        lineup: { [m.home]: s0.homeFree.slice(0, config.playersPerTeam).map((p) => p.id) },
      };
      m.lastNote = `${teams.find((t) => t.id === m.home).name} har foreslået et tidspunkt og valgt holdkort.`;
    }
  }

  // Demo: én spiller har en ferieperiode, så blokerings-funktionen kan ses i planlæggeren
  if (players[1]) {
    const vs = new Date(today); vs.setDate(today.getDate() + 12);
    const ve = new Date(today); ve.setDate(today.getDate() + 16);
    players[1].blocked = [{ from: isoDate(vs), to: isoDate(ve) }];
  }

  const maxRound = Math.max(...matches.map((m) => m.round));
  const roundDeadlines = {};
  for (let r = 1; r <= maxRound; r++) {
    const dl = new Date(today);
    dl.setDate(today.getDate() + (r - 1) * 14 - 4); // R1 lige overskredet (men afviklet), R2 om ~10 dage
    roundDeadlines[r] = isoDate(dl);
  }

  return {
    id: "lg-demo", name: "Herre 2. division – Øst", status: "started",
    teams, players, matches, config, currentRound: 2, roundDeadlines, teamNameDeadline: null,
  };
}

// Beholder med (en eller flere) ligaer + hvilken der er aktiv
function seedContainer() {
  const lg = seedState();
  const clubs = seedClubs();
  const open = seedOpenLeague();
  const freeAgents = [
    { name: "Mette Holm", email: "mette.holm@example.dk", rating: 3.5 },
    { name: "Jonas Vinter", email: "jonas.vinter@example.dk", rating: 2.5 },
    { name: "Sara Lund", email: "sara.lund@example.dk", rating: 4.0 },
    { name: "Emil Krog", email: "emil.krog@example.dk", rating: 3.0 },
    { name: "Camilla Bt", email: "camilla.bt@example.dk", rating: 4.5 },
  ].map((f, i) => { const pid = `fa-${i + 1}`; return { id: pid, personId: `pp-${pid}`, name: f.name, email: f.email, password: null, teamId: null, availability: [], blocked: [], rating: f.rating, invited: false, token: makeToken() }; });
  return { leagues: [lg, open], clubs, players: freeAgents, friendlies: [], joinRequests: [], leagueAdmins: [], captainOffers: [], activeLeagueId: lg.id };
}

// Genbrugeligt bibliotek af spillesteder (ikke bundet til et hold)
function seedVenues() {
  return [
    { id: "v-kbh", name: "Padelklub København", address: "Sydhavnsgade 18", postalCode: "2450", city: "København" },
    { id: "v-nor", name: "Nørrebro Padel", address: "Heimdalsgade 35", postalCode: "2200", city: "København" },
    { id: "v-vej", name: "Vejle Padel Center", address: "Boulevarden 40", postalCode: "7100", city: "Vejle" },
    { id: "v-aar", name: "Aarhus Padelhal", address: "Åhavevej 5", postalCode: "8260", city: "Viby J" },
  ];
}

// Nogle enkle tilgængeligheder til demo-klubber (hverdagsaftener)
const evenings = () => {
  const out = [];
  ["Man", "Tir", "Ons", "Tor"].forEach((d) => ["18:00", "20:00"].forEach((b) => out.push(`${d}-${b}`)));
  ["Lør", "Søn"].forEach((d) => ["10:00", "12:00"].forEach((b) => out.push(`${d}-${b}`)));
  return out;
};
function makeClubPlayer(clubId, i, name, avail) {
  const id = `${clubId}-p${i}`;
  return { id, personId: `pp-${id}`, name, email: emailFor(name), teamId: clubId, availability: avail || [], blocked: [], invited: false, token: makeToken(), rating: 3.5 };
}
function seedClub(id, teamName, code, people) {
  const ps = people.map((pl, i) => makeClubPlayer(id, i + 1, pl.name, pl.avail));
  return { id, name: teamName, code, captainId: ps[0].id, viceCaptainId: null, playerIds: ps.map((p) => p.id), venues: [], matches: [], players: ps };
}
// Selvstændige holdkaptajner/klubber – findes uden at være tilmeldt en liga
function seedClubs() {
  return [
    seedClub("club-1", "Rackethuset", "1234", [
      { name: "Sofus Dahl", avail: evenings() },
      { name: "Maja Toft", avail: evenings() },
    ]),
    seedClub("club-2", "Padelvennerne Vest", "5678", [
      { name: "Karin Lund", avail: evenings() },
    ]),
  ];
}
// En liga der er åben for tilmelding (endnu uden hold)
function seedOpenLeague() {
  const dl = new Date(); dl.setDate(dl.getDate() + 14);
  return {
    id: "lg-open", name: "Forårsserie 2027", status: "open",
    description: "Kom med i Forårsserien 2027 – ligaen for alle, der elsker padel og godt selskab! Fleksible kamptidspunkter I selv aftaler, en spændende rangliste hele foråret igennem, og pokal samt fælles afslutningsfest til sidst. Meld jeres hold til inden fristen og vær med fra første serve.",
    teams: [], players: [], matches: [], config: { ...DEFAULT_CONFIG },
    currentRound: 1, roundDeadlines: {}, teamNameDeadline: null, registrationDeadline: isoDate(dl),
  };
}

// Opret en ny liga i kladde-tilstand. Hold tilmelder sig senere, når ligaen åbnes.
function createLeague(name, doubleRound) {
  const id = "lg-" + Math.random().toString(36).slice(2, 8);
  const config = { ...DEFAULT_CONFIG, doubleRound: !!doubleRound };
  return {
    id, name, status: "draft", teams: [], players: [], matches: [], config,
    currentRound: 1, roundDeadlines: {}, teamNameDeadline: null, registrationDeadline: null,
  };
}

// Byg/genskab kampprogrammet ud fra ligaens nuværende hold (kaldes efter tilmeldinger)
function rebuildMatches(lg) {
  return buildMatchesFromRounds(generateRounds(lg.teams.map((t) => t.id), lg.config.doubleRound));
}

/* ============================================================
   Vedvarende lagring (delt mellem alle brugere af værktøjet)
   ============================================================ */

const STORE_KEY = "padel-league-state";

// Sikrer at ALLE hold er klub-baserede: konverterer selvstændige liga-hold til klubber
function ensureAllClubs(container) {
  const clubs = [...(container.clubs || [])];
  const usedCodes = new Set(clubs.map((c) => String(c.code)));
  const genCode = () => { let code; do { code = String(1000 + Math.floor(Math.random() * 9000)); } while (usedCodes.has(code)); usedCodes.add(code); return code; };
  const leagues = (container.leagues || []).map((lg) => {
    const teams = (lg.teams || []).map((t) => {
      if (t.clubId) return t; // allerede klub-baseret
      const clubId = "club-" + Math.random().toString(36).slice(2, 7);
      const teamPlayers = (lg.players || []).filter((p) => t.playerIds.includes(p.id));
      const idMap = {};
      const clubPlayers = teamPlayers.map((p, i) => { const npid = `${clubId}-p${i + 1}`; idMap[p.id] = npid; return { ...p, id: npid, teamId: clubId }; });
      const club = {
        id: clubId, name: t.name, code: t.code || genCode(),
        captainId: idMap[t.captainId] || (clubPlayers[0] && clubPlayers[0].id) || null,
        viceCaptainId: t.viceCaptainId ? (idMap[t.viceCaptainId] || null) : null,
        playerIds: clubPlayers.map((p) => p.id), venues: t.venues || [], matches: [], players: clubPlayers,
      };
      clubs.push(club);
      return { ...t, clubId };
    });
    return { ...lg, teams };
  });
  return { ...container, clubs, leagues };
}

async function loadState() {
  try {
    if (typeof window !== "undefined" && window.storage) {
      const res = await window.storage.get(STORE_KEY, true);
      if (res && res.value) {
        const parsed = JSON.parse(res.value);
        if (parsed && parsed.leagues) {
          const clubs = (parsed.clubs || []).map((c) => ({ viceCaptainId: null, matches: [], venues: [], ...c }));
          const leagues = parsed.leagues.map((lg) => {
            let l = lg;
            if (l.archived) l = { ...l, status: "archived", prevStatus: l.status };
            const { archived, ...rest } = l;
            const withCodes = { ...rest, teams: (rest.teams || []).map((t) => (!t.clubId && !t.code) ? { ...t, code: String(1000 + Math.floor(Math.random() * 9000)) } : t) };
            return normalizeLeagueStatus(withCodes);
          });
          const built = { clubs: [], venues: [], friendlies: [], invitations: [], players: [], joinRequests: [], leagueAdmins: [], captainOffers: [], ...parsed, clubs, leagues };
          return ensureAllClubs(built); // kun klub-baserede hold
        }
        if (parsed && parsed.teams) {
          // Migrér gammel enkelt-liga til beholder
          const lg = { id: "lg-demo", name: "Herre 2. division – Øst", status: "started", ...parsed };
          return { leagues: [lg], clubs: [], venues: [], activeLeagueId: lg.id };
        }
      }
    }
  } catch (e) { /* nøgle findes ikke endnu */ }
  return null;
}

async function saveState(state) {
  try {
    if (typeof window !== "undefined" && window.storage) {
      await window.storage.set(STORE_KEY, JSON.stringify(state), true);
    }
  } catch (e) { console.error("Kunne ikke gemme:", e); }
}

/* ============================================================
   Små hjælpere til visning
   ============================================================ */

const fmtDate = (iso) =>
  iso ? new Date(iso + "T00:00:00").toLocaleDateString("da-DK", {
    weekday: "short", day: "numeric", month: "short",
  }) : "";

export const shortName = (full) => {
  const s = String(full || "").trim();
  if (!s) return "";
  const parts = s.split(/\s+/);
  if (parts.length === 1) return parts[0];
  const last = parts[parts.length - 1];
  return `${parts[0]} ${last.charAt(0).toUpperCase()}.`;
};
const teamName = (state, id) => state.teams.find((t) => t.id === id)?.name || "?";
const timeAgo = (ts) => {
  if (!ts) return "";
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "et øjeblik siden";
  const m = Math.floor(s / 60); if (m < 60) return m === 1 ? "et minut siden" : `${m} minutter siden`;
  const h = Math.floor(m / 60); if (h < 24) return h === 1 ? "en time siden" : `${h} timer siden`;
  const d = Math.floor(h / 24); if (d < 7) return d === 1 ? "en dag siden" : `${d} dage siden`;
  const w = Math.floor(d / 7); return w === 1 ? "en uge siden" : `${w} uger siden`;
};
const playerName = (state, id) => shortName(state.players.find((p) => p.id === id)?.name) || "?";

function Pill({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-600",
    blue: "bg-indigo-100 text-indigo-800",
    lime: "bg-lime-100 text-lime-800",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-rose-100 text-rose-700",
  };
  return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

function Section({ title, icon: Icon, children, right, onTitleClick }) {
  return (
    <div className="bg-slate-100 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-100">
        {onTitleClick ? (
          <button onClick={onTitleClick} className="flex items-center gap-2 text-slate-800 text-left hover:text-indigo-800 min-w-0">
            {Icon && <Icon size={18} className="text-indigo-700 shrink-0" />}
            <h2 className="font-semibold truncate">{title}</h2>
          </button>
        ) : (
          <div className="flex items-center gap-2 text-slate-800 min-w-0">
            {Icon && <Icon size={18} className="text-indigo-700 shrink-0" />}
            <h2 className="font-semibold truncate">{title}</h2>
          </div>
        )}
        {right}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

/* ============================================================
   App
   ============================================================ */

function EventDetailModal({ container, clubId, eventId, myPersonId, onRespond, onCancel, onReactivate, onDelete, onUpdate, onReportResult, onClose }) {
  const club = (container.clubs || []).find((c) => c.id === clubId);
  const ev = club && (club.events || []).find((e) => e.id === eventId);
  const [cancelMode, setCancelMode] = useState(false);
  const [reactMode, setReactMode] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [edit, setEdit] = useState(null);
  const [pMenu, setPMenu] = useState(null);
  const [reminderSent, setReminderSent] = useState(null);
  const [reminderMode, setReminderMode] = useState(false);
  const [reminderText, setReminderText] = useState("");
  const [editEventResult, setEditEventResult] = useState(false);
  const [declineMode, setDeclineMode] = useState(false);
  const [declineNote, setDeclineNote] = useState("");
  const [msg, setMsg] = useState("");
  const [openList, setOpenList] = useState(null);
  const [inviteMode, setInviteMode] = useState(false);
  const [inviteSel, setInviteSel] = useState([]);
  if (!club || !ev) return null;
  const nameOf = (pid) => shortName((club.players.find((p) => p.personId === pid) || {}).name) || "Spiller";
  const levelOf = (pid) => { const pl = club.players.find((p) => p.personId === pid); return pl && typeof pl.rating === "number" ? pl.rating.toFixed(1) : null; };
  const notes = ev.responseNotes || {};
  const startEdit = () => { setEdit({ title: ev.title || "", description: ev.description || "", date: ev.date || "", start: ev.start || "", end: ev.end || "", venue: ev.venue || "", maxPlayers: ev.maxPlayers || "", visibility: ev.visibility || "invited", allowComments: ev.allowComments !== false }); setEditMode(true); setCancelMode(false); setReactMode(false); setConfirmDel(false); };
  const saveEdit = () => {
    if (!edit.title.trim()) return;
    onUpdate(clubId, eventId, { title: edit.title.trim(), description: edit.description.trim(), date: edit.date, start: edit.start, end: edit.end, venue: edit.venue.trim(), maxPlayers: edit.maxPlayers ? Number(edit.maxPlayers) : null, visibility: edit.visibility, allowComments: edit.allowComments });
    setEditMode(false);
  };
  const setResp = (pid, answer) => {
    const responses = { ...(ev.responses || {}) };
    if (answer) responses[pid] = answer; else delete responses[pid];
    const activity = [...(ev.activity || []), { id: "a" + Date.now() + Math.round(Math.random() * 1e5), actor: myPersonId, actorName: nameOf(myPersonId), target: pid, targetName: nameOf(pid), action: answer ? "set-" + answer : "set-reset", at: Date.now() }];
    onUpdate(clubId, eventId, { responses, activity });
    setPMenu(null);
  };
  const removePlayer = (pid) => {
    const responses = { ...(ev.responses || {}) }; delete responses[pid];
    const responseNotes = { ...(ev.responseNotes || {}) }; delete responseNotes[pid];
    const activity = [...(ev.activity || []), { id: "a" + Date.now() + Math.round(Math.random() * 1e5), actor: myPersonId, actorName: nameOf(myPersonId), target: pid, targetName: nameOf(pid), action: "removed", at: Date.now() }];
    onUpdate(clubId, eventId, { responses, responseNotes, invited: (ev.invited || []).filter((x) => x !== pid), activity });
    setPMenu(null);
  };
  const audience = Array.from(new Set([ev.createdBy, ...(ev.visibility === "all" ? club.players.map((p) => p.personId) : (ev.invited || []))].filter(Boolean)));
  const yes = audience.filter((pid) => (ev.responses || {})[pid] === "yes");
  const no = audience.filter((pid) => (ev.responses || {})[pid] === "no");
  const pending = audience.filter((pid) => !((ev.responses || {})[pid]));
  const myResp = (ev.responses || {})[myPersonId];
  const iAmCreator = ev.createdBy === myPersonId;
  const iAmInvited = audience.includes(myPersonId) || iAmCreator;
  const cancelled = ev.status === "cancelled";
  const full = ev.maxPlayers && yes.length >= ev.maxPlayers;
  const NameList = ({ id, ids }) => openList === id && (
    <div className="mt-1 space-y-0.5">
      {ids.length === 0 ? <div className="text-xs text-slate-400">ingen</div> : ids.map((pid) => (
        <div key={pid} className="flex items-center justify-between gap-2 text-xs text-slate-600 py-0.5">
          <span>{nameOf(pid)}{levelOf(pid) ? <span className="text-slate-400"> · niv. {levelOf(pid)}</span> : ""}{pid === ev.createdBy ? " (arrangør)" : ""}{id === "no" && notes[pid] ? <span className="text-slate-400"> – “{notes[pid]}”</span> : ""}</span>
          {iAmCreator && pid !== myPersonId && !cancelled && (
            <div className="relative">
              <button onClick={() => setPMenu(pMenu === id + pid ? null : id + pid)} className="text-slate-400 hover:text-slate-700 px-1.5 rounded hover:bg-slate-200 font-bold leading-none" title="Skift svar">⋯</button>
              {pMenu === id + pid && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setPMenu(null)} />
                  <div className="absolute right-0 mt-1 z-30 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden" style={{ width: 160 }}>
                    <button onClick={() => setResp(pid, "yes")} className="w-full text-left px-3 py-2 text-sm hover:bg-lime-50 flex items-center gap-2"><CheckCircle2 size={14} className="text-lime-600" /> Kan spille</button>
                    <button onClick={() => setResp(pid, "no")} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><X size={14} className="text-slate-500" /> Kan ikke</button>
                    <button onClick={() => setResp(pid, null)} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><RefreshCw size={14} className="text-slate-500" /> Nulstil svar</button>
                    <button onClick={() => removePlayer(pid)} className="w-full text-left px-3 py-2 text-sm hover:bg-rose-50 text-rose-700 flex items-center gap-2 border-t border-slate-100"><X size={14} /> Fjern fra kampen</button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start sm:items-center justify-center p-3 overflow-auto" onClick={onClose}>
      <div className={`bg-white rounded-2xl shadow-xl w-full max-w-lg my-6 ${cancelled ? "opacity-90" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <div className="min-w-0">
            <h2 className="font-semibold text-indigo-900 truncate">{ev.title || "Kamp"}</h2>
            <div className="text-xs text-slate-500">{club.name}</div>
          </div>
          <div className="flex items-center gap-2">
            {cancelled ? <Pill tone="red">Aflyst</Pill> : <Pill tone="lime">Aktiv</Pill>}
            {iAmCreator && (
              <div className="relative">
                <button onClick={() => setMenuOpen((o) => !o)} className="text-slate-400 hover:text-slate-700 rounded-lg px-1.5 hover:bg-slate-100 font-bold leading-none" title="Administrér kampen">⋯</button>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 mt-1 z-30 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden" style={{ width: 190 }}>
                      {!cancelled && <button onClick={() => { setMenuOpen(false); setInviteMode(true); setInviteSel([]); setCancelMode(false); setReactMode(false); setConfirmDel(false); setEditMode(false); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-indigo-50 text-indigo-700 flex items-center gap-2"><Users size={14} /> Invitér flere</button>}
                      {!cancelled && <button onClick={() => { setMenuOpen(false); startEdit(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 text-slate-700 flex items-center gap-2 border-t border-slate-100"><Settings size={14} /> Rediger kamp</button>}
                      {!cancelled
                        ? <button onClick={() => { setMenuOpen(false); setCancelMode(true); setReactMode(false); setConfirmDel(false); setEditMode(false); setMsg(""); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-amber-50 text-amber-700 flex items-center gap-2 border-t border-slate-100"><AlertTriangle size={14} /> Aflys kamp</button>
                        : <button onClick={() => { setMenuOpen(false); setReactMode(true); setCancelMode(false); setConfirmDel(false); setEditMode(false); setMsg(""); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-lime-50 text-lime-700 flex items-center gap-2"><RefreshCw size={14} /> Genaktivér kamp</button>}
                      <button onClick={() => { setMenuOpen(false); setConfirmDel(true); setCancelMode(false); setReactMode(false); setEditMode(false); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-rose-50 text-rose-700 flex items-center gap-2 border-t border-slate-100"><X size={14} /> Slet kamp</button>
                    </div>
                  </>
                )}
              </div>
            )}
            <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
          </div>
        </div>
        <div className="p-5 space-y-3">
          {cancelled && ev.cancelMessage && <div className="bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 text-sm text-rose-800">Aflyst: {ev.cancelMessage}</div>}
          {!cancelled && ev.reactivateMessage && <div className="bg-lime-50 border border-lime-200 rounded-lg px-3 py-2 text-sm text-lime-800">Genaktiveret: {ev.reactivateMessage}</div>}
          <div className="text-sm text-slate-700 space-y-1">
            <div><span className="text-slate-500">Tidspunkt: </span><b className="capitalize">{ev.date ? fmtDate(ev.date) : "ikke sat"}{ev.start ? ` · kl. ${ev.start}${ev.end ? "–" + ev.end : ""}` : ""}</b></div>
            {ev.venue && <div><span className="text-slate-500">Spillested: </span>{ev.venue}</div>}
            {ev.maxPlayers && <div><span className="text-slate-500">{ev.matchKind === "friendly" ? "Maks deltagere pr. hold: " : "Maks deltagere: "}</span>{ev.maxPlayers}{full ? " (fyldt)" : ""}</div>}
            <div><span className="text-slate-500">Synlighed: </span>{ev.visibility === "all" ? "Alle på holdet" : "Kun inviterede"}</div>
            <div><span className="text-slate-500">Oprettet af: </span>{ev.createdByName || "spiller"}</div>
            {ev.matchKind && <div><span className="text-slate-500">Type: </span>{ev.matchKind === "friendly" ? `Holdkamp${ev.opponentName ? ` mod ${ev.opponentName}` : ""}` : "Intern kamp"}</div>}
          </div>
          {ev.description && <div className="text-sm text-slate-600 whitespace-pre-wrap">{ev.description}</div>}
          {ev.image && <img src={ev.image} alt="" className="max-h-52 rounded-lg border border-slate-200" />}

          <div className="flex flex-wrap gap-1.5 pt-1">
            <button onClick={() => setOpenList(openList === "yes" ? null : "yes")}><Pill tone="lime">{yes.length} tilmeldt</Pill></button>
            <button onClick={() => setOpenList(openList === "no" ? null : "no")}><Pill tone="slate">{no.length} afslået</Pill></button>
            <button onClick={() => setOpenList(openList === "pending" ? null : "pending")}><Pill tone="amber">{pending.length} mangler svar</Pill></button>
          </div>
          <NameList id="yes" ids={yes} /><NameList id="no" ids={no} /><NameList id="pending" ids={pending} />
          {(() => {
            const invitedCount = (ev.invited || []).length;
            const need = ev.maxPlayers || 0;
            const teamReady = !cancelled && yes.length > 0 && (need ? yes.length >= need : pending.length === 0);
            const isHoldkamp = ev.matchKind === "friendly" && !!ev.opponentName;
            const played = !!(ev.result && ev.result.sets && ev.result.sets.length);
            const steps = [
              { label: "Kamp oprettet", done: true },
              { label: "Spillere indkaldt", done: invitedCount > 0, hint: invitedCount ? `${yes.length}${need ? ` af ${need}` : ""} tilmeldt${pending.length ? ` · ${pending.length} mangler svar` : ""}${no.length ? ` · ${no.length} afbud` : ""}` : "Ingen spillere inviteret endnu" },
              { label: cancelled ? "Aflyst" : (isHoldkamp ? "Holdet er klar" : "Klar til kamp"), done: teamReady, hint: (!cancelled && !teamReady) ? (need ? `Mangler ${Math.max(0, need - yes.length)} spiller(e)` : (pending.length ? `${pending.length} mangler at svare` : null)) : null },
              ...(isHoldkamp ? [{ label: ev.opponentInvited ? `Invitation sendt til ${ev.opponentName}` : `Invitér modstander (${ev.opponentName})`, done: !!ev.opponentInvited, hint: (teamReady && !ev.opponentInvited) ? "Send invitation til modstanderen" : null }] : []),
              { label: "Kampen er spillet", done: played },
            ];
            return (
              <div className="border-t border-slate-100 pt-3">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Status</div>
                <FlowTimeline steps={steps} />
              </div>
            );
          })()}
          {onReportResult && iAmCreator && !cancelled && (
            <div className="border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Opsæt kampe{ev.matchKind === "friendly" && ev.opponentName ? ` mod ${ev.opponentName}` : ""}</div>
              {editEventResult ? (
                <ResultEditor homeLabel={(container.clubs.find((c) => c.id === clubId) || {}).name || "Os"} awayLabel={ev.opponentName || "Modstander"} initial={(ev.result && ev.result.sets) || []}
                  onSave={(sets) => { onReportResult(clubId, eventId, sets); setEditEventResult(false); }} onCancel={() => setEditEventResult(false)} />
              ) : ev.result && ev.result.sets ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm text-slate-700">Resultat: <b>{ev.result.sets.map((s) => `${s[0]}-${s[1]}`).join("  ")}</b></div>
                  <button onClick={() => setEditEventResult(true)} className="text-indigo-700 text-sm font-medium hover:underline">Ret</button>
                </div>
              ) : (
                <button onClick={() => setEditEventResult(true)} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700 flex items-center gap-1.5"><CheckCircle2 size={14} /> Indtast resultat</button>
              )}
            </div>
          )}
          {iAmCreator && !cancelled && pending.length > 0 && (
            <div>
              {!reminderMode ? (
                <button onClick={() => { setReminderText(`Hej! Du mangler stadig at svare på "${ev.title || "kampen"}"${ev.date ? ` (${fmtDate(ev.date)}${ev.start ? ` kl. ${ev.start}` : ""})` : ""}. Meld venligst til eller fra, så vi ved, om du kan spille. Tak!`); setReminderMode(true); }} className="border border-indigo-300 text-indigo-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-50 flex items-center gap-1.5">
                  <Bell size={14} /> {ev.reminderAt ? "Send påmindelse igen" : "Send påmindelse"} til {pending.length} der mangler svar
                </button>
              ) : (
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
                  <div className="text-sm font-medium text-indigo-900 mb-1.5">Påmindelse til {pending.length} spiller(e), der mangler at svare</div>
                  <p className="text-xs text-slate-500 mb-2">Brug standardteksten, eller skriv din egen.</p>
                  <textarea value={reminderText} onChange={(e) => setReminderText(e.target.value)} rows={3} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full bg-white" />
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => { onUpdate(clubId, eventId, { reminderAt: Date.now(), reminderCount: (ev.reminderCount || 0) + 1, reminderMessage: reminderText.trim() }); setReminderSent(pending.length); setReminderMode(false); }} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800 flex items-center gap-1.5"><Bell size={14} /> Afsend påmindelse</button>
                    <button onClick={() => setReminderMode(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortryd</button>
                  </div>
                </div>
              )}
              {ev.reminderAt && !reminderMode && <p className="text-xs text-slate-500 mt-1">Seneste påmindelse sendt {(() => { const d = new Date(ev.reminderAt); const pad = (n) => String(n).padStart(2, "0"); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} kl. ${pad(d.getHours())}:${pad(d.getMinutes())}`; })()}{ev.reminderCount > 1 ? ` · sendt ${ev.reminderCount} gange` : ""}.</p>}
              {ev.reminderMessage && !reminderMode && <p className="text-xs text-slate-400 mt-0.5 italic">“{ev.reminderMessage}”</p>}
            </div>
          )}

          {iAmInvited && !cancelled && (
            <div className="border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Kan du spille?</div>
              {!declineMode ? (
                <div className="flex items-center gap-2">
                  <button onClick={() => onRespond(clubId, eventId, "yes")} disabled={full && myResp !== "yes"} className={`text-sm font-medium px-4 py-2 rounded-lg ${myResp === "yes" ? "bg-lime-600 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"} ${full && myResp !== "yes" ? "opacity-40" : ""}`}>Jeg deltager</button>
                  <button onClick={() => { setDeclineMode(true); setDeclineNote(notes[myPersonId] || ""); }} className={`text-sm font-medium px-4 py-2 rounded-lg ${myResp === "no" ? "bg-slate-700 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"}`}>Jeg kan ikke</button>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-lg p-2.5 bg-slate-50">
                  <p className="text-xs text-slate-600 mb-1.5">Vil du tilføje en bemærkning til dit afbud? (vises under afslået)</p>
                  <textarea value={declineNote} onChange={(e) => setDeclineNote(e.target.value)} rows={2} placeholder="Bemærkning (valgfri)" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full mb-2" />
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => { onRespond(clubId, eventId, "no", declineNote); setDeclineMode(false); }} disabled={!declineNote.trim()} className="bg-slate-700 disabled:opacity-40 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-800">Afslå med bemærkning</button>
                    <button onClick={() => { onRespond(clubId, eventId, "no"); setDeclineMode(false); }} className="border border-slate-300 text-slate-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-slate-50">Afslå uden bemærkning</button>
                    <button onClick={() => setDeclineMode(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortryd</button>
                  </div>
                </div>
              )}
              {full && myResp !== "yes" && !declineMode && <p className="text-xs text-amber-600 mt-1">Kampen er fyldt.</p>}
              {myResp === "no" && notes[myPersonId] && !declineMode && <p className="text-xs text-slate-500 mt-1.5">Din bemærkning: “{notes[myPersonId]}”</p>}
            </div>
          )}

          {iAmCreator && (cancelMode || reactMode || confirmDel || editMode || inviteMode) && (
            <div className="border-t border-slate-100 pt-3 space-y-2">
              {inviteMode && (() => {
                const candidates = (club.players || []).filter((p) => !audience.includes(p.personId));
                const toggle = (pid) => setInviteSel((s) => s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]);
                const doInvite = () => {
                  if (!inviteSel.length) return;
                  const activity = [...(ev.activity || []), { type: "invited", by: myPersonId, count: inviteSel.length, at: Date.now() }];
                  onUpdate(clubId, eventId, { invited: Array.from(new Set([...(ev.invited || []), ...inviteSel])), activity });
                  setInviteMode(false); setInviteSel([]);
                };
                return (
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 space-y-2">
                    <div className="text-xs font-semibold text-indigo-800 uppercase tracking-wide">Invitér flere spillere</div>
                    {candidates.length === 0 ? (
                      <p className="text-sm text-slate-600">Alle klubbens spillere er allerede inviteret.</p>
                    ) : (
                      <div className="max-h-52 overflow-y-auto space-y-1">
                        {candidates.map((p) => (
                          <label key={p.personId} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white cursor-pointer">
                            <input type="checkbox" checked={inviteSel.includes(p.personId)} onChange={() => toggle(p.personId)} />
                            <span className="text-sm text-slate-700 flex-1">{shortName(p.name)}</span>
                            {typeof p.rating === "number" && <span className="text-xs text-slate-400">{p.rating.toFixed(1)}</span>}
                          </label>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 pt-1">
                      <button onClick={doInvite} disabled={!inviteSel.length} className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800">Invitér {inviteSel.length || ""}</button>
                      <button onClick={() => { setInviteMode(false); setInviteSel([]); }} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
                    </div>
                  </div>
                );
              })()}
              {editMode && edit && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Rediger kamp</div>
                  <div><label className="text-xs text-slate-500 block mb-1">Titel</label><input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" /></div>
                  <div><label className="text-xs text-slate-500 block mb-1">Beskrivelse</label><textarea value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} rows={2} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" /></div>
                  <div className="grid grid-cols-3 gap-2">
                    <div><label className="text-xs text-slate-500 block mb-1">Dato</label><input type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} className="border border-slate-300 rounded-lg px-2 py-2 text-sm w-full" /></div>
                    <div><label className="text-xs text-slate-500 block mb-1">Start</label><select value={edit.start} onChange={(e) => setEdit({ ...edit, start: e.target.value })} className="border border-slate-300 rounded-lg px-2 py-2 text-sm w-full"><option value="">–</option>{HALF_HOUR_TIMES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
                    <div><label className="text-xs text-slate-500 block mb-1">Slut</label><select value={edit.end} onChange={(e) => setEdit({ ...edit, end: e.target.value })} className="border border-slate-300 rounded-lg px-2 py-2 text-sm w-full"><option value="">–</option>{HALF_HOUR_TIMES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div><label className="text-xs text-slate-500 block mb-1">Spillested</label><input value={edit.venue} onChange={(e) => setEdit({ ...edit, venue: e.target.value })} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" /></div>
                    <div><label className="text-xs text-slate-500 block mb-1">{ev.matchKind === "friendly" ? "Maks pr. hold" : "Maks deltagere"}</label><input type="number" min="1" value={edit.maxPlayers} onChange={(e) => setEdit({ ...edit, maxPlayers: e.target.value })} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" /></div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 block mb-1">Synlighed</label>
                    <div className="flex gap-3 text-sm">
                      <label className="flex items-center gap-1.5 cursor-pointer"><input type="radio" checked={edit.visibility === "invited"} onChange={() => setEdit({ ...edit, visibility: "invited" })} /> Kun inviterede</label>
                      <label className="flex items-center gap-1.5 cursor-pointer"><input type="radio" checked={edit.visibility === "all"} onChange={() => setEdit({ ...edit, visibility: "all" })} /> Alle på holdet</label>
                    </div>
                  </div>
                  <label className="flex items-center gap-1.5 text-sm text-slate-700 cursor-pointer"><input type="checkbox" checked={edit.allowComments} onChange={(e) => setEdit({ ...edit, allowComments: e.target.checked })} /> Tillad kommentarer</label>
                  <div className="flex gap-2 pt-1">
                    <button onClick={saveEdit} disabled={!edit.title.trim()} className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800">Gem ændringer</button>
                    <button onClick={() => setEditMode(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortryd</button>
                  </div>
                </div>
              )}
              {cancelMode && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-xs text-amber-800 mb-2">Skriv evt. en besked til deltagerne om aflysningen.</p>
                  <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={2} placeholder="Besked (valgfri)" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full mb-2" />
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => { onCancel(clubId, eventId, msg); setCancelMode(false); }} className="bg-amber-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-700">Aflys og giv deltagerne besked</button>
                    <button onClick={() => setCancelMode(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortryd</button>
                  </div>
                </div>
              )}
              {reactMode && (
                <div className="bg-lime-50 border border-lime-200 rounded-lg p-3">
                  <p className="text-xs text-lime-800 mb-2">Skriv evt. en besked til deltagerne om genaktiveringen.</p>
                  <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={2} placeholder="Besked (valgfri)" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full mb-2" />
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => { onReactivate(clubId, eventId, msg); setReactMode(false); }} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Genaktivér og giv besked</button>
                    <button onClick={() => setReactMode(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortryd</button>
                  </div>
                </div>
              )}
              {confirmDel && (
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3">
                  <p className="text-sm text-rose-800 mb-2">Slet kampen helt? Den fjernes fra listen, og ingen får besked. Kan ikke fortrydes.</p>
                  <div className="flex gap-2">
                    <button onClick={() => { onDelete(clubId, eventId); onClose(); }} className="bg-rose-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-700">Ja, slet kampen</button>
                    <button onClick={() => setConfirmDel(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center justify-end px-5 py-3.5 border-t border-slate-100">
          <button onClick={onClose} className="text-slate-500 text-sm px-4 py-2 rounded-lg hover:bg-slate-100">Luk</button>
        </div>
      </div>
    </div>
  );
}

// Genbrugelig resultat-indtaster (sæt-scores) til kampkortet.
function ResultEditor({ homeLabel, awayLabel, initial, onSave, onCancel }) {
  const [sets, setSets] = useState(() => { const s = (initial || []).map((x) => [String(x[0]), String(x[1])]); while (s.length < 3) s.push(["", ""]); return s; });
  const setVal = (i, j, v) => setSets((cur) => cur.map((row, ri) => ri === i ? (j === 0 ? [v, row[1]] : [row[0], v]) : row));
  const save = () => {
    const clean = sets.map(([h, a]) => [parseInt(h, 10), parseInt(a, 10)]).filter(([h, a]) => Number.isFinite(h) && Number.isFinite(a));
    if (clean.length < 1) { alert("Indtast mindst ét sæt."); return; }
    onSave(clean);
  };
  return (
    <div>
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
        <span style={{ width: 64 }} className="font-medium text-slate-700 truncate">{homeLabel}</span>
        <span style={{ width: 12 }} />
        <span style={{ width: 64 }} className="font-medium text-slate-700 truncate">{awayLabel}</span>
      </div>
      {sets.map((row, i) => (
        <div key={i} className="flex items-center gap-2 mb-1.5">
          <input type="number" value={row[0]} onChange={(e) => setVal(i, 0, e.target.value)} className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm text-center" style={{ width: 64 }} />
          <span className="text-slate-400" style={{ width: 12, textAlign: "center" }}>–</span>
          <input type="number" value={row[1]} onChange={(e) => setVal(i, 1, e.target.value)} className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm text-center" style={{ width: 64 }} />
          <span className="text-xs text-slate-400">sæt {i + 1}</span>
        </div>
      ))}
      <button onClick={() => setSets((s) => [...s, ["", ""]])} className="text-xs text-indigo-700 font-medium hover:underline">+ Tilføj sæt</button>
      <div className="flex gap-2 mt-2">
        <button onClick={save} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800">Gem resultat</button>
        {onCancel && <button onClick={onCancel} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>}
      </div>
    </div>
  );
}

// Forespørgselsflow-tidslinje: viser hvor langt kampen er i sit forløb.
function FlowTimeline({ steps }) {
  const curIdx = steps.findIndex((s) => !s.done);
  return (
    <ol className="relative" style={{ paddingLeft: 4 }}>
      <div style={{ position: "absolute", left: 11, top: 10, bottom: 10, width: 2, background: "#e2e8f0" }} />
      {steps.map((s, i) => {
        const current = i === curIdx;
        const color = s.done ? "#16a34a" : current ? "#84cc16" : "#94a3b8";
        return (
          <li key={i} className="relative flex items-start gap-3" style={{ paddingBottom: i === steps.length - 1 ? 0 : 12 }}>
            <span className="shrink-0 grid place-items-center" style={{ width: 22, height: 22, borderRadius: 99, background: s.done ? color : "#fff", border: `2px solid ${color}`, zIndex: 1, marginTop: 1 }}>
              {s.done ? <CheckCircle2 size={13} className="text-white" /> : current ? <Clock size={11} style={{ color }} /> : <span style={{ width: 7, height: 7, borderRadius: 99, background: color }} />}
            </span>
            <div className="flex-1 min-w-0" style={{ paddingTop: 1 }}>
              <div className="text-sm font-medium" style={{ color: s.done ? "#334155" : current ? "#1e3a8a" : "#64748b" }}>{s.label}</div>
              {s.hint && <div className="text-xs" style={{ color }}>{s.hint}</div>}
              {s.action && <div className="mt-2">{s.action}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function MatchDetailModal({ container, leagueId, matchId, myPersonId, onRespondCall, onReportResult, onPropose, onSendAway, onAwayAccept, onAwayDecline, onAwayGather, onReplan, onCancelCall, onSetCallResponse, onRemoveCallPlayer, onAddComment, onDeleteComment, onReactComment, onAddCallPlayers, onGoToLeagueMatch, onClose }) {
  const [editResult, setEditResult] = useState(false);
  const [openList, setOpenList] = useState(null);
  const [pMenu, setPMenu] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmCancelCall, setConfirmCancelCall] = useState(false);
  const [awayDeclineMode, setAwayDeclineMode] = useState(false);
  const [awayDeclineNote, setAwayDeclineNote] = useState("");
  const [planning, setPlanning] = useState(false);
  const [pDate, setPDate] = useState("");
  const [pBlock, setPBlock] = useState("18:00");
  const [pVenue, setPVenue] = useState("");
  const [commentDraft, setCommentDraft] = useState("");
  const [commentImg, setCommentImg] = useState(null);
  const [inviteMode, setInviteMode] = useState(false);
  const [inviteSel, setInviteSel] = useState([]);
  const lg = (container.leagues || []).find((l) => l.id === leagueId);
  const m = lg && lg.matches.find((x) => x.id === matchId);
  if (!lg || !m) return null;
  const myP = lg.players.find((p) => p.personId === myPersonId);
  const myTeamId = myP && myP.teamId;
  const myTeamCall = (m.call && m.call.team === myTeamId) ? m.call : (m.awayCall && m.awayCall.team === myTeamId) ? m.awayCall : null;
  const signup = callSignup(lg, container.clubs, myTeamCall);
  const home = m.home === myTeamId;
  const homeTeam = lg.teams.find((t) => t.id === m.home);
  const isHomeScheduler = !!homeTeam && !!myP && (homeTeam.captainId === myP.id || (homeTeam.viceCaptainIds || (homeTeam.viceCaptainId ? [homeTeam.viceCaptainId] : [])).includes(myP.id));
  const awayTeam = lg.teams.find((t) => t.id === m.away);
  const isAwayScheduler = !!awayTeam && !!myP && (awayTeam.captainId === myP.id || (awayTeam.viceCaptainIds || (awayTeam.viceCaptainId ? [awayTeam.viceCaptainId] : [])).includes(myP.id));
  const isArchived = m.status === "played" && !!m.date && m.date < isoDate(new Date());
  const _callM = m.call;
  const _spotsM = _callM ? (_callM.spots || 0) : 0;
  const _yesM = callSignup(lg, container.clubs, m.call).yes.length;
  const homeReadyM = !!_callM && _spotsM > 0 && _yesM >= _spotsM;
  const bothConfirmedM = homeReadyM && m.awayResponse === "accepted";
  const oppId = m.home === myTeamId ? m.away : m.home;
  const dl = (lg.roundDeadlines || {})[m.round] || null;
  const statusMeta = m.status === "scheduled" ? { t: "lime", l: "Bekræftet" }
    : m.status === "proposed" ? { t: "amber", l: "Tidspunkt foreslået" }
    : m.status === "played" ? { t: "slate", l: "Spillet" }
    : { t: "amber", l: "Ikke planlagt" };
  const dateStr = m.date || (m.proposal && m.proposal.date) || (m.call && m.call.date) || null;
  const blockStr = m.block || (m.proposal && m.proposal.block) || (m.call && m.call.block) || null;
  const venue = m.venue || (m.proposal && m.proposal.venue) || (m.call && m.call.venue) || null;
  // Holdkort: flet indkaldelsens bekræftede spillere ind for det indkaldte hold
  let lineup = { ...(m.lineup || {}) };
  if (m.call && m.call.team) lineup = { ...lineup, [m.call.team]: m.call.order.slice(0, m.call.spots) };
  const matchForCard = { ...m, venue, date: dateStr, block: blockStr };
  const scoreLine = ((m.result && m.result.sets) || []).map(([hg, ag]) => home ? `${hg}-${ag}` : `${ag}-${hg}`).join(", ");
  const myLineup = lineup[myTeamId] || [];
  const oppLineup = lineup[oppId] || [];
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start sm:items-center justify-center p-3 overflow-auto" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg my-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <div>
            <h2 className="font-semibold text-indigo-900">{home ? "Hjemme mod" : "Ude mod"} {teamName(lg, oppId)}</h2>
            <div className="text-xs text-slate-500">{lg.name}{m.round ? ` · runde ${m.round}` : ""}</div>
          </div>
          <div className="flex items-center gap-2">
            {isArchived && <Pill tone="slate">Arkiveret</Pill>}
            <Pill tone={statusMeta.t}>{statusMeta.l}</Pill>
            {((onReplan && isHomeScheduler && m.call) || (onAddCallPlayers && myTeamCall && (isHomeScheduler || isAwayScheduler))) && m.status !== "played" && !isArchived && (
              <div className="relative">
                <button onClick={() => setMenuOpen((o) => !o)} className="w-8 h-8 grid place-items-center rounded-lg hover:bg-slate-100 text-slate-500" title="Administrér kampen">⋯</button>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 top-full mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-lg z-30 overflow-hidden py-1">
                      {onAddCallPlayers && myTeamCall && (isHomeScheduler || isAwayScheduler) && <button onClick={() => { setMenuOpen(false); setInviteMode(true); setInviteSel([]); }} className="w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 text-indigo-700 flex items-center gap-2"><Users size={15} /> Invitér flere</button>}
                      {onReplan && isHomeScheduler && m.call && <button onClick={() => { setMenuOpen(false); onReplan(leagueId, matchId); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><CalendarClock size={15} className="text-indigo-600" /> Ret tidspunkt & bed om ny tilmelding</button>}
                      {onReplan && isHomeScheduler && m.call && <button onClick={() => { setMenuOpen(false); setConfirmCancelCall(true); }} className="w-full text-left px-3 py-2 text-sm hover:bg-rose-50 text-rose-700 flex items-center gap-2 border-t border-slate-100"><X size={15} /> Annullér tilmelding (tilbage til kladde)</button>}
                    </div>
                  </>
                )}
              </div>
            )}
            <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
          </div>
        </div>
        {confirmCancelCall && (
          <div className="mx-5 mt-3 bg-rose-50 border border-rose-200 rounded-xl p-3">
            <div className="text-sm text-rose-800 mb-1 font-medium">Annullér tilmeldingen?</div>
            <p className="text-xs text-rose-700 mb-2">Indkaldelsen og det valgte tidspunkt fjernes, og ligakampen ligger igen som en kladde, der kan planlægges forfra.</p>
            <div className="flex gap-2">
              <button onClick={() => { onCancelCall(leagueId, matchId); setConfirmCancelCall(false); onClose(); }} className="bg-rose-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-700">Ja, tilbage til kladde</button>
              <button onClick={() => setConfirmCancelCall(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortryd</button>
            </div>
          </div>
        )}
        {inviteMode && onAddCallPlayers && myTeamCall && (() => {
          const teamPlayers = playersOfTeam(lg, myTeamCall.team);
          const invitedIds = myTeamCall.invited || [];
          const candidates = teamPlayers.filter((p) => !invitedIds.includes(p.id));
          const toggle = (pid) => setInviteSel((s) => s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]);
          const doInvite = () => { if (!inviteSel.length) return; onAddCallPlayers(leagueId, matchId, inviteSel); setInviteMode(false); setInviteSel([]); };
          return (
            <div className="mx-5 mt-3 bg-indigo-50 border border-indigo-200 rounded-xl p-3">
              <div className="text-xs font-semibold text-indigo-800 uppercase tracking-wide mb-1.5">Invitér flere fra {teamName(lg, myTeamCall.team)}</div>
              {candidates.length === 0 ? (
                <p className="text-sm text-slate-600">Alle holdets spillere er allerede inviteret til indkaldelsen.</p>
              ) : (
                <div className="max-h-52 overflow-y-auto space-y-1">
                  {candidates.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white cursor-pointer">
                      <input type="checkbox" checked={inviteSel.includes(p.id)} onChange={() => toggle(p.id)} />
                      <span className="text-sm text-slate-700 flex-1">{shortName(p.name)}</span>
                      {typeof p.rating === "number" && <span className="text-xs text-slate-400">{p.rating.toFixed(1)}</span>}
                    </label>
                  ))}
                </div>
              )}
              <div className="flex gap-2 mt-2">
                <button onClick={doInvite} disabled={!inviteSel.length} className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800">Invitér {inviteSel.length || ""}</button>
                <button onClick={() => { setInviteMode(false); setInviteSel([]); }} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
              </div>
            </div>
          );
        })()}
        <div className="p-5 space-y-4">
          {m.call && (home || m.awayInvitedAt) && (() => {
            const organizerName = m.call.captainId ? playerName(lg, m.call.captainId) : (homeTeam?.captainId ? playerName(lg, homeTeam.captainId) : "");
            return (
              <div className="border border-slate-200 rounded-xl p-3.5 bg-white">
                <div className="font-semibold text-slate-800">{home ? "Hjemme mod" : "Ude mod"} {teamName(lg, oppId)}</div>
                <div className="mt-2 space-y-1 text-sm text-slate-600">
                  {organizerName && <div className="flex items-center gap-1.5"><Users size={14} className="text-slate-400" /> Arrangør: <b className="text-slate-700 font-medium">{organizerName}</b></div>}
                  {m.date ? <div className="flex items-center gap-1.5"><CalendarClock size={14} className="text-slate-400" /> {fmtDate(m.date)}{m.block ? ` · kl. ${m.block}` : ""}</div> : <div className="flex items-center gap-1.5 text-amber-600"><CalendarClock size={14} /> Tidspunkt ikke fastsat</div>}
                  {m.venue?.name && <div className="flex items-center gap-1.5"><MapPin size={14} className="text-slate-400" /> {m.venue.name}</div>}
                </div>
              </div>
            );
          })()}
          {myTeamCall ? (() => {
            const yes = signup.yes, no = signup.no, pend = signup.pend;
            const resp = myTeamCall.responses || {};
            const hp = playersOfTeam(lg, myTeamCall.team);
            const lvlOf = (id) => { const p = hp.find((x) => x.id === id); return (p && typeof p.rating === "number") ? p.rating.toFixed(1) : null; };
            const canManage = (home ? isHomeScheduler : isAwayScheduler) && !isArchived;
            const NameRows = ({ listId, ids }) => openList === listId && (
              <div className="mt-1 space-y-0.5">
                {ids.length === 0 ? <div className="text-xs text-slate-400 px-1">ingen</div> : ids.map((pid) => (
                  <div key={pid} className="flex items-center justify-between gap-2 text-sm text-slate-600 py-0.5 px-1">
                    <span>{playerName(lg, pid)}{lvlOf(pid) ? <span className="text-slate-400"> · niv. {lvlOf(pid)}</span> : ""}{myTeamCall.captainId === pid ? " (arrangør)" : ""}</span>
                    {canManage && (
                      <div className="relative">
                        <button onClick={() => setPMenu(pMenu === listId + pid ? null : listId + pid)} className="text-slate-400 hover:text-slate-700 px-1.5 rounded hover:bg-slate-200 font-bold leading-none" title="Skift svar">⋯</button>
                        {pMenu === listId + pid && (
                          <>
                            <div className="fixed inset-0 z-20" onClick={() => setPMenu(null)} />
                            <div className="absolute right-0 mt-1 z-30 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden" style={{ width: 170 }}>
                              <button onClick={() => { onSetCallResponse(leagueId, matchId, pid, "yes"); setPMenu(null); }} className="w-full text-left px-3 py-2 text-sm hover:bg-lime-50 flex items-center gap-2"><CheckCircle2 size={14} className="text-lime-600" /> Markér tilmeldt</button>
                              <button onClick={() => { onSetCallResponse(leagueId, matchId, pid, "no"); setPMenu(null); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><X size={14} className="text-slate-500" /> Markér afbud</button>
                              <button onClick={() => { onSetCallResponse(leagueId, matchId, pid, null); setPMenu(null); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><RefreshCw size={14} className="text-slate-500" /> Nulstil svar</button>
                              <button onClick={() => { onRemoveCallPlayer(leagueId, matchId, pid); setPMenu(null); }} className="w-full text-left px-3 py-2 text-sm hover:bg-rose-50 text-rose-700 flex items-center gap-2 border-t border-slate-100"><X size={14} /> Fjern fra kampen</button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
            return (
              <div className="border border-slate-200 rounded-xl p-3.5 bg-white">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{home ? "Hjemmeholdets" : "Udeholdets"} tilmelding · {teamName(lg, myTeamCall.team)}</div>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => setOpenList(openList === "yes" ? null : "yes")}><Pill tone="lime">{yes.length} tilmeldt</Pill></button>
                  <button onClick={() => setOpenList(openList === "no" ? null : "no")}><Pill tone="slate">{no.length} afslået</Pill></button>
                  <button onClick={() => setOpenList(openList === "pend" ? null : "pend")}><Pill tone="amber">{pend.length} mangler svar</Pill></button>
                </div>
                <NameRows listId="yes" ids={yes} /><NameRows listId="no" ids={no} /><NameRows listId="pend" ids={pend} />
              </div>
            );
          })() : (!home && m.call && m.awayInvitedAt) ? null
          : (!home && m.call) ? (
            <div className="border border-slate-200 rounded-xl p-3.5 bg-white text-sm text-slate-600">Hjemmeholdet ({teamName(lg, m.home)}) er ved at samle sit hold. I ser invitationen her, når I inviteres.</div>
          ) : home && dateStr ? (
            <SlotSummary state={lg} match={matchForCard} myTeamId={myTeamId}
              p={{ date: dateStr, block: blockStr }} byTeam={m.proposal && m.proposal.by}
              confirmed={m.status === "scheduled"} deadline={dl} lineup={lineup} detail />
          ) : !home ? (
            <div className="border border-amber-200 bg-amber-50 rounded-xl p-4 text-sm"><div className="font-semibold text-amber-900">Afventer hjemmeholdet</div><p className="text-amber-800 mt-0.5">Hjemmeholdet ({teamName(lg, m.home)}) planlægger kampen.{dl ? ` Skal spilles inden ${fmtDate(dl)}.` : ""}</p></div>
          ) : (
            <div className="border border-amber-200 bg-amber-50 rounded-xl p-4 text-sm">
              <div className="font-semibold text-amber-900">Ikke planlagt endnu</div>
              <p className="text-amber-800 mt-0.5">Der er endnu ikke aftalt et tidspunkt for kampen.{dl ? ` Kampen skal spilles inden ${fmtDate(dl)}.` : ""}</p>
              <div className="grid sm:grid-cols-2 gap-3 mt-3 text-xs">
                <div className="bg-white/70 rounded-lg p-2.5 border border-slate-100">
                  <div className="font-medium text-slate-700 mb-1">{home ? "Dit hold (hjemme)" : "Dit hold (ude)"}</div>
                  <div className="text-slate-500">{myLineup.length ? myLineup.map((id) => playerName(lg, id)).join(", ") : "afventer holdkort"}</div>
                </div>
                <div className="bg-white/70 rounded-lg p-2.5 border border-slate-100">
                  <div className="font-medium text-slate-700 mb-1">{teamName(lg, oppId)}</div>
                  <div className="text-slate-400">{oppLineup.length ? `${oppLineup.length} på holdkortet` : "afventer holdkort"} · vises ikke</div>
                </div>
              </div>
            </div>
          )}
          {m.status === "played" && <div className="text-sm"><span className="text-slate-500">Resultat: </span><b>{scoreLine || "ikke indrapporteret"}</b></div>}
          {onRespondCall && myTeamCall && myP && (!myTeamCall.invited || myTeamCall.invited.includes(myP.id)) && m.status !== "played" && (() => {
            const myResp = (myTeamCall.responses || {})[myP.id];
            const idx = (myTeamCall.order || []).indexOf(myP.id);
            const status = idx >= 0 && idx < myTeamCall.spots ? "På holdkortet" : idx >= myTeamCall.spots ? `Venteliste (nr. ${idx - myTeamCall.spots + 1})` : myResp === "no" ? "Meldt afbud" : "Ikke besvaret";
            return (
              <div className="border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Kan du spille?</div>
                  <Pill tone={idx >= 0 && idx < m.call.spots ? "lime" : idx >= m.call.spots ? "blue" : myResp === "no" ? "slate" : "amber"}>{status}</Pill>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onRespondCall(leagueId, matchId, "yes")} className={`text-sm font-medium px-4 py-2 rounded-lg ${myResp === "yes" ? "bg-lime-600 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"}`}>Jeg kan spille</button>
                  <button onClick={() => onRespondCall(leagueId, matchId, "no")} className={`text-sm font-medium px-4 py-2 rounded-lg ${myResp === "no" ? "bg-slate-700 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"}`}>Jeg kan ikke</button>
                </div>
              </div>
            );
          })()}
          {m.status !== "bye" && (() => {
            const scheduled = m.status === "scheduled" || m.status === "played" || !!m.date;
            const planAction = (onPropose && isHomeScheduler && (m.status === "unscheduled" || m.status === "proposed")) ? (
              planning ? (
                <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">Dato</label>
                      <input type="date" value={pDate} onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }} onChange={(e) => setPDate(e.target.value)} className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm w-full cursor-pointer" />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">Tidspunkt</label>
                      <select value={pBlock} onChange={(e) => setPBlock(e.target.value)} className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm w-full">
                        {HALF_HOUR_TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 block mb-1">Spillested</label>
                    {(homeTeam?.venues || []).length > 0 ? (
                      <select value={pVenue} onChange={(e) => setPVenue(e.target.value)} className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm w-full">
                        <option value="">Vælg spillested…</option>
                        {(homeTeam.venues || []).map((v) => <option key={v.id || v.name} value={v.name}>{v.name}{v.address ? ` · ${v.address}` : ""}</option>)}
                      </select>
                    ) : (
                      <input value={pVenue} onChange={(e) => setPVenue(e.target.value)} placeholder="Fx SMASH Odense, bane 3" className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm w-full" />
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { if (!pDate) { alert("Vælg en dato."); return; } onPropose(leagueId, matchId, pDate, pBlock, pVenue ? { name: pVenue } : m.venue); setPlanning(false); }} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800 flex items-center gap-1.5"><CalendarClock size={14} /> Send forslag til modstander</button>
                    <button onClick={() => setPlanning(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
                  </div>
                  <p className="text-xs text-slate-400">Modstanderens kaptajn får forslaget som en invitation og skal godkende det.</p>
                </div>
              ) : (
                <button onClick={() => { setPDate(m.proposal?.date || ""); setPBlock(m.proposal?.block || "18:00"); setPVenue(m.proposal?.venue?.name || m.venue?.name || ""); setPlanning(true); }} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800 flex items-center gap-1.5"><CalendarClock size={14} /> {m.status === "proposed" ? "Ret forslag" : "Foreslå tidspunkt"}</button>
              )
            ) : null;
            const archived = isArchived;
            const resultAction = (myTeamId && (bothConfirmedM || m.status === "played")) ? (
              m.status === "played" ? (
                <div className="space-y-1.5">
                  <div className="text-sm text-slate-700">Resultat: <b>{((m.result && m.result.sets) || []).map((s) => `${s[0]}-${s[1]}`).join("  ") || "—"}</b></div>
                  {onGoToLeagueMatch && <button onClick={() => onGoToLeagueMatch(leagueId, matchId)} className="text-indigo-700 text-sm font-medium hover:underline flex items-center gap-1"><Trophy size={14} /> Ret holdopsætning og resultat på ligasiden</button>}
                </div>
              ) : onGoToLeagueMatch ? (
                <button onClick={() => onGoToLeagueMatch(leagueId, matchId)} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700 flex items-center gap-1.5"><Trophy size={14} /> Gå til holdopsætning på ligasiden</button>
              ) : null
            ) : null;
            const homeName = teamName(lg, m.home);
            const awayName = teamName(lg, m.away);
            const call = m.call;
            const cfgSpots = call ? (call.spots || 0) : 0;
            const homeYes = signup.yes.length;
            const homePend = signup.pend.length;
            const homeReady = !!call && cfgSpots > 0 && homeYes >= cfgSpots;
            const shortfall = call ? Math.max(0, cfgSpots - homeYes) : 0;
            const awayInvited = !!m.awayInvitedAt;
            const awayAccepted = m.awayResponse === "accepted";
            const bothConfirmed = homeReady && awayAccepted;
            const awayAction = (() => {
              // Hjemmeholdets kaptajn: send invitation til udehold — kan sendes manuelt uafhængigt af egne svar
              if (onSendAway && isHomeScheduler && !!call && !awayInvited) {
                return (
                  <div>
                    <button onClick={() => onSendAway(leagueId, matchId)} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800 flex items-center gap-1.5"><Bell size={14} /> Send invitation til {awayName}</button>
                    {!homeReady && <p className="text-xs text-amber-600 mt-1">Dit hold er ikke fuldtalligt endnu ({homeYes} af {cfgSpots} tilmeldt) — du kan sende alligevel.</p>}
                    {m.awayResponse === "declined" && m.awayDeclineNote && <p className="text-xs text-amber-600 mt-1">{awayName} afslog sidst: “{m.awayDeclineNote}”</p>}
                  </div>
                );
              }
              // Udeholdets kaptajn: tre valg
              if (isAwayScheduler && awayInvited && !awayAccepted) {
                return (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">Hjemmeholdet har foreslået {fmtDate(m.date)}{m.block ? ` kl. ${m.block}` : ""}{m.venue?.name ? ` · ${m.venue.name}` : ""}.</p>
                    {onAwayGather && !m.awayCall && <button onClick={() => onAwayGather(leagueId, matchId)} className="w-full sm:w-auto border border-indigo-300 text-indigo-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-50 flex items-center gap-1.5"><Users size={14} /> Indhent spilaccept fra spillere</button>}
                    {m.awayCall && (() => { const asg = callSignup(lg, container.clubs, m.awayCall); return <div className="text-xs text-slate-600">Udeholdets tilmelding: <b>{asg.yes.length} af {m.awayCall.spots}</b>{asg.pend.length ? ` · ${asg.pend.length} mangler svar` : ""}</div>; })()}
                    {!awayDeclineMode ? (
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => onAwayAccept(leagueId, matchId)} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700 flex items-center gap-1.5"><CheckCircle2 size={14} /> Acceptér kampinvitation</button>
                        <button onClick={() => setAwayDeclineMode(true)} className="border border-rose-300 text-rose-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50 flex items-center gap-1.5"><X size={14} /> Afslå spilletidspunkt</button>
                      </div>
                    ) : (
                      <div className="bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                        <div className="text-xs font-medium text-rose-800 mb-1">Afslå tidspunktet – foreslå gerne et alternativ</div>
                        <textarea value={awayDeclineNote} onChange={(e) => setAwayDeclineNote(e.target.value)} rows={2} placeholder="Fx: Kan I spille torsdag i stedet?" className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm w-full bg-white" />
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => { onAwayDecline(leagueId, matchId, awayDeclineNote); setAwayDeclineMode(false); setAwayDeclineNote(""); }} className="bg-rose-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-700">Afslå og send retur</button>
                          <button onClick={() => setAwayDeclineMode(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortryd</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }
              if (m.awayResponse === "declined" && isHomeScheduler) return <p className="text-xs text-amber-600">{awayName} afslog tidspunktet{m.awayDeclineNote ? `: “${m.awayDeclineNote}”` : ""}. Ret tidspunktet og send invitationen igen.</p>;
              // Udeholdets kaptajn har allerede accepteret, men vil trække accepten tilbage / afslå alligevel
              if (isAwayScheduler && awayAccepted && m.status !== "played") {
                return (
                  <div className="space-y-2">
                    <p className="text-xs text-lime-700 flex items-center gap-1"><CheckCircle2 size={13} /> I har accepteret tidspunktet{m.date ? ` (${fmtDate(m.date)}${m.block ? ` kl. ${m.block}` : ""})` : ""}.</p>
                    {onAwayGather && !m.awayCall && <button onClick={() => onAwayGather(leagueId, matchId)} className="w-full sm:w-auto border border-indigo-300 text-indigo-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-50 flex items-center gap-1.5"><Users size={14} /> Indhent spilaccept fra spillere</button>}
                    {m.awayCall && (() => { const asg = callSignup(lg, container.clubs, m.awayCall); return <div className="text-xs text-slate-600">Udeholdets tilmelding: <b>{asg.yes.length} af {m.awayCall.spots}</b>{asg.pend.length ? ` · ${asg.pend.length} mangler svar` : ""}</div>; })()}
                    {!awayDeclineMode ? (
                      <button onClick={() => setAwayDeclineMode(true)} className="border border-rose-300 text-rose-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50 flex items-center gap-1.5"><X size={14} /> Fortryd accept / afslå alligevel</button>
                    ) : (
                      <div className="bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                        <div className="text-xs font-medium text-rose-800 mb-1">Træk accepten tilbage – foreslå gerne et alternativ</div>
                        <textarea value={awayDeclineNote} onChange={(e) => setAwayDeclineNote(e.target.value)} rows={2} placeholder="Fx: Vi kan alligevel ikke – kan I torsdag i stedet?" className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm w-full bg-white" />
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => { onAwayDecline(leagueId, matchId, awayDeclineNote); setAwayDeclineMode(false); setAwayDeclineNote(""); }} className="bg-rose-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-700">Afslå og send retur</button>
                          <button onClick={() => setAwayDeclineMode(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortryd</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }
              return null;
            })();
            const steps = home ? [
              { label: "Kamp oprettet", done: true },
              { label: `Hjemmeholdets spillere indkaldt · ${homeName}`, done: !!call, hint: call ? `${homeYes} af ${cfgSpots} tilmeldt${homePend ? ` · ${homePend} mangler svar` : ""}` : "Planlæg kampen og indkald dine spillere" },
              { label: "Hjemmeholdet er klar", done: homeReady, hint: (call && !homeReady) ? `Mangler ${shortfall} spiller${shortfall === 1 ? "" : "e"} på ${homeName}` : (!call ? "Afventer hjemmeholdets tilmelding" : null) },
              { label: awayInvited ? `Invitation sendt til ${awayName}` : `Invitér udeholdet (${awayName})`, done: awayInvited, hint: awayInvited ? (m.awayInvitedAt ? `Sendt ${fmtWhenTs(m.awayInvitedAt)}` : null) : (call ? "Send invitationen til udeholdet – kan sendes uafhængigt af egne spilleres svar" : "Planlæg kampen først"), action: awayAction },
              { label: `${awayName} har bekræftet`, done: awayAccepted, hint: (awayInvited && !awayAccepted) ? (m.awayResponse === "declined" ? "Udeholdet afslog – ret tidspunktet og send igen" : "Afventer udeholdets svar") : null },
              { label: "Kamptidspunkt bekræftet af begge hold", done: bothConfirmed, hint: null },
              { label: m.status === "played" ? "Kampen er spillet" : "Holdopsætning og resultat", done: m.status === "played", hint: (!bothConfirmedM && m.status !== "played") ? "Sæt hold og indtast resultat på ligaens holdkamp, når begge hold har bekræftet tidspunktet" : (m.status !== "played" ? "Sæt hold og indtast resultat på ligaens holdkamp" : null), action: resultAction },
            ] : [
              { label: "Kamp oprettet", done: true },
              { label: `Invitation fra ${homeName}`, done: awayInvited, hint: awayInvited ? (m.awayInvitedAt ? `Modtaget ${fmtWhenTs(m.awayInvitedAt)}` : null) : "Afventer at hjemmeholdet sender invitationen", action: awayAction },
              { label: "Jeres svar", done: awayAccepted, hint: (awayInvited && !awayAccepted) ? "Acceptér eller afslå kamptidspunktet" : (m.awayResponse === "declined" ? "I afslog – afventer nyt tidspunkt fra hjemmeholdet" : null) },
              { label: "Kamptidspunkt bekræftet af begge hold", done: bothConfirmed, hint: null },
              { label: m.status === "played" ? "Kampen er spillet" : "Holdopsætning og resultat", done: m.status === "played", hint: (!bothConfirmedM && m.status !== "played") ? "Sæt hold og indtast resultat på ligaens holdkamp, når begge hold har bekræftet tidspunktet" : (m.status !== "played" ? "Sæt hold og indtast resultat på ligaens holdkamp" : null), action: resultAction },
            ];
            return (
              <div className="border-t border-slate-100 pt-3">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Status</div>
                <FlowTimeline steps={steps} />
              </div>
            );
          })()}
          {onAddComment && (() => {
            const sendComment = () => { const t = commentDraft.trim(); if (!t && !commentImg) return; onAddComment(leagueId, matchId, t, commentImg); setCommentDraft(""); setCommentImg(null); };
            const pickImage = (file) => { if (!file) return; const r = new FileReader(); r.onload = () => setCommentImg(r.result); r.readAsDataURL(file); };
            return (
            <div className="border-t border-slate-100 pt-3 mt-1">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Kommentarer</div>
              <ul className="space-y-2 mb-2">
                {(m.comments || []).map((c) => (
                  <li key={c.id} className="bg-slate-50 rounded-lg px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-700">{c.name}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-slate-400">{fmtWhenTs(c.at)}</span>
                        {c.personId === myPersonId && onDeleteComment && <button onClick={() => onDeleteComment(leagueId, matchId, c.id)} className="text-slate-400 hover:text-rose-600" title="Slet"><X size={12} /></button>}
                      </div>
                    </div>
                    {c.text && <div className="text-sm text-slate-700 mt-0.5 whitespace-pre-wrap">{c.text}</div>}
                    {c.image && (/^data:image\//.test(c.image) ? <img src={c.image} alt="" className="mt-1.5 rounded-lg max-h-56 border border-slate-200" /> : <a href={c.image} download className="mt-1.5 inline-flex items-center gap-1 text-sm text-indigo-700 hover:underline"><Paperclip size={13} /> Vedhæftet fil</a>)}
                    {onReactComment && <div className="mt-1"><ReactionBar reactions={c.reactions} myPersonId={myPersonId} onReact={(e) => onReactComment(leagueId, matchId, c.id, e)} compact /></div>}
                  </li>
                ))}
                {!(m.comments || []).length && <li className="text-xs text-slate-400">Ingen kommentarer endnu.</li>}
              </ul>
              {commentImg && (
                <div className="mb-2 flex items-center gap-2">
                  {/^data:image\//.test(commentImg) ? <img src={commentImg} alt="" className="h-14 rounded-lg border border-slate-200" /> : <span className="text-sm text-slate-600 flex items-center gap-1"><Paperclip size={13} /> Fil valgt</span>}
                  <button onClick={() => setCommentImg(null)} className="text-slate-400 hover:text-rose-600" title="Fjern"><X size={14} /></button>
                </div>
              )}
              <div className="flex gap-2 items-center">
                <label className="border border-slate-300 rounded-lg px-2.5 py-2 text-slate-500 hover:bg-slate-50 cursor-pointer shrink-0" title="Vedhæft billede eller fil"><Paperclip size={16} /><input type="file" className="hidden" onChange={(e) => { pickImage(e.target.files && e.target.files[0]); e.target.value = ""; }} /></label>
                <input value={commentDraft} onChange={(e) => setCommentDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") sendComment(); }} placeholder="Skriv en kommentar…" className="border border-slate-300 rounded-lg px-3 py-2 text-sm flex-1" />
                <button onClick={sendComment} disabled={!commentDraft.trim() && !commentImg} className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-3 py-2 rounded-lg hover:bg-indigo-800 shrink-0">Send</button>
              </div>
            </div>
            );
          })()}
        </div>
        <div className="flex items-center justify-end px-5 py-3.5 border-t border-slate-100">
          <button onClick={onClose} className="text-slate-500 text-sm px-4 py-2 rounded-lg hover:bg-slate-100">Luk</button>
        </div>
      </div>
    </div>
  );
}

function InviteModal({ onClose, inviterName }) {
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);
  const appUrl = typeof window !== "undefined" ? (window.location.origin + window.location.pathname) : "";
  const greet = name.trim() ? `Hej ${name.trim()}` : "Hej";
  const subject = "Du er inviteret til TimmLiga 🎾";
  const body = `${greet}!\n\n${inviterName ? inviterName + " inviterer dig" : "Du er inviteret"} til TimmLiga — vores app til padelligaer, hold og americano-turneringer.\n\nÅbn dette link for at komme i gang:\n${appUrl}\n\nOpret en profil med din e-mail, så er du med. Vi ses på banen! 🎾`;
  const share = async () => {
    try { if (typeof navigator !== "undefined" && navigator.share) { await navigator.share({ title: subject, text: body }); onClose(); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(body); } catch (e) {}
    onClose();
  };
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(appUrl); } catch (e) {}
    setCopied(true);
    setTimeout(() => onClose(), 600);
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3 overflow-auto" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md my-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h2 className="font-semibold text-indigo-900 flex items-center gap-2"><UserPlus size={17} /> Invitér en ny bruger</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-500">Del et link til appen. Den nye bruger åbner linket og opretter sin egen profil med sin e-mail.</p>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Navn <span className="text-slate-400">(valgfrit)</span></label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="fx Mette" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          </div>
          <div className="flex gap-2">
            <button onClick={share} className="flex-1 py-2.5 rounded-xl font-bold text-sm text-white bg-indigo-700 hover:bg-indigo-800 flex items-center justify-center gap-1.5"><Share2 size={15} /> Del invitation</button>
            <button onClick={copyLink} className="flex-1 py-2.5 rounded-xl font-semibold text-sm border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5"><Copy size={15} /> {copied ? "Kopieret!" : "Kopiér link"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateTeamModal({ onClose, onCreateTeam, onJoinByCode }) {
  const [name, setName] = useState("");
  const [createErr, setCreateErr] = useState("");
  const [code, setCode] = useState("");
  const [joinMsg, setJoinMsg] = useState(null);
  const create = () => {
    const r = onCreateTeam(name);
    if (r && !r.ok) { setCreateErr(r.msg); return; }
    onClose();
  };
  const join = () => {
    const r = onJoinByCode(code);
    if (r && !r.ok) { setJoinMsg({ ok: false, msg: r.msg }); return; }
    setJoinMsg({ ok: true, msg: `Anmodning sendt til ${r.teamName}. Afventer kaptajnens godkendelse.` });
    setCode("");
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start sm:items-center justify-center p-3 overflow-auto" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md my-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h2 className="font-semibold text-indigo-900">Opret eller tilmeld hold</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-5">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Opret nyt hold</div>
            <p className="text-xs text-slate-500 mb-2">Du bliver kaptajn og får en holdkode, du kan dele med dine holdkammerater.</p>
            <div className="flex flex-wrap items-center gap-2">
              <input value={name} onChange={(e) => { setName(e.target.value); setCreateErr(""); }} placeholder="Holdnavn" className="border border-slate-300 rounded-lg px-3 py-2 text-sm flex-1" style={{ minWidth: 180 }} />
              <button onClick={create} disabled={!name.trim()} className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800 flex items-center gap-1"><Plus size={14} /> Opret</button>
            </div>
            {createErr && <p className="text-sm text-rose-600 mt-1">{createErr}</p>}
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Tilmeld eksisterende hold</div>
            <p className="text-xs text-slate-500 mb-2">Har du en 4-cifret holdkode, kan du anmode om at deltage. Kaptajnen skal godkende din anmodning.</p>
            <div className="flex flex-wrap items-center gap-2">
              <input value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 4)); setJoinMsg(null); }} inputMode="numeric" placeholder="4-cifret kode" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-40 font-mono tracking-widest" />
              <button onClick={join} disabled={code.length !== 4} className="bg-lime-600 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700 flex items-center gap-1"><LogIn size={14} /> Tilmeld</button>
            </div>
            {joinMsg && <p className={`text-sm mt-1 ${joinMsg.ok ? "text-lime-700" : "text-rose-600"}`}>{joinMsg.msg}</p>}
          </div>
        </div>
        <div className="flex items-center justify-end px-5 py-3.5 border-t border-slate-100">
          <button onClick={onClose} className="text-slate-500 text-sm px-4 py-2 rounded-lg hover:bg-slate-100">Luk</button>
        </div>
      </div>
    </div>
  );
}

function CreateModal({ mode, initialKind, ligaMatch, teams, allClubs = [], myPersonId, onClose, onCreatePost, onCreateMatch, onCreateVenue, onPlanLeague }) {
  const isMatch = mode === "kamp";
  const [matchKind, setMatchKind] = useState(ligaMatch ? "friendly" : (initialKind || "training")); // training | friendly
  const [opponentId, setOpponentId] = useState(ligaMatch ? ligaMatch.opponentClubId : "");
  const [step, setStep] = useState(() => {
    if (ligaMatch) return "players";
    if (mode !== "kamp") return teams.length > 1 ? "postteam" : "form";
    if (initialKind) return (teams.length > 1 || initialKind === "friendly") ? "team" : "players";
    return "type";
  });
  const [teamId, setTeamId] = useState(teams.length === 1 ? teams[0].id : "");
  const allOf = (tid) => ((teams.find((t) => t.id === tid) || {}).players || []).filter((p) => p.personId !== myPersonId).map((p) => p.personId);
  const [recips, setRecips] = useState(teams.length === 1 ? allOf(teams[0].id) : []); // personIds
  const [title, setTitle] = useState(ligaMatch ? `Ligakamp mod ${ligaMatch.opponentName}` : "");
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [allowComments, setAllowComments] = useState(true);
  const [iJoin, setIJoin] = useState(true);
  const [heatView, setHeatView] = useState("mix"); // mine | opp | mix (kun holdkamp)
  const [pickedRec, setPickedRec] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [venue, setVenue] = useState("");
  const [venueSel, setVenueSel] = useState(""); // eksisterende navn eller "__custom__"
  const [customVenue, setCustomVenue] = useState("");
  const [saveVenue, setSaveVenue] = useState(false);
  const [date, setDate] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [visibility, setVisibility] = useState("invited"); // invited | all
  const [maxPlayers, setMaxPlayers] = useState(ligaMatch && ligaMatch.maxPlayers ? String(ligaMatch.maxPlayers) : "");
  const [deadline, setDeadline] = useState("");
  const [err, setErr] = useState("");

  const team = teams.find((t) => t.id === teamId);
  const players = (team?.players || []).filter((p) => p.personId !== myPersonId);
  const toggleRecip = (pid) => setRecips((r) => r.includes(pid) ? r.filter((x) => x !== pid) : [...r, pid]);
  const opponent = allClubs.find((c) => c.id === opponentId);
  // Gennemsnitsniveau ud fra de spillere, der DELTAGER (inviterede + evt. arrangøren selv).
  const avgOf = (pl) => { const ps = (pl || []).filter((p) => typeof p.rating === "number"); if (!ps.length) return null; return ps.reduce((s, p) => s + p.rating, 0) / ps.length; };
  const avgLevel = (club) => avgOf(club?.players || []);
  const lvlLabel = (club) => { const a = avgLevel(club); return a != null ? ` · niv. ${a.toFixed(1)}` : ""; };
  const myParticipants = (() => {
    const list = (team?.players || []).filter((p) => recips.includes(p.personId));
    if (iJoin && team) { const meP = (team.players || []).find((p) => p.personId === myPersonId); if (meP && !list.some((x) => x.id === meP.id)) list.push(meP); }
    return list;
  })();
  const myAvg = avgOf(myParticipants);
  const heatOf = (pl) => { const h = {}; DAY_KEYS.forEach((d) => BLOCKS.forEach((b) => { const k = `${d}-${b}`; h[k] = (pl || []).filter((p) => (p.availability || []).includes(k)).length; })); return h; };
  const myHeat = heatOf(myParticipants.length ? myParticipants : (team?.players || []));
  const oppHeat = heatOf(opponent?.players || []);
  const showHeat = isMatch && teamId && (matchKind === "training" || (matchKind === "friendly" && opponentId));
  const combined = matchKind === "friendly" && opponentId;
  const heatVal = (k) => !combined ? (myHeat[k] || 0) : (heatView === "opp" ? (oppHeat[k] || 0) : heatView === "mine" ? (myHeat[k] || 0) : Math.min(myHeat[k] || 0, oppHeat[k] || 0));
  const heatMax = Math.max(1, ...Object.keys(myHeat).map((k) => heatVal(k)));
  // Anbefalinger: rangeret efter SANDSYNLIGHEDEN for at kampen kan afvikles –
  // dvs. tider hvor begge hold har flest spillere til rådighed (og kan stille hold) først.
  const recs = (() => {
    const need = 2; // min. spillere pr. hold for at kunne stille op (padel-double)
    const slots = [];
    DAY_KEYS.forEach((d, di) => BLOCKS.forEach((b) => {
      const k = `${d}-${b}`;
      const mine = myHeat[k] || 0;
      const opp = combined ? (oppHeat[k] || 0) : mine;
      const bottleneck = combined ? Math.min(mine, opp) : mine;
      const bothCanField = combined ? (mine >= need && opp >= need) : (mine >= need);
      const total = combined ? (mine + opp) : mine;
      // Score: begge kan stille hold vægtes højst, derefter flaskehalsen, derefter samlet fremmøde
      const score = (bothCanField ? 10000 : 0) + bottleneck * 100 + total;
      slots.push({ day: d, dayIdx: di, block: b, v: bottleneck, score });
    }));
    return slots.filter((s) => s.v > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  })();
  const nextDateForDay = (dayIdx) => { const jsTarget = (dayIdx + 1) % 7; const t = new Date(); t.setHours(0, 0, 0, 0); let diff = (jsTarget - t.getDay() + 7) % 7; if (diff === 0) diff = 7; t.setDate(t.getDate() + diff); return isoDate(t); };
  const applyRec = (r) => { setStart(r.block); setEnd(""); setPickedRec(r.dayIdx + "-" + r.block); };
  // Konkrete datoer der matcher det valgte anbefalede tidspunkt, inden for deadline og hvor nok deltagere er ledige (ikke blokeret)
  const recHorizon = (ligaMatch && ligaMatch.playByDeadline) ? ligaMatch.playByDeadline : (deadline || isoDate(new Date(Date.now() + 56 * 86400000)));
  const candidateDates = (() => {
    if (!pickedRec) return [];
    const parts = pickedRec.split("-");
    const dIdx = parseInt(parts[0], 10);
    const blk = parts.slice(1).join("-");
    const slotKey = `${DAY_KEYS[dIdx]}-${blockForTime(blk)}`;
    const need = Math.min(2, Math.max(1, myParticipants.length || 1));
    const jsTarget = (dIdx + 1) % 7;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const end = new Date(recHorizon + "T23:59:59");
    const out = [];
    const d = new Date(today);
    let diff = (jsTarget - d.getDay() + 7) % 7; if (diff === 0) diff = 7;
    d.setDate(d.getDate() + diff);
    while (d <= end && out.length < 20) {
      const dISO = isoDate(d);
      const avail = myParticipants.filter((p) => (p.availability || []).includes(slotKey) && !isBlockedOn(p, dISO)).length;
      const blockedCount = myParticipants.filter((p) => isBlockedOn(p, dISO)).length;
      if (avail >= need) out.push({ date: dISO, block: blk, avail, blockedCount });
      d.setDate(d.getDate() + 7);
    }
    return out;
  })();
  const WD_FULL = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];

  const onFile = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setImage(r.result); r.readAsDataURL(f); };

  const invVenueName = venueSel === "__custom__" ? customVenue.trim() : venueSel;
  const canInvite = !isMatch || (!!title.trim() && !!date && !!start && !!invVenueName && (matchKind !== "friendly" || !!opponentId));
  const submit = () => {
    if (!teamId) { setErr("Vælg et hold."); return; }
    if (!title.trim()) { setErr("Indtast en titel."); return; }
    const invited = recips;
    if (isMatch && invited.length === 0) { setErr("Vælg mindst én spiller."); return; }
    if (isMatch) {
      if (!date) { setErr("Vælg en dato."); return; }
      const venueName = venueSel === "__custom__" ? customVenue.trim() : venueSel;
      if (venueSel === "__custom__" && saveVenue && venueName && onCreateVenue) onCreateVenue(teamId, venueName);
      if (ligaMatch) {
        if (!start) { setErr("Vælg et starttidspunkt."); return; }
        onPlanLeague(ligaMatch.leagueId, ligaMatch.matchId, { date, start, venue: venueName, invited, organizerJoins: iJoin });
        onClose();
        return;
      }
      if (matchKind === "friendly" && !opponentId) { setErr("Vælg et modstanderhold til venskabskampen."); return; }
      onCreateMatch({ clubId: teamId, invited, title: title.trim(), description: text.trim(), venue: venueName, date, start, end, visibility, allowComments, maxPlayers: maxPlayers ? Number(maxPlayers) : null, deadline: deadline || null, image: image || null, organizerJoins: iJoin, matchKind, opponentId: matchKind === "friendly" ? opponentId : null, opponentName: matchKind === "friendly" ? (opponent?.name || "") : null });
    } else {
      onCreatePost({ clubId: teamId, visibleTo: null, title: title.trim(), text: text.trim(), image: image || null, allowComments });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start sm:items-center justify-center p-3 overflow-auto" onClick={onClose}>
      <div className="sticker-modal w-full max-w-lg my-6" style={{ maxHeight: "90vh", background: "#fff", border: "3px solid #101010", boxShadow: "7px 7px 0 #101010", borderRadius: "10px", overflow: "hidden", fontFamily: "'Archivo',sans-serif" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "3px solid #101010", background: "#ffdf3d" }}>
          <h2 style={{ fontFamily: "'Archivo Black',sans-serif", textTransform: "uppercase", color: "#101010", fontSize: 19, letterSpacing: "-.3px" }}>{isMatch ? "Opret kamp" : "Opret opslag"}</h2>
          <button onClick={onClose} aria-label="Luk" style={{ width: 34, height: 34, border: "2.5px solid #101010", background: "#fff", borderRadius: 6, fontWeight: 900, boxShadow: "2px 2px 0 #101010" }}>✕</button>
        </div>
        <div className="p-5 space-y-4 overflow-auto" style={{ maxHeight: "calc(90vh - 130px)" }}>
          {isMatch && step === "type" ? (
            <div>
              <p style={{ fontFamily: "'Archivo Black',sans-serif", textTransform: "uppercase", fontSize: 13, color: "#101010", marginBottom: 12 }}>Hvilken type kamp?</p>
              <div className="grid gap-3">
                {[
                  { kind: "training", go: () => { setMatchKind("training"); setStep(teams.length > 1 ? "team" : "players"); }, Icon: Shirt, iconBg: "#7bf03a", title: "Træningskamp", desc: "Intern kamp på eget hold. Se holdets heatmap og få anbefalet et tidspunkt." },
                  { kind: "friendly", go: () => { setMatchKind("friendly"); setStep("team"); }, Icon: Users, iconBg: "#ff5cc8", title: "Holdkamp", desc: "Kamp mod et andet hold. Vælg modstander og se begge holds heatmap." },
                ].map(({ kind, go, Icon, iconBg, title, desc }) => (
                  <button key={kind} onClick={go} className="text-left" style={{ border: "3px solid #101010", background: "#fff", borderRadius: 8, boxShadow: "4px 4px 0 #101010", padding: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 38, height: 38, display: "grid", placeItems: "center", background: iconBg, border: "2.5px solid #101010", borderRadius: 6, color: "#101010" }}><Icon size={19} /></span>
                      <span style={{ fontFamily: "'Archivo Black',sans-serif", textTransform: "uppercase", color: "#101010", fontSize: 16 }}>{title}</span>
                    </div>
                    <div style={{ fontSize: 13, color: "#555", marginTop: 8, fontWeight: 600 }}>{desc}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
          <>
          {isMatch && ligaMatch && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <Trophy size={16} className="text-amber-500" />
              <span className="text-sm text-slate-700">Ligakamp: <b className="text-slate-800">{ligaMatch.teamName}</b> mod <b className="text-slate-800">{ligaMatch.opponentName}</b></span>
            </div>
          )}
          {isMatch && !ligaMatch && (
            <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <span className="text-sm text-slate-600">Type: <b className="text-slate-800">{matchKind === "friendly" ? "Holdkamp" : "Intern kamp"}</b>{team ? <> · <b className="text-slate-800">{team.name}</b></> : null}</span>
              <button onClick={() => setStep("type")} className="text-indigo-700 text-xs font-medium hover:underline">Skift</button>
            </div>
          )}
          {isMatch && step === "team" && (
            <>
              {teams.length > 1 && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Hvilket hold planlægger du for?</label>
                  <select value={teamId} onChange={(e) => { setTeamId(e.target.value); setRecips(allOf(e.target.value)); }} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
                    <option value="">Vælg et hold…</option>
                    {teams.map((t) => <option key={t.id} value={t.id}>{t.name}{lvlLabel(t)}</option>)}
                  </select>
                </div>
              )}
              {matchKind === "friendly" && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Modstanderhold</label>
                  <select value={opponentId} onChange={(e) => setOpponentId(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
                    <option value="">Vælg modstanderhold…</option>
                    {allClubs.filter((c) => c.id !== teamId).map((c) => <option key={c.id} value={c.id}>{c.name}{lvlLabel(c)}</option>)}
                  </select>
                  {opponent && avgLevel(opponent) != null && <p className="text-xs text-slate-500 mt-1">{opponent.name}s gns. spilleniveau: <b>{avgLevel(opponent).toFixed(1)}</b></p>}
                </div>
              )}
            </>
          )}

          {isMatch && step === "players" && teamId && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Invitér spillere ({recips.length}/{players.length})</label>
                <div className="flex gap-2 text-xs">
                  <button onClick={() => setRecips(players.map((p) => p.personId))} className="text-indigo-700 font-medium hover:underline">Vælg alle</button>
                  <button onClick={() => setRecips([])} className="text-slate-500 hover:underline">Fravælg alle</button>
                </div>
              </div>
              <div className="border border-slate-200 rounded-lg p-2 overflow-y-auto bg-white space-y-1" style={{ height: 220 }}>
                {players.length === 0 ? <div className="text-xs text-slate-400 px-1">Holdet har ingen andre spillere.</div> : players.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm px-1 py-1.5 rounded hover:bg-slate-50 cursor-pointer">
                    <input type="checkbox" checked={recips.includes(p.personId)} onChange={() => toggleRecip(p.personId)} />
                    <span className="flex-1">{shortName(p.name)}</span>
                    {typeof p.rating === "number" && <span className="text-xs text-slate-400">niv. {p.rating.toFixed(1)}</span>}
                  </label>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm mt-2 cursor-pointer">
                <input type="checkbox" checked={iJoin} onChange={(e) => setIJoin(e.target.checked)} /> Jeg deltager selv i kampen som spiller (indgår i truppen)
              </label>
              {myAvg != null && <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 mt-2">Deltagernes gns. spilleniveau: <b className="text-slate-800">{myAvg.toFixed(1)}</b> <span className="text-slate-400">· ud fra {myParticipants.length} spiller(e)</span></div>}
            </div>
          )}

          {isMatch && step === "details" && (
            <>
              {myAvg != null && <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600">Deltagernes gns. spilleniveau: <b className="text-slate-800">{myAvg.toFixed(1)}</b>{combined && avgLevel(opponent) != null ? <> · modstander <b className="text-slate-800">{avgLevel(opponent).toFixed(1)}</b></> : null}</div>}
            </>
          )}

          {!isMatch && step === "postteam" && (
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Hvilket hold opretter du indlægget til?</label>
              <select value={teamId} onChange={(e) => setTeamId(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
                <option value="">Vælg et hold…</option>
                {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <p className="text-xs text-slate-400 mt-1">Indlægget vises på opslagstavlen under det valgte hold.</p>
            </div>
          )}
          {!isMatch && step === "form" && teamId && teams.length > 1 && (
            <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <span className="text-sm text-slate-600">Hold: <b className="text-slate-800">{(teams.find((t) => t.id === teamId) || {}).name}</b></span>
              <button onClick={() => setStep("postteam")} className="text-indigo-700 text-xs font-medium hover:underline">Skift</button>
            </div>
          )}

          {(isMatch ? step === "details" : step === "form") && (<>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Titel</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titel" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full font-semibold" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">{isMatch ? "Beskrivelse" : "Tekst"}</label>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          </div>
          </>)}

          {isMatch && step === "details" && (
            <>
              {showHeat && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                    Spilletidspunkt <span className="text-slate-400 normal-case font-normal">· vælg et forslag eller sæt selv</span>
                  </label>
                  {recs.length > 0 && (
                    <div className="mb-2">
                      <div className="text-xs text-slate-500 mb-1">Anbefalede tidspunkter (flest kan spille):</div>
                      <div className="flex flex-wrap gap-2">
                        {recs.map((r, i) => {
                          const selected = pickedRec === (r.dayIdx + "-" + r.block);
                          return (
                            <button key={i} onClick={() => applyRec(r)} className={`text-sm px-3 py-1.5 rounded-lg border ${selected ? "border-indigo-500 bg-indigo-600 text-white font-semibold" : i === 0 ? "border-lime-400 bg-lime-50 text-lime-800 font-semibold" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`}>
                              {i === 0 && !selected ? "★ " : ""}{WD_FULL[r.dayIdx]} {r.block}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {pickedRec && (
                    <div className="mb-2 border border-slate-200 rounded-lg p-2.5 bg-slate-50">
                      <div className="text-xs text-slate-500 mb-1.5">Mulige datoer inden deadline ({fmtDate(recHorizon)}) – vælg én:</div>
                      {candidateDates.length === 0 ? (
                        <div className="text-xs text-amber-600">Ingen datoer på dette tidspunkt, hvor nok spillere er ledige inden fristen. Prøv et andet forslag, eller sæt dato/tid manuelt.</div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {candidateDates.map((c) => {
                            const sel = date === c.date && start === c.block;
                            return (
                              <button key={c.date} onClick={() => { setDate(c.date); setStart(c.block); setEnd(""); }} title={`${c.avail} deltager(e) ledige${c.blockedCount ? ` · ${c.blockedCount} blokeret` : ""}`} className={`text-xs px-2.5 py-1 rounded-lg border ${sel ? "border-indigo-500 bg-indigo-600 text-white font-semibold" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"}`}>
                                {fmtDate(c.date)} · {c.block} <span className={sel ? "text-indigo-100" : "text-slate-400"}>({c.avail})</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="mb-2"><label className="text-xs text-slate-500 block mb-1">Dato</label><input type="date" value={date} onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }} onChange={(e) => { setDate(e.target.value); setPickedRec(null); }} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full cursor-pointer" /></div>
                  {ligaMatch && ligaMatch.playByDeadline && date && date > ligaMatch.playByDeadline && (
                    <div className="mb-2 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 text-xs text-rose-700 flex items-start gap-1.5">
                      <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                      <span>Kampen skal være <b>afviklet inden {fmtDate(ligaMatch.playByDeadline)}</b>. Den valgte dato ({fmtDate(date)}) er efter fristen – vælg en tidligere dato, eller aftal en udsættelse med ligaadministratoren.</span>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <div><label className="text-xs text-slate-500 block mb-1">Start kl.</label><select value={start} onChange={(e) => { setStart(e.target.value); setEnd(""); setPickedRec(null); }} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full"><option value="">Vælg…</option>{HALF_HOUR_TIMES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
                    <div><label className="text-xs text-slate-500 block mb-1">Slut kl.</label><select value={end} onChange={(e) => setEnd(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full"><option value="">Vælg…</option>{HALF_HOUR_TIMES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
                  </div>
                  {combined && (
                    <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200 text-xs mb-2">
                      <button onClick={() => setHeatView("mine")} className={`px-2.5 py-1 font-medium ${heatView === "mine" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Eget hold</button>
                      <button onClick={() => setHeatView("opp")} className={`px-2.5 py-1 font-medium ${heatView === "opp" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Modstander</button>
                      <button onClick={() => setHeatView("mix")} className={`px-2.5 py-1 font-medium ${heatView === "mix" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Mixet</button>
                    </div>
                  )}
                  <div className="border border-slate-200 rounded-lg p-2 overflow-x-auto bg-white">
                    <table className="text-center" style={{ borderCollapse: "separate", borderSpacing: 1 }}>
                      <thead><tr><th></th>{DAY_KEYS.map((d) => <th key={d} className="text-slate-500 font-medium px-1" style={{ fontSize: 10 }}>{d}</th>)}</tr></thead>
                      <tbody>
                        {Array.from({ length: 16 }, (_, i) => i + 8).map((h) => {
                          const hh = String(h).padStart(2, "0");
                          const blk = blockForTime(hh + ":00");
                          return (
                            <tr key={h}>
                              <td className="text-slate-400 pr-1 whitespace-nowrap" style={{ fontSize: 9 }}>{hh}</td>
                              {DAY_KEYS.map((d, di) => {
                                const k = `${d}-${blk}`;
                                const v = heatVal(k);
                                const t = heatMax ? v / heatMax : 0;
                                const mixed = combined && heatView === "mix";
                                const bg = v === 0 ? "#f1f5f9" : mixed
                                  ? `rgba(${220}, ${Math.round(140 - t * 110)}, ${Math.round(60 - t * 40)}, ${0.3 + t * 0.6})`
                                  : `rgba(132, 204, 22, ${0.2 + t * 0.7})`;
                                const sel = date === nextDateForDay(di) && start === hh + ":00";
                                return <td key={d} onClick={() => { setStart(hh + ":00"); if (!date) setDate(nextDateForDay(di)); setEnd(""); setPickedRec(null); }} title={`${d} ${hh}–${String(h + 1).padStart(2, "0")} · vælg`} style={{ background: bg, width: 26, height: 11, borderRadius: 2, cursor: "pointer", outline: sel ? "2px solid #2563eb" : "none", outlineOffset: -1 }}></td>;
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{!combined ? "Mørkere = flere spillere kan den dag/tid." : heatView === "mix" ? `Mørkere = flere kan spille på begge hold samtidig (${team?.name} + ${opponent?.name}).` : heatView === "opp" ? `Mørkere = flere kan spille hos ${opponent?.name}.` : `Mørkere = flere kan spille hos ${team?.name}.`}</p>
                </div>
              )}
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Spillested</label>
                <select value={venueSel} onChange={(e) => setVenueSel(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
                  <option value="">Vælg spillested…</option>
                  {(team?.venues || []).map((v, i) => <option key={i} value={v.name}>{v.name}</option>)}
                  <option value="__custom__">➕ Skriv manuelt / opret nyt spillested…</option>
                </select>
                {venueSel === "__custom__" && (
                  <div className="mt-2 border border-slate-200 rounded-lg p-2.5 bg-slate-50">
                    <input value={customVenue} onChange={(e) => setCustomVenue(e.target.value)} placeholder="Spillestedets navn" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
                    <label className="flex items-center gap-1.5 text-xs text-slate-600 mt-2 cursor-pointer">
                      <input type="checkbox" checked={saveVenue} onChange={(e) => setSaveVenue(e.target.checked)} /> Gem spillestedet til fremtidige kampe
                    </label>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div><label className="text-xs text-slate-500 block mb-1">{matchKind === "friendly" ? "Max spillere pr. hold" : "Max antal spillere"}</label><input type="number" min="1" value={maxPlayers} onChange={(e) => setMaxPlayers(e.target.value)} disabled={!!ligaMatch} readOnly={!!ligaMatch} placeholder="fx 4" className={`border border-slate-300 rounded-lg px-3 py-2 text-sm w-full ${ligaMatch ? "bg-slate-100 text-slate-500 cursor-not-allowed" : ""}`} />{ligaMatch && <p className="text-xs text-slate-400 mt-1">Fastsat i ligaindstillingerne</p>}</div>
                <div><label className="text-xs text-slate-500 block mb-1">Deadline for svar</label><input type="date" value={deadline} onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }} onChange={(e) => setDeadline(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full cursor-pointer" /></div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Synlighed</label>
                <div className="flex gap-4 text-sm">
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="radio" checked={visibility === "invited"} onChange={() => setVisibility("invited")} /> Kun inviterede</label>
                  <label className="flex items-center gap-1.5 cursor-pointer"><input type="radio" checked={visibility === "all"} onChange={() => setVisibility("all")} /> Alle på holdet</label>
                </div>
              </div>
            </>
          )}

          {(isMatch ? step === "details" : step === "form") && (<>
          <label className="text-sm text-slate-700 flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={allowComments} onChange={(e) => setAllowComments(e.target.checked)} /> Tillad kommentarer
          </label>

          <div>
            <label className="cursor-pointer border border-slate-300 text-slate-700 text-sm font-medium px-3 py-2 rounded-lg hover:bg-slate-100 inline-flex items-center gap-1"><Plus size={14} /> {image ? "Skift fil/billede" : "Vedhæft fil/billede"}<input type="file" accept="image/*" className="hidden" onChange={onFile} /></label>
            {image && <img src={image} alt="" className="mt-2 max-h-40 rounded-lg border border-slate-200" />}
          </div>
          </>)}

          {isMatch && step === "details" && !canInvite && (
            <p className="text-xs text-amber-600">Udfyld <b>titel</b>, <b>dato</b>, <b>starttidspunkt</b> og <b>spillested</b>, før du kan sende invitationen.</p>
          )}
          {err && <p className="text-sm text-rose-600">{err}</p>}
          </>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-t border-slate-100">
          <div>
            {isMatch && step !== "type" && (
              <button onClick={() => setStep(step === "details" ? "players" : step === "players" ? (ligaMatch ? "players" : ((teams.length > 1 || matchKind === "friendly") ? "team" : "type")) : "type")} disabled={ligaMatch && step === "players"} className="text-slate-500 text-sm px-3 py-2 rounded-lg hover:bg-slate-100 disabled:opacity-30">← Tilbage</button>
            )}
            {!isMatch && step === "form" && teams.length > 1 && (
              <button onClick={() => setStep("postteam")} className="text-slate-500 text-sm px-3 py-2 rounded-lg hover:bg-slate-100">← Tilbage</button>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setConfirmCancel(true)} className="text-slate-500 text-sm px-4 py-2 rounded-lg hover:bg-slate-100">Annullér</button>
            {isMatch && step === "team" && (
              <button onClick={() => { if (!teamId) { setErr("Vælg dit hold først."); return; } if (matchKind === "friendly" && !opponentId) { setErr("Vælg et modstanderhold."); return; } setErr(""); setStep("players"); }} className="bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Næste: spillere →</button>
            )}
            {isMatch && step === "players" && (
              <button onClick={() => { if (recips.length === 0 && !iJoin) { setErr("Vælg mindst én deltager."); return; } setErr(""); setStep("details"); }} className="bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Næste: detaljer →</button>
            )}
            {!isMatch && step === "postteam" && (
              <button onClick={() => { if (!teamId) { setErr("Vælg et hold først."); return; } setErr(""); setStep("form"); }} className="bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Næste →</button>
            )}
            {((isMatch && step === "details") || (!isMatch && step === "form")) && <button onClick={submit} disabled={isMatch && !canInvite} title={isMatch && !canInvite ? "Udfyld titel, dato, starttidspunkt og spillested" : ""} className="bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed">{isMatch ? "Invitér" : "Slå indlæg op"}</button>}
          </div>
        </div>
      </div>
      {confirmCancel && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" onClick={() => setConfirmCancel(false)}>
          <div className="bg-white rounded-2xl shadow-xl p-5 max-w-xs w-full" onClick={(e) => e.stopPropagation()}>
            <div className="font-semibold text-slate-800 mb-1 flex items-center gap-2"><AlertTriangle size={18} className="text-amber-500" /> Er du sikker?</div>
            <p className="text-sm text-slate-500 mb-4">{isMatch ? "Kampkladden slettes, og dine indtastninger går tabt." : "Indlægget slettes, og dine indtastninger går tabt."}</p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setConfirmCancel(false)} className="text-slate-600 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortsæt redigering</button>
              <button onClick={onClose} className="bg-rose-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-700">Ja, kassér</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Opslagstavle (indlæg fra egne hold) ---------- */
function fmtWhenTs(ts) { if (!ts) return ""; const d = new Date(ts); const pad = (n) => String(n).padStart(2, "0"); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} kl. ${pad(d.getHours())}:${pad(d.getMinutes())}`; }

// Kompakt 4-trins proces-bjælke (samme på kalenderbrik og liga-holdkamp): Planlagt → Inviteret → Bekræftet → Spillet
const MATCH_STAGE_LABELS = ["Ikke planlagt", "Planlagt", "Inviteret", "Bekræftet", "Spillet"];
const matchProcStage = (m) => m.status === "played" ? 4 : (m.awayResponse === "accepted" ? 3 : (m.awayInvitedAt ? 2 : (m.call ? 1 : 0)));
function MatchProgressBar({ stage = 0, declined = false }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 shrink-0">
        {[1, 2, 3, 4].map((s) => <span key={s} className={`h-1.5 w-5 rounded-full ${declined ? "bg-slate-200" : (stage >= s ? "bg-indigo-600" : "bg-slate-200")}`} />)}
      </div>
      <span className={`text-[11px] font-semibold ${declined ? "text-rose-600" : "text-slate-500"}`}>{declined ? "Afslået" : MATCH_STAGE_LABELS[stage || 0]}</span>
    </div>
  );
}
const REACTION_EMOJIS = ["👍", "❤️", "🎾", "🔥", "😂", "👏"];
function ReactionBar({ reactions, myPersonId, onReact, compact }) {
  const [pick, setPick] = useState(false);
  const used = REACTION_EMOJIS.filter((e) => (reactions?.[e] || []).length > 0);
  const sz = compact ? "px-1.5 py-0.5 text-xs" : "px-2 py-0.5 text-sm";
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {used.map((e) => {
        const list = reactions[e] || [];
        const reacted = list.includes(myPersonId);
        return (
          <button key={e} onClick={() => onReact(e)} title={`${list.length} reaktion${list.length === 1 ? "" : "er"}`} className={`inline-flex items-center gap-1 rounded-full border ${sz} ${reacted ? "bg-indigo-50 border-indigo-300" : "border-slate-200 hover:bg-slate-50"}`}>
            <span>{e}</span><b className="text-xs text-slate-600">{list.length}</b>
          </button>
        );
      })}
      <div className="relative">
        <button onClick={() => setPick((o) => !o)} title="Reagér" className={`inline-flex items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 ${compact ? "w-6 h-6" : "w-7 h-7"}`}><Plus size={compact ? 12 : 14} /></button>
        {pick && (
          <>
            <div className="fixed inset-0 z-20" onClick={() => setPick(false)} />
            <div className="absolute left-0 top-full mt-1 z-30 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 flex gap-1">
              {REACTION_EMOJIS.map((e) => <button key={e} onClick={() => { onReact(e); setPick(false); }} className="text-lg w-9 h-9 rounded-lg hover:bg-slate-100 grid place-items-center">{e}</button>)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function PostCard({ post, myPersonId, meName, onEdit, onDelete, onAddComment, onDeleteComment, onReact, onReactComment }) {
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [eTitle, setETitle] = useState(post.title || "");
  const [eText, setEText] = useState(post.text || "");
  const [eComments, setEComments] = useState(post.allowComments !== false);
  const [cText, setCText] = useState("");
  const [cFile, setCFile] = useState(null); // { name, url, type }
  const [showComments, setShowComments] = useState(false);
  const onCommentFile = (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setCFile({ name: f.name, url: reader.result, type: f.type || "" });
    reader.readAsDataURL(f);
    e.target.value = "";
  };
  const sendComment = () => {
    if (!cText.trim() && !cFile) return;
    onAddComment(post.clubId, post.id, cText, cFile);
    setCText(""); setCFile(null); setShowComments(true);
  };
  const mine = post.personId === myPersonId;
  const comments = post.comments || [];
  const reactions = post.reactions || {};
  const saveEdit = () => { onEdit(post.clubId, post.id, { title: eTitle.trim(), text: eText.trim(), allowComments: eComments }); setEditing(false); };
  return (
    <li className="border border-slate-200 rounded-2xl bg-white p-4">
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-800 grid place-items-center text-sm font-bold shrink-0">{(post.author || "?").slice(0, 1).toUpperCase()}</span>
          <div>
            <div className="text-sm font-semibold text-slate-800 leading-tight">{shortName(post.author) || "Spiller"}</div>
            <div className="text-xs text-slate-400">{fmtWhenTs(post.at)}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Pill tone="blue">{post.clubName}</Pill>
          {mine && (
            <div className="relative">
              <button onClick={() => setMenu((o) => !o)} className="w-8 h-8 grid place-items-center rounded-lg hover:bg-slate-100 text-slate-500" title="Indstillinger">⋯</button>
              {menu && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-slate-200 rounded-xl shadow-lg z-30 overflow-hidden py-1">
                    <button onClick={() => { setMenu(false); setEditing(true); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2"><Settings size={14} /> Redigér opslag</button>
                    <button onClick={() => { setMenu(false); setConfirmDel(true); }} className="w-full text-left px-3 py-2 text-sm hover:bg-rose-50 text-rose-700 flex items-center gap-2 border-t border-slate-100"><X size={14} /> Slet opslag</button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {editing ? (
        <div className="space-y-2">
          <input value={eTitle} onChange={(e) => setETitle(e.target.value)} placeholder="Titel" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full font-semibold" />
          <textarea value={eText} onChange={(e) => setEText(e.target.value)} rows={3} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer"><input type="checkbox" checked={eComments} onChange={(e) => setEComments(e.target.checked)} /> Tillad kommentarer</label>
          <div className="flex gap-2">
            <button onClick={saveEdit} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800">Gem ændringer</button>
            <button onClick={() => { setEditing(false); setETitle(post.title || ""); setEText(post.text || ""); setEComments(post.allowComments !== false); }} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
          </div>
        </div>
      ) : (
        <>
          {post.title && <div className="font-bold text-slate-900 mb-1">{post.title}</div>}
          {post.text && <div className="text-sm text-slate-700 whitespace-pre-wrap">{post.text}</div>}
          {post.image && <img src={post.image} alt="" className="mt-2 max-h-72 rounded-lg border border-slate-200" />}
        </>
      )}

      {confirmDel && (
        <div className="mt-3 bg-rose-50 border border-rose-200 rounded-lg p-3">
          <div className="text-sm text-rose-800 mb-2">Slet dette opslag permanent?</div>
          <div className="flex gap-2">
            <button onClick={() => onDelete(post.clubId, post.id)} className="bg-rose-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-700">Ja, slet opslaget</button>
            <button onClick={() => setConfirmDel(false)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fortryd</button>
          </div>
        </div>
      )}

      {!editing && (
        <div className="mt-3">
          <ReactionBar reactions={reactions} myPersonId={myPersonId} onReact={(e) => onReact(post.clubId, post.id, e)} />
        </div>
      )}

      {!editing && post.allowComments !== false && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          {comments.length > 0 && (
            <button onClick={() => setShowComments((s) => !s)} className="text-xs text-indigo-700 font-medium hover:underline mb-2">{showComments ? "Skjul" : "Vis"} {comments.length} kommentar{comments.length === 1 ? "" : "er"}</button>
          )}
          {showComments && comments.map((c) => (
            <div key={c.id} className="flex items-start gap-2 mb-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 grid place-items-center text-xs font-bold shrink-0 mt-0.5">{(c.author || "?").slice(0, 1).toUpperCase()}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs"><b className="text-slate-800">{shortName(c.author)}</b> <span className="text-slate-400">{fmtWhenTs(c.at)}</span></div>
                {c.text && <div className="text-sm text-slate-700 whitespace-pre-wrap">{c.text}</div>}
                {c.attachment && (c.attachment.type || "").startsWith("image/")
                  ? <img src={c.attachment.url} alt={c.attachment.name} className="mt-1 max-h-56 rounded-lg border border-slate-200" />
                  : c.attachment
                    ? <a href={c.attachment.url} download={c.attachment.name} className="mt-1 inline-flex items-center gap-1.5 text-sm text-indigo-700 hover:underline border border-slate-200 rounded-lg px-2 py-1"><ClipboardList size={13} /> {c.attachment.name}</a>
                    : null}
                <div className="mt-1"><ReactionBar reactions={c.reactions} myPersonId={myPersonId} onReact={(e) => onReactComment(post.clubId, post.id, c.id, e)} compact /></div>
              </div>
              {c.personId === myPersonId && <button onClick={() => onDeleteComment(post.clubId, post.id, c.id)} className="text-slate-400 hover:text-rose-600 text-xs shrink-0">Slet</button>}
            </div>
          ))}
          {cFile && (
            <div className="flex items-center gap-2 mb-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5">
              {(cFile.type || "").startsWith("image/") ? <img src={cFile.url} alt="" className="w-8 h-8 rounded object-cover" /> : <ClipboardList size={16} className="text-slate-500" />}
              <span className="text-xs text-slate-600 flex-1 truncate">{cFile.name}</span>
              <button onClick={() => setCFile(null)} className="text-slate-400 hover:text-rose-600"><X size={14} /></button>
            </div>
          )}
          <div className="flex items-center gap-2 mt-1">
            <label className="cursor-pointer w-8 h-8 grid place-items-center rounded-lg border border-slate-300 text-slate-500 hover:bg-slate-50 shrink-0" title="Vedhæft fil eller billede">
              <Plus size={15} /><input type="file" className="hidden" onChange={onCommentFile} />
            </label>
            <input value={cText} onChange={(e) => setCText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") sendComment(); }} placeholder="Skriv en kommentar…" className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm flex-1" />
            <button onClick={sendComment} className="bg-indigo-700 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-800 shrink-0">Send</button>
          </div>
        </div>
      )}
    </li>
  );
}

function OpslagstavleView({ container, myPersonId, meName, onEditPost, onDeletePost, onAddComment, onDeleteComment, onReact, onReactComment }) {
  const myClubs = (container.clubs || []).filter((c) => (c.players || []).some((p) => p.personId === myPersonId));
  const [selected, setSelected] = useState(() => myClubs.map((c) => c.id));
  const toggle = (id) => setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  const allPosts = myClubs.flatMap((c) => (c.posts || []).map((p) => ({ ...p, clubId: c.id, clubName: c.name })));
  const shown = allPosts.filter((p) => selected.includes(p.clubId)).sort((a, b) => (b.at || 0) - (a.at || 0));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-indigo-900">Opslagstavle</h1>
        <p className="text-sm text-slate-500 mt-0.5">Indlæg fra dine hold. Filtrér på, hvilke holds indlæg du vil se.</p>
      </div>

      {myClubs.length === 0 ? <Empty>Du er ikke tilknyttet nogen hold endnu.</Empty> : (
        <>
          {myClubs.length > 1 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide mr-1">Vis hold:</span>
              {myClubs.map((c) => {
                const on = selected.includes(c.id);
                return (
                  <button key={c.id} onClick={() => toggle(c.id)} className={`text-sm font-medium px-3 py-1.5 rounded-full border transition-colors ${on ? "bg-indigo-700 text-white border-indigo-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`}>
                    {c.name}
                  </button>
                );
              })}
              <button onClick={() => setSelected(selected.length === myClubs.length ? [] : myClubs.map((c) => c.id))} className="text-xs text-indigo-700 font-medium hover:underline ml-1">{selected.length === myClubs.length ? "Skjul alle" : "Vis alle"}</button>
            </div>
          )}

          {shown.length === 0 ? <Empty>Ingen indlæg at vise. {selected.length === 0 ? "Vælg mindst ét hold ovenfor." : "Opret et opslag for at komme i gang."}</Empty> : (
            <ul className="space-y-3">
              {shown.map((p) => (
                <PostCard key={p.clubId + ":" + p.id} post={p} myPersonId={myPersonId} meName={meName} onEdit={onEditPost} onDelete={onDeletePost} onAddComment={onAddComment} onDeleteComment={onDeleteComment} onReact={onReact} onReactComment={onReactComment} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

/* ---------- Vælger: uplanlagte ligakampe ---------- */
function LigakampPickerModal({ container, myPersonId, onOpenMatch, onClose }) {
  const leagues = (container.leagues || []).filter((lg) => lg.status !== "archived");
  const mine = leagues.map((lg) => ({ lg, teamId: (lg.players.find((p) => p.personId === myPersonId) || {}).teamId })).filter((x) => x.teamId);
  const registered = mine.length > 0;
  const allMatches = mine.flatMap(({ lg, teamId }) => (lg.matches || []).filter((m) => (m.home === teamId || m.away === teamId) && m.status !== "bye").map((m) => ({ lg, m, teamId, isHome: m.home === teamId })));
  // Hjemmekampe man selv skal planlægge (uden fastsat tidspunkt)
  const unplanned = allMatches.filter(({ m, isHome }) => isHome && !m.date && m.status !== "played");
  const dlFor = (lg, m) => lg.proposalDeadline || (lg.roundDeadlines || {})[m.round] || null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 sticky top-0 bg-white">
          <div className="font-bold text-indigo-900 flex items-center gap-2"><Trophy size={18} className="text-amber-500" /> Planlæg ligakamp</div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X size={20} /></button>
        </div>
        <div className="p-5">
          {!registered ? (
            <Empty>Du er ikke tilmeldt nogen liga.</Empty>
          ) : unplanned.length === 0 ? (
            <Empty>Alle dine hjemmekampe er planlagt.</Empty>
          ) : (
            <>
              <p className="text-sm text-slate-500 mb-3">Vælg en hjemmekamp, der mangler at blive planlagt. Vælg derefter spillere og tidspunkt som ved en holdkamp.</p>
              <ul className="space-y-2">
                {unplanned.map(({ lg, m, teamId }) => {
                  const oppId = m.away;
                  const dl = dlFor(lg, m);
                  const overdue = dl && dl < isoDate(new Date());
                  return (
                    <li key={lg.id + ":" + m.id}>
                      <button onClick={() => onOpenMatch(lg.id, m.id)} className="w-full text-left border border-slate-200 rounded-xl px-3 py-2.5 hover:border-indigo-400 hover:bg-indigo-50/40 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-800 truncate">Hjemme mod {teamName(lg, oppId)}</div>
                          <div className="text-xs text-slate-500">{lg.name} · runde {m.round}{m.status === "proposed" ? " · forslag afventer svar" : ""}</div>
                          {dl && <div className={`text-xs mt-0.5 ${overdue ? "text-rose-600 font-medium" : "text-amber-600"}`}>Planlægges inden {fmtDate(dl)}{overdue ? " · overskredet" : ""}</div>}
                        </div>
                        <span className="shrink-0 text-indigo-700 text-sm font-medium flex items-center gap-1">Planlæg <ChevronRight size={15} /></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Viser et banner, når der er udgivet en nyere version end den, der kører nu.
function UpdateBanner() {
  const [stale, setStale] = useState(false);
  useEffect(() => {
    let mounted = true;
    const current = (buildVersion && buildVersion.v) || "";
    const check = async () => {
      try {
        const base = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) || "/";
        const r = await fetch(`${base}version.json?t=${Date.now()}`, { cache: "no-store" });
        if (!r.ok) return;
        const d = await r.json();
        if (mounted && d && d.v && current && current !== "initial" && d.v !== current) setStale(true);
      } catch (e) { /* offline e.l. — ignorér */ }
    };
    check();
    const id = setInterval(check, 60000);
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);
    return () => { mounted = false; clearInterval(id); window.removeEventListener("focus", onFocus); };
  }, []);
  if (!stale) return null;
  return (
    <div className="fixed left-0 right-0 z-[80] px-3" style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}>
      <div className="mx-auto max-w-md rounded-xl px-4 py-3 flex items-center gap-3 shadow-2xl" style={{ background: THEME.goldGrad, color: THEME.goldText }}>
        <RefreshCw size={18} className="shrink-0" />
        <span className="font-bold text-sm flex-1 leading-tight">Ny version af TimmLiga er klar.</span>
        <button onClick={() => { try { location.reload(); } catch (e) {} }} className="shrink-0 bg-black/85 text-white text-sm font-bold px-3 py-1.5 rounded-lg">Opdater</button>
      </div>
    </div>
  );
}

// Hint til nye brugere om at gemme web-appen på hjemmeskærmen.
function AddToHomeHint() {
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    try {
      const standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
      const dismissed = localStorage.getItem("timmliga-a2hs-dismissed") === "1";
      if (standalone || dismissed) return;
      const ua = (navigator.userAgent || "").toLowerCase();
      setIos(/iphone|ipad|ipod/.test(ua) || (/macintosh/.test(ua) && "ontouchend" in document));
      const t = setTimeout(() => setShow(true), 1500); // lille forsinkelse, så den ikke blokerer med det samme
      return () => clearTimeout(t);
    } catch (e) { /* ignorér */ }
  }, []);
  const dismiss = () => { try { localStorage.setItem("timmliga-a2hs-dismissed", "1"); } catch (e) {} setShow(false); };
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[85] bg-black/40 flex items-end sm:items-center justify-center sm:p-4" onClick={dismiss}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-sm p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 mb-2">
          <span className="w-9 h-9 grid place-items-center rounded-xl shrink-0" style={{ background: THEME.goldGrad, color: THEME.goldText }}><Home size={18} /></span>
          <h3 className="font-black text-slate-900 text-lg">Gem TimmLiga som app</h3>
        </div>
        <p className="text-sm text-slate-600 leading-snug">Læg TimmLiga på din hjemmeskærm, så åbner den som en rigtig app — i fuld skærm og med ét tryk.</p>
        <div className="mt-3 rounded-xl bg-slate-50 border border-slate-100 p-3 text-sm text-slate-700 leading-snug">
          {ios ? (
            <>Tryk på <b>Del</b>-knappen <span className="inline-block">􀈂</span> nederst i Safari → vælg <b>“Føj til hjemmeskærm”</b>.</>
          ) : (
            <>Åbn browserens menu (⋮) → vælg <b>“Installer app”</b> eller <b>“Føj til hjemmeskærm”</b>.</>
          )}
        </div>
        <div className="mt-4 flex gap-2">
          <button onClick={dismiss} className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm">Ikke nu</button>
          <button onClick={dismiss} className="flex-1 py-2.5 rounded-xl text-sm font-bold" style={{ background: THEME.goldGrad, color: THEME.goldText }}>Forstået</button>
        </div>
      </div>
    </div>
  );
}

export default function App({ authEmail = null, onSignOut = null }) {
  const [container, setContainer] = useState(null); // { leagues, activeLeagueId }
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState({ role: "guest" });
  const [tab, setTab] = useState("signup");
  const [welcome, setWelcome] = useState(null); // lille velkomst til netop indloggede inviterede
  const [openLeagueId, setOpenLeagueId] = useState(null);
  const [theme, setTheme] = useState("light");
  const [readNotifsMap, setReadNotifsMap] = useState({});
  const [openEventTarget, setOpenEventTarget] = useState(null);
  const [openMatchTarget, setOpenMatchTarget] = useState(null);
  const [leagueMatchTarget, setLeagueMatchTarget] = useState(null);
  useEffect(() => { (async () => { try { const r = await window.storage.get("padel_read_notifs", true); if (r && r.value) { const parsed = JSON.parse(r.value); setReadNotifsMap(parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {}); } } catch (e) {} })(); }, []);
  const markNotifRead = (id) => setReadNotifsMap((prev) => { if (!id || !myPersonId) return prev; const cur = prev[myPersonId] || []; if (cur.includes(id)) return prev; const next = { ...prev, [myPersonId]: [...cur, id] }; try { window.storage.set("padel_read_notifs", JSON.stringify(next), true); } catch (e) {} return next; });
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const [skin, setSkin] = useState("sticker"); // sticker | riso | padel
  useEffect(() => { (async () => { try { const r = await window.storage.get("padel_skin_v1", true); if (r && r.value) setSkin(r.value); } catch (e) {} })(); }, []);
  const chooseSkin = (s) => { setSkin(s); try { window.storage.set("padel_skin_v1", s, true); } catch (e) {} };
  const skinClass = skin === "padel" ? "skin-padel" : "skin"; // riso udgået → falder tilbage til sticker

  useEffect(() => {
    (async () => {
      let c = await loadState();
      if (!c) { c = ensureAllClubs(seedContainer()); await saveState(c); }
      else if (!Array.isArray(c.leagues) || c.leagues.length === 0) {
        // Self-heal: appen kræver mindst én liga for ikke at crashe. Opret en tom start-liga.
        const lg = createLeague("Min liga", false);
        c = { ...c, leagues: [lg], activeLeagueId: lg.id };
        await saveState(c);
      }
      setContainer(c); setLoading(false);
    })();
  }, []);

  // Live-synkronisering: når en anden bruger/enhed ændrer den delte liga-tilstand,
  // opdateres denne session automatisk (så man kan "følge med" i realtid).
  useEffect(() => {
    if (typeof window === "undefined" || !window.storage || !window.storage.subscribe) return;
    const unsub = window.storage.subscribe(STORE_KEY, (val) => {
      try { const parsed = JSON.parse(val); if (parsed && parsed.leagues) setContainer((prev) => parsed); } catch (e) {}
    });
    return () => { try { unsub && unsub(); } catch (e) {} };
  }, []);

  const saveContainer = (next) => {
    const normalized = { ...next, leagues: (next.leagues || []).map(normalizeLeagueStatus) };
    saveState(normalized);
    return normalized;
  };

  // Muterer HELE beholderen (bruges til liga-administration)
  const updateContainer = (mutator) => {
    setContainer((prev) => saveContainer(typeof mutator === "function" ? mutator(prev) : mutator));
  };

  // Liga-scopet update: muterer kun den aktive liga, så alle skærme kan bruges uændret
  const update = (mutator) => {
    setContainer((prev) => {
      const next = {
        ...prev,
        leagues: prev.leagues.map((lg) =>
          lg.id === prev.activeLeagueId ? (typeof mutator === "function" ? mutator(lg) : mutator) : lg
        ),
      };
      return saveContainer(next);
    });
  };

  const reset = async () => {
    const c = ensureAllClubs(seedContainer()); setContainer(c); await saveState(c);
    setMe({ role: "guest" }); setTab("overview");
  };

  // Ryd ALLE demo-/eksempeldata og start på en ren tavle. Beholder dig selv som bruger (admin),
  // så du bliver logget ind. Kan kun kaldes af super-admin (knappen vises kun der).
  const cleanStart = async () => {
    const keep = meRecord ? [{ ...meRecord, teamId: null }] : [];
    const lg = { ...createLeague("Min liga", false), ownerId: meRecord ? meRecord.personId : null, description: "" };
    const c = { leagues: [lg], clubs: [], players: keep, friendlies: [], joinRequests: [], leagueAdmins: [], captainOffers: [], invitations: [], venues: [], activeLeagueId: lg.id };
    setContainer(c); await saveState(c);
    if (keep[0]) setMe({ role: "player", playerId: keep[0].id, teamId: null });
    setTab("ligaadmin");
  };

  const logout = async () => {
    try { await window.storage.delete("padelliga-login", false); } catch (e) { /* ignorér */ }
    autoLoginDone = true; // undgå auto-login igen i denne indlæsning
    setMe({ role: "guest" }); setTab("signup");
    if (onSignOut) { try { await onSignOut(); } catch (e) { /* ignorér */ } } // log også ud af Firebase
  };

  const switchLeague = (id, toTab = "overview") => {
    setContainer((prev) => saveContainer({ ...prev, activeLeagueId: id }));
    // Behold admin og klub-kaptajn (klub-identitet er liga-uafhængig); liga-holdkaptajn nulstilles
    setMe((m) => (m.role === "admin" || (m.role === "captain" && m.clubId) ? m : { role: "guest" }));
    setTab(toTab);
  };

  const switchLeagueQuiet = (id) => updateContainer((prev) => ({ ...prev, activeLeagueId: id }));
  const addLeague = (name, doubleRound, ownerId = null, description = "", opts = {}) => {
    const base = createLeague(name, doubleRound);
    const lg = {
      ...base,
      ownerId: ownerId || null,
      description: (description || "").trim(),
      config: { ...base.config, ...(opts.config || {}) },
      registrationDeadline: opts.registrationDeadline || null,
      minTeams: opts.minTeams != null ? opts.minTeams : null,
      maxTeams: opts.maxTeams != null ? opts.maxTeams : null,
      audience: opts.audience || "all",
      invitedClubs: opts.audience === "selected" ? [] : (base.invitedClubs || []),
      periodStart: opts.periodStart || null,
      periodEnd: opts.periodEnd || null,
    };
    updateContainer((prev) => ({ ...prev, leagues: [...prev.leagues, lg], activeLeagueId: lg.id }));
    if (ownerId) { setTab("ligaadmin"); }
    else { setMe((m) => (m.role === "admin" ? m : { role: "guest" })); setTab("admin"); }
  };
  const toggleLeagueAdmin = (personId) => updateContainer((prev) => {
    const cur = prev.leagueAdmins || [];
    return { ...prev, leagueAdmins: cur.includes(personId) ? cur.filter((x) => x !== personId) : [...cur, personId] };
  });

  // Rolle-ansøgninger: spiller → kaptajn, kaptajn → admin. Godkendes af admin/super-admin.
  const requestRole = (role) => updateContainer((prev) => {
    if (!myPersonId) return prev;
    const reqs = prev.roleRequests || [];
    if (reqs.some((r) => r.personId === myPersonId && r.requestedRole === role && r.status === "pending")) return prev;
    return { ...prev, roleRequests: [...reqs, { id: `rr-${Date.now()}`, personId: myPersonId, name: meName, email: (meRecord && meRecord.email) || "", requestedRole: role, status: "pending", createdAt: new Date().toISOString() }] };
  });
  // Ansøg om at blive kaptajn på de hold man er med på – sendes til holdets nuværende kaptajn
  const applyForCaptain = () => updateContainer((prev) => {
    if (!myPersonId) return prev;
    const reqs = prev.roleRequests || [];
    const newReqs = [];
    (prev.clubs || []).forEach((c) => {
      const isMember = (c.players || []).some((p) => p.personId === myPersonId);
      const cap = (c.players || []).find((p) => p.id === c.captainId);
      const amCap = cap && cap.personId === myPersonId;
      const already = reqs.some((r) => r.personId === myPersonId && r.requestedRole === "captain" && r.status === "pending" && r.teamId === c.id);
      if (!isMember || amCap || already) return;
      newReqs.push({ id: `rr-${Date.now()}-${c.id}`, personId: myPersonId, name: meName, email: (meRecord && meRecord.email) || "", requestedRole: "captain", teamId: c.id, teamName: c.name, captainPersonId: cap ? cap.personId : null, status: "pending", createdAt: new Date().toISOString() });
    });
    if (!newReqs.length) return prev;
    return { ...prev, roleRequests: [...reqs, ...newReqs] };
  });
  // Holdets kaptajn godkender/afviser en ansøgning. Godkendelse = kaptajn-overdragelse (afgående kaptajn forbliver spiller).
  const resolveTeamCaptainRequest = (reqId, approve) => updateContainer((prev) => {
    const reqs = prev.roleRequests || [];
    const r = reqs.find((x) => x.id === reqId); if (!r) return prev;
    let next = { ...prev, roleRequests: reqs.map((x) => x.id === reqId ? { ...x, status: approve ? "approved" : "rejected" } : x) };
    if (approve && r.teamId) {
      next = { ...next, clubs: (next.clubs || []).map((c) => {
        if (c.id !== r.teamId) return c;
        const newCapId = (c.players || []).find((p) => p.personId === r.personId)?.id;
        if (!newCapId) return c;
        return { ...c, captainId: newCapId, viceCaptainId: c.viceCaptainId === newCapId ? null : c.viceCaptainId };
      }) };
      const pool = next.captainPool || [];
      if (!pool.includes(r.personId)) next = { ...next, captainPool: [...pool, r.personId] };
    }
    return next;
  });
  const saveAmericano = (t) => updateContainer((prev) => ({ ...prev, americano: [...(prev.americano || []), t] }));
  const updateAmericano = (id, mut) => updateContainer((prev) => ({ ...prev, americano: (prev.americano || []).map((t) => t.id === id ? mut(t) : t) }));
  const deleteAmericano = (id) => updateContainer((prev) => ({ ...prev, americano: (prev.americano || []).filter((t) => t.id !== id) }));

  const resolveRoleRequest = (id, approve) => updateContainer((prev) => {
    const reqs = prev.roleRequests || [];
    const r = reqs.find((x) => x.id === id); if (!r) return prev;
    let next = { ...prev, roleRequests: reqs.map((x) => x.id === id ? { ...x, status: approve ? "approved" : "rejected" } : x) };
    if (approve && r.requestedRole === "admin") { const la = next.leagueAdmins || []; if (!la.includes(r.personId)) next = { ...next, leagueAdmins: [...la, r.personId] }; }
    if (approve && r.requestedRole === "captain") { next = { ...next, captainPool: Array.from(new Set([...(next.captainPool || []), r.personId])) }; }
    return next;
  });

  const startLeague = () => {
    update((lg) => {
      const n = (lg.teams || []).length;
      if (lg.minTeams && n < lg.minTeams) { alert(`Ligaen kræver mindst ${lg.minTeams} hold for at kunne starte. Der er tilmeldt ${n}.`); return lg; }
      if (n < 2) { alert("Der skal være mindst 2 hold for at starte ligaen."); return lg; }
      return { ...lg, status: "started", currentRound: 1, startedAt: isoDate(new Date()) };
    });
  };

  // Åbn en kladde-liga for tilmelding (sætter status + tilmeldingsfrist)
  const openForRegistration = (regDeadline) => {
    update((lg) => ({ ...lg, status: "open", registrationDeadline: regDeadline || lg.registrationDeadline }));
  };
  const setRegistrationDeadline = (iso) => update((lg) => ({ ...lg, registrationDeadline: iso || null }));

  // Opret en selvstændig holdkaptajn/klub (uden liga-tilknytning)
  const createClub = (teamName, captainName, captainEmail) => {
    const id = "club-" + Math.random().toString(36).slice(2, 7);
    const cid = `${id}-c`;
    const captain = { id: cid, personId: `pp-${cid}`, name: captainName || "Kaptajn", email: captainEmail || "", teamId: id, availability: [], blocked: [], invited: false, token: makeToken() };
    const club = { id, name: teamName || "Nyt hold", code: genClubCode(container.clubs || []), captainId: cid, viceCaptainId: null, playerIds: [cid], venues: [], matches: [], players: [captain] };
    updateContainer((prev) => ({ ...prev, clubs: [...(prev.clubs || []), club] }));
  };

  // Unik 4-cifret holdkode
  const genClubCode = (clubs) => {
    let c; do { c = String(Math.floor(1000 + Math.random() * 9000)); } while (clubs.some((x) => String(x.code) === c));
    return c;
  };

  // Selvbetjent tilmelding: opret dig som spiller og opret dit eget hold (bliver kaptajn)
  const signupCreateTeam = (playerName, playerEmail, teamName, password) => {
    const id = "club-" + Math.random().toString(36).slice(2, 7);
    const cid = `${id}-c`;
    const code = genClubCode(container.clubs || []);
    const captain = { id: cid, personId: `pp-${cid}`, name: playerName, email: playerEmail, password: password || null, teamId: id, availability: [], blocked: [], invited: true, token: makeToken() };
    const club = { id, name: teamName, code, captainId: cid, viceCaptainId: null, playerIds: [cid], venues: [], matches: [], players: [captain] };
    updateContainer((prev) => ({ ...prev, clubs: [...(prev.clubs || []), club] }));
    return club; // login sker først, når brugeren er færdig (så holdkoden kan vises)
  };
  const loginAsCaptain = (clubId) => { setMe({ role: "captain", clubId }); setTab("myteams"); };

  // Selvbetjent tilmelding: tilslut et eksisterende hold via holdkode (bliver almindelig spiller)
  const signupJoinTeam = (playerName, playerEmail, clubId, code, password) => {
    const club = (container.clubs || []).find((c) => c.id === clubId);
    if (!club) return { ok: false, msg: "Holdet blev ikke fundet." };
    if (String(club.code) !== String(code || "").trim()) return { ok: false, msg: "Forkert holdkode." };
    const pid = `${clubId}-p${Date.now()}`;
    const np = { id: pid, personId: `pp-${pid}`, name: playerName, email: playerEmail, password: password || null, teamId: clubId, availability: [], blocked: [], invited: true, token: makeToken() };
    updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === clubId ? { ...c, players: [...c.players, np], playerIds: [...c.playerIds, pid] } : c) }));
    setMe({ role: "player", playerId: pid, teamId: clubId });
    setTab("myself");
    return { ok: true, club };
  };
  const deleteClub = (clubId) => {
    updateContainer((prev) => ({ ...prev, clubs: (prev.clubs || []).filter((c) => c.id !== clubId) }));
    setMe((m) => (m.clubId === clubId ? { role: "guest" } : m));
  };

  // Klub-scoped opdatering af spillere (fx invitation af klub-kaptajnen)
  const updateClub = (clubId, mutator) => {
    setContainer((prev) => {
      const c = (prev.clubs || []).find((x) => x.id === clubId);
      if (!c) return prev;
      const next = typeof mutator === "function" ? mutator({ players: c.players, name: c.name, logo: c.logo, logoVariant: c.logoVariant }) : mutator;
      return saveContainer({ ...prev, clubs: prev.clubs.map((x) => x.id === clubId ? { ...x, ...next } : x) });
    });
  };

  // Et holdnavn er unikt på tværs af klubber og liga-hold
  const isTeamNameTaken = (name, exceptClubId, exceptLeagueTeam) => {
    const nm = (name || "").trim().toLowerCase();
    if (!nm) return false;
    if ((container.clubs || []).some((c) => c.id !== exceptClubId && (c.name || "").toLowerCase() === nm)) return true;
    if ((container.leagues || []).some((lg) => lg.teams.some((t) => !t.clubId && (t.name || "").toLowerCase() === nm && !(exceptLeagueTeam && exceptLeagueTeam.lid === lg.id && exceptLeagueTeam.tid === t.id)))) return true;
    return false;
  };
  // Liga-administrator/administrator kan omdøbe et hold – også selvom kaptajnens frist er overskredet
  const renameTeamAdmin = (rowId, newName) => {
    const nm = (newName || "").trim();
    if (!nm) return { ok: false, msg: "Giv holdet et navn." };
    if (rowId.includes(":")) {
      const [lid, tid] = rowId.split(":");
      if (isTeamNameTaken(nm, null, { lid, tid })) return { ok: false, msg: "Der findes allerede et hold med det navn." };
      setContainer((prev) => saveContainer({ ...prev, leagues: prev.leagues.map((lg) => lg.id === lid ? { ...lg, teams: lg.teams.map((t) => t.id === tid ? { ...t, name: nm } : t) } : lg) }));
    } else {
      if (isTeamNameTaken(nm, rowId)) return { ok: false, msg: "Der findes allerede et hold med det navn." };
      setContainer((prev) => saveContainer({ ...prev, clubs: prev.clubs.map((c) => c.id === rowId ? { ...c, name: nm } : c) }));
    }
    return { ok: true };
  };

  // Tilmeld en klub til en åben liga (klones ind som hold i ligaen)
  const registerClubInLeague = (clubId, leagueId) => {
    setContainer((prev) => {
      const club = (prev.clubs || []).find((c) => c.id === clubId);
      const lgIdx = prev.leagues.findIndex((l) => l.id === leagueId);
      if (!club || lgIdx < 0) return prev;
      const lg = prev.leagues[lgIdx];
      if (lg.status !== "open") { return prev; }
      if (lg.registrationDeadline && isoDate(new Date()) > lg.registrationDeadline) { return prev; }
      if (lg.maxTeams && lg.teams.length >= lg.maxTeams) { alert(`Ligaen er fuld (maks. ${lg.maxTeams} hold).`); return prev; }
      if (lg.teams.some((t) => t.clubId === clubId)) { return prev; }
      const tid = `${lg.id}-t${lg.teams.length + 1}-${Math.random().toString(36).slice(2, 5)}`;
      const idMap = {};
      const newPlayers = club.players.map((sp, i) => { const npid = `${tid}-p${i + 1}`; idMap[sp.id] = npid; return { ...sp, id: npid, teamId: tid }; });
      const team = { id: tid, clubId, name: club.name, captainId: idMap[club.captainId], playerIds: newPlayers.map((p) => p.id), venues: club.venues || [] };
      const teams = [...lg.teams, team];
      const players = [...lg.players, ...newPlayers];
      const nlg = { ...lg, teams, players };
      nlg.matches = rebuildMatches(nlg);
      const leagues = prev.leagues.map((l, i) => i === lgIdx ? nlg : l);
      return saveContainer({ ...prev, leagues, activeLeagueId: leagueId });
    });
  };

  const deleteLeague = (id) => {
    setContainer((prev) => {
      if (prev.leagues.length <= 1) { alert("Der skal være mindst én liga."); return prev; }
      const lg = prev.leagues.find((l) => l.id === id);
      if (lg && lg.status === "started") { alert("En igangværende liga kan ikke slettes. Afslut ligaen først."); return prev; }
      const leagues = prev.leagues.filter((l) => l.id !== id);
      const activeLeagueId = prev.activeLeagueId === id ? leagues[0].id : prev.activeLeagueId;
      return saveContainer({ ...prev, leagues, activeLeagueId });
    });
    setMe((m) => (m.role === "admin" ? m : { role: "guest" }));
  };

  // Afslut en igangværende liga manuelt (status → finished)
  const finishLeague = (id) => {
    setContainer((prev) => saveContainer({ ...prev, leagues: prev.leagues.map((lg) => lg.id === id ? { ...lg, status: "finished" } : lg) }));
  };

  // Arkivér en liga (status → archived) eller genaktivér (gendan tidligere status)
  const archiveLeague = (id, archived) => {
    setContainer((prev) => {
      const leagues = prev.leagues.map((lg) => {
        if (lg.id !== id) return lg;
        if (archived) return { ...lg, prevStatus: lg.status, status: "archived" };
        return { ...lg, status: lg.prevStatus || "draft", prevStatus: undefined };
      });
      let activeLeagueId = prev.activeLeagueId;
      if (archived && id === prev.activeLeagueId) {
        const next = leagues.find((lg) => lg.status !== "archived");
        if (next) activeLeagueId = next.id;
      }
      return saveContainer({ ...prev, leagues, activeLeagueId });
    });
  };

  // Kopiér en ligas opsætning til en ny kladde (uden hold/kampe)
  const copyLeague = (id) => {
    setContainer((prev) => {
      const src = prev.leagues.find((lg) => lg.id === id);
      if (!src) return prev;
      const fresh = createLeague(`${src.name} (kopi)`, src.config.doubleRound);
      fresh.config = { ...src.config };
      fresh.teamNameDeadline = src.teamNameDeadline || null;
      return saveContainer({ ...prev, leagues: [...prev.leagues, fresh], activeLeagueId: fresh.id });
    });
    setTab("admin");
  };

  // Kør en runde mere med de eksisterende hold (tilføjer et nyt sæt kampe)
  const runAnotherRound = (id) => {
    setContainer((prev) => {
      const src = prev.leagues.find((lg) => lg.id === id);
      if (!src || src.teams.length < 2) { alert("Der skal være mindst 2 hold for at køre en runde mere."); return prev; }
      const maxRound = src.matches.length ? Math.max(...src.matches.map((m) => m.round)) : 0;
      const extra = buildMatchesFromRounds(generateRounds(src.teams.map((t) => t.id), src.config.doubleRound))
        .map((m, i) => ({ ...m, id: `${m.id}-x${maxRound}-${i}`, round: m.round + maxRound }));
      const next = { ...src, status: "started", prevStatus: undefined, matches: [...src.matches, ...extra], currentRound: maxRound + 1 };
      return saveContainer({ ...prev, leagues: prev.leagues.map((lg) => lg.id === id ? next : lg), activeLeagueId: id });
    });
  };

  // Delt profil: opdatér en person (navn/email/heatmap) i ALLE ligaer OG klubber
  const updatePerson = (personId, patch) => {
    setContainer((prev) => saveContainer({
      ...prev,
      leagues: prev.leagues.map((lg) => ({
        ...lg,
        players: lg.players.map((p) => p.personId === personId ? { ...p, ...patch } : p),
      })),
      clubs: (prev.clubs || []).map((c) => ({
        ...c,
        players: c.players.map((p) => p.personId === personId ? { ...p, ...patch } : p),
      })),
      players: (prev.players || []).map((p) => p.personId === personId ? { ...p, ...patch } : p),
    }));
  };

  // Tilmelding uden hold: opret en selvstændig spiller og gå direkte til spillersiden
  const signupAsPlayer = (playerName, playerEmail, password) => {
    const pid = "sp-" + Math.random().toString(36).slice(2, 8);
    const np = { id: pid, personId: `pp-${pid}`, name: playerName, email: playerEmail, password: password || null, teamId: null, availability: [], blocked: [], rating: null, invited: false, token: makeToken() };
    updateContainer((prev) => ({ ...prev, players: [...(prev.players || []), np] }));
    setMe({ role: "player", playerId: pid, teamId: null });
    setTab("myself");
    return np;
  };

  // Login med email + adgangskode (matcher spillere oprettet via tilmelding)
  const loginWithCredentials = (email, password) => {
    const em = (email || "").trim().toLowerCase();
    if (!em || !password) return { ok: false, msg: "Indtast email og adgangskode." };
    const hit = (p) => (p.email || "").toLowerCase() === em && p.password != null && String(p.password) === String(password);
    for (const c of (container.clubs || [])) {
      const f = c.players.find(hit);
      if (f) { if (c.captainId === f.id) { setMe({ role: "captain", clubId: c.id, playerId: f.id }); setTab("profile"); } else { setMe({ role: "player", playerId: f.id, teamId: c.id }); setTab("profile"); } return { ok: true }; }
    }
    for (const lg of container.leagues) {
      const f = lg.players.find(hit);
      if (f) { setMe({ role: "player", playerId: f.id, teamId: f.teamId }); setTab("profile"); return { ok: true }; }
    }
    const sp = (container.players || []).find(hit);
    if (sp) { setMe({ role: "player", playerId: sp.id, teamId: null }); setTab("profile"); return { ok: true }; }
    return { ok: false, msg: "Forkert email eller adgangskode." };
  };

  // Afled hvem brugeren er ud fra Firebase-login-emailen (ingen adgangskoder i databasen).
  const resolveMeByEmail = (email) => {
    const em = (email || "").trim().toLowerCase();
    if (!em) return false;
    const hit = (p) => (p.email || "").toLowerCase() === em;
    for (const c of (container.clubs || [])) { const f = c.players.find(hit); if (f) { const cap = c.captainId === f.id; setMe(cap ? { role: "captain", clubId: c.id, playerId: f.id } : { role: "player", playerId: f.id, teamId: c.id }); setTab("profile"); setWelcome({ name: f.name, role: cap ? "kaptajn" : "spiller", team: c.name }); return true; } }
    for (const lg of (container.leagues || [])) { const f = lg.players.find(hit); if (f) { setMe({ role: "player", playerId: f.id, teamId: f.teamId }); setTab("profile"); setWelcome({ name: f.name, role: "spiller", team: teamName(lg, f.teamId) }); return true; } }
    const sp = (container.players || []).find(hit); if (sp) { setMe({ role: "player", playerId: sp.id, teamId: null }); setTab("profile"); setWelcome({ name: sp.name, role: "spiller", team: null }); return true; }
    return false;
  };
  // Når appen er logget ind via Firebase: match emailen til en person og log automatisk ind som dem.
  useEffect(() => {
    if (!authEmail || !container) return;
    if (me.role !== "guest") return;
    if (typeof window !== "undefined") window.__PADEL_AUTH_EMAIL__ = authEmail;
    const found = resolveMeByEmail(authEmail);
    if (!found) setTab("signup"); // ny bruger: opret din profil med SAMME email
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authEmail, container]);

  // Genbrug et helt hold (navn + spillere) fra en anden liga ind i den aktive (kladde)
  const reuseTeamIntoActive = (srcLeagueId, srcTeamId) => {
    setContainer((prev) => {
      const src = prev.leagues.find((l) => l.id === srcLeagueId);
      const srcTeam = src?.teams.find((t) => t.id === srcTeamId);
      if (!srcTeam) return prev;
      const srcPlayers = src.players.filter((p) => srcTeam.playerIds.includes(p.id));
      const activeIdx = prev.leagues.findIndex((l) => l.id === prev.activeLeagueId);
      const active = prev.leagues[activeIdx];
      const tid = `${active.id}-t${active.teams.length + 1}-${Math.random().toString(36).slice(2, 5)}`;
      const idMap = {};
      const newPlayers = srcPlayers.map((sp, i) => {
        const npid = `${tid}-p${i + 1}`;
        idMap[sp.id] = npid;
        return { ...sp, id: npid, teamId: tid }; // beholder personId + profil + heatmap
      });
      const team = {
        id: tid, name: srcTeam.name, captainId: idMap[srcTeam.captainId],
        playerIds: newPlayers.map((p) => p.id), venues: srcTeam.venues || [],
      };
      const teams = [...active.teams, team];
      const players = [...active.players, ...newPlayers];
      const matches = buildMatchesFromRounds(generateRounds(teams.map((t) => t.id), active.config.doubleRound));
      const leagues = prev.leagues.map((l, i) => i === activeIdx ? { ...active, teams, players, matches } : l);
      return saveContainer({ ...prev, leagues });
    });
  };

  // Genbrug en enkelt person ind på et hold i den aktive liga
  const reusePersonIntoTeam = (personId, teamId) => {
    setContainer((prev) => {
      // find personens profil fra en vilkårlig liga eller klub
      let person = null;
      for (const l of prev.leagues) { const f = l.players.find((p) => p.personId === personId); if (f) { person = f; break; } }
      if (!person) for (const c of (prev.clubs || [])) { const f = c.players.find((p) => p.personId === personId); if (f) { person = f; break; } }
      if (!person) return prev;
      const activeIdx = prev.leagues.findIndex((l) => l.id === prev.activeLeagueId);
      const active = prev.leagues[activeIdx];
      const team = active.teams.find((t) => t.id === teamId);
      if (!team) return prev;
      if (active.players.some((p) => p.teamId === teamId && p.personId === personId)) return prev; // undgå dublet
      const npid = `${teamId}-p${Date.now()}-${Math.random().toString(36).slice(2, 4)}`;
      const np = { ...person, id: npid, teamId }; // tilføjes som ALMINDELIG spiller (ikke kaptajn)
      const players = [...active.players, np];
      const teams = active.teams.map((t) => t.id === teamId ? { ...t, playerIds: [...t.playerIds, npid] } : t);
      const leagues = prev.leagues.map((l, i) => i === activeIdx ? { ...active, players, teams } : l);
      return saveContainer({ ...prev, leagues });
    });
  };

  // Genbrug en enkelt person ind i den aktive KLUB (klub-kaptajnens "Mit hold")
  const reusePersonIntoClub = (personId) => {
    setContainer((prev) => {
      const c = (prev.clubs || []).find((x) => x.id === me.clubId);
      if (!c) return prev;
      if (c.players.some((p) => p.personId === personId)) return prev;
      let person = null;
      for (const l of prev.leagues) { const f = l.players.find((p) => p.personId === personId); if (f) { person = f; break; } }
      if (!person) for (const cc of (prev.clubs || [])) { const f = cc.players.find((p) => p.personId === personId); if (f) { person = f; break; } }
      if (!person) return prev;
      const npid = `${c.id}-p${Date.now()}-${Math.random().toString(36).slice(2, 4)}`;
      const np = { ...person, id: npid, teamId: c.id }; // ALMINDELIG spiller i klubben
      const newClub = { ...c, players: [...c.players, np], playerIds: [...c.playerIds, npid] };
      return saveContainer({ ...prev, clubs: prev.clubs.map((x) => x.id === c.id ? newClub : x) });
    });
  };

  // Udeholdets kaptajn svarer på en spilletidspunkt-invitation (fra forsiden)
  const myTeamInLeague = (lg) => lg.teams.find((t) => {
    const cap = lg.players.find((p) => p.id === t.captainId);
    if (cap && cap.personId === myPersonId) return true;
    const viceIds = t.viceCaptainIds || (t.viceCaptainId ? [t.viceCaptainId] : []);
    return viceIds.some((vid) => { const v = lg.players.find((p) => p.id === vid); return v && v.personId === myPersonId; });
  });
  const acceptMatchInvite = (leagueId, matchId, selectedIds) => {
    const sel = Array.isArray(selectedIds) ? selectedIds : [];
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => {
      if (m.id !== matchId || !m.proposal) return m;
      const mine = myTeamInLeague(lg);
      const spots = Math.max(lg.config.playersPerTeam, lg.config.teamSize || lg.config.playersPerTeam);
      const responses = {}; sel.forEach((id) => { responses[id] = "yes"; });
      return { ...m, status: "scheduled", date: m.proposal.date, block: m.proposal.block,
        lineup: { ...(m.proposal.lineup || {}), ...(mine ? { [mine.id]: sel } : {}) }, proposal: null,
        call: mine ? { team: mine.id, date: m.proposal.date, block: m.proposal.block, spots, deadline: null, captainIncluded: false, captainId: mine.captainId, venue: m.venue, responses, order: [...sel], invited: [...sel], confirmedMatch: true } : null,
        lastNote: `Kampen er bekræftet: ${fmtDate(m.proposal.date)} kl. ${m.proposal.block}. Kaptajnen har udvalgt ${sel.length} spiller(e) til holdkortet.` };
    }) })) }));
  };
  const rejectMatchInvite = (leagueId, matchId) => {
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => {
      if (m.id !== matchId || !m.proposal) return m;
      return { ...m, status: "unscheduled", proposal: null, call: null, lastNote: "Det foreslåede tidspunkt blev afvist. Hjemmeholdet må foreslå et nyt." };
    }) })) }));
  };
  const sendInviteToPlayers = (leagueId, matchId) => {
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => {
      if (m.id !== matchId || !m.proposal) return m;
      const mine = myTeamInLeague(lg);
      if (!mine) return m;
      const cap = mine.captainId;
      const spots = Math.max(lg.config.playersPerTeam, lg.config.teamSize || lg.config.playersPerTeam);
      return { ...m, call: {
        team: mine.id, counter: false, date: m.proposal.date, block: m.proposal.block, spots,
        deadline: null, captainIncluded: true, captainId: cap, venue: m.venue,
        responses: cap ? { [cap]: "yes" } : {}, order: cap ? [cap] : [], invited: playersOfTeam(lg, mine.id).map((p) => p.id),
      }, lastNote: `${mine.name}s kaptajn har sendt tidspunktet til spillerne.` };
    }) })) }));
    if (leagueId !== container.activeLeagueId) switchLeague(leagueId);
    setTab("profile");
  };
  // Opsæt kampe direkte fra kampkortet
  const reportMatchResult = (leagueId, matchId, sets) => {
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => m.id === matchId ? { ...m, status: "played", result: { sets }, date: m.date || isoDate(new Date()) } : m) })) }));
  };
  const reportLeagueMatchFull = (leagueId, matchId, lineup, sets, games, played) => {
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => {
      if (lg.id !== leagueId) return lg;
      const partIds = new Set((games || []).flatMap((g) => [...(g.home || []), ...(g.away || [])]));
      return { ...lg, matches: lg.matches.map((m) => {
        if (m.id !== matchId) return m;
        // Fastfrys spillernes niveau på indrapporteringstidspunktet — bevar eksisterende snapshots
        const ratings = { ...((m.result && m.result.ratings) || {}) };
        (lg.players || []).forEach((p) => { if (partIds.has(p.id) && p.rating != null && ratings[p.id] == null) ratings[p.id] = p.rating; });
        return { ...m, status: played ? "played" : m.status, result: { sets, ...(games ? { games } : {}), ...(Object.keys(ratings).length ? { ratings } : {}) }, lineup, date: m.date || isoDate(new Date()) };
      }) };
    }) }));
  };
  const reportEventResult = (clubId, eventId, sets) => {
    updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id !== clubId ? c : ({ ...c, events: (c.events || []).map((ev) => ev.id === eventId ? { ...ev, result: { sets }, resultReportedAt: Date.now() } : ev) })) }));
  };
  // Hjemmeholdets kaptajn foreslår et tidspunkt direkte fra kampkortet
  const proposeMatchTime = (leagueId, matchId, date, block, venue) => {
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => m.id === matchId ? { ...m, status: "proposed", date: null, venue: venue || m.venue, proposal: { by: m.home, date, block, venue: venue || m.venue, lineup: (m.proposal && m.proposal.lineup) || {} } } : m) })) }));
  };
  // Spilleren svarer på en kampforespørgsel (indkaldelse) direkte fra kamp-detaljevinduet
  const addMatchComment = (leagueId, matchId, text, image) => {
    if ((!text || !text.trim()) && !image) return;
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => m.id === matchId ? { ...m, comments: [...(m.comments || []), { id: "mc-" + Date.now() + Math.round(Math.random() * 1e4), personId: myPersonId, name: meName, text: (text || "").trim(), image: image || null, at: Date.now(), reactions: {} }] } : m) })) }));
  };
  const deleteMatchComment = (leagueId, matchId, commentId) => {
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => m.id === matchId ? { ...m, comments: (m.comments || []).filter((c) => c.id !== commentId) } : m) })) }));
  };
  const toggleMatchCommentReaction = (leagueId, matchId, commentId, emoji) => updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => m.id !== matchId ? m : ({ ...m, comments: (m.comments || []).map((cm) => {
    if (cm.id !== commentId) return cm;
    const reactions = { ...(cm.reactions || {}) };
    const already = (reactions[emoji] || []).includes(myPersonId);
    Object.keys(reactions).forEach((e) => { reactions[e] = (reactions[e] || []).filter((x) => x !== myPersonId); if (reactions[e].length === 0) delete reactions[e]; });
    if (!already) reactions[emoji] = [...(reactions[emoji] || []), myPersonId];
    return { ...cm, reactions };
  }) })) })) }));
  // Tilføj flere af eget holds spillere til indkaldelsen (den indkaldelse der hører til ens eget hold)
  const addCallPlayers = (leagueId, matchId, playerIds) => updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => {
    if (lg.id !== leagueId) return lg;
    const myRec = lg.players.find((x) => x.personId === myPersonId);
    const myTid = myRec && myRec.teamId;
    return { ...lg, matches: lg.matches.map((m) => {
      if (m.id !== matchId) return m;
      const key = (m.call && m.call.team === myTid) ? "call" : (m.awayCall && m.awayCall.team === myTid) ? "awayCall" : null;
      if (!key) return m;
      const c = m[key];
      return { ...m, [key]: { ...c, invited: Array.from(new Set([...(c.invited || []), ...(playerIds || [])])) } };
    }) };
  }) }));
  const respondToCall = (leagueId, matchId, answer) => {
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => {
      if (lg.id !== leagueId) return lg;
      const myP = lg.players.find((p) => p.personId === myPersonId);
      if (!myP) return lg;
      return { ...lg, matches: lg.matches.map((m) => {
        if (m.id !== matchId) return m;
        // Svar på DEN indkaldelse der tilhører mit hold: hjemmeholdets (call) eller udeholdets (awayCall)
        const key = (m.call && m.call.team === myP.teamId) ? "call" : (m.awayCall && m.awayCall.team === myP.teamId) ? "awayCall" : null;
        if (!key || !m[key]) return m;
        const c = m[key];
        const responses = { ...c.responses };
        let order = (c.order || []).filter((x) => x !== myP.id);
        if (answer === "yes") { responses[myP.id] = "yes"; order = [...order, myP.id]; }
        else { responses[myP.id] = "no"; }
        return { ...m, [key]: { ...c, responses, order } };
      }) };
    }) }));
  };

  // Kun kaptajnen kan slette sit eget hold (fra holdsiden) – ikke hvis tilmeldt en aktiv turnering
  const deleteOwnTeam = (kind, id, leagueId) => {
    const activeLeagues = (container.leagues || []).filter((l) => l.status === "open" || l.status === "started");
    const inActive = kind === "club"
      ? activeLeagues.some((l) => l.teams.some((t) => t.clubId === id))
      : activeLeagues.some((l) => l.id === leagueId);
    if (inActive) { alert("Holdet er tilmeldt en aktiv turnering og kan ikke slettes. Afslut eller arkivér turneringen først."); return; }
    // Bevar personens identitet efter sletning (så man vender tilbage til holdoversigten frem for at blive logget ud)
    const meInfo = personByPid(myPersonId);
    const otherClub = (container.clubs || []).find((c) => c.id !== id && c.players.some((p) => p.personId === myPersonId));
    const standaloneRec = (container.players || []).find((p) => p.personId === myPersonId);
    let newPlayerId = null, addStandalone = false;
    if (otherClub) newPlayerId = otherClub.players.find((p) => p.personId === myPersonId).id;
    else if (standaloneRec) newPlayerId = standaloneRec.id;
    else if (meInfo) { newPlayerId = "sp-" + Math.random().toString(36).slice(2, 7); addStandalone = true; }
    setContainer((prev) => {
      let next;
      if (kind === "club") {
        const leagues = prev.leagues.map((lg) => {
          if (!lg.teams.some((t) => t.clubId === id)) return lg;
          const teams = lg.teams.filter((t) => t.clubId !== id);
          const keep = new Set(teams.flatMap((t) => t.playerIds));
          const players = lg.players.filter((p) => keep.has(p.id));
          const matches = buildMatchesFromRounds(generateRounds(teams.map((t) => t.id), lg.config.doubleRound));
          return { ...lg, teams, players, matches };
        });
        next = { ...prev, clubs: (prev.clubs || []).filter((c) => c.id !== id), leagues };
      } else {
        next = { ...prev, leagues: prev.leagues.map((lg) => {
          if (lg.id !== leagueId) return lg;
          const teams = lg.teams.filter((t) => t.id !== id);
          const keep = new Set(teams.flatMap((t) => t.playerIds));
          const players = lg.players.filter((p) => keep.has(p.id));
          const matches = buildMatchesFromRounds(generateRounds(teams.map((t) => t.id), lg.config.doubleRound));
          return { ...lg, teams, players, matches };
        }) };
      }
      if (addStandalone && meInfo) {
        next = { ...next, players: [...(next.players || []), { id: newPlayerId, personId: myPersonId, name: meInfo.name, email: meInfo.email || "", password: meInfo.password || null, phone: meInfo.phone || "", avatar: meInfo.avatar, teamId: null, availability: meInfo.availability || [], blocked: meInfo.blocked || [], rating: (meInfo.rating ?? null), invited: true, token: makeToken() }] };
      }
      return saveContainer(next);
    });
    if (newPlayerId) setMe({ role: "player", playerId: newPlayerId });
    setTab("myteams");
  };

  // Venskabskampe (uden turnering): planlægges via en pseudo-liga af klubberne
  const friendlyState = buildFriendlyState(container);
  const friendlyUpdate = (mutator) => {
    updateContainer((prev) => {
      const pseudo = buildFriendlyState(prev);
      const next = typeof mutator === "function" ? mutator(pseudo) : mutator;
      const clubs = (prev.clubs || []).map((c) => {
        const t = next.teams.find((x) => x.id === c.id);
        return t ? { ...c, venues: t.venues } : c;
      });
      return { ...prev, friendlies: next.matches, clubs };
    });
  };
  const createFriendly = (awayClubId) => {
    if (!me.clubId || !awayClubId || awayClubId === me.clubId) return;
    const fm = { id: "f-" + Math.random().toString(36).slice(2, 8), home: me.clubId, away: awayClubId, status: "unscheduled", friendly: true };
    updateContainer((prev) => ({ ...prev, friendlies: [...(prev.friendlies || []), fm] }));
  };
  const deleteFriendly = (id) => updateContainer((prev) => ({ ...prev, friendlies: (prev.friendlies || []).filter((f) => f.id !== id) }));
  // Spillere svarer på venskabskamp-indkaldelser
  const respondFriendlyCall = (matchId, playerId, answer) => {
    updateContainer((prev) => ({
      ...prev,
      friendlies: (prev.friendlies || []).map((m) => {
        if (m.id !== matchId || !m.call) return m;
        const responses = { ...m.call.responses, [playerId]: answer };
        let order = m.call.order.filter((x) => x !== playerId);
        if (answer === "yes") order = [...order, playerId];
        return { ...m, call: { ...m.call, responses, order, lastResponse: { playerId, answer, at: Date.now() }, log: [...(m.call.log || []), { playerId, answer, at: Date.now() }] } };
      }),
    }));
  };

  const [quickCreate, setQuickCreate] = useState(null); // { mode: "kamp"|"indlaeg", kind? } | null
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [teamModal, setTeamModal] = useState(false);
  const [inviteModal, setInviteModal] = useState(false);
  const [leagueCreateIntent, setLeagueCreateIntent] = useState(false);
  const [openAmericanoId, setOpenAmericanoId] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [bottomCreateOpen, setBottomCreateOpen] = useState(false);

  if (loading || !container) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
        <RefreshCw className="animate-spin mr-2" size={18} /> Henter ligaerne…
      </div>
    );
  }

  const state = container.leagues.find((lg) => lg.id === container.activeLeagueId) || container.leagues[0];

  // Genbrugelige personer på tværs af alle ligaer OG klubber (unikke via personId)
  const rosterPeople = (() => {
    const map = new Map();
    const add = (p) => { if (p.personId && !map.has(p.personId)) map.set(p.personId, { personId: p.personId, name: p.name, email: p.email, availability: p.availability, blocked: p.blocked, invited: p.invited, token: p.token }); };
    container.leagues.forEach((lg) => lg.players.forEach(add));
    (container.clubs || []).forEach((c) => c.players.forEach(add));
    return [...map.values()];
  })();

  const isCaptain = me.role === "captain";
  const isAdmin = me.role === "admin";
  const isGuest = me.role === "guest";
  const isPlayer = me.role === "player";

  // En kaptajn kan enten være en klub-kaptajn (me.clubId) eller en liga-holdkaptajn (me.teamId)
  const myClub = me.clubId ? (container.clubs || []).find((c) => c.id === me.clubId) : null;
  const captainLeagueTeamId = me.teamId || (myClub ? state.teams.find((t) => t.clubId === myClub.id)?.id : null);

  // Personens stabile identitet (til "Mine hold" på tværs af klubber og ligaer)
  const findPlayerById = (pid) => {
    for (const lg of container.leagues) { const f = lg.players.find((p) => p.id === pid); if (f) return f; }
    for (const c of (container.clubs || [])) { const f = c.players.find((p) => p.id === pid); if (f) return f; }
    const sp = (container.players || []).find((p) => p.id === pid); if (sp) return sp;
    return null;
  };
  let myPersonId = null;
  if (me.role === "player") myPersonId = findPlayerById(me.playerId)?.personId;
  else if (me.role === "captain" && myClub) myPersonId = myClub.players.find((p) => p.id === myClub.captainId)?.personId;
  else if (me.role === "captain" && me.teamId) { const t = state.teams.find((x) => x.id === me.teamId); myPersonId = state.players.find((p) => p.id === t?.captainId)?.personId; }
  const myReadNotifs = (myPersonId && readNotifsMap[myPersonId]) || [];

  // Vicekaptajn: en spiller, der er udnævnt til vicekaptajn, kan også planlægge kampe
  const myLeaguePlayer = (me.role === "player") ? (state.players.find((p) => p.id === me.playerId) || (myPersonId && state.players.find((p) => p.personId === myPersonId))) : null;
  const viceTeamId = myLeaguePlayer ? (state.teams.find((t) => (t.viceCaptainIds || (t.viceCaptainId ? [t.viceCaptainId] : [])).includes(myLeaguePlayer.id))?.id || null) : null;
  const schedulerTeamId = (isCaptain && captainLeagueTeamId) ? captainLeagueTeamId : viceTeamId;
  const registeredHere = !!schedulerTeamId;
  const canSchedule = registeredHere && state.status === "started";

  // Liga administrator (tildeles af super-administrator). Additiv til spiller/kaptajn.
  // (defineres efter meName længere nede)

  // Personens kilde-record (til at kopiere navn/email/niveau/heatmap ved tilmelding)
  const personByPid = (pid) => {
    for (const c of (container.clubs || [])) { const f = c.players.find((p) => p.personId === pid); if (f) return f; }
    for (const lg of container.leagues) { const f = lg.players.find((p) => p.personId === pid); if (f) return f; }
    const sp = (container.players || []).find((p) => p.personId === pid); if (sp) return sp;
    return null;
  };
  const myEmail = (personByPid(myPersonId)?.email || "").toLowerCase();
  const myInvites = (container.invitations || []).filter((i) => i.email && i.email.toLowerCase() === myEmail && myEmail);

  const joinTeamByCode = (team, code) => {
    if (!team) return { ok: false, msg: "Vælg et hold." };
    if (String(team.code) !== String(code || "").trim()) return { ok: false, msg: "Forkert holdkode." };
    const already = team.kind === "league"
      ? (() => { const lg = container.leagues.find((l) => l.id === team.leagueId); const t = lg?.teams.find((x) => x.id === team.id); return !!(lg && t && lg.players.some((p) => t.playerIds.includes(p.id) && p.personId === myPersonId)); })()
      : !!(container.clubs || []).find((c) => c.id === team.id)?.players.some((p) => p.personId === myPersonId);
    if (already) return { ok: false, msg: "Du er allerede tilmeldt dette hold." };
    if ((container.joinRequests || []).some((r) => r.teamId === team.id && r.personId === myPersonId)) return { ok: false, msg: "Du har allerede sendt en anmodning til dette hold – afventer kaptajnens accept." };
    const src = personByPid(myPersonId);
    const req = { id: "jr-" + Date.now(), teamKind: team.kind, teamId: team.id, leagueId: team.leagueId || null, teamName: team.name, personId: myPersonId, name: src?.name || "Spiller", email: src?.email || "", at: Date.now() };
    updateContainer((prev) => ({ ...prev, joinRequests: [...(prev.joinRequests || []), req] }));
    return { ok: true, pending: true, teamName: team.name };
  };
  const joinTeamByCodeOnly = (code) => {
    const cc = String(code || "").trim();
    if (!/^\d{4}$/.test(cc)) return { ok: false, msg: "Indtast en 4-cifret holdkode." };
    const club = (container.clubs || []).find((c) => String(c.code) === cc);
    if (!club) return { ok: false, msg: "Der findes ikke et hold med den kode." };
    return joinTeamByCode({ kind: "club", id: club.id, name: club.name, code: club.code }, cc);
  };
  const declineJoinRequest = (reqId) => updateContainer((prev) => { const req = (prev.joinRequests || []).find((r) => r.id === reqId); return { ...prev, joinResults: [...(prev.joinResults || []), ...(req ? [{ id: "jr-" + Date.now(), personId: req.personId, teamName: req.teamName || "holdet", result: "declined", at: Date.now() }] : [])], joinRequests: (prev.joinRequests || []).filter((r) => r.id !== reqId) }; });
  const acceptJoinRequest = (reqId) => {
    const req = (container.joinRequests || []).find((r) => r.id === reqId);
    if (!req) return;
    const src = personByPid(req.personId);
    const mk = (tid) => ({ id: `${tid}-p${Date.now()}`, personId: req.personId, name: src?.name || req.name, email: src?.email || req.email, password: src?.password || null, teamId: tid, availability: src?.availability || [], blocked: src?.blocked || [], rating: src?.rating ?? null, invited: true, token: makeToken() });
    if (req.teamKind === "league") {
      const lg = container.leagues.find((l) => l.id === req.leagueId);
      const t = lg?.teams.find((x) => x.id === req.teamId);
      if (!lg || !t) { declineJoinRequest(reqId); return; }
      const np = mk(req.teamId);
      updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((l) => l.id === req.leagueId ? { ...l, players: [...l.players, np], teams: l.teams.map((x) => x.id === req.teamId ? { ...x, playerIds: [...x.playerIds, np.id] } : x) } : l), players: (prev.players || []).filter((x) => x.personId !== req.personId), joinResults: [...(prev.joinResults || []), { id: "jr-" + Date.now() + Math.round(Math.random()*1e4), personId: req.personId, teamName: req.teamName || "holdet", result: "accepted", at: Date.now() }], joinRequests: (prev.joinRequests || []).filter((r) => r.id !== reqId) }));
    } else {
      const club = (container.clubs || []).find((c) => c.id === req.teamId);
      if (!club) { declineJoinRequest(reqId); return; }
      const np = mk(req.teamId);
      updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === req.teamId ? { ...c, players: [...c.players, np], playerIds: [...c.playerIds, np.id] } : c), players: (prev.players || []).filter((x) => x.personId !== req.personId), joinResults: [...(prev.joinResults || []), { id: "jr-" + Date.now() + Math.round(Math.random()*1e4), personId: req.personId, teamName: req.teamName || "holdet", result: "accepted", at: Date.now() }], joinRequests: (prev.joinRequests || []).filter((r) => r.id !== reqId) }));
    }
  };

  // Overdragelse af kaptajnrolle: tilbud som modtageren skal acceptere
  const offerCaptainRole = (teamKind, teamId, leagueId, teamName, toPlayer, fromName) => updateContainer((prev) => ({
    ...prev,
    captainOffers: [
      ...(prev.captainOffers || []).filter((o) => !(o.teamId === teamId && o.toPersonId === toPlayer.personId)),
      { id: "co-" + Date.now(), teamKind, teamId, leagueId: leagueId || null, teamName, toPersonId: toPlayer.personId, toName: toPlayer.name, fromName: fromName || "", at: Date.now() },
    ],
  }));
  const declineCaptainOffer = (offerId) => updateContainer((prev) => ({ ...prev, captainOffers: (prev.captainOffers || []).filter((o) => o.id !== offerId) }));
  const acceptCaptainOffer = (offerId) => {
    const offer = (container.captainOffers || []).find((o) => o.id === offerId);
    if (!offer) return;
    // Den afgående kaptajn fjernes IKKE fra holdet – kun kaptajn-flaget flyttes, så personen forbliver spiller.
    updateContainer((prev) => {
      let clubs = prev.clubs || [];
      let leagues = prev.leagues;
      if (offer.teamKind === "league") {
        leagues = leagues.map((l) => l.id !== offer.leagueId ? l : {
          ...l,
          teams: l.teams.map((t) => {
            if (t.id !== offer.teamId) return t;
            const newCapId = l.players.find((p) => t.playerIds.includes(p.id) && p.personId === offer.toPersonId)?.id;
            return newCapId ? { ...t, captainId: newCapId, viceCaptainId: t.viceCaptainId === newCapId ? null : t.viceCaptainId } : t;
          }),
        });
      } else {
        const club = clubs.find((c) => c.id === offer.teamId);
        const newCapClubId = club?.players.find((p) => p.personId === offer.toPersonId)?.id;
        if (newCapClubId) {
          clubs = clubs.map((c) => c.id !== offer.teamId ? c : { ...c, captainId: newCapClubId, viceCaptainId: c.viceCaptainId === newCapClubId ? null : c.viceCaptainId });
          // Synk kaptajn på ethvert liga-hold, der er bygget på denne klub
          leagues = leagues.map((l) => ({
            ...l,
            teams: l.teams.map((t) => {
              if (t.clubId !== offer.teamId) return t;
              const lc = l.players.find((p) => t.playerIds.includes(p.id) && p.personId === offer.toPersonId)?.id;
              return lc ? { ...t, captainId: lc, viceCaptainId: t.viceCaptainId === lc ? null : t.viceCaptainId } : t;
            }),
          }));
        }
      }
      return { ...prev, clubs, leagues, captainOffers: (prev.captainOffers || []).filter((o) => o.id !== offerId) };
    });
  };
  const inviteToTeam = (clubId, name, email) => updateContainer((prev) => ({
    ...prev,
    invitations: [...(prev.invitations || []), { id: "inv-" + Date.now(), clubId, clubName: (prev.clubs || []).find((c) => c.id === clubId)?.name || "", name: name || "", email: (email || "").trim(), at: Date.now() }],
  }));
  const acceptInvitation = (invId) => {
    const inv = (container.invitations || []).find((i) => i.id === invId);
    if (!inv) return;
    const club = (container.clubs || []).find((c) => c.id === inv.clubId);
    if (!club) { declineInvitation(invId); return; }
    if (club.players.some((p) => p.personId === myPersonId)) { declineInvitation(invId); return; }
    const src = personByPid(myPersonId);
    const pid = `${inv.clubId}-p${Date.now()}`;
    const np = { id: pid, personId: myPersonId, name: src?.name || inv.name, email: src?.email || inv.email, password: src?.password || null, teamId: inv.clubId, availability: src?.availability || [], blocked: src?.blocked || [], rating: src?.rating ?? null, invited: true, token: makeToken() };
    updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === inv.clubId ? { ...c, players: [...c.players, np], playerIds: [...c.playerIds, pid] } : c), players: (prev.players || []).filter((x) => x.personId !== myPersonId), invitations: (prev.invitations || []).filter((i) => i.id !== invId) }));
    setMe({ role: "player", playerId: pid, teamId: inv.clubId });
  };
  const declineInvitation = (invId) => updateContainer((prev) => ({ ...prev, invitations: (prev.invitations || []).filter((i) => i.id !== invId) }));

  // En spiller opretter sit eget hold (bliver kaptajn) – fjerner evt. selvstændig record
  const createTeamAsPlayer = (teamName) => {
    const nm = (teamName || "").trim();
    if (!nm) return { ok: false, msg: "Giv holdet et navn." };
    const exists = (container.clubs || []).some((c) => c.name.trim().toLowerCase() === nm.toLowerCase())
      || container.leagues.some((lg) => lg.teams.some((t) => t.name.trim().toLowerCase() === nm.toLowerCase()));
    if (exists) return { ok: false, msg: `Der findes allerede et hold med navnet “${nm}”. Vælg et andet navn.` };
    const src = personByPid(myPersonId);
    const id = "club-" + Math.random().toString(36).slice(2, 7);
    const cid = `${id}-c`;
    const code = genClubCode(container.clubs || []);
    const captain = { id: cid, personId: myPersonId, name: src?.name || "Kaptajn", email: src?.email || "", password: src?.password || null, teamId: id, availability: src?.availability || [], blocked: src?.blocked || [], rating: src?.rating ?? null, invited: true, token: makeToken() };
    const club = { id, name: nm, code, captainId: cid, viceCaptainId: null, playerIds: [cid], venues: [], matches: [], players: [captain] };
    updateContainer((prev) => ({ ...prev, clubs: [...(prev.clubs || []), club], players: (prev.players || []).filter((x) => x.personId !== myPersonId) }));
    setMe({ role: "captain", clubId: id });
    setTab("myteams");
    return { ok: true, club };
  };

  // Opret et nyt hold OG tilmeld det direkte til en åben liga (spilleren bliver kaptajn)
  const createTeamAndRegister = (teamName, leagueId) => {
    const nm = (teamName || "").trim();
    if (!nm) return { ok: false, msg: "Giv holdet et navn." };
    const exists = (container.clubs || []).some((c) => c.name.trim().toLowerCase() === nm.toLowerCase())
      || container.leagues.some((lg) => lg.teams.some((t) => t.name.trim().toLowerCase() === nm.toLowerCase()));
    if (exists) return { ok: false, msg: `Der findes allerede et hold med navnet “${nm}”. Vælg et andet navn.` };
    const lg0 = container.leagues.find((l) => l.id === leagueId);
    if (!lg0 || lg0.status !== "open") return { ok: false, msg: "Ligaen er ikke åben for tilmelding." };
    if (lg0.registrationDeadline && isoDate(new Date()) > lg0.registrationDeadline) return { ok: false, msg: "Tilmeldingsfristen er udløbet." };
    if (lg0.maxTeams && (lg0.teams || []).length >= lg0.maxTeams) return { ok: false, msg: `Ligaen er fuld (maks. ${lg0.maxTeams} hold).` };
    const src = personByPid(myPersonId);
    const id = "club-" + Math.random().toString(36).slice(2, 7);
    const cid = `${id}-c`;
    const code = genClubCode(container.clubs || []);
    const captain = { id: cid, personId: myPersonId, name: src?.name || "Kaptajn", email: src?.email || "", password: src?.password || null, teamId: id, availability: src?.availability || [], blocked: src?.blocked || [], rating: src?.rating ?? null, invited: true, token: makeToken() };
    const club = { id, name: nm, code, captainId: cid, viceCaptainId: null, playerIds: [cid], venues: [], matches: [], players: [captain] };
    setContainer((prev) => {
      const clubs = [...(prev.clubs || []), club];
      const players = (prev.players || []).filter((x) => x.personId !== myPersonId);
      const lgIdx = prev.leagues.findIndex((l) => l.id === leagueId);
      let leagues = prev.leagues;
      if (lgIdx >= 0) {
        const lg = prev.leagues[lgIdx];
        const tid = `${lg.id}-t${lg.teams.length + 1}-${Math.random().toString(36).slice(2, 5)}`;
        const idMap = {};
        const newPlayers = club.players.map((sp, i) => { const npid = `${tid}-p${i + 1}`; idMap[sp.id] = npid; return { ...sp, id: npid, teamId: tid }; });
        const team = { id: tid, clubId: id, name: club.name, captainId: idMap[club.captainId], playerIds: newPlayers.map((p) => p.id), venues: club.venues || [] };
        const nlg = { ...lg, teams: [...lg.teams, team], players: [...lg.players, ...newPlayers] };
        nlg.matches = rebuildMatches(nlg);
        leagues = prev.leagues.map((l, i) => i === lgIdx ? nlg : l);
      }
      return saveContainer({ ...prev, clubs, players, leagues, activeLeagueId: leagueId });
    });
    setMe({ role: "captain", clubId: id });
    return { ok: true };
  };

  // Ventende handlinger (til notifikations-klokken) – på tværs af kaptajnens hold i alle ligaer
  const teamIdInLeague = (lg) => me.clubId
    ? (lg.teams.find((t) => t.clubId === me.clubId)?.id || null)
    : (me.teamId && lg.id === state.id ? me.teamId : null);
  const pendingActions = isCaptain ? container.leagues.flatMap((lg) => {
    const tid = teamIdInLeague(lg);
    if (!tid) return [];
    return lg.matches
      .filter((m) => (m.home === tid || m.away === tid) && (m.status === "unscheduled" || m.status === "proposed"))
      .flatMap((m) => {
        const opp = teamName(lg, m.home === tid ? m.away : m.home);
        const base = { id: lg.id + ":" + m.id, leagueId: lg.id, matchId: m.id, leagueName: lg.name, opp, round: m.round, home: m.home === tid };
        const callTally = (c) => {
          const tp = playersOfTeam(lg, c.team || m.home);
          return {
            confirmed: (c.order || []).slice(0, c.spots).length,
            spots: c.spots,
            declined: tp.filter((x) => c.responses[x.id] === "no").length,
            pending: tp.filter((x) => !(x.id in c.responses)).length,
          };
        };
        if (m.status === "proposed" && m.proposal?.by !== tid) {
          if (m.call && m.call.team === tid) {
            const t = callTally(m.call);
            if (t.confirmed >= t.spots) return [{ ...base, type: "callready", date: m.call.date, block: m.call.block }];
            return [{ ...base, type: "callprogress", ...t, date: m.call.date, block: m.call.block }];
          }
          return [{ ...base, type: "respond", date: m.proposal.date, block: m.proposal.block }];
        }
        if (m.status === "unscheduled" && m.home === tid) {
          if (!m.call) return [{ ...base, type: "plan" }];
          const t = callTally(m.call);
          if (t.confirmed >= t.spots) return [{ ...base, type: "callready", date: m.call.date, block: m.call.block }];
          return [{ ...base, type: "callprogress", ...t, date: m.call.date, block: m.call.block }];
        }
        return [];
      });
  }) : [];

  // Udeholdets kaptajn: alle spillere har svaret / holdet er klart — klar til at bekræfte for hjemmeholdet
  const awayReadyEvents = isCaptain ? container.leagues.flatMap((lg) => {
    const tid = teamIdInLeague(lg);
    if (!tid) return [];
    return lg.matches.filter((m) => m.away === tid && m.awayCall && m.awayInvitedAt && m.awayResponse !== "accepted").flatMap((m) => {
      const sg = callSignup(lg, container.clubs, m.awayCall);
      const spots = m.awayCall.spots || 0;
      const ready = sg.pend.length === 0 || (spots > 0 && sg.yes.length >= spots);
      if (!ready) return [];
      return [{ id: lg.id + ":" + m.id + ":awayready", leagueId: lg.id, matchId: m.id, leagueName: lg.name, type: "awayready", opp: teamName(lg, m.home), date: m.awayCall.date, block: m.awayCall.block, yes: sg.yes.length, spots }];
    });
  }) : [];
  // Kampforespørgsler til spilleren — indkaldelser (hjemme- eller udeholdets) hvor spilleren mangler at svare
  const myTeamCallOf = (lg, m) => { const r = lg.players.find((x) => x.personId === myPersonId); if (!r) return null; return (m.call && m.call.team === r.teamId) ? m.call : (m.awayCall && m.awayCall.team === r.teamId) ? m.awayCall : null; };
  const playerPending = ((isPlayer || isCaptain) && myPersonId) ? container.leagues.flatMap((lg) => lg.matches
    .filter((m) => { const myRec = lg.players.find((x) => x.personId === myPersonId); const c = myTeamCallOf(lg, m); if (!myRec || !c) return false; return callSignup(lg, container.clubs, c).pend.includes(myRec.id); })
    .map((m) => { const c = myTeamCallOf(lg, m); const myRec = lg.players.find((x) => x.personId === myPersonId); const oppTeam = c.team === m.away ? m.home : m.away; return { id: lg.id + ":" + m.id + ":cr", leagueId: lg.id, matchId: m.id, leagueName: lg.name, type: "callrespond", opp: teamName(lg, oppTeam), date: c.date, block: c.block, round: m.round }; })) : [];

  // Kampinvitationer fra spilleroprettede kampe (Opret kamp): den inviterede får en notifikation
  const eventInvites = ((isPlayer || isCaptain) && myPersonId) ? (container.clubs || []).flatMap((c) => {
    if (!c.players.some((p) => p.personId === myPersonId)) return [];
    return (c.events || []).filter((ev) => {
      if (ev.createdBy === myPersonId) return false; // ikke ens egne
      const invited = ev.visibility === "all" || (ev.invited || []).includes(myPersonId);
      if (!invited) return false;
      if (ev.date && ev.date < isoDate(new Date())) return false; // overstået
      return true;
    }).map((ev) => ({ id: "evinv:" + ev.id, type: "eventinvite", clubId: c.id, eventId: ev.id, clubName: c.name, title: ev.title, date: ev.date, start: ev.start, venue: ev.venue, createdByName: ev.createdByName, at: ev.at || 0, reminder: !!ev.reminderAt && !((ev.responses || {})[myPersonId]), reminderMessage: ev.reminderMessage || null, reminderAt: ev.reminderAt || 0 }));
  }) : [];
  // Aktivitets-notifikationer: hvem har svaret på/er sat på mine kampe
  const personAvatar = (pid) => { for (const c of (container.clubs || [])) { const f = c.players.find((p) => p.personId === pid); if (f && f.avatar) return f.avatar; } for (const lg of container.leagues) { const f = lg.players.find((p) => p.personId === pid); if (f && f.avatar) return f.avatar; } return null; };
  // Holdet er fyldt (holdkamp) → mind kaptajnen om at sende invitation til udeholdet
  const teamFullEvents = ((isPlayer || isCaptain) && myPersonId) ? (container.clubs || []).flatMap((c) =>
    (c.events || []).filter((ev) => ev.createdBy === myPersonId && ev.status !== "cancelled" && ev.matchKind === "friendly" && ev.opponentName && ev.maxPlayers && !ev.opponentInvited)
      .filter((ev) => { const resp = ev.responses || {}; const yes = (ev.invited || []).filter((pid) => resp[pid] === "yes").length + (resp[myPersonId] === "yes" || ev.createdBy === myPersonId ? 0 : 0); const yesAll = Object.values(resp).filter((r) => r === "yes").length; return yesAll >= ev.maxPlayers; })
      .map((ev) => ({ id: `teamfull:${ev.id}`, type: "teamfull", clubId: c.id, eventId: ev.id, clubName: c.name, title: ev.title, opponentName: ev.opponentName, at: ev.at || 0 }))
  ) : [];

  const eventActivity = ((isPlayer || isCaptain) && myPersonId) ? (container.clubs || []).flatMap((c) =>
    (c.events || []).filter((ev) => ev.createdBy === myPersonId && (ev.activity || []).length).flatMap((ev) => {
      const acts = ev.activity || [];
      const items = [];
      const bucket = (action, verb) => {
        const list = acts.filter((a) => a.action === action && !a.target);
        if (!list.length) return;
        const seen = []; list.forEach((a) => { if (!seen.some((x) => x.pid === a.actor)) seen.push({ pid: a.actor, name: a.actorName, at: a.at }); });
        const at = Math.max(...list.map((a) => a.at));
        items.push({ id: `evact:${ev.id}:${action}`, type: "eventactivity", verb, people: seen, title: ev.title, clubName: c.name, at, avatar: personAvatar(seen[0].pid) });
      };
      bucket("yes", "deltager i");
      bucket("no", "afviste");
      acts.filter((a) => a.target).forEach((a) => {
        items.push({ id: `evact:${ev.id}:${a.id}`, type: "eventactivity", actorName: a.actorName, targetName: a.targetName, setAction: a.action, title: ev.title, clubName: c.name, at: a.at, avatar: personAvatar(a.actor) });
      });
      return items;
    })).sort((a, b) => b.at - a.at).slice(0, 15) : [];

  // Individuelle til-/afmeldinger til kaptajnens hold – "Peter L har tilmeldt sig kampen mod …"
  const callEvents = isCaptain ? container.leagues.flatMap((lg) => {
    const tid = teamIdInLeague(lg);
    if (!tid) return [];
    return lg.matches.filter((m) => m.call && m.call.team === tid && (m.call.log || []).length).flatMap((m) => {
      const opp = teamName(lg, m.home === tid ? m.away : m.home);
      const log = m.call.log || [];
      return log.slice(-6).reverse().map((e, i) => ({
        id: lg.id + ":" + m.id + ":ev" + (log.length - 1 - i),
        leagueId: lg.id, leagueName: lg.name, type: "callevent",
        player: playerName(lg, e.playerId), answer: e.answer, opp, round: m.round, at: e.at || 0,
      }));
    });
  }).sort((a, b) => b.at - a.at) : [];

  // Deadline-advarsel: kaptajn/vicekaptajn får besked, når der er ≤120 timer (5 dage) tilbage
  // inden en kamps afviklings-deadline, med mindre kampen allerede er planlagt.
  const deadlineWarnings = ((isCaptain || isPlayer) && myPersonId) ? container.leagues.flatMap((lg) => {
    if (lg.status !== "started") return [];
    const myTeam = lg.teams.find((t) => {
      const cap = lg.players.find((p) => p.id === t.captainId);
      if (cap && cap.personId === myPersonId) return true;
      const viceIds = t.viceCaptainIds || (t.viceCaptainId ? [t.viceCaptainId] : []);
      return viceIds.some((vid) => { const v = lg.players.find((p) => p.id === vid); return v && v.personId === myPersonId; });
    });
    if (!myTeam) return [];
    return lg.matches.filter((m) => {
      if (m.status === "bye" || m.status === "played" || m.status === "scheduled" || m.status === "proposed") return false;
      if (m.date) return false; // allerede planlagt
      if (m.home !== myTeam.id && m.away !== myTeam.id) return false;
      const dl = (lg.roundDeadlines || {})[m.round];
      if (!dl) return false;
      const hrs = (new Date(dl + "T23:59:59") - Date.now()) / 3600000;
      return hrs <= 120;
    }).map((m) => {
      const dl = (lg.roundDeadlines || {})[m.round];
      const hrs = Math.max(0, Math.round((new Date(dl + "T23:59:59") - Date.now()) / 3600000));
      return { id: lg.id + ":" + m.id + ":deadline", leagueId: lg.id, matchId: m.id, leagueName: lg.name, type: "deadline", opp: teamName(lg, m.home === myTeam.id ? m.away : m.home), home: m.home === myTeam.id, unscheduled: !m.date, deadline: dl, hoursLeft: hrs, round: m.round, at: 0 };
    });
  }) : [];

  // Forslags- og svarfrist-påmindelser for kaptajner/vicekaptajner (løbende + reminder ≤48 t).
  const proposalResponseWarnings = ((isCaptain || isPlayer) && myPersonId) ? container.leagues.flatMap((lg) => {
    if (lg.status !== "started") return [];
    const myTeam = lg.teams.find((t) => {
      const cap = lg.players.find((p) => p.id === t.captainId);
      if (cap && cap.personId === myPersonId) return true;
      const viceIds = t.viceCaptainIds || (t.viceCaptainId ? [t.viceCaptainId] : []);
      return viceIds.some((vid) => { const v = lg.players.find((p) => p.id === vid); return v && v.personId === myPersonId; });
    });
    if (!myTeam) return [];
    const out = [];
    lg.matches.forEach((m) => {
      if (m.status === "bye" || m.status === "played") return;
      if (m.home !== myTeam.id && m.away !== myTeam.id) return;
      const iAmHome = m.home === myTeam.id;
      // Forslagsfrist gælder hjemmeholdet, og kun hvis forslag ikke er sendt endnu
      if (iAmHome && !m.proposal && !m.date && m.status !== "proposed") {
        const pd = lg.proposalDeadline;
        if (pd) {
          const hrs = (new Date(pd + "T23:59:59") - Date.now()) / 3600000;
          if (hrs <= 120) out.push({ id: lg.id + ":" + m.id + ":proposal", leagueId: lg.id, matchId: m.id, home: true, unscheduled: !m.date, leagueName: lg.name, type: "proposaldl", kind: "proposal", opp: teamName(lg, m.away), deadline: pd, hoursLeft: Math.max(0, Math.round(hrs)), reminder: hrs <= 48, at: 0 });
        }
      }
      // Svarfrist gælder udeholdet, når der ligger et forslag der ikke er besvaret
      if (!iAmHome && m.status === "proposed" && !m.date) {
        const rd = lg.responseDeadline;
        if (rd) {
          const hrs = (new Date(rd + "T23:59:59") - Date.now()) / 3600000;
          if (hrs <= 120) out.push({ id: lg.id + ":" + m.id + ":response", leagueId: lg.id, leagueName: lg.name, type: "responsedl", kind: "response", opp: teamName(lg, m.home), deadline: rd, hoursLeft: Math.max(0, Math.round(hrs)), reminder: hrs <= 48, at: 0 });
        }
      }
    });
    return out;
  }) : [];
  const myCaptainTeamIds = (() => {
    const ids = new Set();
    if (!myPersonId) return ids;
    (container.clubs || []).forEach((c) => { const cap = c.players.find((p) => p.id === c.captainId); if (cap && cap.personId === myPersonId) ids.add(c.id); });
    container.leagues.forEach((lg) => lg.teams.forEach((t) => { if (t.clubId) return; const cap = lg.players.find((p) => p.id === t.captainId); if (cap && cap.personId === myPersonId) ids.add(t.id); }));
    return ids;
  })();
  const incomingJoinRequests = (container.joinRequests || []).filter((r) => myCaptainTeamIds.has(r.teamId));

  // Åbne ligaer, som et af mine hold endnu ikke er tilmeldt (vises på profilen)
  const myClubsForProfile = myPersonId ? (container.clubs || []).filter((c) => c.players.some((p) => p.personId === myPersonId)).map((c) => ({ id: c.id, name: c.name, isCaptain: c.players.find((p) => p.id === c.captainId)?.personId === myPersonId })) : [];
  const openLeaguesForProfile = (container.leagues || []).filter((l) => l.status === "open" && !(l.registrationDeadline && isoDate(new Date()) > l.registrationDeadline));
  const myLeaguesAll = (container.leagues || []).filter((l) => (l.players || []).some((p) => p.personId === myPersonId));
  const myCurrentLeagues = myLeaguesAll.filter((l) => l.status === "open" || l.status === "started");
  const myPastLeagues = myLeaguesAll.filter((l) => l.status === "finished");
  const joinReqEvents = incomingJoinRequests
    .map((r) => ({ id: "jr:" + r.id, type: "joinrequest", reqId: r.id, teamName: r.teamName, player: r.name, at: r.at || 0 }))
    .sort((a, b) => b.at - a.at);
  const teamInviteEvents = (myInvites || []).map((inv) => ({ id: "ti:" + inv.id, type: "teaminvite", clubName: inv.clubName, at: inv.at || 0 }));
  const joinResultEvents = myPersonId ? (container.joinResults || []).filter((jr) => jr.personId === myPersonId).map((jr) => ({ id: "jres:" + jr.id, resId: jr.id, type: "joinresult", teamName: jr.teamName, result: jr.result, at: jr.at || 0 })) : [];

  // Klub-scope til "Mit hold", når man er klub-kaptajn (redigerer klubben, ikke en liga)
  const clubScopeState = myClub ? {
    teams: [{ id: myClub.id, name: myClub.name, code: myClub.code, captainId: myClub.captainId, playerIds: myClub.playerIds, venues: myClub.venues }],
    players: myClub.players, status: "club", config: state.config, teamNameDeadline: null,
  } : null;
  const clubUpdate = (mutator) => {
    setContainer((prev) => {
      const c = (prev.clubs || []).find((x) => x.id === me.clubId);
      if (!c) return prev;
      const pseudo = {
        teams: [{ id: c.id, name: c.name, code: c.code, captainId: c.captainId, playerIds: c.playerIds, venues: c.venues }],
        players: c.players, status: "club", config: state.config, teamNameDeadline: null,
      };
      const next = typeof mutator === "function" ? mutator(pseudo) : mutator;
      const t0 = next.teams[0];
      const newClub = { ...c, name: t0.name, captainId: t0.captainId, playerIds: t0.playerIds, venues: t0.venues, players: next.players };
      return saveContainer({ ...prev, clubs: prev.clubs.map((x) => x.id === me.clubId ? newClub : x) });
    });
  };

  const tabs = [
    { id: "signup", label: "Login side", icon: LogIn, show: me.role === "guest" },
    { id: "profile", label: "Oversigt", icon: Sparkles, show: false },
    { id: "myself", label: "Spillerindstillinger", icon: Settings, show: false, iconOnly: true },
    { id: "tilmelding", label: "Tilmelding", icon: ClipboardList, show: false },
    { id: "myteams", label: "Holdoversigt", icon: Trophy, show: false },
    { id: "ligaadmin", label: "App admin", icon: Shield, show: false },
    { id: "overview", label: "Overblik", icon: Trophy, show: false },
    { id: "fixtures", label: isAdmin ? "Liga overblik" : "Kampprogram", icon: ClipboardList, show: isAdmin },
    { id: "rules", label: "Spilleregler", icon: ClipboardList, show: false },
    { id: "stats", label: "Statistik", icon: BarChart3, show: false },
    { id: "venues", label: "Spillesteder", icon: MapPin, show: false },
    { id: "directory", label: "Hold og spillere", icon: Users, show: isAdmin },
    { id: "myteam", label: "Mit hold", icon: Users, show: false },
    { id: "friendlies", label: "Venskabskampe", icon: CalendarClock, show: false },
    { id: "admin", label: "Liga-opsætning", icon: Settings, show: isAdmin },
  ].filter((t) => t.show);

  // Header: hilsen + spillerens hold
  const meRecord = me.role === "player" ? findPlayerById(me.playerId)
    : (me.role === "captain" && myClub) ? myClub.players.find((p) => p.id === myClub.captainId)
    : (me.role === "captain" && me.teamId) ? (() => { const t = state.teams.find((x) => x.id === me.teamId); return state.players.find((p) => p.id === t?.captainId); })()
    : null;
  const meName = meRecord?.name || "";
  const firstName = meName.trim().split(" ")[0];
  // Liga administrator (tildeles af super-administrator). Additiv til spiller/kaptajn.
  const isSuperAdmin = (!!meName && meName.trim().toLowerCase() === "anders riksted") || (!!authEmail && SUPER_ADMIN_EMAILS.includes(authEmail.trim().toLowerCase()));
  const amLeagueAdmin = isSuperAdmin || ((isPlayer || isCaptain) && !!myPersonId && (container.leagueAdmins || []).includes(myPersonId));
  const roleLabel = isSuperAdmin ? "Super Admin" : amLeagueAdmin ? "Admin" : isCaptain ? "Kaptajn" : isPlayer ? "Spiller" : null;
  const myReqs = (container.roleRequests || []).filter((r) => r.personId === myPersonId);
  const pendingCaptainReq = myReqs.some((r) => r.requestedRole === "captain" && r.status === "pending");
  const pendingAdminReq = myReqs.some((r) => r.requestedRole === "admin" && r.status === "pending");
  const inCaptainPool = (container.captainPool || []).includes(myPersonId);
  // Kaptajn-ansøgning: kun hvis man er med på et hold (og ikke allerede kaptajn på det). Ansøgningen sendes til holdets kaptajn.
  const captainApplyClubs = (container.clubs || []).filter((c) => {
    const isMember = (c.players || []).some((p) => p.personId === myPersonId);
    const cap = (c.players || []).find((p) => p.id === c.captainId);
    const amCap = cap && cap.personId === myPersonId;
    const already = (container.roleRequests || []).some((r) => r.personId === myPersonId && r.requestedRole === "captain" && r.status === "pending" && r.teamId === c.id);
    return isMember && !amCap && !already;
  });
  const canApplyCaptain = !!myPersonId && captainApplyClubs.length > 0;
  const canApplyAdmin = (isCaptain || inCaptainPool) && !amLeagueAdmin && !pendingAdminReq;
  // Kaptajn-ansøgninger rettet til MIG som kaptajn (på mine hold)
  const incomingCaptainReqs = (container.roleRequests || []).filter((r) => r.status === "pending" && r.requestedRole === "captain" && r.captainPersonId && r.captainPersonId === myPersonId);
  const pendingRoleReqCount = (container.roleRequests || []).filter((r) => r.status === "pending").length;
  const myOwnedLeagues = isSuperAdmin ? container.leagues : (amLeagueAdmin ? container.leagues.filter((l) => l.ownerId === myPersonId) : []);
  const myTeamNames = [];
  if (myPersonId) {
    (container.clubs || []).forEach((c) => { if (c.players.some((p) => p.personId === myPersonId)) myTeamNames.push(c.name); });
    (container.leagues || []).forEach((lg) => lg.teams.forEach((t) => { if (!t.clubId && lg.players.filter((p) => t.playerIds.includes(p.id)).some((p) => p.personId === myPersonId)) myTeamNames.push(t.name); }));
  }
  const myCreateTeams = (container.clubs || []).filter((c) => c.players.some((p) => p.personId === myPersonId)).map((c) => ({ id: c.id, name: c.name, players: c.players, venues: c.venues || [] }));
  const myCaptainOffers = (container.captainOffers || []).filter((o) => o.toPersonId === myPersonId);
  const notifItems = isCaptain
    ? [...joinReqEvents, ...teamInviteEvents, ...joinResultEvents, ...deadlineWarnings, ...proposalResponseWarnings, ...playerPending, ...awayReadyEvents, ...eventInvites, ...teamFullEvents, ...eventActivity, ...pendingActions, ...callEvents]
    : [...joinReqEvents, ...teamInviteEvents, ...joinResultEvents, ...deadlineWarnings, ...proposalResponseWarnings, ...playerPending, ...eventInvites, ...teamFullEvents, ...eventActivity];
  const notifUnread = notifItems.filter((it) => !(myReadNotifs || []).includes(it.id)).length;
  const inviteCount = (myInvites ? myInvites.length : 0) + myCaptainOffers.length + (eventInvites ? eventInvites.length : 0);
  const notifGo = (lid, it) => { if (it && it.type === "joinresult") { if (it.resId) dismissJoinResult(it.resId); setTab("myteams"); return; } if (it && it.type === "teaminvite") { setTab("myteams"); return; } if (it && it.type === "awayready") { if (lid && lid !== container.activeLeagueId) switchLeague(lid); if (it.matchId) setOpenMatchTarget({ leagueId: it.leagueId, matchId: it.matchId }); setTab("profile"); return; } if (it && (it.type === "eventinvite" || it.type === "eventactivity" || it.type === "teamfull")) { if (it.clubId && it.eventId) setOpenEventTarget({ clubId: it.clubId, eventId: it.eventId }); setTab("profile"); return; } if (it && (it.type === "deadline" || it.type === "proposaldl" || it.type === "responsedl")) { if (lid && lid !== container.activeLeagueId) switchLeague(lid); if (it.matchId && it.home && it.unscheduled) { setQuickCreate({ mode: "ligaplan", leagueId: it.leagueId, matchId: it.matchId }); return; } if (it.matchId) { setOpenMatchTarget({ leagueId: it.leagueId, matchId: it.matchId }); setTab("profile"); return; } setTab("profile"); return; } if (it && it.type === "callrespond") { if (lid && lid !== container.activeLeagueId) switchLeague(lid); if (it.leagueId && it.matchId) setOpenMatchTarget({ leagueId: it.leagueId, matchId: it.matchId }); setTab("profile"); return; } if (it && it.type === "plan") { if (lid && lid !== container.activeLeagueId) switchLeague(lid); if (it.matchId) setQuickCreate({ mode: "ligaplan", leagueId: it.leagueId, matchId: it.matchId }); return; } if (it && (it.type === "callprogress" || it.type === "callready" || it.type === "respond")) { if (lid && lid !== container.activeLeagueId) switchLeague(lid); if (it.matchId) { setOpenMatchTarget({ leagueId: it.leagueId, matchId: it.matchId }); setTab("profile"); } return; } if (isPlayer) { if (lid && lid !== container.activeLeagueId) switchLeague(lid); setTab("myself"); return; } if (lid && lid !== container.activeLeagueId) switchLeague(lid); setTab("profile"); };
  const setCallResponse = (leagueId, matchId, playerId, answer) => updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => {
    const key = (m.awayCall && (m.awayCall.invited || []).includes(playerId)) ? "awayCall" : "call";
    if (m.id !== matchId || !m[key]) return m;
    const responses = { ...(m[key].responses || {}) };
    if (answer) responses[playerId] = answer; else delete responses[playerId];
    return { ...m, [key]: { ...m[key], responses } };
  }) })) }));
  const removeCallPlayer = (leagueId, matchId, playerId) => updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => {
    const key = (m.awayCall && (m.awayCall.invited || []).includes(playerId)) ? "awayCall" : "call";
    if (m.id !== matchId || !m[key]) return m;
    const responses = { ...(m[key].responses || {}) }; delete responses[playerId];
    return { ...m, [key]: { ...m[key], responses, invited: (m[key].invited || []).filter((x) => x !== playerId) } };
  }) })) }));
  const dismissJoinResult = (resId) => updateContainer((prev) => ({ ...prev, joinResults: (prev.joinResults || []).filter((r) => r.id !== resId) }));
  const cancelLeagueCall = (leagueId, matchId) => updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => m.id === matchId ? { ...m, status: "unscheduled", call: null, awayCall: null, date: null, block: null, venue: null, proposal: null, awayInvitedAt: null, awayResponse: null, awayDeclineNote: null } : m) })) }));
  // Udehold-invitation: hjemmeholdet sender, udeholdet svarer (indhent accept / acceptér / afslå)
  const sendAwayInvitation = (leagueId, matchId) => updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => m.id === matchId ? { ...m, awayInvitedAt: Date.now(), awayResponse: null, awayDeclineNote: null } : m) })) }));
  const awayAcceptMatch = (leagueId, matchId) => updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => m.id === matchId ? { ...m, awayResponse: "accepted", status: "scheduled" } : m) })) }));
  const awayDeclineMatch = (leagueId, matchId, note) => updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== leagueId ? lg : ({ ...lg, matches: lg.matches.map((m) => m.id === matchId ? { ...m, awayResponse: "declined", awayDeclineNote: (note || "").trim() || null, awayInvitedAt: null, status: m.status === "played" ? m.status : "unscheduled" } : m) })) }));
  const awayGatherAcceptance = (leagueId, matchId) => updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => {
    if (lg.id !== leagueId) return lg;
    return { ...lg, matches: lg.matches.map((m) => {
      if (m.id !== matchId) return m;
      const ap = playersOfTeam(lg, m.away);
      return { ...m, awayCall: { team: m.away, date: m.date, block: m.block, venue: m.venue, spots: (m.call ? m.call.spots : ap.length), invited: ap.map((p) => p.id), responses: {}, order: [] } };
    }) };
  }) }));
  // Planlæg en ligakamp via kampkladden: sæt tid/sted og indkald hjemmeholdets spillere
  const planLeagueMatch = (leagueId, matchId, { date, start, venue, invited, organizerJoins }) => {
    updateContainer((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => {
      if (lg.id !== leagueId) return lg;
      return { ...lg, matches: lg.matches.map((m) => {
        if (m.id !== matchId) return m;
        const homePlayers = playersOfTeam(lg, m.home);
        // Inviterede kommer som KLUB-spiller-id'er fra planlægnings-modalen. Oversæt til LIGA-spiller-id'er
        // (via personId), så de matcher de id'er svar gemmes under i respondToCall.
        const homeTeam = lg.teams.find((t) => t.id === m.home);
        const homeClub = (prev.clubs || []).find((c) => c.id === (homeTeam && homeTeam.clubId));
        const clubPlayers = (homeClub && homeClub.players) || [];
        const toLeagueId = (id) => {
          const lpDirect = homePlayers.find((p) => p.id === id);
          if (lpDirect) return id;
          const cp = clubPlayers.find((p) => p.id === id);
          const pid = cp ? cp.personId : null;
          const lp = pid ? homePlayers.find((p) => p.personId === pid) : null;
          return lp ? lp.id : id;
        };
        const invitedLeague = [...new Set((invited || []).map(toLeagueId))];
        const organizer = homePlayers.find((p) => p.personId === myPersonId);
        const orgId = organizer ? organizer.id : myPersonId;
        const baseSquad = invitedLeague.filter((id) => id !== orgId);
        const responses = {};
        const order = [];
        let inv, spots;
        if (organizerJoins && organizer) {
          inv = [...baseSquad, orgId]; spots = inv.length; responses[orgId] = "yes"; order.push(orgId);
        } else {
          spots = baseSquad.length; inv = organizer ? [...baseSquad, orgId] : baseSquad; if (organizer) responses[orgId] = "no";
        }
        return { ...m, status: "scheduled", date, block: start, venue: venue ? { name: venue } : m.venue,
          call: { team: m.home, date, block: start, venue: venue ? { name: venue } : m.venue, spots, deadline: null, captainIncluded: !!organizerJoins, captainId: organizer ? orgId : null, responses, order, invited: inv } };
      }) };
    }) }));
  };
  const createQuickPost = ({ clubId, visibleTo, title, text, image, allowComments }) => {
    const post = { id: "post-" + Date.now(), author: meName, personId: myPersonId, title: (title || "").trim(), text: (text || "").trim(), image: image || null, allowComments: allowComments !== false, visibleTo: visibleTo || null, at: Date.now(), comments: [], reactions: {}, readBy: [myPersonId] };
    updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === clubId ? { ...c, posts: [post, ...(c.posts || [])] } : c) }));
  };
  const editPost = (clubId, postId, patch) => updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === clubId ? { ...c, posts: (c.posts || []).map((p) => p.id === postId ? { ...p, ...patch } : p) } : c) }));
  const deletePost = (clubId, postId) => updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === clubId ? { ...c, posts: (c.posts || []).filter((p) => p.id !== postId) } : c) }));
  const addPostComment = (clubId, postId, text, attachment) => {
    const comment = { id: "c-" + Date.now(), author: meName, personId: myPersonId, text: (text || "").trim(), attachment: attachment || null, at: Date.now() };
    if (!comment.text && !comment.attachment) return;
    updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === clubId ? { ...c, posts: (c.posts || []).map((p) => p.id === postId ? { ...p, comments: [...(p.comments || []), comment] } : p) } : c) }));
  };
  const deletePostComment = (clubId, postId, commentId) => updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === clubId ? { ...c, posts: (c.posts || []).map((p) => p.id === postId ? { ...p, comments: (p.comments || []).filter((x) => x.id !== commentId) } : p) } : c) }));
  const toggleCommentReaction = (clubId, postId, commentId, emoji) => updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === clubId ? { ...c, posts: (c.posts || []).map((p) => p.id === postId ? { ...p, comments: (p.comments || []).map((cm) => {
    if (cm.id !== commentId) return cm;
    const reactions = { ...(cm.reactions || {}) };
    const already = (reactions[emoji] || []).includes(myPersonId);
    Object.keys(reactions).forEach((e) => { reactions[e] = (reactions[e] || []).filter((x) => x !== myPersonId); if (reactions[e].length === 0) delete reactions[e]; });
    if (!already) reactions[emoji] = [...(reactions[emoji] || []), myPersonId];
    return { ...cm, reactions };
  }) } : p) } : c) }));
  const togglePostReaction = (clubId, postId, emoji) => updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === clubId ? { ...c, posts: (c.posts || []).map((p) => {
    if (p.id !== postId) return p;
    const reactions = { ...(p.reactions || {}) };
    const already = (reactions[emoji] || []).includes(myPersonId);
    // Én emoji pr. spiller: fjern personen fra alle reaktioner først
    Object.keys(reactions).forEach((e) => { reactions[e] = (reactions[e] || []).filter((x) => x !== myPersonId); if (reactions[e].length === 0) delete reactions[e]; });
    // Klik på samme emoji = fjern (toggle); ellers sæt den nye
    if (!already) reactions[emoji] = [...(reactions[emoji] || []), myPersonId];
    return { ...p, reactions };
  }) } : c) }));
  const createQuickMatch = (ev) => {
    const organizerJoins = ev.organizerJoins !== false;
    const baseInvited = ev.invited || [];
    const invited = baseInvited.includes(myPersonId) ? baseInvited : [...baseInvited, myPersonId];
    const event = { id: "ev-" + Date.now(), createdBy: myPersonId, createdByName: meName, at: Date.now(), status: "active", cancelMessage: null, comments: [], ...ev, invited, responses: { [myPersonId]: organizerJoins ? "yes" : "no" } };
    delete event.organizerJoins;
    updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === ev.clubId ? { ...c, events: [event, ...(c.events || [])] } : c) }));
  };
  const mutateEvent = (clubId, eventId, fn) => updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id !== clubId ? c : ({ ...c, events: (c.events || []).map((ev) => ev.id === eventId ? fn(ev) : ev) }) ) }));
  const respondEvent = (clubId, eventId, answer, note) => {
    if (answer === "yes") {
      const thisEv = ((container.clubs || []).find((c) => c.id === clubId) || {}).events?.find((e) => e.id === eventId);
      if (thisEv && thisEv.date && thisEv.start) {
        let clash = null;
        (container.clubs || []).forEach((c) => (c.events || []).forEach((e) => {
          if (e.id === eventId || e.status === "cancelled") return;
          if (e.date === thisEv.date && e.start === thisEv.start && (e.responses || {})[myPersonId] === "yes") clash = { c, e };
        }));
        if (clash) { window.alert(`Du er allerede tilmeldt "${clash.e.title}" for ${clash.c.name} på samme tidspunkt. Du kan kun tilmelde dig én kamp ad gangen – meld fra der først.`); return; }
      }
    }
    mutateEvent(clubId, eventId, (ev) => {
      const responses = { ...(ev.responses || {}), [myPersonId]: answer };
      const responseNotes = { ...(ev.responseNotes || {}) };
      if (answer === "no" && note && note.trim()) responseNotes[myPersonId] = note.trim();
      else delete responseNotes[myPersonId];
      const activity = [...(ev.activity || []), { id: "a" + Date.now() + Math.round(Math.random() * 1e5), actor: myPersonId, actorName: meName, action: answer, at: Date.now() }];
      return { ...ev, responses, responseNotes, activity };
    });
  };
  const cancelEvent = (clubId, eventId, message) => mutateEvent(clubId, eventId, (ev) => ({ ...ev, status: "cancelled", cancelMessage: (message || "").trim() || null }));
  const reactivateEvent = (clubId, eventId, message) => mutateEvent(clubId, eventId, (ev) => ({ ...ev, status: "active", cancelMessage: null, reactivateMessage: (message || "").trim() || null }));
  const updateEvent = (clubId, eventId, patch) => mutateEvent(clubId, eventId, (ev) => ({ ...ev, ...patch }));
  const deleteEvent = (clubId, eventId) => updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id !== clubId ? c : ({ ...c, events: (c.events || []).filter((ev) => ev.id !== eventId) }) ) }));
  const addClubVenue = (clubId, name) => {
    const nm = (name || "").trim(); if (!nm) return;
    updateContainer((prev) => ({ ...prev, clubs: prev.clubs.map((c) => {
      if (c.id !== clubId) return c;
      if ((c.venues || []).some((v) => (v.name || "").toLowerCase() === nm.toLowerCase())) return c;
      return { ...c, venues: [...(c.venues || []), { id: "ven-" + Date.now(), name: nm }] };
    }) }));
  };

  return (
    <div className={`h-screen flex flex-col overflow-hidden bg-slate-200 text-slate-800 ${theme === "dark" ? "pj-dark" : skinClass}`} style={{ height: "100dvh" }}>
      <style>{DARK_CSS}</style>
      <style>{STICKER_CSS}</style>
      <style>{RISO_CSS}</style>
      <style>{PADEL_CSS}</style>
      <UpdateBanner />
      {authEmail && me.role !== "guest" && <AddToHomeHint />}
      {/* Topbjælke */}
      <header className="app-safe-top text-white relative z-50 shrink-0" style={{ background: THEME.heroGrad }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none"><div className="absolute -right-10 -top-16 w-64 h-64 rounded-full" style={{ background: THEME.heroGlow }} /></div>
        <div className="relative max-w-md mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-2">
          {!isGuest ? (
            <div className="flex items-center gap-2 shrink-0">
              <span className="brand-logo w-8 h-8 grid place-items-center rounded-xl shrink-0" style={{ background: THEME.goldGrad, color: THEME.goldText }}><Trophy size={18} /></span>
              <span className="font-black text-xl leading-none tracking-tight">Timm<span style={{ color: THEME.gold }}>Liga</span></span>
            </div>
          ) : <div />}
          <div className="flex items-center gap-2 justify-end shrink min-w-0">
            {(isCaptain || isPlayer) && <NotificationBell variant="bottom" open={notifOpen} onOpenChange={setNotifOpen} items={notifItems} onApprove={acceptJoinRequest} onDecline={declineJoinRequest} readIds={myReadNotifs} onRead={markNotifRead} onGo={notifGo} />}
            {(isPlayer || isCaptain) && me.playerId && <ProfileMenu avatar={meRecord?.avatar} name={meName} role={roleLabel} theme={theme}
              onApplyCaptain={canApplyCaptain ? () => applyForCaptain() : null} onApplyAdmin={canApplyAdmin ? () => requestRole("admin") : null}
              pendingCaptain={pendingCaptainReq} pendingAdmin={pendingAdminReq} onToggleTheme={toggleTheme} skin={skin} onSetSkin={chooseSkin} onProfile={() => setTab("myself")} onTeams={myPersonId ? () => setTab("myteams") : null} onOpslag={() => setTab("opslagstavle")} onLeagues={(myCurrentLeagues.length > 0 || myPastLeagues.length > 0) ? () => setTab("ligaer") : null} onRegister={() => setTab("tilmelding")} onLeagueAdmin={amLeagueAdmin ? () => setTab("ligaadmin") : null} onCreateTeam={() => setTeamModal(true)} onCreateLeague={amLeagueAdmin ? () => { setLeagueCreateIntent(true); setTab("ligaadmin"); } : null} onCreateAmericano={() => setTab("americano")} onOngoing={() => setTab("igangvaerende")} onInvite={() => setInviteModal(true)} onLogout={logout} />}
          </div>
        </div>
        {!authEmail && (
          <div className="max-w-md mx-auto px-4 sm:px-6 pb-3 flex items-center justify-end gap-2">
            <span className="text-xs uppercase tracking-wide text-indigo-300">Udviklingsværktøj · skift rolle</span>
            <IdentitySwitcher state={state} container={container} me={me} setMe={(m) => { setMe(m); setTab(m.role === "player" ? "profile" : m.role === "captain" ? "profile" : m.role === "admin" ? "overview" : "signup"); }} />
          </div>
        )}
      </header>

      {/* Navigation (kun for admin/gæst — spillere/kaptajner bruger bundmenuen) */}
      {tabs.length > 0 && (
      <nav className="bg-white border-b border-slate-200 shrink-0 z-40">
        <div className="max-w-md mx-auto px-2 sm:px-6 flex items-center gap-2">
          <div className="flex gap-1 overflow-x-auto flex-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                title={t.label}
                aria-label={t.label}
                className={`flex items-center gap-1.5 px-3 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  tab === t.id
                    ? "border-indigo-700 text-indigo-800"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <t.icon size={16} /> {!t.iconOnly && t.label}
              </button>
            ))}
          </div>
        </div>
      </nav>
      )}

      <main className="flex-1 min-h-0 overflow-y-auto w-full max-w-md mx-auto px-4 sm:px-6 py-6 space-y-6" style={{ WebkitOverflowScrolling: "touch" }}>
        {tab === "signup" && me.role === "guest" && (
          <Landing container={container} onLogin={loginWithCredentials} authEmail={authEmail}
            signupProps={{ container, authEmail, onSignupPlayer: signupAsPlayer, onCreateTeam: signupCreateTeam, onJoinTeam: signupJoinTeam, onRegister: registerClubInLeague, onFinishCaptain: loginAsCaptain }} />
        )}
        {tab === "friendlies" && me.clubId && <FriendlyPlanner container={container} friendlyState={friendlyState} friendlyUpdate={friendlyUpdate} onCreate={createFriendly} onDelete={deleteFriendly} myClubId={me.clubId} />}
        {tab === "profile" && (isPlayer || isCaptain) && <PlayerHome container={container} myPersonId={myPersonId} myName={meName} myInvites={myInvites} incomingRequests={incomingJoinRequests} onApproveRequest={acceptJoinRequest} onDeclineRequest={declineJoinRequest} captainOffers={(container.captainOffers || []).filter((o) => o.toPersonId === myPersonId)} onAcceptCaptain={acceptCaptainOffer} onDeclineCaptain={declineCaptainOffer} onRespond={(lid) => { if (lid && lid !== container.activeLeagueId) switchLeague(lid); setTab("myself"); }} onAcceptInvite={acceptInvitation} onDeclineInvite={declineInvitation} onGoUpcoming={(lid) => { if (lid && lid !== container.activeLeagueId) switchLeague(lid); setTab("myteams"); }} onPlanMatch={(lid) => { if (lid && lid !== container.activeLeagueId) switchLeague(lid); setTab("profile"); }} onMatchAccept={acceptMatchInvite} onMatchReject={rejectMatchInvite} onMatchToPlayers={sendInviteToPlayers} onRespondCall={respondToCall} onReportResult={reportMatchResult} onProposeMatch={proposeMatchTime} onSendAway={sendAwayInvitation} onAwayAccept={awayAcceptMatch} onAwayDecline={awayDeclineMatch} onAwayGather={awayGatherAcceptance} onCancelLeagueCall={cancelLeagueCall} onSetCallResponse={setCallResponse} onRemoveCallPlayer={removeCallPlayer} onAddMatchComment={addMatchComment} onDeleteMatchComment={deleteMatchComment} onReactMatchComment={toggleMatchCommentReaction} onAddCallPlayers={addCallPlayers} onPlanLeagueMatch={(lid, mid) => setQuickCreate({ mode: "ligaplan", leagueId: lid, matchId: mid })} onReportEventResult={reportEventResult} onEventRespond={respondEvent} onEventCancel={cancelEvent} onEventReactivate={reactivateEvent} onEventDelete={deleteEvent} onEventUpdate={updateEvent} openEventTarget={openEventTarget} onClearEventTarget={() => setOpenEventTarget(null)} openMatchTarget={openMatchTarget} onClearMatchTarget={() => setOpenMatchTarget(null)} onGoToLeagueMatch={(lid, mid) => { setOpenMatchTarget(null); setOpenLeagueId(lid); setLeagueMatchTarget({ matchId: mid }); setTab("ligaer"); }} onGoJoin={(lid) => { if (lid && lid !== container.activeLeagueId) switchLeague(lid); setTab("tilmelding"); }} />}
        {tab === "profile" && (isPlayer || isCaptain) && (() => {
          const act = (container.americano || []).filter((a) => !isAmericanoFinished(a) && canSeeAmericano(a, myPersonId));
          if (!act.length) return null;
          return (
            <div className="bg-white rounded-2xl p-4">
              <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2"><Zap size={16} className="text-lime-600" /> Igangværende americano</h3>
              <ul className="space-y-2">
                {act.map((a) => (
                  <li key={a.id}>
                    <button onClick={() => { setOpenAmericanoId(a.id); setTab("igangvaerende"); }} className="w-full text-left flex items-center gap-3 border border-slate-100 rounded-xl p-3">
                      <span className="w-8 h-8 grid place-items-center rounded-lg bg-lime-100 text-lime-700 shrink-0"><Trophy size={16} /></span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-800 truncate">{a.name || "Americano"}</div>
                        <div className="text-xs text-slate-500">{a.type === "mexicano" ? "Mexicano" : "Americano"} · {(a.rounds || []).length} {(a.rounds || []).length === 1 ? "runde" : "runder"} · {a.players.length} spillere</div>
                      </div>
                      <ChevronRight size={16} className="text-slate-300 shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })()}
        {tab === "myself" && (isPlayer || isCaptain) && me.playerId && <PlayerPage state={state} container={container} update={update} updatePerson={updatePerson} playerId={me.playerId} onRespondFriendly={respondFriendlyCall} show="all" />}
        {tab === "tilgaengelighed" && (isPlayer || isCaptain) && me.playerId && <PlayerPage state={state} container={container} update={update} updatePerson={updatePerson} playerId={me.playerId} onRespondFriendly={respondFriendlyCall} show="availability" />}
        {tab === "tilmelding" && (isPlayer || isCaptain) && (
          (isCaptain && (myClub || registeredHere))
            ? <RegistrationPanel container={container} club={myClub} myPersonId={myPersonId} onRegister={registerClubInLeague} />
            : <LeagueRegistration openLeagues={openLeaguesForProfile} myClubs={myClubsForProfile} onGoRegister={() => setTab("myteams")} />
        )}
        {tab === "myteams" && (isPlayer || isCaptain) && incomingCaptainReqs.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
            <h3 className="font-bold text-slate-800 mb-1 flex items-center gap-2"><Crown size={16} className="text-amber-500" /> Kaptajn-ansøgninger</h3>
            <p className="text-xs text-slate-500 mb-3">Godkender du, overdrages kaptajn-rollen til spilleren — du forbliver på holdet som spiller.</p>
            <ul className="space-y-2">
              {incomingCaptainReqs.map((r) => (
                <li key={r.id} className="flex items-center gap-2 border border-slate-100 rounded-xl p-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800 truncate">{shortName(r.name)}</div>
                    <div className="text-xs text-slate-500 truncate">vil være kaptajn på {r.teamName}</div>
                  </div>
                  <button onClick={() => { if (typeof window === "undefined" || window.confirm(`Overdrag kaptajn-rollen på "${r.teamName}" til ${shortName(r.name)}?`)) resolveTeamCaptainRequest(r.id, true); }} className="bg-lime-500 text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg shrink-0">Godkend</button>
                  <button onClick={() => resolveTeamCaptainRequest(r.id, false)} className="border border-slate-300 text-slate-600 text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0">Afvis</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {tab === "myteams" && (isPlayer || isCaptain) && (
          <MyTeams container={container} myPersonId={myPersonId} myInvites={myInvites} onAcceptInvite={acceptInvitation} onDeclineInvite={declineInvitation} onMutate={updateContainer} updatePerson={updatePerson} onDeleteTeam={deleteOwnTeam} onInvite={inviteToTeam} onAcceptRequest={acceptJoinRequest} onDeclineRequest={declineJoinRequest} onOfferCaptain={offerCaptainRole} onCreateTeam={createTeamAsPlayer} onJoinByCode={joinTeamByCodeOnly} leagueActions={{ onRespondCall: respondToCall, onReportResult: reportMatchResult, onPropose: proposeMatchTime, onSendAway: sendAwayInvitation, onAwayAccept: awayAcceptMatch, onAwayDecline: awayDeclineMatch, onAwayGather: awayGatherAcceptance, onCancelCall: cancelLeagueCall, onSetCallResponse: setCallResponse, onRemoveCallPlayer: removeCallPlayer, onAddComment: addMatchComment, onDeleteComment: deleteMatchComment, onReactComment: toggleMatchCommentReaction, onAddCallPlayers: addCallPlayers, onPlanLeagueMatch: (lid, mid) => setQuickCreate({ mode: "ligaplan", leagueId: lid, matchId: mid }), onGoToLeagueMatch: (lid, mid) => { setOpenLeagueId(lid); setLeagueMatchTarget({ matchId: mid }); setTab("ligaer"); } }} onPlanMatch={(lid) => { if (lid && lid !== container.activeLeagueId) switchLeague(lid); setTab("profile"); }} />
        )}
        {tab === "overview" && <Overview state={state} me={{ ...me, teamId: captainLeagueTeamId }} viewerTeamId={isCaptain ? captainLeagueTeamId : (state.players.find((p) => p.id === me.playerId)?.teamId || state.players.find((p) => p.personId === myPersonId)?.teamId || null)} />}
        {tab === "fixtures" && (isAdmin ? <LeaguePrograms container={container} /> : <Fixtures state={state} />)}
        {tab === "rules" && <Rules state={state} />}
        {tab === "stats" && <Stats state={state} />}
        {tab === "venues" && <Venues state={state} />}
        {tab === "directory" && isAdmin && <Directory container={container} onRenameTeam={renameTeamAdmin} leagueAdmins={container.leagueAdmins || []} onSetLeagueAdmin={toggleLeagueAdmin} onLoginAs={(pid) => {
          const capClub = (container.clubs || []).find((c) => c.captainId === pid);
          if (capClub) { setMe({ role: "captain", clubId: capClub.id, playerId: pid }); setTab("profile"); return; }
          for (const c of (container.clubs || [])) { const f = c.players.find((x) => x.id === pid); if (f) { setMe({ role: "player", playerId: pid, teamId: c.id }); setTab("profile"); return; } }
          for (const lg of container.leagues) { const f = lg.players.find((x) => x.id === pid); if (f) { setMe({ role: "player", playerId: pid, teamId: f.teamId }); setTab("profile"); return; } }
          const sp = (container.players || []).find((x) => x.id === pid); if (sp) { setMe({ role: "player", playerId: pid, teamId: null }); setTab("profile"); }
        }} />}
        {tab === "opslagstavle" && (isPlayer || isCaptain) && <OpslagstavleView container={container} myPersonId={myPersonId} meName={meName} onEditPost={editPost} onDeletePost={deletePost} onAddComment={addPostComment} onDeleteComment={deletePostComment} onReact={togglePostReaction} onReactComment={toggleCommentReaction} />}
        {tab === "invitationer" && (isPlayer || isCaptain) && <InvitationsView invites={myInvites} offers={myCaptainOffers} events={eventInvites} onAcceptInvite={acceptInvitation} onDeclineInvite={declineInvitation} onAcceptOffer={acceptCaptainOffer} onDeclineOffer={declineCaptainOffer} onOpenEvent={(clubId, eventId) => { setOpenEventTarget({ clubId, eventId }); setTab("profile"); }} />}
        {tab === "americano" && (isPlayer || isCaptain) && <AmericanoTool container={container} onSave={saveAmericano} onUpdate={updateAmericano} onDelete={deleteAmericano} currentUserName={meName} myPersonId={myPersonId} initialView="setup" />}
        {tab === "igangvaerende" && (isPlayer || isCaptain) && <AmericanoTool container={container} onSave={saveAmericano} onUpdate={updateAmericano} onDelete={deleteAmericano} currentUserName={meName} myPersonId={myPersonId} initialView="list" allowCreate={false} openTournamentId={openAmericanoId} onOpened={() => setOpenAmericanoId(null)} />}
        {tab === "ligaer" && (isPlayer || isCaptain) && (() => {
          const openLg = openLeagueId ? (container.leagues || []).find((l) => l.id === openLeagueId) : null;
          return openLg
            ? <LeagueDetail league={openLg} container={container} myPersonId={myPersonId} onReport={(mid, lineup, sets, games, played) => reportLeagueMatchFull(openLg.id, mid, lineup, sets, games, played)} onBack={() => setOpenLeagueId(null)} target={leagueMatchTarget} onClearTarget={() => setLeagueMatchTarget(null)} onUpdateClub={updateClub} />
            : <LigaModule current={myCurrentLeagues} past={myPastLeagues} myPersonId={myPersonId} activeLeagueId={container.activeLeagueId} onOpenLeague={(lid) => setOpenLeagueId(lid)} />;
        })()}
        {tab === "ligaadmin" && amLeagueAdmin && (
          <div className="space-y-4">
          <LeagueAdminPanel ownedLeagues={myOwnedLeagues} activeLeagueId={container.activeLeagueId} onSwitchQuiet={switchLeagueQuiet}
            tabs={[
              { id: "opsatning", label: "Opsætning", render: () => (
                <Admin state={myOwnedLeagues.find((l) => l.id === container.activeLeagueId) || myOwnedLeagues[0]} update={update} reset={reset}
                  container={{ ...container, leagues: myOwnedLeagues }} onAddLeague={(n, d, desc, opts) => addLeague(n, d, myPersonId, desc, opts)} onSwitchLeague={switchLeagueQuiet}
                  onStartLeague={startLeague} onDeleteLeague={deleteLeague} onReuseTeam={reuseTeamIntoActive}
                  onOpenForRegistration={openForRegistration} onSetRegistrationDeadline={setRegistrationDeadline}
                  onArchiveLeague={archiveLeague} onCopyLeague={copyLeague} onRunAnotherRound={runAnotherRound} onFinishLeague={finishLeague}
                  onCreateClub={createClub} onDeleteClub={deleteClub} onUpdateClub={updateClub} hideDemo
                  openCreate={leagueCreateIntent} onOpenedCreate={() => setLeagueCreateIntent(false)} />
              ) },
              { id: "overblik", label: "Liga overblik", render: () => <LeaguePrograms container={{ ...container, leagues: myOwnedLeagues }} /> },
              { id: "directory", label: "Hold og spillere", render: () => <Directory container={{ ...container, leagues: myOwnedLeagues, clubs: (container.clubs || []).filter((c) => myOwnedLeagues.some((l) => l.teams.some((t) => t.clubId === c.id))), players: [] }} onRenameTeam={renameTeamAdmin} /> },
              { id: "adgang", label: "Spillere & adgang", render: () => <LeagueAdminAccess container={container} leagueAdmins={container.leagueAdmins || []} onToggle={toggleLeagueAdmin} myPersonId={myPersonId} /> },
              { id: "ansogninger", label: pendingRoleReqCount > 0 ? `Ansøgninger (${pendingRoleReqCount})` : "Ansøgninger", render: () => <RoleRequestsPanel container={container} isSuperAdmin={isSuperAdmin} onResolve={resolveRoleRequest} /> },
            ]} />
          </div>
        )}
        {tab === "admin" && isAdmin && (
          <Admin state={state} update={update} reset={reset}
            container={container} onAddLeague={(n, d, desc, opts) => addLeague(n, d, null, desc, opts)} onSwitchLeague={(id) => switchLeague(id, "admin")}
            onStartLeague={startLeague} onDeleteLeague={deleteLeague} onReuseTeam={reuseTeamIntoActive}
            onOpenForRegistration={openForRegistration} onSetRegistrationDeadline={setRegistrationDeadline}
            onArchiveLeague={archiveLeague} onCopyLeague={copyLeague} onRunAnotherRound={runAnotherRound} onFinishLeague={finishLeague}
            onCreateClub={createClub} onDeleteClub={deleteClub} onUpdateClub={updateClub} />)}
      </main>

      {(isPlayer || isCaptain) && me.playerId && (
        <>
          {bottomCreateOpen && (
            <div className="fixed inset-0 z-[70] bg-black/40 flex items-end justify-center" onClick={() => setBottomCreateOpen(false)}>
              <div className="bg-white w-full max-w-md rounded-t-2xl p-3 pb-[max(1rem,env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
                <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-3" />
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide px-2 mb-1">Opret</div>
                <button onClick={() => { setBottomCreateOpen(false); setQuickCreate({ mode: "kamp", kind: "training" }); }} className="w-full text-left px-3 py-3 text-sm rounded-xl hover:bg-slate-50 flex items-center gap-3"><CalendarClock size={17} className="text-lime-600" /> Træningskamp</button>
                <button onClick={() => { setBottomCreateOpen(false); setTab("americano"); }} className="w-full text-left px-3 py-3 text-sm rounded-xl hover:bg-slate-50 flex items-center gap-3"><Zap size={17} className="text-lime-600" /> Americano / Mexicano-turnering</button>
                {isCaptain && myCurrentLeagues.length > 0 && <button onClick={() => { setBottomCreateOpen(false); setQuickCreate({ mode: "ligakamp" }); }} className="w-full text-left px-3 py-3 text-sm rounded-xl hover:bg-slate-50 flex items-center gap-3"><Trophy size={17} className="text-amber-500" /> Turneringskamp <span className="text-xs text-slate-400">· efter turneringens rammer</span></button>}
              </div>
            </div>
          )}
          <nav className="shrink-0 z-[60] px-4 pt-2" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
            <div className="max-w-md mx-auto bg-white grid grid-cols-5 items-end px-1.5 py-2">
              {[
                { key: "profile", label: "Forside", onClick: () => setTab("profile"), active: tab === "profile", svg: <svg width="25" height="25" viewBox="0 0 24 24" fill="#2f6bff" stroke="#101010" strokeWidth="2.4" strokeLinejoin="round"><path d="M3 11 L12 4 L21 11 V20 H3 Z" /></svg> },
                { key: "invitationer", label: "Invit.", onClick: () => setTab("invitationer"), active: tab === "invitationer", badge: inviteCount, svg: <svg width="25" height="25" viewBox="0 0 24 24" fill="#ff5cc8" stroke="#101010" strokeWidth="2.4" strokeLinejoin="round"><rect x="3" y="6" width="18" height="13" rx="1.5" /><path d="M3.5 7.5 L12 13 L20.5 7.5" fill="none" /></svg> },
              ].map(({ key, label, onClick, active, badge, svg }) => (
                <button key={key} onClick={onClick} className="relative flex flex-col items-center gap-0.5 py-1 text-[10px]" style={{ fontWeight: 800, color: active ? "#2f6bff" : "#6b6b6b" }}>
                  {svg}{label}
                  {badge > 0 && <span className="absolute top-0 right-[18%] min-w-4 h-4 px-1 rounded-full text-white text-[9px] font-bold grid place-items-center" style={{ background: "#ff3b30", border: "1.5px solid #101010" }}>{badge}</span>}
                </button>
              ))}
              <div className="flex flex-col items-center gap-0.5 justify-self-center" style={{ marginTop: -14 }}>
                <button onClick={() => setBottomCreateOpen(true)} aria-label="Opret" className="w-12 h-12 rounded-full grid place-items-center" style={{ background: "#ff3b30", color: "#fff", border: "3px solid #101010", boxShadow: "3px 3px 0 #101010" }}><Plus size={24} /></button>
                <span className="text-[9px] uppercase" style={{ fontWeight: 900, color: "#101010", letterSpacing: ".5px" }}>Opret</span>
              </div>
              {[
                { key: "myteams", label: "Hold", onClick: () => setTab("myteams"), active: tab === "myteams", svg: <svg width="25" height="25" viewBox="0 0 24 24" fill="#7bf03a" stroke="#101010" strokeWidth="2.2" strokeLinejoin="round"><path d="M8 4 L4 7 L2.5 9 L6 12 L7 11 V20 H17 V11 L18 12 L21.5 9 L20 7 L16 4 L14 6 H10 Z" /></svg> },
                { key: "notif", label: "Notif.", onClick: () => setNotifOpen((o) => !o), active: false, badge: notifUnread, svg: <svg width="25" height="25" viewBox="0 0 24 24" fill="#ffd23d" stroke="#101010" strokeWidth="2.4" strokeLinejoin="round"><path d="M6 17 V11 a6 6 0 0 1 12 0 V17 l2 2 H4 Z" /><path d="M10 20 a2 2 0 0 0 4 0" fill="none" /></svg> },
              ].map(({ key, label, onClick, active, badge, svg }) => (
                <button key={key} onClick={onClick} className="relative flex flex-col items-center gap-0.5 py-1 text-[10px]" style={{ fontWeight: 800, color: active ? "#2f6bff" : "#6b6b6b" }}>
                  {svg}{label}
                  {badge > 0 && <span className="absolute top-0 right-[18%] min-w-4 h-4 px-1 rounded-full text-white text-[9px] font-bold grid place-items-center" style={{ background: "#ff3b30", border: "1.5px solid #101010" }}>{badge}</span>}
                </button>
              ))}
            </div>
          </nav>
        </>
      )}

      {/* Overlay-modaler — uden for scroll-området, så de ikke klippes */}
      <div className="relative z-[90]">
        {quickCreate && quickCreate.mode === "ligaplan" && (() => {
          const lg = (container.leagues || []).find((l) => l.id === quickCreate.leagueId);
          const m = lg && lg.matches.find((x) => x.id === quickCreate.matchId);
          if (!lg || !m) return null;
          const homeTeam = lg.teams.find((t) => t.id === m.home);
          const awayTeam = lg.teams.find((t) => t.id === m.away);
          const homeClub = (container.clubs || []).find((c) => c.id === homeTeam?.clubId);
          const awayClub = (container.clubs || []).find((c) => c.id === awayTeam?.clubId);
          const cfg = lg.config || {};
          const teamObj = homeClub ? { id: homeClub.id, name: homeClub.name, players: homeClub.players, venues: homeClub.venues || [] } : { id: m.home, name: teamName(lg, m.home), players: [], venues: [] };
          const oppObj = awayClub ? { id: awayClub.id, name: awayClub.name, players: awayClub.players || [] } : { id: m.away, name: teamName(lg, m.away), players: [] };
          return <CreateModal mode="kamp" ligaMatch={{ leagueId: lg.id, matchId: m.id, teamName: teamName(lg, m.home), opponentName: teamName(lg, m.away), opponentClubId: oppObj.id, maxPlayers: cfg.teamSize || (cfg.playersPerTeam ? cfg.playersPerTeam * 2 : 4), playByDeadline: (lg.roundDeadlines || {})[m.round] || lg.responseDeadline || null }} teams={[teamObj]} allClubs={[oppObj]} myPersonId={myPersonId} onClose={() => setQuickCreate(null)} onPlanLeague={planLeagueMatch} onCreateVenue={addClubVenue} />;
        })()}
        {quickCreate && quickCreate.mode === "ligakamp" && <LigakampPickerModal container={container} myPersonId={myPersonId} onOpenMatch={(lid, mid) => setQuickCreate({ mode: "ligaplan", leagueId: lid, matchId: mid })} onClose={() => setQuickCreate(null)} />}
        {quickCreate && quickCreate.mode !== "ligakamp" && quickCreate.mode !== "ligaplan" && <CreateModal mode={quickCreate.mode} initialKind={quickCreate.kind} teams={myCreateTeams} allClubs={container.clubs || []} myPersonId={myPersonId} onClose={() => setQuickCreate(null)} onCreatePost={createQuickPost} onCreateMatch={createQuickMatch} onCreateVenue={addClubVenue} />}
        {teamModal && <CreateTeamModal onClose={() => setTeamModal(false)} onCreateTeam={createTeamAsPlayer} onJoinByCode={joinTeamByCodeOnly} />}
        {inviteModal && <InviteModal onClose={() => setInviteModal(false)} inviterName={meName} />}
      </div>

    </div>
  );
}

function InvitationsView({ invites = [], offers = [], events = [], onAcceptInvite, onDeclineInvite, onAcceptOffer, onDeclineOffer, onOpenEvent }) {
  const fmt = (iso) => { try { return new Date(iso + "T00:00:00").toLocaleDateString("da-DK", { weekday: "short", day: "numeric", month: "short" }); } catch (e) { return iso; } };
  const total = invites.length + offers.length + events.length;
  return (
    <Section title="Invitationer" icon={Mail}>
      {total === 0 ? (
        <Empty>Du har ingen invitationer lige nu. Her kan du se, når du bliver inviteret til hold, kampe eller som kaptajn.</Empty>
      ) : (
        <div className="space-y-5">
          {invites.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Holdinvitationer</div>
              <ul className="space-y-2">
                {invites.map((inv) => (
                  <li key={inv.id} className="border border-slate-200 rounded-xl p-3 flex items-center gap-3">
                    <span className="w-9 h-9 grid place-items-center rounded-lg bg-indigo-100 text-indigo-700 shrink-0"><Shirt size={17} /></span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 truncate">{inv.clubName || "Hold"}</div>
                      <div className="text-xs text-slate-500">Invitation til at blive medlem</div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => onAcceptInvite(inv.id)} className="bg-lime-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Acceptér</button>
                      <button onClick={() => onDeclineInvite(inv.id)} className="border border-rose-300 text-rose-700 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50">Afslå</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {offers.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Kaptajn-tilbud</div>
              <ul className="space-y-2">
                {offers.map((o) => (
                  <li key={o.id} className="border border-slate-200 rounded-xl p-3 flex items-center gap-3">
                    <span className="w-9 h-9 grid place-items-center rounded-lg bg-amber-100 text-amber-600 shrink-0"><Crown size={17} /></span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 truncate">{o.teamName || "Hold"}</div>
                      <div className="text-xs text-slate-500">{o.fromName ? `${o.fromName} tilbyder dig kaptajn-rollen` : "Tilbud om kaptajn-rollen"}</div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => onAcceptOffer(o.id)} className="bg-lime-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Acceptér</button>
                      <button onClick={() => onDeclineOffer(o.id)} className="border border-rose-300 text-rose-700 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50">Afslå</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {events.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Kampe & arrangementer</div>
              <ul className="space-y-2">
                {events.map((ev) => (
                  <li key={ev.id}>
                    <button onClick={() => onOpenEvent(ev.clubId, ev.eventId)} className="w-full text-left border border-slate-200 rounded-xl p-3 flex items-center gap-3 hover:bg-slate-50">
                      <span className="w-9 h-9 grid place-items-center rounded-lg bg-lime-100 text-lime-700 shrink-0"><CalendarClock size={17} /></span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-800 truncate">{ev.title || "Kamp"}</div>
                        <div className="text-xs text-slate-500 truncate">{ev.clubName}{ev.date ? ` · ${fmt(ev.date)}${ev.start ? " kl. " + ev.start : ""}` : ""}</div>
                      </div>
                      <ChevronRight size={16} className="text-slate-300 shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Section>
  );
}

/* ---------- Liga-skifter ---------- */

function MatchReporter({ match, teams, players, config, onSave, onCancel }) {
  const cfg = config || {};
  const nKampe = matchesPerTie(cfg);
  const pairSize = cfg.playersPerTeam || 2;
  const spm = cfg.setsPerMatch || 3;
  const superTB = !!cfg.thirdSetSuperTiebreak;
  const decider = cfg.decider || "none";
  const tName = (id) => (teams.find((t) => t.id === id) || {}).name || "?";
  const teamPlayers = (tid) => players.filter((p) => ((teams.find((t) => t.id === tid) || {}).playerIds || []).includes(p.id));
  const padSlots = (arr) => { const a = [...(arr || [])]; while (a.length < pairSize) a.push(""); return a.slice(0, pairSize); };
  const pair = (arr) => [...new Set((arr || []).filter(Boolean))];
  const initGames = () => {
    const g = (match.result && match.result.games) || [];
    return Array.from({ length: nKampe }, (_, i) => {
      const src = g[i] || {};
      const rows = (src.sets || []).map((s) => [String(s[0]), String(s[1])]);
      while (rows.length < spm) rows.push(["", ""]);
      return { home: padSlots(src.home), away: padSlots(src.away), sets: rows };
    });
  };
  const [games, setGames] = useState(initGames);
  const [decGame, setDecGame] = useState(() => { const d = (match.result && match.result.decider) || {}; const rows = (d.sets || []).map((s) => [String(s[0]), String(s[1])]); const need = decider === "bestOf3" ? spm : 1; while (rows.length < need) rows.push(["", ""]); return { home: padSlots(d.home), away: padSlots(d.away), sets: rows }; });
  const [openRes, setOpenRes] = useState({});
  const [openKamp, setOpenKamp] = useState({ 0: true });

  const setSlot = (gi, side, idx, pid) => setGames((gs) => gs.map((g, i) => { if (i !== gi) return g; const arr = padSlots(g[side]); arr[idx] = pid; return { ...g, [side]: arr }; }));
  const setVal = (gi, si, j, v) => setGames((gs) => gs.map((g, i) => i !== gi ? g : { ...g, sets: g.sets.map((row, ri) => ri === si ? (j === 0 ? [v, row[1]] : [row[0], v]) : row) }));
  const addSet = (gi) => setGames((gs) => gs.map((g, i) => i !== gi ? g : { ...g, sets: [...g.sets, ["", ""]] }));
  const setDecSlot = (side, idx, pid) => setDecGame((d) => { const arr = padSlots(d[side]); arr[idx] = pid; return { ...d, [side]: arr }; });
  const setDecVal = (si, j, v) => setDecGame((d) => ({ ...d, sets: d.sets.map((row, ri) => ri === si ? (j === 0 ? [v, row[1]] : [row[0], v]) : row) }));

  const cleanSets = (arr) => arr.map(([h, a]) => [parseInt(h, 10), parseInt(a, 10)]).filter(([h, a]) => Number.isFinite(h) && Number.isFinite(a));
  const winnerOf = (sets) => { let h = 0, a = 0; sets.forEach(([x, y]) => { if (x > y) h++; else if (y > x) a++; }); return h > a ? "home" : a > h ? "away" : null; };
  const setStr = (rows) => cleanSets(rows).map(([h, a]) => `${h}-${a}`).join("  ");
  const kw = games.reduce((acc, g) => { const w = winnerOf(cleanSets(g.sets)); if (w === "home") acc.h++; else if (w === "away") acc.a++; return acc; }, { h: 0, a: 0 });
  const tied = kw.h === kw.a;
  const needDecider = tied && decider !== "none";

  const pairKey = (arr) => [...arr].sort().join("|");
  let partnerError = null;
  const allG = [...games, decGame];
  // 1. Samme holdkoordination [samme par mod samme par] må ikke gå igen i to kampe
  {
    const seen = new Set();
    for (const g of allG) {
      const ph = pair(g.home), pa = pair(g.away);
      if (ph.length === pairSize && pa.length === pairSize) {
        const k = pairKey(ph) + "~" + pairKey(pa);
        if (seen.has(k)) { partnerError = "Samme holdkoordination (samme par mod samme par) går igen i flere kampe."; break; }
        seen.add(k);
      }
    }
  }
  // 2. Forskellig makker i hver kamp naar partnerRule er unique
  if (!partnerError && cfg.partnerRule === "unique") {
    for (const [side, tid] of [["home", match.home], ["away", match.away]]) {
      const seen = new Set();
      for (const g of allG) { const p = pair(g[side]); if (p.length === pairSize) { const k = pairKey(p); if (seen.has(k)) { partnerError = `Forskellig makker i hver kamp: ${tName(tid)} bruger samme makkerpar i flere kampe.`; break; } seen.add(k); } }
      if (partnerError) break;
    }
  }

  const save = () => {
    if (partnerError) { alert(partnerError); return; }
    const gamesOut = games.map((g) => { const cs = cleanSets(g.sets); return { home: pair(g.home), away: pair(g.away), sets: cs, tb: cs.map((_, i) => superTB && i === spm - 1) }; });
    let decOut = null;
    if (needDecider && (pair(decGame.home).length || pair(decGame.away).length || cleanSets(decGame.sets).length)) {
      const dcs = cleanSets(decGame.sets);
      decOut = { home: pair(decGame.home), away: pair(decGame.away), sets: dcs, tb: dcs.map(() => decider === "superTiebreak"), decider: true };
    }
    const allOut = decOut ? [...gamesOut, decOut] : gamesOut;
    // Fuldt spillet: alle kampe har par + mindst ét sæt (og afgørende kamp hvis nødvendig)
    const kampeComplete = gamesOut.every((g) => g.home.length === pairSize && g.away.length === pairSize && g.sets.length >= 1);
    const decComplete = !needDecider || (decOut && decOut.home.length === pairSize && decOut.away.length === pairSize && decOut.sets.length >= 1);
    const played = !!(kampeComplete && decComplete);
    const flatSets = allOut.flatMap((g) => g.sets);
    const lineup = { [match.home]: [...new Set(allOut.flatMap((g) => g.home))], [match.away]: [...new Set(allOut.flatMap((g) => g.away))] };
    onSave(lineup, flatSets, allOut, played);
  };

  const PlayerSelects = ({ tid, arr, onSlot }) => (
    <div>
      <div className="text-[11px] font-semibold text-slate-500 mb-1">{tName(tid)}</div>
      <div className="space-y-1.5">
        {Array.from({ length: pairSize }, (_, idx) => (
          <select key={idx} value={arr[idx] || ""} onChange={(e) => onSlot(idx, e.target.value)} className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm w-full bg-white">
            <option value="">Vælg spiller {idx + 1}</option>
            {teamPlayers(tid).map((p) => <option key={p.id} value={p.id} disabled={arr.includes(p.id) && arr[idx] !== p.id}>{shortName(p.name)}</option>)}
          </select>
        ))}
        {teamPlayers(tid).length === 0 && <div className="text-xs text-slate-400">Ingen spillere</div>}
      </div>
    </div>
  );
  const SetRows = ({ rows, onVal }) => (
    <div className="mt-2 bg-slate-50 rounded-lg p-2.5">
      {rows.map((row, si) => (
        <div key={si} className="flex items-center gap-2 mb-1">
          <input type="text" inputMode="numeric" value={row[0]} onChange={(e) => onVal(si, 0, e.target.value.replace(/\D/g, ""))} className="border border-slate-300 rounded-lg px-2 py-1 text-sm text-center bg-white" style={{ width: 52 }} />
          <span className="text-slate-400">–</span>
          <input type="text" inputMode="numeric" value={row[1]} onChange={(e) => onVal(si, 1, e.target.value.replace(/\D/g, ""))} className="border border-slate-300 rounded-lg px-2 py-1 text-sm text-center bg-white" style={{ width: 52 }} />
          <span className="text-xs text-slate-400">{superTB && si === spm - 1 && rows.length >= spm ? "super-tiebreak" : `sæt ${si + 1}`}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold text-slate-800">Opsæt kampe</div>
      <div className="text-xs text-slate-500">{nKampe} {nKampe === 1 ? "kamp" : "kampe"} pr. holdkamp · {setsLabel(spm)}{superTB ? " · 3. sæt super-tiebreak" : ""} · {partnerRuleLabel(cfg.partnerRule)}{decider !== "none" ? ` · uafgjort: ${deciderLabel(decider)}` : ""}</div>
      {games.map((g, gi) => {
        const w = winnerOf(cleanSets(g.sets));
        const summary = setStr(g.sets);
        const nmList = (ids) => pair(ids).map((pid) => (players.find((p) => p.id === pid) || {}).name || "?").join(" & ");
        const isOpen = openKamp[gi];
        return (
          <div key={gi} className="border border-slate-200 bg-white rounded-xl overflow-hidden">
            <button onClick={() => setOpenKamp((o) => ({ ...o, [gi]: !o[gi] }))} className="w-full text-left px-3 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-600">Kamp {gi + 1}{w ? <span className="ml-2 text-lime-700">· {w === "home" ? tName(match.home) : tName(match.away)} vandt</span> : null}</div>
                {!isOpen && (pair(g.home).length || pair(g.away).length || summary) ? (
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{nmList(g.home) || "?"} mod {nmList(g.away) || "?"}{summary ? ` · ${summary}` : ""}</div>
                ) : null}
              </div>
              <ChevronRight size={15} className={`text-slate-400 shrink-0 transition-transform ${isOpen ? "rotate-90" : ""}`} />
            </button>
            {isOpen && (
              <div className="px-3 pb-3">
                <div className="grid grid-cols-2 gap-3">
                  <PlayerSelects tid={match.home} arr={g.home} onSlot={(idx, pid) => setSlot(gi, "home", idx, pid)} />
                  <PlayerSelects tid={match.away} arr={g.away} onSlot={(idx, pid) => setSlot(gi, "away", idx, pid)} />
                </div>
                <button onClick={() => setOpenRes((o) => ({ ...o, [gi]: !o[gi] }))} className="mt-2 text-xs font-medium text-indigo-700 flex items-center gap-1">
                  {openRes[gi] ? "Skjul resultat" : (summary ? `Resultat: ${summary}` : "Indtast resultat")} <ChevronRight size={13} className={`transition-transform ${openRes[gi] ? "rotate-90" : ""}`} />
                </button>
                {openRes[gi] && <SetRows rows={g.sets} onVal={(si, j, v) => setVal(gi, si, j, v)} />}
              </div>
            )}
          </div>
        );
      })}
      {needDecider && (
        <div className="border border-amber-200 bg-amber-50 rounded-xl p-3">
          <div className="text-xs font-semibold text-amber-700 mb-2">Holdkampen står {kw.h}–{kw.a} — afgørende kamp ({deciderLabel(decider)})</div>
          <div className="grid grid-cols-2 gap-3">
            <PlayerSelects tid={match.home} arr={decGame.home} onSlot={(idx, pid) => setDecSlot("home", idx, pid)} />
            <PlayerSelects tid={match.away} arr={decGame.away} onSlot={(idx, pid) => setDecSlot("away", idx, pid)} />
          </div>
          <button onClick={() => setOpenRes((o) => ({ ...o, dec: !o.dec }))} className="mt-2 text-xs font-medium text-indigo-700 flex items-center gap-1">
            {openRes.dec ? "Skjul resultat" : (setStr(decGame.sets) ? `Resultat: ${setStr(decGame.sets)}` : "Indtast resultat")} <ChevronRight size={13} className={`transition-transform ${openRes.dec ? "rotate-90" : ""}`} />
          </button>
          {openRes.dec && <SetRows rows={decGame.sets} onVal={setDecVal} />}
        </div>
      )}
      {partnerError && <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{partnerError}</div>}
      <div className="flex gap-2">
        <button onClick={save} disabled={!!partnerError} className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800">Gem</button>
        <button onClick={onCancel} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
      </div>
    </div>
  );
}

function InlineScorer({ game, config, onSave, onCancel }) {
  const spm = config.setsPerMatch || 3;
  const superTB = !!config.thirdSetSuperTiebreak;
  const isDec = !!game.decider;
  const decSuperTB = config.decider === "superTiebreak";
  const need = isDec ? (config.decider === "bestOf3" ? spm : 1) : spm;
  const [rows, setRows] = useState(() => { const r = (game.sets || []).map((s) => [String(s[0]), String(s[1])]); while (r.length < need) r.push(["", ""]); return r; });
  const setVal = (i, j, v) => setRows((rs) => rs.map((row, ri) => ri === i ? (j === 0 ? [v, row[1]] : [row[0], v]) : row));
  const save = () => { const cs = rows.map(([h, a]) => [parseInt(h, 10), parseInt(a, 10)]).filter(([h, a]) => Number.isFinite(h) && Number.isFinite(a)); if (cs.length < 1) { alert("Indtast mindst ét sæt."); return; } onSave(cs); };
  return (
    <div className="mt-2 bg-slate-50 rounded-lg p-2.5" onClick={(e) => e.stopPropagation()}>
      {rows.map((row, si) => (
        <div key={si} className="flex items-center gap-2 mb-1">
          <input type="text" inputMode="numeric" value={row[0]} onChange={(e) => setVal(si, 0, e.target.value.replace(/\D/g, ""))} className="border border-slate-300 rounded-lg px-2 py-1 text-sm text-center bg-white" style={{ width: 52 }} />
          <span className="text-slate-400">–</span>
          <input type="text" inputMode="numeric" value={row[1]} onChange={(e) => setVal(si, 1, e.target.value.replace(/\D/g, ""))} className="border border-slate-300 rounded-lg px-2 py-1 text-sm text-center bg-white" style={{ width: 52 }} />
          <span className="text-xs text-slate-400">{(isDec ? decSuperTB : (superTB && si === spm - 1)) ? "super-tiebreak" : `sæt ${si + 1}`}</span>
        </div>
      ))}
      <div className="flex gap-2 mt-1">
        <button onClick={save} className="bg-indigo-700 text-white text-xs font-semibold px-3 py-1 rounded-lg hover:bg-indigo-800">Gem</button>
        <button onClick={onCancel} className="text-slate-500 text-xs px-3 py-1 rounded-lg hover:bg-slate-100">Annullér</button>
      </div>
    </div>
  );
}

function LeagueDetail({ league, container, myPersonId, onReport, onBack, target, onClearTarget, onUpdateClub }) {
  const [tab, setTab] = useState("stilling");
  const [scope, setScope] = useState("mine");
  const [statScope, setStatScope] = useState("mine");
  const [expMatch, setExpMatch] = useState(null);
  const [focusTeam, setFocusTeam] = useState(null);
  const [cardPlayer, setCardPlayer] = useState(null);
  const [logoEditClub, setLogoEditClub] = useState(null);
  const [reportFor, setReportFor] = useState(null);
  const [scoreFor, setScoreFor] = useState(null);
  useEffect(() => {
    if (target && target.matchId) {
      setTab("holdkampe");
      setScope("mine");
      setExpMatch(target.matchId);
      setReportFor(target.matchId);
      onClearTarget && onClearTarget();
    }
  }, [target]);
  const teams = league.teams || [];
  const matches = league.matches || [];
  const players = league.players || [];
  const config = league.config || {};
  const spm = config.setsPerMatch || 3;
  const MO = ["jan.", "feb.", "mar.", "apr.", "maj", "jun.", "jul.", "aug.", "sep.", "okt.", "nov.", "dec."];
  const WD = ["Søn", "Man", "Tir", "Ons", "Tor", "Fre", "Lør"];
  const fmtDate = (iso) => { if (!iso) return null; const d = new Date(iso); return `${WD[d.getDay()]} ${d.getDate()}. ${MO[d.getMonth()]}`; };
  const tName = (id) => (teams.find((t) => t.id === id) || {}).name || "?";
  const meP = players.find((p) => p.personId === myPersonId);
  const myTeam = meP ? teams.find((t) => (t.playerIds || []).includes(meP.id)) : null;
  const isCapVice = !!(myTeam && meP && (myTeam.captainId === meP.id || (myTeam.viceCaptainIds || []).includes(meP.id) || myTeam.viceCaptainId === meP.id));
  const canEditMatch = (m) => isCapVice && myTeam && (m.home === myTeam.id || m.away === myTeam.id);

  // ----- Stilling -----
  const standings = useMemo(() => {
    const base = computeStandings(teams, matches, config);
    const kampe = {}; teams.forEach((t) => { kampe[t.id] = { w: 0, l: 0 }; });
    matches.forEach((m) => {
      if (m.status !== "played" || !m.result) return;
      splitIntoMatches(m.result.sets, spm).forEach((seg) => {
        if (seg.hs === seg.as) return;
        const winner = seg.homeWon ? m.home : m.away, loser = seg.homeWon ? m.away : m.home;
        if (kampe[winner]) kampe[winner].w++; if (kampe[loser]) kampe[loser].l++;
      });
    });
    return base.map((r) => ({ ...r, kw: kampe[r.teamId]?.w || 0, kl: kampe[r.teamId]?.l || 0 }))
      .sort((a, b) => b.w - a.w || (b.sf - b.sa) - (a.sf - a.sa) || (b.gf - b.ga) - (a.gf - a.ga) || a.name.localeCompare(b.name));
  }, [teams, matches, config, spm]);

  // ----- Statistik (denne liga) -----
  const stats = useMemo(() => computePlayerStats({ players, matches }), [players, matches]);
  // Spillerstatistik med modstanderniveau (styrkejustering)
  const richStats = useMemo(() => {
    const S = {};
    const ratingOf = (pid) => { const p = players.find((x) => x.id === pid); return p && p.rating != null ? p.rating : null; };
    const rSnap = (pid, snap) => (snap && snap[pid] != null) ? snap[pid] : ratingOf(pid);
    const pairAvg = (ids, snap) => { const rs = (ids || []).map((pid) => rSnap(pid, snap)).filter((r) => r != null); return rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : null; };
    const ensure = (pid) => {
      if (!S[pid]) { const p = players.find((x) => x.id === pid); S[pid] = { id: pid, name: p?.name || "?", teamId: (teams.find((t) => (t.playerIds || []).includes(pid)) || {}).id, rating: p?.rating ?? null, played: 0, w: 0, l: 0, sf: 0, sa: 0, gf: 0, ga: 0, oppSum: 0, ownSum: 0, oppN: 0 }; }
      return S[pid];
    };
    const credit = (players_, sf, sa, gf, ga, won, oppAvg, ownAvg) => (players_ || []).forEach((pid) => { const st = ensure(pid); st.played++; if (won) st.w++; else st.l++; st.sf += sf; st.sa += sa; st.gf += gf; st.ga += ga; if (oppAvg != null && ownAvg != null) { st.oppSum += oppAvg; st.ownSum += ownAvg; st.oppN++; } });
    // Alle ligaens spillere skal fremgå — også dem der ikke har spillet endnu (starter på nul).
    (players || []).forEach((p) => ensure(p.id));
    matches.forEach((m) => {
      if (m.status !== "played" || !m.result) return;
      const snap = m.result.ratings || null; // fastfrosset niveau ved indrapportering
      if (Array.isArray(m.result.games) && m.result.games.length) {
        // Fordel pr. enkeltkamp — kun til de spillere der reelt deltog i den kamp
        m.result.games.forEach((g) => {
          let gh = 0, ga = 0, sh = 0, sa = 0;
          (g.sets || []).forEach(([x, y], si) => { if (x > y) sh++; else if (y > x) sa++; if (!(g.tb && g.tb[si])) { gh += (+x || 0); ga += (+y || 0); } });
          const homeWon = sh > sa;
          const homeAvg = pairAvg(g.home, snap), awayAvg = pairAvg(g.away, snap);
          credit(g.home, sh, sa, gh, ga, homeWon, awayAvg, homeAvg);
          credit(g.away, sa, sh, ga, gh, !homeWon, homeAvg, awayAvg);
        });
      } else if (m.lineup) {
        // Fallback for gamle data uden kamp-struktur
        const { h, a } = setsWon(m.result);
        let gh = 0, ga = 0; m.result.sets.forEach(([x, y]) => { gh += (+x || 0); ga += (+y || 0); });
        const homeWon = h > a;
        const homeAvg = pairAvg(m.lineup[m.home], snap), awayAvg = pairAvg(m.lineup[m.away], snap);
        credit(m.lineup[m.home], h, a, gh, ga, homeWon, awayAvg, homeAvg);
        credit(m.lineup[m.away], a, h, ga, gh, !homeWon, homeAvg, awayAvg);
      }
    });
    return Object.values(S);
  }, [players, matches, teams]);
  // ----- Topscorere på tværs af alle ligaer (pr. person) -----
  const crossTop = useMemo(() => {
    const agg = {};
    (container.leagues || []).forEach((l) => {
      computePlayerStats({ players: l.players || [], matches: l.matches || [] }).forEach((row) => {
        const pl = (l.players || []).find((p) => p.id === row.id);
        const pid = pl?.personId || row.id;
        if (!agg[pid]) agg[pid] = { name: row.name, played: 0, w: 0, sf: 0, sa: 0, gf: 0, ga: 0 };
        const a = agg[pid]; a.played += row.played; a.w += row.w; a.sf += row.sf; a.sa += row.sa; a.gf += row.gf; a.ga += row.ga;
      });
    });
    return Object.values(agg).sort((x, y) => y.gf - x.gf || y.w - x.w).slice(0, 10);
  }, [container.leagues]);

  const matchList = matches.filter((m) => m.status !== "bye")
    .filter((m) => scope === "all" || (myTeam && (m.home === myTeam.id || m.away === myTeam.id)))
    .sort((a, b) => (a.round || 0) - (b.round || 0) || String(a.date || "").localeCompare(String(b.date || "")));

  const saveGameSets = (m, gi, newSets) => {
    const spm = config.setsPerMatch || 3;
    const pairSize = config.playersPerTeam || 2;
    const gs = (m.result.games || []).map((g, i) => {
      if (i !== gi) return g;
      const tb = newSets.map((_, si) => g.decider ? (config.decider === "superTiebreak") : (config.thirdSetSuperTiebreak && si === spm - 1));
      return { ...g, sets: newSets, tb };
    });
    const flatSets = gs.flatMap((g) => g.sets || []);
    const lineup = { [m.home]: [...new Set(gs.flatMap((g) => g.home || []))], [m.away]: [...new Set(gs.flatMap((g) => g.away || []))] };
    const kampe = gs.filter((g) => !g.decider);
    const dec = gs.find((g) => g.decider);
    const kampeDone = kampe.length > 0 && kampe.every((g) => (g.home || []).length === pairSize && (g.away || []).length === pairSize && (g.sets || []).length >= 1);
    let kh = 0, ka = 0; if (kampeDone) kampe.forEach((g) => { let sh = 0, sa = 0; (g.sets || []).forEach(([x, y]) => { if (x > y) sh++; else if (y > x) sa++; }); if (sh > sa) kh++; else if (sa > sh) ka++; });
    const needDec = kampeDone && kh === ka && (config.decider || "none") !== "none";
    const decDone = dec && (dec.home || []).length === pairSize && (dec.away || []).length === pairSize && (dec.sets || []).length >= 1;
    const played = !!(kampeDone && (!needDec || decDone));
    onReport && onReport(m.id, lineup, flatSets, gs, played);
  };

  const TabBtn = ({ id, label, icon: Ico }) => (
    <button onClick={() => setTab(id)} className={`px-3 py-2 text-sm font-medium flex items-center gap-1.5 rounded-lg ${tab === id ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{Ico && <Ico size={15} />} {label}</button>
  );
  const VT = ({ w, l }) => <span><span className="text-lime-700 font-semibold">{w}</span><span className="text-slate-300"> / </span><span className="text-rose-600">{l}</span></span>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 text-sm flex items-center gap-1"><ChevronRight size={16} className="rotate-180" /> Ligaer</button>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Trophy size={22} className="text-indigo-700" /><h1 className="text-xl font-bold text-indigo-900">{league.name}</h1>
        {league.status === "started" && <span className="inline-flex items-center gap-1 bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5"><span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> I gang</span>}
      </div>

      <div className="flex gap-1 flex-wrap bg-white border border-slate-200 rounded-xl p-1">
        <TabBtn id="stilling" label="Stilling" icon={BarChart3} />
        <TabBtn id="holdkampe" label="Holdkampe" icon={CalendarClock} />
        <TabBtn id="spillere" label="Hold og spillere" icon={Users} />
      </div>

      {tab === "stilling" && (
        <div className="space-y-3">
        <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="relative overflow-hidden px-4 py-3.5 text-white" style={{ background: THEME.heroGrad }}>
            <div className="absolute -right-8 -top-10 w-40 h-40 rounded-full" style={{ background: THEME.heroGlow }} />
            <div className="relative flex items-center gap-2">
              <Trophy size={18} style={{ color: THEME.gold }} />
              <div>
                <div className="text-[15px] font-black tracking-tight leading-none">Stillingen</div>
                <div className="text-[11px] font-semibold mt-1" style={{ color: THEME.gold }}>Kampen om toppen · rangeret efter vundne holdkampe</div>
              </div>
            </div>
          </div>
          <div className="bg-white p-3">
          <div className="overflow-x-auto">
            <table className="text-sm border-collapse">
              <thead><tr className="text-slate-500 border-b border-slate-100">
                <th className="text-left text-xs font-semibold pt-1 pb-2 pr-3 align-bottom">#</th>
                <th className="text-left text-xs font-semibold pt-1 pb-2 pr-3 align-bottom">Hold</th>
                {["Spillede", "Holdkampe", "Point", "Kampe", "Sæt", "Partier"].map((h) => (
                  <th key={h} className="px-1 pb-2 align-bottom border-l border-slate-200" style={{ height: 74 }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", whiteSpace: "nowrap", fontSize: 11, fontWeight: 600, lineHeight: 1, margin: "0 auto" }}>{h}</div>
                  </th>
                ))}
              </tr></thead>
              <tbody>
                {standings.map((r, i) => (
                  <tr key={r.teamId} onClick={() => { setFocusTeam(r.teamId); setTab("spillere"); }} className={`border-b border-slate-50 cursor-pointer hover:bg-slate-50 ${myTeam && r.teamId === myTeam.id ? "bg-amber-50" : ""} ${i < 3 ? "bg-amber-50/30" : ""}`}>
                    <td className="py-1.5 pr-2">
                      {i < 3
                        ? <span className="inline-grid place-items-center w-6 h-6 rounded-full text-[11px] font-black" style={{ background: THEME.podium[i].grad, color: THEME.podium[i].fg, boxShadow: `0 0 0 1.5px ${THEME.podium[i].ring}` }}>{i + 1}</span>
                        : <span className="inline-grid place-items-center w-6 h-6 text-slate-400 font-bold">{i + 1}</span>}
                    </td>
                    <td className="py-1 pr-2 font-semibold text-slate-800" style={{ maxWidth: 160 }}><span className="inline-flex items-center gap-2"><TeamLogo club={(container.clubs || []).find((c) => { const tm = teams.find((t) => t.id === r.teamId); return tm && c.id === tm.clubId; })} name={r.name} size={26} /><span className="truncate">{r.name}</span><ChevronRight size={13} className="text-slate-300 shrink-0" /></span></td>
                    <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200">{r.played}</td>
                    <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={r.w} l={r.l} /></td>
                    <td className="text-center py-1 px-1 font-black" style={{ color: THEME.goldDeep }}>{r.pts}</td>
                    <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={r.kw} l={r.kl} /></td>
                    <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={r.sf} l={r.sa} /></td>
                    <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={r.gf} l={r.ga} /></td>
                  </tr>
                ))}
                {standings.length === 0 && <tr><td colSpan={8} className="py-6 text-center text-slate-400 text-sm">Ingen hold endnu.</td></tr>}
              </tbody>
            </table>
          </div>
          </div>
        </div>
        {(() => {
          const rounds = Array.from(new Set((league.matches || []).filter((m) => m.status === "played").map((m) => m.round))).sort((a, b) => a - b);
          if (rounds.length < 2 || teams.length < 2) return null;
          const colors = ["#2563eb", "#dc2626", "#16a34a", "#d97706", "#7c3aed", "#0891b2", "#db2777", "#65a30d", "#ea580c", "#4f46e5", "#0d9488", "#c026d3"];
          const data = rounds.map((r) => {
            const upto = (league.matches || []).filter((m) => m.status === "played" && m.round <= r);
            const st = computeStandings(teams, upto, config);
            const row = { round: "R" + r };
            st.forEach((t, idx) => { row[t.name] = idx + 1; });
            return row;
          });
          return (
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-sm font-semibold text-slate-700">Placering over tid</div>
              <p className="text-xs text-slate-400 mb-3">Holdenes placering i stillingen efter hver runde (1 = øverst).</p>
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <LineChart data={data} margin={{ top: 5, right: 12, left: -22, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="round" tick={{ fontSize: 11 }} />
                    <YAxis reversed allowDecimals={false} domain={[1, teams.length]} tick={{ fontSize: 11 }} width={28} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    {teams.map((t, i) => <Line key={t.id} type="monotone" dataKey={t.name} stroke={colors[i % colors.length]} strokeWidth={2} dot={{ r: 2 }} connectNulls />)}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          );
        })()}
        </div>
      )}

      {tab === "holdkampe" && (
        <div className="space-y-3">
          <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200 bg-white">
            <button onClick={() => setScope("mine")} disabled={!myTeam} className={`px-3 py-1.5 text-sm font-medium disabled:opacity-40 ${scope === "mine" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Mit holds kampe</button>
            <button onClick={() => setScope("all")} className={`px-3 py-1.5 text-sm font-medium ${scope === "all" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Hele ligaen</button>
          </div>
          {matchList.length === 0 ? <Empty>Ingen kampe at vise.</Empty> : (
            <ul className="space-y-2">
              {matchList.map((m) => {
                const played = m.status === "played" && m.result;
                const scheduled = !!m.date && !played;
                const awaitingAway = !!m.awayInvitedAt && m.awayResponse !== "accepted";
                const res = played ? kampeWon(m.result) : null;
                return (
                  <li key={m.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <button onClick={() => setExpMatch(expMatch === m.id ? null : m.id)} className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs text-slate-400 mb-0.5">Runde {m.round}</div>
                        <div className="text-sm font-medium text-slate-800 truncate">{tName(m.home)} <span className="text-slate-400">mod</span> {tName(m.away)}</div>
                        <div className="mt-1"><MatchProgressBar stage={matchProcStage(m)} declined={m.awayResponse === "declined"} /></div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          {played ? (
                            <div className="text-base font-bold text-slate-800">{res.h} – {res.a}</div>
                          ) : scheduled ? (
                            <div className="text-xs text-slate-500">{fmtDate(m.date)}{m.block ? ` · ${m.block}` : ""}{awaitingAway ? <span className="text-amber-600"> · afventer svar</span> : null}</div>
                          ) : <span className="text-xs text-slate-400">Ikke planlagt</span>}
                        </div>
                        <ChevronRight size={16} className={`text-slate-400 transition-transform ${expMatch === m.id ? "rotate-90" : ""}`} />
                      </div>
                    </button>
                    {expMatch === m.id && (
                      <div className="px-4 pb-4 border-t border-slate-100 pt-3">
                        {reportFor === m.id && canEditMatch(m) ? (
                          <MatchReporter match={m} teams={teams} players={players} config={config}
                            onSave={(lineup, sets, games, played) => { onReport && onReport(m.id, lineup, sets, games, played); setReportFor(null); }}
                            onCancel={() => setReportFor(null)} />
                        ) : (
                          <>
                            {scheduled && (
                              <div className="text-sm text-slate-700 mb-3 flex items-center gap-1.5">
                                <CalendarClock size={14} className="text-indigo-700" /> {fmtDate(m.date)}{m.block ? ` kl. ${m.block}` : ""}{m.venue && m.venue.name ? ` · ${m.venue.name}` : ""}{awaitingAway ? <span className="text-amber-600">· afventer udeholdets svar</span> : null}
                              </div>
                            )}
                            {Array.isArray(m.result && m.result.games) && m.result.games.length ? (
                              <div className="space-y-2">
                                {m.result.games.map((g, gi) => {
                                  const nm = (pid) => { const p = players.find((x) => x.id === pid); return p ? p.name : "?"; };
                                  const nmRow = (pid, i) => { const p = players.find((x) => x.id === pid); return (
                                    <div key={i} className="text-sm text-slate-700 truncate">{p?.name || "?"}{p?.rating != null ? <span className="text-xs text-slate-400"> · {fmtRating(p.rating)}</span> : null}</div>
                                  ); };
                                  let sh = 0, sa = 0; (g.sets || []).forEach(([x, y]) => { if (x > y) sh++; else if (y > x) sa++; });
                                  const scores = (g.sets || []).map((s) => `${s[0]}-${s[1]}`).join(", ");
                                  const scoring = scoreFor && scoreFor.mid === m.id && scoreFor.gi === gi;
                                  const canScore = onReport && canEditMatch(m) && (g.home || []).length && (g.away || []).length;
                                  return (
                                    <div key={gi} className={`border border-slate-100 rounded-lg px-3 py-2 ${canScore ? "cursor-pointer hover:bg-slate-50" : ""}`} onClick={canScore ? () => setScoreFor(scoring ? null : { mid: m.id, gi }) : undefined}>
                                      <div className="text-[11px] text-slate-400 mb-1">{g.decider ? "Afgørende kamp" : `Kamp ${gi + 1}`}</div>
                                      <div className="flex items-start gap-3">
                                        <div className="grid flex-1 min-w-0 items-center gap-x-2" style={{ gridTemplateColumns: "1fr auto 1fr" }}>
                                          <div className="min-w-0">
                                            {(g.home || []).map(nmRow)}
                                          </div>
                                          <div className="text-xs text-slate-400 self-center">vs</div>
                                          <div className="min-w-0">
                                            {(g.away || []).map(nmRow)}
                                          </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                          {(g.sets || []).length ? (
                                            <>
                                              <div className="text-sm font-bold text-slate-800">{sh}-{sa}</div>
                                              <div className="text-[11px] text-slate-400">({scores})</div>
                                            </>
                                          ) : canScore ? <div className="text-[11px] font-medium text-indigo-700">Indtast resultat</div> : <div className="text-[11px] text-slate-400 italic">ikke spillet</div>}
                                        </div>
                                      </div>
                                      {scoring && <InlineScorer game={g} config={config} onSave={(sets) => { saveGameSets(m, gi, sets); setScoreFor(null); }} onCancel={() => setScoreFor(null)} />}
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (m.lineup && ((m.lineup[m.home] || []).length || (m.lineup[m.away] || []).length)) ? (
                              <div className="grid grid-cols-2 gap-3">
                                {[m.home, m.away].map((tid) => (
                                  <div key={tid}>
                                    <div className="text-xs font-semibold text-slate-500 mb-1.5">{tName(tid)}</div>
                                    <ul className="space-y-1">
                                      {(m.lineup[tid] || []).map((pid) => { const p = players.find((x) => x.id === pid); return (
                                        <li key={pid} className="text-sm text-slate-700 flex items-center justify-between gap-2">
                                          <span className="truncate">{p?.name || "Ukendt"}</span>
                                          <span className="text-xs text-slate-400 shrink-0">{p?.rating != null ? `${fmtRating(p.rating)} ${dpfLevel(p.rating)?.name || ""}` : "–"}</span>
                                        </li>
                                      ); })}
                                      {!(m.lineup[tid] || []).length && <li className="text-xs text-slate-400">Ingen registreret</li>}
                                    </ul>
                                  </div>
                                ))}
                              </div>
                            ) : <div className="text-xs text-slate-400">Holdkort ikke registreret for denne kamp.</div>}
                            {played && <div className="mt-3 pt-3 border-t border-slate-50 text-sm text-slate-700">Kampen endte <b>{res.h} – {res.a}</b> <span className="text-slate-400 text-xs">(vundne kampe)</span></div>}
                            {onReport && canEditMatch(m) && (
                              <button onClick={() => setReportFor(m.id)} className="mt-3 bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">{played ? "Opsæt kampe" : "Opsæt kampe"}</button>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {tab === "spillere" && (() => {
        const focusName = focusTeam ? ((teams.find((t) => t.id === focusTeam) || {}).name || "") : null;
        const rows = (focusTeam ? richStats.filter((s) => s.teamId === focusTeam) : (statScope === "mine" ? richStats.filter((s) => myTeam && s.teamId === myTeam.id) : richStats))
          .slice().sort((a, b) => b.w - a.w || (b.w - b.l) - (a.w - a.l) || b.gf - a.gf || (b.sf - b.sa) - (a.sf - a.sa) || a.name.localeCompare(b.name));
        const showTeamCol = !focusTeam && statScope === "league";
        const ageOf = (bd) => { if (!bd) return null; const d = new Date(bd); if (isNaN(d.getTime())) return null; const now = new Date(); let a = now.getFullYear() - d.getFullYear(); const mo = now.getMonth() - d.getMonth(); if (mo < 0 || (mo === 0 && now.getDate() < d.getDate())) a--; return a >= 0 && a < 120 ? a : null; };
        return (
          <div className="space-y-3">
            {focusTeam ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-indigo-700 text-white text-sm font-medium px-3 py-1.5 rounded-lg"><Shirt size={14} /> {focusName}<button onClick={() => setFocusTeam(null)} className="ml-1 hover:text-indigo-200"><X size={14} /></button></span>
                <span className="text-xs text-slate-400">Holdets spillere & statistik</span>
              </div>
            ) : (
              <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200 bg-white">
                <button onClick={() => setStatScope("mine")} disabled={!myTeam} className={`px-3 py-1.5 text-sm font-medium disabled:opacity-40 ${statScope === "mine" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Eget hold</button>
                <button onClick={() => setStatScope("league")} className={`px-3 py-1.5 text-sm font-medium ${statScope === "league" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Liga-spillere</button>
                <button onClick={() => setStatScope("teams")} className={`px-3 py-1.5 text-sm font-medium ${statScope === "teams" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Liga-hold</button>
              </div>
            )}
            {statScope === "teams" && !focusTeam ? (
              <div className="space-y-2">
                {teams.length === 0 ? <Empty>Ingen hold endnu.</Empty> : teams.map((t) => {
                  const cl = (container.clubs || []).find((c) => c.id === t.clubId);
                  const cap = players.find((p) => p.id === t.captainId);
                  const vics = (t.viceCaptainIds || (t.viceCaptainId ? [t.viceCaptainId] : [])).map((vid) => players.find((p) => p.id === vid)).filter(Boolean);
                  const venues = t.venues || [];
                  return (
                    <div key={t.id} className="bg-white border border-slate-200 rounded-2xl p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <TeamLogo club={cl} name={t.name} size={52} />
                        <div className="min-w-0 flex-1">
                          <div className="font-black text-slate-900 text-lg leading-tight truncate">{t.name}</div>
                          {cl && <div className="text-xs text-slate-400">{cl.name}</div>}
                        </div>
                        {onUpdateClub && cl && cap && cap.personId === myPersonId && (
                          <button onClick={() => setLogoEditClub(cl)} className="shrink-0 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 inline-flex items-center gap-1"><Sparkles size={12} /> Logo</button>
                        )}
                      </div>
                      <div className="grid sm:grid-cols-3 gap-3 text-sm">
                        <div><div className="text-xs text-slate-400 mb-0.5">Klub</div><div className="text-slate-700">{cl ? cl.name : "—"}</div></div>
                        <div><div className="text-xs text-slate-400 mb-0.5">Kaptajn</div><div className="text-slate-700 flex items-center gap-1">{cap ? <><Crown size={13} className="text-amber-500 shrink-0" /> {cap.name}</> : "—"}</div>{vics.length > 0 && <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><Shield size={11} className="text-indigo-500 shrink-0" /> {vics.map((v) => v.name).join(", ")}</div>}</div>
                        <div><div className="text-xs text-slate-400 mb-0.5">Hjemmebaner</div><div className="text-slate-700">{venues.length ? (venues.map((v) => (v && v.name) ? v.name : (typeof v === "string" ? v : "")).filter(Boolean).join(", ") || "—") : "—"}</div></div>
                      </div>
                      {(() => {
                        const tp = players.filter((p) => (t.playerIds || []).includes(p.id)).slice().sort((a, b) => (b.rating || 0) - (a.rating || 0) || a.name.localeCompare(b.name));
                        return (
                          <div className="mt-3 pt-3 border-t border-slate-100">
                            <div className="text-xs text-slate-400 mb-1">Spillere ({tp.length})</div>
                            {tp.length === 0 ? <div className="text-sm text-slate-400">Ingen spillere endnu.</div> : (
                              <ul className="divide-y divide-slate-50">
                                {tp.map((p) => { const age = ageOf(p.birthDate); return (
                                  <li key={p.id} onClick={() => setCardPlayer(p.id)} className="py-2 flex items-center justify-between gap-2 text-sm cursor-pointer hover:bg-slate-50 rounded-lg px-1.5 -mx-1.5">
                                    <span className="text-slate-700 truncate flex items-center gap-3 min-w-0">
                                      <PlayerAvatar player={p} size={42} />
                                      <span className="min-w-0 flex items-center gap-1 font-bold text-[15px] text-slate-800 truncate">{shortName(p.name)}{p.id === t.captainId && <Crown size={12} className="text-amber-500 shrink-0" />}{(t.viceCaptainIds || (t.viceCaptainId ? [t.viceCaptainId] : [])).includes(p.id) && <Shield size={12} className="text-indigo-500 shrink-0" />}</span>
                                    </span>
                                    <span className="text-xs text-slate-500 shrink-0 text-right">{p.rating != null ? <b style={{ color: THEME.goldDeep }}>{p.rating.toFixed(1).replace(".", ",")}</b> : "niveau –"}{age != null ? ` · ${age} år` : ""}</span>
                                  </li>
                                ); })}
                              </ul>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-3">
              <p className="text-xs text-slate-400 mb-2">Rangeret efter vundne kampe. Alle holdets spillere vises — også dem uden kampe endnu.</p>
              {rows.length === 0 ? <Empty>Ingen spillere at vise.</Empty> : (
                <div className="overflow-x-auto">
                  <table className="text-sm border-collapse">
                    <thead><tr className="text-slate-500 border-b border-slate-100">
                      <th className="text-left text-xs font-semibold pt-1 pb-2 pr-3 align-bottom">#</th>
                      <th className="text-left text-xs font-semibold pt-1 pb-2 pr-3 align-bottom">Spiller</th>
                      {showTeamCol && <th className="text-left text-xs font-semibold pt-1 pb-2 pr-2 align-bottom">Hold</th>}
                      {["Kampe", "V/T", "Sæt", "Partier", "Modst.niv."].map((h) => (
                        <th key={h} className="px-1 pb-2 align-bottom border-l border-slate-200" style={{ height: 78 }}>
                          <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", whiteSpace: "nowrap", fontSize: 11, fontWeight: 600, lineHeight: 1, margin: "0 auto" }}>{h}</div>
                        </th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {rows.map((s, i) => (
                        <tr key={s.id} onClick={() => setCardPlayer(s.id)} className={`border-b border-slate-50 cursor-pointer hover:bg-indigo-50/50 ${myTeam && s.teamId === myTeam.id && showTeamCol ? "bg-indigo-50" : ""}`}>
                          <td className="py-1 pr-2 text-slate-400 font-semibold">{i + 1}</td>
                          <td className="py-1 pr-2 font-medium text-slate-800 truncate" style={{ maxWidth: 130 }}>{s.name}{s.rating != null && <span className="ml-1.5 text-xs font-normal text-slate-400">{s.rating.toFixed(1).replace(".", ",")}</span>}</td>
                          {showTeamCol && <td className="py-1 pr-1 text-slate-500 truncate" style={{ maxWidth: 90 }}>{(teams.find((t) => t.id === s.teamId) || {}).name || "—"}</td>}
                          <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200">{s.played}</td>
                          <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={s.w} l={s.l} /></td>
                          <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={s.sf} l={s.sa} /></td>
                          <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={s.gf} l={s.ga} /></td>
                          <td className="text-center py-1 px-1 text-slate-700 whitespace-nowrap border-l border-slate-200">{s.oppN ? (() => { const f1 = (n) => n.toFixed(1).replace(".", ","); const avg = Math.ceil((s.oppSum / s.oppN) * 10) / 10; const own = s.ownSum / s.oppN; const diff = Math.round((avg - own) * 10) / 10; return <>{f1(avg)}<span className="text-slate-400"> ({diff >= 0 ? "+" : "−"}{f1(Math.abs(diff))})</span></>; })() : "–"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            )}
          </div>
        );
      })()}

      {false && tab === "statistik" && (() => {
        const rows = (statScope === "mine" ? richStats.filter((s) => myTeam && s.teamId === myTeam.id) : richStats)
          .slice().sort((a, b) => b.w - a.w || (b.w - b.l) - (a.w - a.l) || b.gf - a.gf || (b.sf - b.sa) - (a.sf - a.sa) || a.name.localeCompare(b.name));
        return (
          <div className="space-y-3">
            <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200 bg-white">
              <button onClick={() => setStatScope("mine")} disabled={!myTeam} className={`px-3 py-1.5 text-sm font-medium disabled:opacity-40 ${statScope === "mine" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Eget hold</button>
              <button onClick={() => setStatScope("league")} className={`px-3 py-1.5 text-sm font-medium ${statScope === "league" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Liga-spillere</button>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-3">
              <p className="text-xs text-slate-400 mb-2">Rangeret efter vundne kampe. Kræver registrerede holdkort (lineup) på kampene.</p>
              {rows.length === 0 ? <Empty>Ingen spillerdata endnu (ingen registrerede holdkort).</Empty> : (
                <div className="overflow-x-auto">
                  <table className="text-sm border-collapse">
                    <thead><tr className="text-slate-500 border-b border-slate-100">
                      <th className="text-left text-xs font-semibold pt-1 pb-2 pr-3 align-bottom">#</th>
                      <th className="text-left text-xs font-semibold pt-1 pb-2 pr-3 align-bottom">Spiller</th>
                      {statScope === "league" && <th className="text-left text-xs font-semibold pt-1 pb-2 pr-2 align-bottom">Hold</th>}
                      {["Kampe", "V/T", "Sæt", "Partier", "Modst.niv."].map((h) => (
                        <th key={h} className="px-1 pb-2 align-bottom border-l border-slate-200" style={{ height: 78 }}>
                          <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", whiteSpace: "nowrap", fontSize: 11, fontWeight: 600, lineHeight: 1, margin: "0 auto" }}>{h}</div>
                        </th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {rows.map((s, i) => (
                        <tr key={s.id} className={`border-b border-slate-50 ${myTeam && s.teamId === myTeam.id && statScope === "league" ? "bg-indigo-50" : ""}`}>
                          <td className="py-1 pr-2 text-slate-400 font-semibold">{i + 1}</td>
                          <td className="py-1 pr-2 font-medium text-slate-800 truncate" style={{ maxWidth: 130 }}>{s.name}{s.rating != null && <span className="ml-1.5 text-xs font-normal text-slate-400">{s.rating.toFixed(1).replace(".", ",")}</span>}</td>
                          {statScope === "league" && <td className="py-1 pr-1 text-slate-500 truncate" style={{ maxWidth: 90 }}>{(teams.find((t) => t.id === s.teamId) || {}).name || "—"}</td>}
                          <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200">{s.played}</td>
                          <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={s.w} l={s.l} /></td>
                          <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={s.sf} l={s.sa} /></td>
                          <td className="text-center py-1 px-1 whitespace-nowrap border-l border-slate-200"><VT w={s.gf} l={s.ga} /></td>
                          <td className="text-center py-1 px-1 text-slate-700 whitespace-nowrap border-l border-slate-200">{s.oppN ? (() => { const f1 = (n) => n.toFixed(1).replace(".", ","); const avg = Math.ceil((s.oppSum / s.oppN) * 10) / 10; const own = s.ownSum / s.oppN; const diff = Math.round((avg - own) * 10) / 10; return <>{f1(avg)}<span className="text-slate-400"> ({diff >= 0 ? "+" : "−"}{f1(Math.abs(diff))})</span></>; })() : "–"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      })()}
      {logoEditClub && onUpdateClub && (
        <TeamLogoEditor club={logoEditClub} onClose={() => setLogoEditClub(null)} onSave={(res) => onUpdateClub(logoEditClub.id, () => ({ logo: res.logo, logoVariant: res.logoVariant }))} />
      )}
      {cardPlayer && (() => {
        const p = players.find((x) => x.id === cardPlayer);
        if (!p) return null;
        const st = richStats.find((x) => x.id === cardPlayer);
        const team = teams.find((t) => t.id === p.teamId);
        const bd = p.birthDate ? new Date(p.birthDate) : null;
        let age = null; if (bd && !isNaN(bd.getTime())) { const now = new Date(); age = now.getFullYear() - bd.getFullYear(); const mo = now.getMonth() - bd.getMonth(); if (mo < 0 || (mo === 0 && now.getDate() < bd.getDate())) age--; if (!(age >= 0 && age < 120)) age = null; }
        const inits = (p.name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
        const rating = typeof p.rating === "number" ? p.rating : null;
        const tier = cardTier(rating);
        const role = team && p.id === team.captainId ? "Kaptajn" : (team && ((team.viceCaptainIds || (team.viceCaptainId ? [team.viceCaptainId] : [])).includes(p.id)) ? "Vice" : "Spiller");
        // Karriere-stats på tværs af ligaer
        const career = (container.leagues || []).reduce((a, lg) => { const s = personStatsInLeague(lg, p.personId); if (s) { a.played += s.played; a.w += s.w; a.l += s.l; a.sf += s.sf; a.sa += s.sa; a.gf += s.gf; a.ga += s.ga; } return a; }, { played: 0, w: 0, l: 0, sf: 0, sa: 0, gf: 0, ga: 0 });
        const allGames = (container.leagues || []).flatMap((lg) => { const rec = (lg.players || []).find((x) => x.personId === p.personId); return rec ? playerGamesInLeague(lg, rec.id) : []; });
        const leagueGames = playerGamesInLeague(league, cardPlayer);
        const last5 = leagueGames.slice(0, 5);
        const wr5 = last5.length ? last5.filter((g) => g.won).length / last5.length : null;
        const formBonus = wr5 != null ? Math.max(0, Math.min(4, Math.round((wr5 - 0.5) * 8))) : 0;
        const ovr = rating != null ? Math.min(99, ovrBase(rating) + formBonus) : null;
        let streak = 0; for (const g of leagueGames) { if (g.won) streak++; else break; }
        const pctAttr = (num, den) => (den ? Math.round((num / den) * 99) : null);
        const attrs = [
          { k: "NIV", v: rating != null ? ovrBase(rating) : null },
          { k: "SEJ", v: pctAttr(career.w, career.w + career.l) },
          { k: "SÆT", v: pctAttr(career.sf, career.sf + career.sa) },
          { k: "FRM", v: wr5 != null ? Math.round(wr5 * 99) : null },
          { k: "ERF", v: career.played ? Math.min(99, Math.round((career.played / 30) * 99)) : null },
          { k: "MOD", v: (st && st.oppN) ? ovrBase(st.oppSum / st.oppN) : null },
        ];
        const partnerAgg = {}, oppAgg = {};
        allGames.forEach((g) => {
          g.partners.forEach((nm) => { const a = partnerAgg[nm] || (partnerAgg[nm] = { g: 0, w: 0 }); a.g++; if (g.won) a.w++; });
          g.opponents.forEach((nm) => { const o = oppAgg[nm] || (oppAgg[nm] = { g: 0, l: 0 }); o.g++; if (!g.won) o.l++; });
        });
        const bedsteMakker = Object.entries(partnerAgg).filter(([, a]) => a.g >= 2).sort((a, b) => b[1].w - a[1].w || (b[1].w / b[1].g) - (a[1].w / a[1].g))[0];
        const nemesis = Object.entries(oppAgg).filter(([, o]) => o.g >= 2).sort((a, b) => b[1].l - a[1].l || (b[1].l / b[1].g) - (a[1].l / a[1].g))[0];
        const chip = (txt) => <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: tier.chipBg }}>{txt}</span>;
        return (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center sm:p-4" onClick={() => setCardPlayer(null)}>
            <button onClick={() => setCardPlayer(null)} aria-label="Luk kort" className="fixed right-4 top-4 z-[70] w-10 h-10 grid place-items-center rounded-full bg-slate-900 text-white shadow-lg ring-2 ring-white/70 hover:bg-slate-700 active:scale-95 transition"><X size={20} /></button>
            <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
              {/* FIFA-kort */}
              <div className="relative p-5 rounded-t-2xl" style={{ background: tier.grad, color: tier.fg }}>
                <div className="flex gap-4 items-center">
                  <div className="flex flex-col items-center shrink-0" style={{ minWidth: 60 }}>
                    <div className="text-[44px] font-black leading-none">{ovr != null ? ovr : "–"}</div>
                    <div className="text-[11px] font-black uppercase tracking-widest opacity-80">{tier.label}</div>
                    <div className="mt-1 text-xs font-bold flex items-center gap-1">{role === "Kaptajn" && <Crown size={12} />}{role === "Vice" && <Shield size={12} />}{role}</div>
                    {rating != null && <div className="text-[11px] opacity-70 mt-0.5">niv {fmtRating(rating)}</div>}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col items-center">
                    {p.avatar ? <img src={p.avatar} alt="" className="w-20 h-20 rounded-full object-cover" style={{ boxShadow: `0 0 0 3px ${tier.fg}` }} /> : <div className="w-20 h-20 rounded-full grid place-items-center text-2xl font-black" style={{ background: "rgba(255,255,255,0.18)", boxShadow: `0 0 0 3px ${tier.fg}` }}>{inits}</div>}
                    <div className="mt-2 text-lg font-black uppercase tracking-wide text-center leading-tight truncate w-full">{shortName(p.name)}</div>
                    {team && <div className="text-xs font-semibold opacity-80 flex items-center gap-1 mt-0.5"><Shirt size={12} /> {team.name}</div>}
                  </div>
                </div>
                {/* Attributter */}
                <div className="mt-4 pt-3 grid grid-cols-3 gap-y-2" style={{ borderTop: `1px solid ${tier.chipBg}` }}>
                  {attrs.map((a) => (
                    <div key={a.k} className="flex items-baseline justify-center gap-1.5">
                      <span className="text-lg font-black tabular-nums">{a.v != null ? a.v : "–"}</span>
                      <span className="text-[11px] font-bold opacity-75">{a.k}</span>
                    </div>
                  ))}
                </div>
                {/* Badges */}
                <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                  {age != null && chip(`🎂 ${age} år`)}
                  {p.hand === "left" ? chip("🫲 Venstre") : p.hand === "right" ? chip("🫱 Højre") : null}
                  {p.side && chip(`↔ ${p.side === "left" ? "Venstre side" : p.side === "right" ? "Højre side" : "Begge sider"}`)}
                  {streak >= 2 && chip(`🔥 ${streak} i træk`)}
                </div>
              </div>
              <div className="p-5 space-y-4">
                {/* Relations-stats */}
                {(bedsteMakker || nemesis) ? (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-50 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-0.5">🤝 Bedste makker</div>
                      {bedsteMakker ? <><div className="text-sm font-bold text-slate-800 truncate">{bedsteMakker[0]}</div><div className="text-xs text-slate-500">{bedsteMakker[1].w} sejre · {bedsteMakker[1].g} kampe</div></> : <div className="text-sm text-slate-400">–</div>}
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-0.5">😤 Nemesis</div>
                      {nemesis ? <><div className="text-sm font-bold text-slate-800 truncate">{nemesis[0]}</div><div className="text-xs text-slate-500">{nemesis[1].l} nederlag · {nemesis[1].g} kampe</div></> : <div className="text-sm text-slate-400">–</div>}
                    </div>
                  </div>
                ) : null}
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Resultater</div>
                  {(() => {
                    const perLeague = (container.leagues || []).map((lg) => personStatsInLeague(lg, p.personId)).filter((x) => x && x.played > 0);
                    if (perLeague.length === 0) return <div className="text-sm text-slate-400">Ingen kampe spillet endnu.</div>;
                    return (
                      <div className="space-y-2">
                        {perLeague.map((ls) => (
                          <div key={ls.leagueId} className={`rounded-xl border p-2.5 ${ls.leagueId === league.id ? "border-indigo-200 bg-indigo-50/50" : "border-slate-200"}`}>
                            <div className="text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5"><Trophy size={13} className="text-indigo-600" /> {ls.leagueName}{ls.leagueId === league.id && <span className="text-[11px] text-indigo-600">· denne liga</span>}</div>
                            <div className="grid grid-cols-4 gap-2 text-center">
                              <div className="bg-white rounded-lg py-1.5 border border-slate-100"><div className="text-xs text-slate-400">Kampe</div><div className="font-semibold text-slate-800">{ls.played}</div></div>
                              <div className="bg-white rounded-lg py-1.5 border border-slate-100"><div className="text-xs text-slate-400">V/T</div><div className="font-semibold text-slate-800">{ls.w}/{ls.l}</div></div>
                              <div className="bg-white rounded-lg py-1.5 border border-slate-100"><div className="text-xs text-slate-400">Sæt</div><div className="font-semibold text-slate-800">{ls.sf}-{ls.sa}</div></div>
                              <div className="bg-white rounded-lg py-1.5 border border-slate-100"><div className="text-xs text-slate-400">Partier</div><div className="font-semibold text-slate-800">{ls.gf}-{ls.ga}</div></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
                {(() => {
                  const rk = playerRankOverRounds(league, cardPlayer);
                  if (!rk.data || rk.data.length < 2) return null;
                  const latest = [...rk.data].reverse().find((d) => d.Placering != null);
                  return (
                    <div>
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Placering i {league.name}</div>
                      {latest && <p className="text-xs text-slate-400 mb-2">Aktuel placering: <b className="text-slate-700">#{latest.Placering}</b> af {rk.total} spillere</p>}
                      <div style={{ width: "100%", height: 200 }}>
                        <ResponsiveContainer>
                          <LineChart data={rk.data} margin={{ top: 5, right: 12, left: -24, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="round" tick={{ fontSize: 11 }} />
                            <YAxis reversed allowDecimals={false} domain={[1, rk.total || "auto"]} tick={{ fontSize: 11 }} width={28} />
                            <Tooltip />
                            <Line type="monotone" dataKey="Placering" stroke="#84cc16" strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  );
                })()}
                {(() => {
                  const games = playerGamesInLeague(league, cardPlayer);
                  if (!games.length) return null;
                  return (
                    <div>
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Kampe i {league.name} ({games.length})</div>
                      <ul className="space-y-2">
                        {games.map((gm, i) => (
                          <li key={i} className="border border-slate-200 rounded-xl p-2.5">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-xs text-slate-400">Runde {gm.round}{gm.date ? ` · ${fmtDate(gm.date)}` : ""}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-800">{gm.setStr.join("  ")}</span>
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${gm.won ? "bg-lime-100 text-lime-700" : "bg-rose-100 text-rose-700"}`}>{gm.won ? "Vundet" : "Tabt"}</span>
                              </div>
                            </div>
                            <div className="text-xs text-slate-600">Med: <span className="text-slate-800">{gm.partners.length ? gm.partners.join(", ") : "—"}</span></div>
                            <div className="text-xs text-slate-600">Mod: <span className="text-slate-800">{gm.opponents.join(", ")}</span> <span className="text-slate-400">· {gm.oppTeam}</span></div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })()}
                <div className="sticky bottom-0 -mx-5 -mb-5 px-5 pt-3 pb-4 bg-gradient-to-t from-white via-white to-transparent">
                  <button onClick={() => setCardPlayer(null)} className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-1.5"><ChevronLeft size={16} /> Tilbage til appen</button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

function LigaModule({ current, past, myPersonId, activeLeagueId, onOpenLeague }) {
  const MO = ["jan.", "feb.", "mar.", "apr.", "maj", "jun.", "jul.", "aug.", "sep.", "okt.", "nov.", "dec."];
  const fmtDa = (iso) => { if (!iso) return null; const [y, m, d] = String(iso).split("-").map(Number); return `${d}. ${MO[(m || 1) - 1]} ${y}`; };
  const myTeamIn = (l) => {
    const meP = (l.players || []).find((p) => p.personId === myPersonId);
    if (!meP) return null;
    return (l.teams || []).find((t) => (t.playerIds || []).includes(meP.id)) || null;
  };
  const periodText = (l) => {
    const rd = Object.values(l.roundDeadlines || {}).filter(Boolean).sort();
    const start = rd[0] || l.registrationDeadline || null;
    const end = rd.length ? rd[rd.length - 1] : null;
    if (start && end) return `Afvikles ${fmtDa(start)} – ${fmtDa(end)}`;
    if (start) return `Fra ${fmtDa(start)}`;
    return "Periode ikke fastlagt";
  };
  const groupByTeam = (leagues) => {
    const groups = new Map();
    for (const l of leagues) {
      const t = myTeamIn(l);
      const key = t ? t.id : "_none";
      if (!groups.has(key)) groups.set(key, { team: t, leagues: [] });
      groups.get(key).leagues.push(l);
    }
    return [...groups.values()];
  };
  const Ring = ({ done, total }) => {
    const size = 46, sw = 4, r = (size - sw) / 2, c = 2 * Math.PI * r;
    const pct = total ? done / total : 0;
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0" title={`${done} af ${total} kampe afviklet`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={sw} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#65a30d" strokeWidth={sw} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" style={{ fontSize: 12, fontWeight: 700, fill: "#334155" }}>{done}/{total}</text>
      </svg>
    );
  };
  const WD = ["søn", "man", "tir", "ons", "tor", "fre", "lør"];
  const fmtNext = (iso) => { const d = new Date(iso); return `${WD[d.getDay()]} ${d.getDate()}. ${MO[d.getMonth()]}`; };
  const leagueRow = (l) => {
    const t = myTeamIn(l);
    const tm = (l.matches || []).filter((m) => m.status !== "bye" && t && (m.home === t.id || m.away === t.id));
    const done = tm.filter((m) => m.status === "played").length;
    const today = isoDate(new Date());
    const next = tm.filter((m) => m.status !== "played" && m.date && m.date >= today).sort((a, b) => String(a.date).localeCompare(String(b.date)))[0] || null;
    const oppName = next ? ((l.teams || []).find((x) => x.id === (next.home === t.id ? next.away : next.home)) || {}).name : null;
    return (
      <button key={l.id} onClick={() => onOpenLeague(l.id)} className="w-full text-left border border-slate-200 bg-white rounded-xl px-4 py-3 hover:bg-slate-50 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-slate-800">{l.name}</span>
            {l.status === "started" && (
              <span className="inline-flex items-center gap-1 bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> I gang
              </span>
            )}
            {l.status === "open" && <Pill tone="blue">Åben – ikke startet</Pill>}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{periodText(l)}</div>
          {next ? (
            <div className="text-xs text-indigo-700 font-medium mt-1 flex items-center gap-1">
              <CalendarClock size={12} /> Næste kamp: {fmtNext(next.date)}{next.block ? ` · ${next.block}` : ""}{oppName ? ` mod ${oppName}` : ""}
            </div>
          ) : l.status !== "finished" && (
            <div className="text-xs text-slate-400 mt-1">Ingen planlagt kamp</div>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Ring done={done} total={tm.length} />
          <ChevronRight size={18} className="text-slate-400" />
        </div>
      </button>
    );
  };
  const teamGroup = ({ team, leagues }) => (
    <div key={team ? team.id : "_none"} className="space-y-2">
      <div className="flex items-center gap-2">
        <Shirt size={16} className="text-indigo-700 shrink-0" />
        <span className="font-semibold text-slate-800">{team ? team.name : "Uden hold"}</span>
      </div>
      <div className="space-y-2 pl-1">{leagues.map(leagueRow)}</div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2"><Trophy size={22} className="text-indigo-700" /><h1 className="text-xl font-bold text-indigo-900">Liga</h1></div>
      <div>
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Aktuelle ligaer</div>
        {current.length === 0 ? <Empty>Du er ikke tilmeldt en aktuel liga.</Empty> : <div className="space-y-5">{groupByTeam(current).map(teamGroup)}</div>}
      </div>
      {past.length > 0 && (
        <div className="border-t border-slate-100 pt-5">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Afsluttede ligaer</div>
          <div className="space-y-5">{groupByTeam(past).map(teamGroup)}</div>
        </div>
      )}
      <p className="text-xs text-slate-400">Åbn en liga for at se dens kampe og detaljer.</p>
    </div>
  );
}


function RoleBadge({ role, className = "" }) {
  if (!role) return null;
  const map = {
    "Super Admin": { Icon: Shield, style: { background: "rgba(245,158,11,0.22)", color: "#fde68a" } },
    Admin: { Icon: Shield, style: { background: "rgba(198,242,78,0.20)", color: "#d9f99d" } },
    Kaptajn: { Icon: Crown, style: { background: "rgba(251,191,36,0.22)", color: "#fde68a" } },
    Spiller: { Icon: Users, style: { background: "rgba(255,255,255,0.18)", color: "#ffffff" } },
  };
  const m = map[role] || map.Spiller;
  const Icon = m.Icon;
  return <span className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${className}`} style={m.style}><Icon size={10} /> {role}</span>;
}

function ProfileMenu({ avatar, name, role, theme, onToggleTheme, skin, onSetSkin, onProfile, onAvailability, onTeams, onOpslag, onLeagues, onRegister, onLeagueAdmin, onCreateTeam, onCreateLeague, onCreateAmericano, onOngoing, onInvite, onApplyCaptain, onApplyAdmin, pendingCaptain, pendingAdmin, onLogout }) {
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const firstName = (name || "").trim().split(/\s+/)[0] || (name || "");
  return (
    <div className="relative">
      {skin === "sticker" ? (
        <button onClick={() => setOpen((o) => !o)} className="profile-trigger profile-sticker" style={{ fontFamily: "'Archivo Black',sans-serif", padding: "7px 14px", lineHeight: 1.04 }}>
          <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <span style={{ fontSize: 16, textTransform: "uppercase", color: "#101010", letterSpacing: "-.3px" }}>{firstName}</span>
            {role && <span style={{ fontSize: 11, textTransform: "uppercase", color: "#101010" }}>{role}</span>}
          </span>
        </button>
      ) : (
      <button onClick={() => setOpen((o) => !o)} className="profile-trigger flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl pl-1 pr-2 py-1">
        <span className="w-8 h-8 rounded-full overflow-hidden bg-lime-400 grid place-items-center text-base shrink-0">
          {avatar ? (String(avatar).startsWith("data:") ? <img src={avatar} alt="" className="w-full h-full object-cover" /> : <span>{avatar}</span>) : <span className="text-indigo-950 font-bold text-sm">{(name || "?").slice(0, 1).toUpperCase()}</span>}
        </span>
        <span className="flex flex-col items-start min-w-0 leading-tight">
          <span className="text-sm font-medium truncate max-w-[130px]">{name}</span>
          {role && <RoleBadge role={role} className="mt-0.5" />}
        </span>
        <ChevronRight size={14} className="rotate-90 text-white/60 shrink-0" />
      </button>
      )}
      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => { setOpen(false); setCreateOpen(false); }} />
          <div className="absolute right-0 mt-1 z-30 bg-white text-slate-700 rounded-xl shadow-xl border border-slate-200 overflow-hidden" style={{ width: 190 }}>
            <button onClick={() => { setOpen(false); onProfile(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2"><Settings size={15} className="text-indigo-700" /> Profil</button>
            {onAvailability && <button onClick={() => { setOpen(false); onAvailability(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><CalendarClock size={15} className="text-indigo-700" /> Min tilgængelighed</button>}
            {onTeams && <button onClick={() => { setOpen(false); onTeams(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><Shirt size={15} className="text-indigo-700" /> Hold</button>}
            {onOpslag && <button onClick={() => { setOpen(false); onOpslag(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><ClipboardList size={15} className="text-indigo-700" /> Opslagstavle</button>}
            {onLeagues && <button onClick={() => { setOpen(false); onLeagues(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><Trophy size={15} className="text-indigo-700" /> Ligaer</button>}
            {onRegister && <button onClick={() => { setOpen(false); onRegister(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><Plus size={15} className="text-indigo-700" /> Tilmeld liga</button>}
            {onOngoing && <button onClick={() => { setOpen(false); onOngoing(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><Zap size={15} className="text-lime-600" /> Turneringer</button>}
            {onInvite && <button onClick={() => { setOpen(false); onInvite(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><UserPlus size={15} className="text-indigo-700" /> Invitér bruger</button>}
            {onLeagueAdmin && <button onClick={() => { setOpen(false); onLeagueAdmin(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><Shield size={15} className="text-indigo-700" /> Liga administrator</button>}
            {onApplyCaptain && <button onClick={() => { setOpen(false); onApplyCaptain(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><Crown size={15} className="text-amber-500" /> Søg kaptajn-rollen</button>}
            {pendingCaptain && <div className="px-3 py-2.5 text-xs text-slate-400 flex items-center gap-2 border-t border-slate-100"><Crown size={14} /> Kaptajn-ansøgning sendt</div>}
            {onApplyAdmin && <button onClick={() => { setOpen(false); onApplyAdmin(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><Shield size={15} className="text-indigo-700" /> Søg admin-adgang</button>}
            {pendingAdmin && <div className="px-3 py-2.5 text-xs text-slate-400 flex items-center gap-2 border-t border-slate-100"><Shield size={14} /> Admin-ansøgning sendt</div>}
            {(onCreateTeam || onCreateLeague || onCreateAmericano) && (
              <div className="border-t border-slate-100">
                <button onClick={() => setCreateOpen((o) => !o)} className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2"><Plus size={15} className="text-indigo-700" /> Opret…</span>
                  <ChevronRight size={14} className={`text-slate-400 transition-transform ${createOpen ? "rotate-90" : ""}`} />
                </button>
                {createOpen && (
                  <div className="bg-slate-50">
                    {onCreateTeam && <button onClick={() => { setOpen(false); setCreateOpen(false); onCreateTeam(); }} className="w-full text-left pl-9 pr-3 py-2 text-sm hover:bg-slate-100 flex items-center gap-2"><Shirt size={14} className="text-indigo-700" /> Opret hold</button>}
                    {onCreateLeague && <button onClick={() => { setOpen(false); setCreateOpen(false); onCreateLeague(); }} className="w-full text-left pl-9 pr-3 py-2 text-sm hover:bg-slate-100 flex items-center gap-2"><Trophy size={14} className="text-indigo-700" /> Opret liga</button>}
                    {onCreateAmericano && <button onClick={() => { setOpen(false); setCreateOpen(false); onCreateAmericano(); }} className="w-full text-left pl-9 pr-3 py-2 text-sm hover:bg-slate-100 flex items-center gap-2"><Zap size={14} className="text-lime-600" /> Americano / Mexicano</button>}
                  </div>
                )}
              </div>
            )}
            {onSetSkin && (
              <div className="px-3 py-2.5 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-2"><Sparkles size={14} className="text-indigo-700" /> Design</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[["sticker", "Sticker"], ["padel", "Padel"]].map(([val, lbl]) => (
                    <button key={val} onClick={() => onSetSkin(val)} className={`text-xs font-bold py-2 rounded-lg border ${skin === val ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}>{lbl}</button>
                  ))}
                </div>
              </div>
            )}
            <button onClick={() => { if (typeof window !== "undefined" && !window.confirm("Vil du logge ud?")) return; setOpen(false); onLogout && onLogout(); }} className="w-full text-left px-3 py-2.5 text-sm hover:bg-rose-50 text-rose-700 flex items-center gap-2 border-t border-slate-100"><LogIn size={15} className="rotate-180" /> Log ud</button>
            <div className="px-3 py-2 text-[10px] text-slate-400 border-t border-slate-100 text-center">Build {(buildVersion && buildVersion.v) || "?"}</div>
          </div>
        </>
      )}
    </div>
  );
}

function NotificationBell({ items, onGo, onApprove, onDecline, readIds = [], onRead, variant = "header", open: controlledOpen, onOpenChange }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof onOpenChange === "function";
  const open = isControlled ? !!controlledOpen : internalOpen;
  const setOpen = (v) => { const nv = typeof v === "function" ? v(open) : v; if (isControlled) onOpenChange(nv); else setInternalOpen(nv); };
  const has = items.length > 0;
  const isUnread = (it) => !(readIds || []).includes(it.id);
  const unreadCount = items.filter(isUnread).length;
  const initials = (nm) => ((nm || "").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase() || "?");
  const Avatar = ({ src, name }) => src
    ? (String(src).startsWith("data:")
      ? <img src={src} alt="" className="rounded object-cover shrink-0" style={{ width: 38, height: 38 }} />
      : <span className="rounded bg-slate-100 flex items-center justify-center shrink-0" style={{ width: 38, height: 38, fontSize: 20 }}>{src}</span>)
    : <span className="rounded bg-slate-200 flex items-center justify-center text-xs font-semibold text-slate-500 shrink-0" style={{ width: 38, height: 38 }}>{initials(name)}</span>;
  const namesJsx = (people) => { const n = people.map((p) => p.name); if (n.length === 1) return <b>{n[0]}</b>; if (n.length === 2) return <><b>{n[0]}</b> og <b>{n[1]}</b></>; return <><b>{n[0]}</b>, <b>{n[1]}</b> og {n.length - 2} {n.length - 2 === 1 ? "andet" : "andre"}</>; };
  return (
    <div className="relative">
      {variant === "header" && (
      <button onClick={() => setOpen((o) => !o)} aria-label="Notifikationer"
        className="relative p-2 rounded-lg hover:bg-indigo-800 text-white">
        <Bell size={18} />
        {unreadCount > 0 && <span className="absolute top-0 right-0 min-w-4 h-4 px-1 bg-rose-500 rounded-full ring-2 ring-indigo-900 text-white text-xs font-bold grid place-items-center">{unreadCount}</span>}
      </button>
      )}
      {open && (
        <>
          <div className="fixed inset-0 z-[55]" onClick={() => setOpen(false)} />
          <div className="fixed z-[60] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden"
            style={{ top: 68, left: "50%", transform: "translateX(-50%)", width: "min(340px, calc(100vw - 24px))" }}>
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-800">Notifikationer</span>
              {unreadCount > 0 ? <Pill tone="red">{unreadCount} ulæst</Pill> : <Pill tone="lime">Alt læst</Pill>}
            </div>
            {!has ? (
              <div className="px-4 py-6 text-sm text-slate-500 text-center">Der er intet, der kræver dit svar lige nu 🎉</div>
            ) : (
              <ul className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {items.map((it) => (
                  <li key={it.id} className={isUnread(it) ? "bg-indigo-50" : ""}>
                    {it.type === "joinrequest" ? (
                      <div className="px-4 py-3">
                        <div className="text-sm font-medium text-slate-800 flex items-center gap-2">{isUnread(it) && <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />}<LogIn size={14} className="text-indigo-600" /> Ny holdansøgning</div>
                        <div className="text-xs text-slate-500 mt-0.5 mb-2"><b>{it.player}</b> ansøger om at blive medlem af <b>{it.teamName}</b></div>
                        <div className="flex gap-2">
                          <button onClick={() => { onRead && onRead(it.id); onApprove && onApprove(it.reqId); }} className="bg-lime-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Godkend</button>
                          <button onClick={() => { onRead && onRead(it.id); onDecline && onDecline(it.reqId); }} className="border border-rose-300 text-rose-700 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50">Afvis</button>
                        </div>
                      </div>
                    ) : it.type === "eventactivity" ? (
                      <button onClick={() => { onRead && onRead(it.id); setOpen(false); onGo(it.leagueId, it); }} className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-start gap-2.5">
                        {isUnread(it) && <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-2" />}
                        <Avatar src={it.avatar} name={it.people ? it.people[0].name : it.actorName} />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm text-slate-700 leading-snug">
                            {it.people
                              ? <>{namesJsx(it.people)} {it.verb} <b>{it.title}</b> i {it.clubName}</>
                              : it.setAction === "removed"
                                ? <><b>{it.actorName}</b> fjernede <b>{it.targetName}</b> fra <b>{it.title}</b></>
                                : <><b>{it.actorName}</b> har sat <b>{it.targetName}</b> som {it.setAction === "set-yes" ? "deltager på" : it.setAction === "set-no" ? "afvist på" : "opdateret på"} <b>{it.title}</b></>}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">{timeAgo(it.at)}</div>
                        </div>
                      </button>
                    ) : (
                    <button onClick={() => { onRead && onRead(it.id); setOpen(false); onGo(it.leagueId, it); }} className="w-full text-left px-4 py-3 hover:bg-slate-50">
                      <div className="text-sm font-medium text-slate-800 flex items-center gap-2">
                        {isUnread(it) && <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />}
                        {it.type === "respond" ? <><AlertTriangle size={14} className="text-rose-500" /> Svar udbedes</>
                          : it.type === "callready" ? <><CheckCircle2 size={14} className="text-lime-600" /> Holdet er samlet</>
                          : it.type === "awayready" ? <><CheckCircle2 size={14} className="text-lime-600" /> Klar til at bekræfte</>
                          : it.type === "callprogress" ? <><Users size={14} className="text-indigo-600" /> Indkaldelse i gang</>
                          : it.type === "callevent" ? (it.answer === "yes" ? <><CheckCircle2 size={14} className="text-lime-600" /> Tilmelding</> : <><X size={14} className="text-rose-500" /> Afmelding</>)
                          : it.type === "callrespond" ? <><CalendarClock size={14} className="text-amber-500" /> Kan du spille?</>
                          : it.type === "teamfull" ? <><Users size={14} className="text-lime-600" /> Holdet er fyldt – send invitation</>
                          : it.type === "joinresult" ? (it.result === "accepted" ? <><CheckCircle2 size={14} className="text-lime-600" /> Optaget på holdet</> : <><X size={14} className="text-rose-500" /> Holdanmodning afvist</>)
                          : it.type === "deadline" ? <><AlertTriangle size={14} className="text-rose-500" /> Deadline nærmer sig</>
                          : it.type === "proposaldl" ? <><CalendarClock size={14} className="text-indigo-600" /> {it.reminder ? "Påmindelse: send kampforslag" : "Frist for kampforslag"}</>
                          : it.type === "responsedl" ? <><CalendarClock size={14} className="text-violet-600" /> {it.reminder ? "Påmindelse: svar på kampforslag" : "Frist for svar på forslag"}</>
                          : it.type === "eventinvite" ? <><CalendarClock size={14} className="text-indigo-600" /> {it.reminder ? "Påmindelse: kampinvitation" : "Kampinvitation"}</>
                          : it.type === "teaminvite" ? <><Users size={14} className="text-indigo-600" /> Holdinvitation</>
                          : <><CalendarClock size={14} className="text-amber-500" /> Skal planlægges</>}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {it.type === "respond" ? <><b>{it.opp}</b> har foreslået {fmtDate(it.date)} kl. {it.block}</>
                          : it.type === "callready" ? <>Alle pladser besat mod <b>{it.opp}</b> – send til udeholdet</>
                          : it.type === "awayready" ? <>Dit hold har svaret ({it.yes}/{it.spots}) mod <b>{it.opp}</b> – bekræft tidspunktet nu</>
                          : it.type === "callprogress" ? <>{it.confirmed}/{it.spots} tilmeldt · {it.declined} afbud · afventer {it.pending} · mod <b>{it.opp}</b></>
                          : it.type === "callevent" ? <><b>{it.player}</b> har {it.answer === "yes" ? "tilmeldt sig" : "afvist"} kampen mod <b>{it.opp}</b></>
                          : it.type === "callrespond" ? <>Kaptajnen har foreslået {fmtDate(it.date)} kl. {it.block} mod <b>{it.opp}</b></>
                          : it.type === "teamfull" ? <>Nok spillere er tilmeldt <b>{it.title}</b>. Send nu invitationen til <b>{it.opponentName}</b>.</>
                          : it.type === "joinresult" ? (it.result === "accepted" ? <>Din anmodning til <b>{it.teamName}</b> er godkendt – holdet er nu synligt under Hold.</> : <>Din anmodning til <b>{it.teamName}</b> blev afvist af kaptajnen.</>)
                          : it.type === "deadline" ? <>Kampen mod <b>{it.opp}</b> skal afvikles inden {fmtDate(it.deadline)}{it.hoursLeft != null ? ` · ~${it.hoursLeft} t tilbage` : ""}{it.home ? " – planlæg den nu" : " – afventer modstanderen"}</>
                          : it.type === "proposaldl" ? <>Send kampforslag til <b>{it.opp}</b> senest {fmtDate(it.deadline)}{it.hoursLeft != null ? ` · ~${it.hoursLeft} t tilbage` : ""}</>
                          : it.type === "responsedl" ? <>Svar på kampforslaget fra <b>{it.opp}</b> senest {fmtDate(it.deadline)}{it.hoursLeft != null ? ` · ~${it.hoursLeft} t tilbage` : ""}</>
                          : it.type === "eventinvite" ? <>{it.reminder && it.reminderMessage ? <span className="block text-slate-700 mb-0.5">“{it.reminderMessage}”</span> : null}Du er inviteret til <b>{it.title}</b>{it.date ? <> · {fmtDate(it.date)}{it.start ? ` kl. ${it.start}` : ""}</> : ""}{it.createdByName ? <> · af {it.createdByName}</> : ""}</>
                          : it.type === "teaminvite" ? <>Du er inviteret til at deltage på <b>{it.clubName}</b></>
                          : <>Hjemmekamp mod <b>{it.opp}</b> – saml dit hold</>}
                        {it.leagueName ? <> · {it.leagueName}</> : ""}{it.round ? <> · runde {it.round}</> : ""}
                      </div>
                    </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function LeagueSwitcher({ container, onSwitch }) {
  if (!container.leagues || container.leagues.length === 0) return null;
  return (
    <div className="flex items-center gap-2 bg-indigo-800 rounded-xl pl-2.5 pr-1 py-1 text-indigo-50">
      <Trophy size={15} className="text-lime-300" />
      <select
        value={container.activeLeagueId}
        onChange={(e) => onSwitch(e.target.value)}
        className="bg-transparent text-sm font-medium py-1 pr-6 focus:outline-none"
      >
        {container.leagues.map((lg) => (
          <option key={lg.id} value={lg.id} className="text-slate-800">
            {lg.name}{lg.status !== "started" ? ` (${statusMeta(lg.status).label.toLowerCase()})` : ""}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ---------- Login / identitetsskifter ---------- */

function IdentitySwitcher({ state, container, me, setMe }) {
  const clubs = container?.clubs || [];
  const value =
    me.role === "guest" ? "guest" :
    me.role === "admin" ? "admin" :
    me.role === "player" ? `player:${me.playerId}` :
    me.clubId ? `club:${me.clubId}` :
    `captain:${me.teamId}`;

  const findPersonEverywhere = (pid) => {
    for (const lg of container.leagues) { const f = lg.players.find((x) => x.id === pid); if (f) return f; }
    for (const c of clubs) { const f = c.players.find((x) => x.id === pid); if (f) return f; }
    return null;
  };

  const onChange = (v) => {
    if (v === "guest") setMe({ role: "guest" });
    else if (v === "admin") setMe({ role: "admin" });
    else if (v.startsWith("player:")) {
      const pid = v.split(":")[1];
      const capClub = clubs.find((c) => c.captainId === pid);
      if (capClub) { setMe({ role: "captain", clubId: capClub.id, playerId: pid }); return; }
      const p = findPersonEverywhere(pid) || (container.players || []).find((x) => x.id === pid);
      setMe({ role: "player", playerId: pid, teamId: p?.teamId ?? null });
    }
  };

  const label = me.role === "guest" ? <><Eye size={14} /> Login side</>
    : me.role === "admin" ? <><Shield size={14} /> Administrator</>
    : me.role === "player" ? <><Users size={14} /> Spiller</>
    : <><Crown size={14} /> Kaptajn</>;

  // Alle personer til selvbetjening: klub-spillere (inkl. kaptajner) + spillere uden hold
  const allClubPlayers = clubs.flatMap((c) => c.players.map((p) => ({ p, club: c, isCap: p.id === c.captainId })));
  const standalonePlayers = container?.players || [];
  const value2 = me.role === "guest" ? "guest" : me.role === "admin" ? "admin" : me.playerId ? `player:${me.playerId}` : value;

  return (
    <div className="flex items-center gap-2">
      <span className="hidden sm:inline-flex items-center gap-1 text-xs bg-indigo-800 text-indigo-100 px-2.5 py-1 rounded-full">
        {label}
      </span>
      <div className="flex items-center gap-2 bg-white rounded-xl pl-2.5 pr-1 py-1 text-slate-700">
        <LogIn size={15} className="text-indigo-700" />
        <select value={value2} onChange={(e) => onChange(e.target.value)}
          className="bg-transparent text-sm font-medium py-1 pr-6 focus:outline-none">
          <option value="guest">Login side</option>
          {(allClubPlayers.length > 0 || standalonePlayers.length > 0) && (
            <optgroup label="Spiller (selvbetjening)">
              {allClubPlayers.map(({ p, club, isCap }) => (
                <option key={p.id} value={`player:${p.id}`}>{shortName(p.name)} · {club.name}{isCap ? " (kaptajn)" : ""}</option>
              ))}
              {standalonePlayers.map((p) => (
                <option key={p.id} value={`player:${p.id}`}>{shortName(p.name)} · uden hold</option>
              ))}
            </optgroup>
          )}
          <option value="admin">Ligaadministrator</option>
        </select>
      </div>
    </div>
  );
}

/* ---------- Overblik ---------- */

function Overview({ state, me, viewerTeamId }) {
  const standings = useMemo(() => computeStandings(state.teams, state.matches, state.config), [state]);
  const myTeamObj = viewerTeamId ? state.teams.find((t) => t.id === viewerTeamId) : null;
  const upcoming = state.matches
    .filter((m) => m.status === "scheduled")
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
    .slice(0, 5);
  const recent = state.matches
    .filter((m) => m.status === "played")
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .slice(0, 5);
  const unscheduled = state.matches.filter((m) => m.status === "unscheduled").length;

  // Kaptajn: egne kampe der endnu ikke er aftalt (både hjemme- og udekampe)
  const isCap = me.role === "captain" && !!me.teamId;
  const myUnplanned = isCap
    ? state.matches.filter((m) =>
        (m.status === "unscheduled" || m.status === "proposed") &&
        (m.home === me.teamId || m.away === me.teamId))
    : [];
  const myHomeUnplanned = myUnplanned.filter((m) => m.home === me.teamId).length;
  const myAwayUnplanned = myUnplanned.filter((m) => m.away === me.teamId).length;

  // Kaptajnens handlingscenter: hvad kræver svar, hvad mangler at blive planlagt, og hvad afventer modstanderen
  const oppOf = (m) => teamName(state, m.home === me.teamId ? m.away : m.home);
  const needsResponse = isCap ? myUnplanned.filter((m) => m.status === "proposed" && m.proposal?.by !== me.teamId) : [];
  const toPlan = isCap ? myUnplanned.filter((m) => m.status === "unscheduled" && m.home === me.teamId) : [];
  const awaitingOpponent = isCap ? myUnplanned.filter((m) =>
    (m.status === "proposed" && m.proposal?.by === me.teamId) ||
    (m.status === "unscheduled" && m.away === me.teamId)) : [];
  const actionCount = needsResponse.length + toPlan.length;

  const maxRound = state.matches.length ? Math.max(...state.matches.map((m) => m.round)) : 0;
  const overdueRounds = [];
  let nextDeadline = null;
  for (let r = 1; r <= maxRound; r++) {
    const rs = roundStatus(state, r);
    if (rs.overdue) overdueRounds.push(r);
    if (!rs.allPlayed && rs.deadline && !rs.overdue && (!nextDeadline || rs.deadline < nextDeadline.deadline)) {
      nextDeadline = { round: r, deadline: rs.deadline };
    }
  }

  return (
    <div className="space-y-6">
      {me.role === "captain" && me.teamId && (
        <div className="bg-gradient-to-r from-indigo-900 to-indigo-700 text-white rounded-2xl p-5 flex items-start gap-3">
          <Sparkles className="shrink-0 mt-0.5 text-lime-300" />
          <div>
            <div className="font-semibold">Velkommen, {playerName(state, state.teams.find(t => t.id === me.teamId)?.captainId)}</div>
            <p className="text-indigo-100 text-sm mt-0.5">
              Brug <b>Planlæg kampe</b> til at finde tider, hvor både dit hold og modstanderne kan. Banen booker I selv hos spillestedet. Rapportér bagefter resultatet under <b>Indrapportér</b>.
            </p>
          </div>
        </div>
      )}

      {isCap && (actionCount === 0 ? (
        <div className="bg-lime-50 border-2 border-lime-300 rounded-2xl p-5 flex items-start gap-3">
          <CheckCircle2 className="text-lime-600 shrink-0 mt-0.5" size={24} />
          <div>
            <div className="font-bold text-lime-800">Alt er i orden – du mangler ikke at svare på noget 🎉</div>
            <p className="text-sm text-lime-700 mt-0.5">
              {awaitingOpponent.length > 0
                ? <>Der er intet, der venter på dig lige nu. {awaitingOpponent.length} {awaitingOpponent.length === 1 ? "kamp" : "kampe"} afventer modstanderens svar (se nedenfor).</>
                : "Alle dine kampe er enten planlagt eller afviklet. Der er intet, der kræver din handling."}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={24} />
            <div>
              <div className="font-bold text-amber-900">{actionCount} {actionCount === 1 ? "ting kræver dit svar" : "ting kræver dit svar"}</div>
              <p className="text-sm text-amber-800 mt-0.5">Håndtér det under <b>Planlæg kampe</b>.</p>
            </div>
          </div>

          {needsResponse.length > 0 && (
            <div className="mt-4">
              <div className="text-xs font-semibold text-amber-900 uppercase tracking-wide mb-1.5">Modstander afventer dit svar ({needsResponse.length})</div>
              <ul className="space-y-1.5">
                {needsResponse.map((m) => (
                  <li key={m.id} className="text-sm bg-white rounded-lg px-3 py-2 flex items-center justify-between gap-3 flex-wrap">
                    <span><b>{oppOf(m)}</b> har foreslået {fmtDate(m.proposal.date)} kl. {m.proposal.block} <span className="text-slate-400">· runde {m.round}</span></span>
                    <Pill tone="red">Svar udbedes</Pill>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {toPlan.length > 0 && (
            <div className="mt-4">
              <div className="text-xs font-semibold text-amber-900 uppercase tracking-wide mb-1.5">Du mangler at foreslå tid ({toPlan.length})</div>
              <ul className="space-y-1.5">
                {toPlan.map((m) => (
                  <li key={m.id} className="text-sm bg-white rounded-lg px-3 py-2 flex items-center justify-between gap-3 flex-wrap">
                    <span>Hjemmekamp mod <b>{oppOf(m)}</b> <span className="text-slate-400">· runde {m.round}</span></span>
                    <Pill tone="amber">Skal planlægges</Pill>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ))}

      {isCap && awaitingOpponent.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4">
          <div className="text-sm font-semibold text-indigo-900 flex items-center gap-2 mb-2"><Clock size={16} /> Afventer modstanderens svar ({awaitingOpponent.length})</div>
          <ul className="space-y-1.5">
            {awaitingOpponent.map((m) => {
              const iProposed = m.status === "proposed" && m.proposal?.by === me.teamId;
              const oppIsAway = m.home === me.teamId;
              return (
                <li key={m.id} className="text-sm bg-white rounded-lg px-3 py-2 flex items-center justify-between gap-3 flex-wrap">
                  <span>
                    {iProposed
                      ? <>Du har foreslået {fmtDate(m.proposal.date)} kl. {m.proposal.block} til <b>{oppOf(m)}</b></>
                      : <>Afventer at <b>{oppOf(m)}</b> (hjemmehold) foreslår en tid</>}
                    <span className="text-slate-400"> · runde {m.round}</span>
                  </span>
                  <Pill tone="blue">{iProposed ? (oppIsAway ? "Udehold mangler at svare" : "Modstander mangler at svare") : "Afventer forslag"}</Pill>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {myTeamObj && (
        <Section title="Dit holds heatmap" icon={Grid3x3} right={<Pill tone="slate">{myTeamObj.name}</Pill>}>
          <p className="text-sm text-slate-500 mb-3">Holdets samlede præferencer – jo mørkere, jo flere fra holdet foretrækker tidspunktet. Heatmap er en præference, ikke et fast tilsagn. Opdater dit eget under “Min side”.</p>
          <HeatBlock label={`${myTeamObj.name} · ${playersOfTeam(state, myTeamObj.id).length} spillere`} heat={teamHeat(state, myTeamObj.id)} />
        </Section>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Runde" value={`${state.currentRound} / ${maxRound}`} icon={CalendarClock} />
        <StatCard label="Spillede kampe" value={state.matches.filter(m => m.status === "played").length} icon={CheckCircle2} />
        {isCap ? (
          <StatCard
            label="Dine kampe uden aftale"
            value={myUnplanned.length}
            sub={`${myHomeUnplanned} som hjemmehold · ${myAwayUnplanned} som udehold`}
            icon={AlertTriangle}
            tone={myUnplanned.length ? "amber" : "lime"}
          />
        ) : (
          <StatCard label="Mangler at blive planlagt" value={unscheduled} icon={AlertTriangle} tone={unscheduled ? "amber" : "lime"} />
        )}
        <StatCard
          label={nextDeadline ? `Næste frist · runde ${nextDeadline.round}` : "Næste frist"}
          value={nextDeadline ? `${daysUntil(nextDeadline.deadline)} dage` : "–"}
          icon={Clock}
          tone={nextDeadline && daysUntil(nextDeadline.deadline) <= 3 ? "amber" : "blue"}
        />
      </div>

      {overdueRounds.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-4 text-sm flex items-start gap-2">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <span>
            {overdueRounds.length === 1 ? "Runde" : "Runderne"} {overdueRounds.join(", ")} {overdueRounds.length === 1 ? "er" : "er"} overskredet og mangler stadig at blive afviklet. Hold og kaptajner bør planlægge de resterende kampe hurtigst muligt.
          </span>
        </div>
      )}

      <Standings state={state} />

      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="Kommende kampe" icon={CalendarClock}>
          {upcoming.length === 0 ? (
            <Empty>Ingen kampe er planlagt endnu. Kaptajner kan planlægge under “Planlæg kampe”.</Empty>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.map((m) => (
                <li key={m.id} className="py-2.5 flex items-center justify-between text-sm">
                  <span className="font-medium">{teamName(state, m.home)} <span className="text-slate-400">vs</span> {teamName(state, m.away)}</span>
                  <span className="text-slate-500 flex items-center gap-2">
                    {fmtDate(m.date)} · {m.block}
                    <Pill tone="blue">{m.venue?.name || "—"}</Pill>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Seneste resultater" icon={ClipboardList}>
          {recent.length === 0 ? <Empty>Ingen resultater endnu.</Empty> : (
            <ul className="divide-y divide-slate-100">
              {recent.map((m) => <ResultRow key={m.id} state={state} m={m} />)}
            </ul>
          )}
        </Section>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone = "blue", sub }) {
  const ring = { blue: "text-indigo-700 bg-indigo-50", amber: "text-amber-700 bg-amber-50", lime: "text-lime-700 bg-lime-50" }[tone];
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3 shadow-sm">
      <div className={`w-11 h-11 rounded-xl grid place-items-center ${ring}`}><Icon size={20} /></div>
      <div className="min-w-0">
        <div className="text-2xl font-bold leading-none">{value}</div>
        <div className="text-xs text-slate-500 mt-1">{label}</div>
        {sub && <div className="text-xs text-slate-400 mt-0.5 truncate">{sub}</div>}
      </div>
    </div>
  );
}

function MiniTable({ rows }) {
  return (
    <table className="w-full text-sm">
      <thead className="text-slate-400 text-xs uppercase">
        <tr><th className="text-left font-medium pb-2">#</th><th className="text-left font-medium pb-2">Hold</th><th className="text-right font-medium pb-2">K</th><th className="text-right font-medium pb-2">Point</th></tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={r.teamId} className="border-t border-slate-100">
            <td className="py-2 text-slate-400">{i + 1}</td>
            <td className="py-2 font-medium">{r.name}</td>
            <td className="py-2 text-right text-slate-500">{r.played}</td>
            <td className="py-2 text-right font-bold text-indigo-800">{r.pts}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ResultRow({ state, m }) {
  const { h, a } = setsWon(m.result);
  const homeWon = h > a;
  return (
    <li className="py-2.5 flex items-center justify-between text-sm">
      <div className="flex items-center gap-2">
        <span className={homeWon ? "font-semibold" : "text-slate-500"}>{teamName(state, m.home)}</span>
        <span className="text-slate-300">–</span>
        <span className={!homeWon ? "font-semibold" : "text-slate-500"}>{teamName(state, m.away)}</span>
      </div>
      <div className="flex items-center gap-1.5">
        {m.result.sets.map((s, i) => (
          <span key={i} className="text-xs bg-slate-100 rounded px-1.5 py-0.5 font-mono">{s[0]}-{s[1]}</span>
        ))}
      </div>
    </li>
  );
}

function Empty({ children }) {
  return <div className="text-sm text-slate-400 py-6 text-center">{children}</div>;
}

/* ---------- Stilling ---------- */

function Standings({ state }) {
  const rows = useMemo(() => computeStandings(state.teams, state.matches, state.config), [state]);
  return (
    <Section title="Stilling" icon={BarChart3} right={<Pill tone="slate">Sejr {state.config.pointsWin}p{state.config.useDecidingBonus ? ` · tabt i 3 sæt ${state.config.pointsLossDeciding}p` : ""}</Pill>}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth: 560 }}>
          <thead className="text-slate-400 text-xs uppercase border-b border-slate-200">
            <tr>
              {["#", "Hold", "Kampe", "V", "T", "Sæt", "Partier", "Oversad", "Point"].map((h, i) => (
                <th key={h} className={`py-2 font-medium ${i < 2 ? "text-left" : "text-right"}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.teamId} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-2.5 text-slate-400">{i + 1}</td>
                <td className="py-2.5 font-medium">{r.name}</td>
                <td className="py-2.5 text-right text-slate-600">{r.played}</td>
                <td className="py-2.5 text-right text-slate-600">{r.w}</td>
                <td className="py-2.5 text-right text-slate-600">{r.l}</td>
                <td className="py-2.5 text-right text-slate-500">{r.sf}-{r.sa}</td>
                <td className="py-2.5 text-right text-slate-500">{r.gf}-{r.ga}</td>
                <td className="py-2.5 text-right text-slate-400">{r.byes}</td>
                <td className="py-2.5 text-right font-bold text-indigo-800">{r.pts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-400 mt-3">Sortering: point → sætdifference → partidifference. “Oversad” tæller runder som holdet sad over pga. ulige antal hold.</p>
    </Section>
  );
}

/* ---------- Deadline-tidslinje ---------- */
// Viser alle relevante deadlines kronologisk. Noderne farves løbende:
// grøn = passeret, ambergul = inden for 48 timer, blå = næste kommende, grå = fremtid.
function DeadlineTimeline({ lg, compact }) {
  const items = leagueMilestones(lg);
  if (items.length === 0) return <p className="text-sm text-slate-500">Der er endnu ikke sat nogen deadlines for denne liga.</p>;
  const now = Date.now();
  const todayIso = isoDate(new Date());
  const kindMeta = { reg: { c: "#64748b", t: "Tilmelding" }, proposal: { c: "#4C8DFF", t: "Forslag" }, response: { c: "#9B7BFF", t: "Svar" }, play: { c: "#B8F135", t: "Spil" }, end: { c: "#e11d48", t: "Afslutning" } };
  // find første ikke-passerede som "næste"
  const nextIdx = items.findIndex((it) => it.date >= todayIso);
  return (
    <ol className="relative" style={{ paddingLeft: 4 }}>
      <div style={{ position: "absolute", left: 11, top: 8, bottom: 8, width: 2, background: "#e2e8f0" }} />
      {items.map((it, i) => {
        const endMs = new Date(it.date + "T23:59:59").getTime();
        const hrs = (endMs - now) / 3600000;
        const passed = it.date < todayIso;
        const imminent = !passed && hrs <= 48;
        const isNext = i === nextIdx;
        const color = passed ? "#65a30d" : imminent ? "#d97706" : isNext ? "#84cc16" : "#94a3b8";
        return (
          <li key={i} className="relative flex items-start gap-3" style={{ paddingBottom: i === items.length - 1 ? 0 : 14 }}>
            <span className="shrink-0 grid place-items-center" style={{ width: 22, height: 22, borderRadius: 99, background: passed ? color : "#fff", border: `2px solid ${color}`, zIndex: 1, marginTop: 1 }}>
              {it.kind === "end" ? <Trophy size={12} style={{ color: passed ? "#fff" : color }} /> : passed ? <CheckCircle2 size={13} className="text-white" /> : imminent ? <AlertTriangle size={11} style={{ color }} /> : <span style={{ width: 7, height: 7, borderRadius: 99, background: color }} />}
            </span>
            <div className="flex-1 min-w-0" style={{ paddingTop: 1 }}>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-slate-800">{it.label}</span>
                <Pill tone={it.kind === "end" ? "red" : it.kind === "play" ? "lime" : it.kind === "proposal" ? "blue" : "slate"}>{(kindMeta[it.kind] || {}).t}</Pill>
              </div>
              <div className="text-xs" style={{ color }}>
                {fmtDate(it.date)}
                {passed ? " · passeret" : imminent ? ` · om ${Math.max(0, Math.round(hrs))} t` : isNext ? " · næste" : ""}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Spilleregler (kampafvikling) ---------- */

function Rules({ state }) {
  const c = state.config || {};
  const nMatches = matchesPerTie(c);
  const pairSize = c.playersPerTeam || 2;
  const formatLabel = pairSize === 1 ? "Single (1 mod 1)" : "Double (2 mod 2)";
  const perMatch = c.setsPerMatch >= 3
    ? `bedst af 3 sæt${c.thirdSetSuperTiebreak ? ", hvor 3. sæt afgøres som super-tiebreak" : ""}`
    : "ét sæt";
  const decider = c.decider || "none";

  const Row = ({ label, children }) => (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-slate-100">
      <div className="text-sm text-slate-500 shrink-0" style={{ minWidth: 180 }}>{label}</div>
      <div className="text-sm text-slate-800 text-right">{children}</div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Section title="Spilleregler" icon={ClipboardList} right={<Pill tone="slate">{state.name}</Pill>}>
        <p className="text-sm text-slate-500 mb-4">Sådan afvikles en holdkamp i denne liga. Reglerne er sat op af ligaadministratoren.</p>
        <Row label="Kampformat">{formatLabel}</Row>
        <Row label="Spillere pr. holdkamp">{c.teamSize || 2} spillere</Row>
        <Row label="Antal kampe pr. holdkamp">
          {nMatches} {nMatches === 1 ? "kamp" : "kampe"}
        </Row>
        <Row label="Makker-regel">{partnerRuleLabel(c.partnerRule)}</Row>
        <Row label="Hver kamp">{perMatch}</Row>
        <Row label="Uafgjort holdkamp">
          {decider === "none"
            ? "Holdkampen kan ende uafgjort"
            : <>Afgørende kamp ({deciderLabel(decider)})</>}
        </Row>
        <Row label="Turneringsform">{c.doubleRound ? "Dobbeltturnering (ude og hjemme)" : "Enkeltturnering (alle mod alle én gang)"}</Row>
      </Section>

      <Section title="Point & stilling" icon={Trophy}>
        <Row label="Sejr i holdkampen">{c.pointsWin} point</Row>
        {c.useDecidingBonus && <Row label="Tabt kamp i 3 sæt">{c.pointsLossDeciding} trøstpoint</Row>}
      </Section>

      <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-sm text-indigo-900">
        <div className="font-medium mb-1">Kort fortalt</div>
        <p>
          Der spilles {nMatches} {nMatches === 1 ? "kamp" : "kampe"} ({pairSize} mod {pairSize}) pr. holdkamp med {c.teamSize || 2} spillere fra hvert hold, hver {perMatch}. {partnerRuleLabel(c.partnerRule)}.
          {" "}
          {decider === "none"
            ? "Ender holdkampen lige, står den uafgjort."
            : `Ender holdkampen uafgjort, spilles en afgørende kamp som ${deciderLabel(decider)}.`}
        </p>
      </div>
    </div>
  );
}

/* ---------- Kampprogram ---------- */

// Admin: vælg mellem ligaers spilleprogram (vælger + søg, ligatabel, kampprogram)
function LeaguePrograms({ container }) {
  const leagues = container.leagues || [];
  const [sel, setSel] = useState("");
  const [q, setQ] = useState("");
  const ql = q.trim().toLowerCase();
  const shown = leagues.filter((l) => !ql || l.name.toLowerCase().includes(ql));
  const selected = leagues.find((l) => l.id === sel) || null;

  if (leagues.length === 0) return <Empty>Der er ingen ligaer endnu.</Empty>;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-56">
            <label className="text-xs text-slate-500 block mb-1">Vælg liga</label>
            <select value={selected?.id || ""} onChange={(e) => setSel(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
              <option value="">Vælg en liga…</option>
              {(shown.length ? shown : leagues).map((l) => (
                <option key={l.id} value={l.id}>{l.name} ({statusMeta(l.status).label})</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-48">
            <label className="text-xs text-slate-500 block mb-1">Søg liga</label>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Skriv liganavn…"
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          </div>
        </div>
        {ql && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {shown.length === 0 ? <span className="text-xs text-slate-400">Ingen ligaer matcher “{q}”.</span>
              : shown.map((l) => (
                <button key={l.id} onClick={() => setSel(l.id)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border ${selected?.id === l.id ? "bg-indigo-700 text-white border-indigo-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>{l.name}</button>
              ))}
          </div>
        )}
      </div>

      {!selected && <Empty>Vælg en liga ovenfor for at se opsætning og detaljer.</Empty>}
      {selected && (
        <>
          {(() => {
            const dates = (selected.matches || []).map((m) => m.date).filter(Boolean).sort();
            const played = (selected.matches || []).filter((m) => m.status === "played" && m.date).map((m) => m.date).sort();
            const deadlines = Object.values(selected.roundDeadlines || {}).filter(Boolean).sort();
            const start = selected.startedAt || dates[0] || selected.registrationDeadline || null;
            const plannedEnd = (deadlines.length ? deadlines[deadlines.length - 1] : null) || (dates.length ? dates[dates.length - 1] : null);
            const endPlayed = played.length ? played[played.length - 1] : null;
            return (
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-indigo-900">{selected.name}</h2>
                <Pill tone={statusMeta(selected.status).tone}>{statusMeta(selected.status).label}</Pill>
                <span className="text-sm text-slate-500 flex items-center gap-1">
                  <CalendarClock size={14} className="text-indigo-700" />
                  {start ? <>Startet {fmtDate(start)}</> : "Startdato ikke sat"}
                  {" · "}
                  {selected.status === "finished"
                    ? <>Sluttede {fmtDate(endPlayed || plannedEnd || start)}</>
                    : plannedEnd ? <>Slutter {fmtDate(plannedEnd)}</> : "slutdato ikke fastsat"}
                </span>
                <span className="text-sm text-slate-400">· {selected.teams.length} hold</span>
              </div>
            );
          })()}

          <Standings state={selected} />

          <Section title="Kampprogram" icon={ClipboardList}>
            <Fixtures state={selected} />
          </Section>

          <Section title="Deadlines" icon={CalendarClock}>
            <p className="text-sm text-slate-500 mb-3">
              {selected.proposalDeadline ? <>Hjemmeholdets kaptajn skal have sendt kampforslag senest <b>{fmtDate(selected.proposalDeadline)}</b>. </> : null}
              {selected.responseDeadline ? <>Udeholdets kaptajn skal have svaret senest <b>{fmtDate(selected.responseDeadline)}</b>. </> : null}
              {!selected.proposalDeadline && !selected.responseDeadline ? "Der er ikke sat særskilte frister for kampforslag og svar i denne liga. " : null}
              Den sidste kampafviklingsfrist markerer ligaens afslutning.
            </p>
            <DeadlineTimeline lg={selected} />
          </Section>

          <div>
            <h3 className="text-base font-bold text-indigo-900 mb-3 flex items-center gap-2"><BarChart3 size={18} /> Statistik</h3>
            <Stats state={selected} />
          </div>
        </>
      )}
    </div>
  );
}

// Rolle-ansøgninger: admin godkender kaptajn-ansøgninger; kun super-admin godkender admin-ansøgninger.
function RoleRequestsPanel({ container, isSuperAdmin, onResolve }) {
  const all = container.roleRequests || [];
  // Hold-specifikke kaptajn-ansøgninger håndteres af holdets egen kaptajn, ikke her
  const pending = all.filter((r) => r.status === "pending" && !(r.requestedRole === "captain" && r.teamId));
  const approvedCaptains = all.filter((r) => r.status === "approved" && r.requestedRole === "captain");
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-bold text-slate-800 mb-2">Afventende ansøgninger {pending.length > 0 && <span className="text-xs font-semibold text-white bg-rose-500 rounded-full px-2 py-0.5 ml-1">{pending.length}</span>}</h3>
        {pending.length === 0 ? <p className="text-sm text-slate-400">Ingen afventende ansøgninger.</p> : (
          <ul className="space-y-2">
            {pending.map((r) => {
              const isAdminReq = r.requestedRole === "admin";
              const canAct = isAdminReq ? isSuperAdmin : true;
              return (
                <li key={r.id} className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-3">
                  <span className="shrink-0">{isAdminReq ? <Shield size={16} className="text-indigo-700" /> : <Crown size={16} className="text-amber-500" />}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800 truncate">{r.name || "?"}</div>
                    <div className="text-xs text-slate-500 truncate">{r.email} · søger <b>{isAdminReq ? "admin-adgang" : "kaptajn-rollen"}</b></div>
                  </div>
                  {canAct ? (
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => onResolve(r.id, true)} className="bg-lime-600 hover:bg-lime-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg">Godkend</button>
                      <button onClick={() => onResolve(r.id, false)} className="border border-slate-300 text-slate-600 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-slate-50">Afvis</button>
                    </div>
                  ) : <span className="text-xs text-slate-400 shrink-0">Kun super-admin</span>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div>
        <h3 className="font-bold text-slate-800 mb-1">Tilgængelige kaptajner</h3>
        <p className="text-xs text-slate-500 mb-2">Spillere der er godkendt som kaptajn. Inviter dem til et hold under “Opsætning → Inviter hold + kaptajn” med deres email.</p>
        {approvedCaptains.length === 0 ? <p className="text-sm text-slate-400">Ingen endnu.</p> : (
          <ul className="space-y-1.5">
            {approvedCaptains.map((r) => (
              <li key={r.id} className="flex items-center gap-2 text-sm bg-white border border-slate-200 rounded-lg px-3 py-2"><Crown size={14} className="text-amber-500 shrink-0" /><span className="font-semibold text-slate-800 truncate">{r.name}</span><span className="text-xs text-slate-400 truncate ml-auto">{r.email}</span></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// Liga administrator-panel: scoped sub-faner (kun ejerens ligaer)
function LeagueAdminAccess({ container, leagueAdmins, onToggle, myPersonId }) {
  const people = []; const seen = new Set();
  (container.clubs || []).forEach((c) => (c.players || []).forEach((p) => { if (p.personId && !seen.has(p.personId)) { seen.add(p.personId); people.push(p); } }));
  people.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  return (
    <Section title="Spillere & adgang" icon={Shield}>
      <p className="text-sm text-slate-500 mb-4">Giv spillere status som <b>liga-admin</b>. En liga-admin kan oprette og administrere sine egne ligaer via <b>“Opret”</b>-knappen.</p>
      {people.length === 0 ? <Empty>Ingen spillere endnu.</Empty> : (
        <ul className="divide-y divide-slate-100">
          {people.map((p) => {
            const on = (leagueAdmins || []).includes(p.personId);
            return (
              <li key={p.personId} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-800 grid place-items-center text-sm font-bold shrink-0">{(p.name || "?").slice(0, 1).toUpperCase()}</span>
                  <span className="text-sm text-slate-800 truncate">{shortName(p.name)}</span>
                  {on && <Pill tone="lime">Liga-admin</Pill>}
                  {p.personId === myPersonId && <span className="text-xs text-slate-400">(dig)</span>}
                </div>
                <button onClick={() => onToggle(p.personId)} className={`text-sm font-medium px-3 py-1.5 rounded-lg shrink-0 ${on ? "border border-rose-300 text-rose-700 hover:bg-rose-50" : "bg-indigo-700 text-white hover:bg-indigo-800"}`}>
                  {on ? "Fjern adgang" : "Gør til liga-admin"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}

function LeagueAdminPanel({ ownedLeagues, activeLeagueId, onSwitchQuiet, tabs }) {
  const [sub, setSub] = useState("opsatning");
  useEffect(() => {
    if (ownedLeagues.length && !ownedLeagues.some((l) => l.id === activeLeagueId)) onSwitchQuiet(ownedLeagues[0].id);
  }, [activeLeagueId, ownedLeagues.length]);
  const active = tabs.find((t) => t.id === sub) || tabs[0];
  return (
    <div className="space-y-4">
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-sm text-indigo-900 flex items-center gap-2">
        <Shield size={15} className="shrink-0" /> App admin – du ser og styrer kun dine egne ligaer ({ownedLeagues.length}).
      </div>
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setSub(t.id)}
            className={`px-3 py-1.5 text-sm font-semibold rounded-lg border ${sub === t.id ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}>{t.label}</button>
        ))}
      </div>
      {ownedLeagues.length === 0 && sub !== "opsatning"
        ? <Empty>Du har endnu ingen ligaer. Opret din første under “Opsætning”.</Empty>
        : active.render()}
    </div>
  );
}

function Fixtures({ state }) {
  const maxRound = state.matches.length ? Math.max(...state.matches.map((m) => m.round)) : 0;
  const rounds = Array.from({ length: maxRound }, (_, i) => i + 1);
  const [open, setOpen] = useState(state.currentRound);

  return (
    <div className="space-y-3">
      {rounds.map((r) => {
        const ms = state.matches.filter((m) => m.round === r);
        const isOpen = open === r;
        const rs = roundStatus(state, r);
        const left = daysUntil(rs.deadline);
        return (
          <div key={r} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <button onClick={() => setOpen(isOpen ? -1 : r)} className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-semibold">Runde {r}</span>
                {r === state.currentRound && <Pill tone="lime">Aktuel</Pill>}
                {rs.deadline && (
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock size={12} /> Frist {fmtDate(rs.deadline)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {rs.allPlayed ? (
                  <Pill tone="lime">Afviklet</Pill>
                ) : rs.overdue ? (
                  <Pill tone="red">Overskredet · {rs.remaining} tilbage</Pill>
                ) : rs.deadline ? (
                  <Pill tone={left <= 3 ? "amber" : "slate"}>{left} dage igen</Pill>
                ) : null}
                <ChevronRight size={18} className={`text-slate-400 transition-transform ${isOpen ? "rotate-90" : ""}`} />
              </div>
            </button>
            {isOpen && (
              <div className="px-5 pb-4 divide-y divide-slate-100">
                {ms.map((m) => <FixtureRow key={m.id} state={state} m={m} />)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function FixtureRow({ state, m }) {
  if (m.status === "bye") {
    return (
      <div className="py-3 flex items-center justify-between text-sm">
        <span className="text-slate-600">{teamName(state, m.byeTeam)}</span>
        <Pill tone="slate">Oversidder</Pill>
      </div>
    );
  }
  const played = m.status === "played";
  const w = played ? kampeWon(m.result) : null;
  return (
    <div className="py-3 flex items-center justify-between text-sm gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <span className={`truncate ${played && w.h > w.a ? "font-semibold" : ""}`}>{teamName(state, m.home)}</span>
        <span className="text-slate-300">vs</span>
        <span className={`truncate ${played && w.a > w.h ? "font-semibold" : ""}`}>{teamName(state, m.away)}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {played ? (
          <span className="text-base font-bold text-slate-800">{w.h}-{w.a}</span>
        ) : (m.status === "scheduled" && m.date) ? (
          <span className="text-slate-600 text-xs whitespace-nowrap">{fmtDate(m.date)}{m.block ? ` · ${m.block}` : ""}</span>
        ) : (
          <Pill tone="amber">Afventer tidspunkt</Pill>
        )}
      </div>
    </div>
  );
}

/* ---------- Statistik ---------- */

function Stats({ state }) {
  const rows = useMemo(() => computeStandings(state.teams, state.matches, state.config), [state]);
  const players = useMemo(() => computePlayerStats(state), [state]);
  const pointsData = rows.map((r) => ({ name: r.name.split(" ")[0], point: r.pts }));
  const setData = rows.map((r) => ({ name: r.name.split(" ")[0], diff: r.sf - r.sa }));
  const topPlayers = players.slice(0, 8).map((p) => ({ name: p.name.split(" ")[0], sejre: p.w }));
  const colors = ["#1d4ed8", "#0ea5e9", "#65a30d", "#f59e0b", "#e11d48"];

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="Point pr. hold" icon={BarChart3}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pointsData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="point" radius={[6, 6, 0, 0]}>
                  {pointsData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Section>
        <Section title="Sætdifference" icon={BarChart3}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={setData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="diff" radius={[6, 6, 0, 0]}>
                  {setData.map((d, i) => <Cell key={i} fill={d.diff >= 0 ? "#65a30d" : "#e11d48"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Section>
      </div>

      <Section title="Detaljeret holdstatistik" icon={BarChart3}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" style={{ minWidth: 520 }}>
            <thead className="text-slate-400 text-xs uppercase border-b border-slate-200">
              <tr>{["Hold", "Kampe", "Vinderprocent", "Sæt vundet", "Partier vundet"].map((h, i) => (
                <th key={h} className={`py-2 font-medium ${i === 0 ? "text-left" : "text-right"}`}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.teamId} className="border-b border-slate-100">
                  <td className="py-2.5 font-medium">{r.name}</td>
                  <td className="py-2.5 text-right text-slate-600">{r.played}</td>
                  <td className="py-2.5 text-right text-slate-600">{r.played ? Math.round((r.w / r.played) * 100) : 0}%</td>
                  <td className="py-2.5 text-right text-slate-600">{r.sf}</td>
                  <td className="py-2.5 text-right text-slate-600">{r.gf}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Spillerranking" icon={Trophy} right={<Pill tone="slate">{players.length} spillere</Pill>}>
        {players.length === 0 ? (
          <Empty>Ingen spillede kampe med holdkort endnu – spillerstatistik vises, når kampe er indrapporteret.</Empty>
        ) : (
          <>
            <div className="h-56 mb-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topPlayers} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="sejre" radius={[6, 6, 0, 0]} fill="#1d4ed8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ minWidth: 620 }}>
                <thead className="text-slate-400 text-xs uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-2 font-medium text-left">#</th>
                    <th className="py-2 font-medium text-left">Spiller</th>
                    <th className="py-2 font-medium text-left">Hold</th>
                    <th className="py-2 font-medium text-right">Kampe</th>
                    <th className="py-2 font-medium text-right">Vundet</th>
                    <th className="py-2 font-medium text-right">Tabt</th>
                    <th className="py-2 font-medium text-right">Vinder%</th>
                    <th className="py-2 font-medium text-right">Sæt +/–</th>
                    <th className="py-2 font-medium text-right">Partier +/–</th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((p, i) => (
                    <tr key={p.id} className="border-b border-slate-100">
                      <td className="py-2.5 text-slate-400 font-medium">{i + 1}</td>
                      <td className="py-2.5 font-medium flex items-center gap-2">
                        {i === 0 && <Trophy size={14} className="text-amber-500" />}{shortName(p.name)}
                      </td>
                      <td className="py-2.5 text-slate-500">{teamName(state, p.teamId)}</td>
                      <td className="py-2.5 text-right text-slate-600">{p.played}</td>
                      <td className="py-2.5 text-right font-semibold text-lime-700">{p.w}</td>
                      <td className="py-2.5 text-right text-slate-600">{p.l}</td>
                      <td className="py-2.5 text-right text-slate-600">{p.winPct}%</td>
                      <td className={`py-2.5 text-right ${p.sf - p.sa >= 0 ? "text-slate-600" : "text-rose-600"}`}>{p.sf - p.sa > 0 ? "+" : ""}{p.sf - p.sa}</td>
                      <td className={`py-2.5 text-right ${p.gf - p.ga >= 0 ? "text-slate-600" : "text-rose-600"}`}>{p.gf - p.ga > 0 ? "+" : ""}{p.gf - p.ga}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-400 mt-3">Rankingen er baseret på hvem der stod på holdkortet i de spillede kampe. Sorteret efter antal vundne kampe, dernæst vinderprocent og sæt-/partidifference.</p>
          </>
        )}
      </Section>
    </div>
  );
}

/* ---------- Spillesteder (oversigt pr. hold) ---------- */

function Venues({ state }) {
  const upcoming = state.matches
    .filter((m) => m.status === "scheduled" && m.date && m.block && m.venue)
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""));

  return (
    <div className="space-y-6">
      <Section title="Spillesteder" icon={MapPin}>
        <p className="text-sm text-slate-500 mb-4">Hvert hold opretter selv sine spillesteder under “Planlæg kampe”, hvor de kan genbruges fra en rulleliste. Her er en oversigt over holdenes spillesteder. Adressen kan åbnes i Google Maps.</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {state.teams.map((t) => (
            <div key={t.id} className="border border-slate-200 bg-white rounded-xl p-4">
              <div className="font-semibold">{t.name}</div>
              {(t.venues || []).length === 0 ? (
                <div className="text-xs text-slate-400 mt-1">Ingen spillesteder oprettet endnu.</div>
              ) : (
                <ul className="mt-2 space-y-2">
                  {t.venues.map((v) => (
                    <li key={v.id} className="text-sm">
                      <div className="font-medium">{v.name}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                        <span>{fullAddress(v)}</span>
                        <MapsButton address={fullAddress(v)} label="Google Maps" small />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Kommende kampe & spillesteder" icon={CalendarClock}>
        {upcoming.length === 0 ? (
          <Empty>Ingen aftalte kampe endnu.</Empty>
        ) : (
          <ul className="divide-y divide-slate-100">
            {upcoming.map((m) => (
              <li key={m.id} className="py-2.5 flex items-center justify-between gap-3 text-sm flex-wrap">
                <span className="font-medium">{teamName(state, m.home)} <span className="text-slate-400">vs</span> {teamName(state, m.away)}</span>
                <span className="text-slate-500 flex items-center gap-2 flex-wrap">
                  {fmtDate(m.date)} · {m.block} · {m.venue?.name}
                  <MapsButton address={m.venue?.address} label="Google Maps" small />
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

/* ---------- Tilmelding: selvbetjent (opret spiller → opret/tilslut hold) ---------- */

/* ---------- Forside: login eller tilmelding ---------- */

let autoLoginDone = false; // sikrer at auto-login kun forsøges én gang pr. indlæsning

function Landing({ container, onLogin, signupProps, authEmail = null }) {
  const [mode, setMode] = useState(authEmail ? "signup" : "login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    if (authEmail) return; // Firebase står for login — spring appens eget auto-login over
    (async () => {
      try {
        if (typeof window !== "undefined" && window.storage) {
          const r = await window.storage.get("padelliga-login", false);
          if (r && r.value) {
            const v = JSON.parse(r.value);
            setEmail(v.email || ""); setPw(v.pw || ""); setRemember(true);
            if (!autoLoginDone) { autoLoginDone = true; onLogin(v.email, v.pw); } // auto-login én gang pr. indlæsning
          }
        }
      } catch (e) { /* ingen gemte login-oplysninger */ }
    })();
  }, []);

  // Logget ind via Firebase, men endnu ingen spillerprofil → gå direkte til profil-oprettelse.
  if (authEmail) {
    return <Signup {...signupProps} authEmail={authEmail} />;
  }

  if (mode === "signup") {
    return (
      <div className="space-y-4">
        <button onClick={() => setMode("login")} className="text-sm text-indigo-700 font-medium hover:underline">← Tilbage til login siden</button>
        <Signup {...signupProps} />
      </div>
    );
  }

  const login = async () => {
    try {
      if (typeof window !== "undefined" && window.storage) {
        if (remember) await window.storage.set("padelliga-login", JSON.stringify({ email, pw }), false);
        else await window.storage.delete("padelliga-login", false);
      }
    } catch (e) { /* lagring ikke tilgængelig */ }
    const r = onLogin(email, pw);
    if (!r.ok) setErr(r.msg);
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl bg-lime-400 text-indigo-950 grid place-items-center font-black text-2xl shadow mx-auto mb-3">T</div>
        <h1 className="text-2xl font-bold text-indigo-900">Velkommen til TimmLiga</h1>
        <p className="text-sm text-slate-500 mt-1">Log ind på din spillerprofil, eller tilmeld dig for at komme i gang.</p>
      </div>

      <Section title="Login side" icon={LogIn}>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Email</label>
            <input value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} placeholder="dig@email.dk"
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Adgangskode</label>
            <input type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} placeholder="Din adgangskode"
              onKeyDown={(e) => { if (e.key === "Enter") login(); }}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          </div>
          {err && <p className="text-sm text-rose-600">{err}</p>}
          <label className="flex items-center gap-2 text-sm text-slate-600 select-none">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Husk mig – gem email og adgangskode, så jeg ikke skal logge ind hver gang
          </label>
          <button onClick={login} disabled={!email.trim() || !pw}
            className="w-full bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-indigo-800">Log ind</button>
        </div>

        <div className="flex items-center gap-3 my-5">
          <div className="h-px bg-slate-200 flex-1" />
          <span className="text-xs text-slate-400">eller</span>
          <div className="h-px bg-slate-200 flex-1" />
        </div>

        <div className="text-center">
          <p className="text-sm text-slate-500 mb-2">Har du ikke en profil endnu?</p>
          <button onClick={() => { setErr(""); setMode("signup"); }}
            className="w-full border border-indigo-300 text-indigo-700 text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-indigo-50">Tilmeld dig her</button>
        </div>
      </Section>
    </div>
  );
}

function Signup({ container, onSignupPlayer, onCreateTeam, onJoinTeam, onRegister, onFinishCaptain, authEmail = null }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const name = `${firstName.trim()} ${lastName.trim()}`.trim();
  const [email, setEmail] = useState(authEmail || "");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [identityDone, setIdentityDone] = useState(false);
  const [mode, setMode] = useState(null);
  const [teamName, setTeamName] = useState("");
  const [created, setCreated] = useState(null);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [query, setQuery] = useState("");
  const [selClub, setSelClub] = useState(null);
  const [code, setCode] = useState("");
  const [joinErr, setJoinErr] = useState("");

  const openLeagues = (container.leagues || []).filter((l) => l.status === "open");
  const today = isoDate(new Date());
  const clubs = container.clubs || [];
  const results = query.trim() ? clubs.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase())) : [];
  const capName = (c) => shortName(c.players.find((p) => p.id === c.captainId)?.name) || "?";

  const leagueLine = (l) => (
    <span className="text-xs text-slate-500">
      {l.registrationDeadline ? <>frist {fmtDate(l.registrationDeadline)}{today > l.registrationDeadline ? " (udløbet)" : ` (${daysUntil(l.registrationDeadline)} dage)`}</> : "ingen frist"}
      {" · "}{l.config.doubleRound ? "dobbeltturnering" : "enkeltturnering"} · {l.teams.length} tilmeldte
    </span>
  );

  // Trin 1: opret dig som spiller
  if (!identityDone) {
    return (
      <Section title="Opret din profil" icon={LogIn}>
        <p className="text-sm text-slate-500 mb-4">{authEmail ? "Du er logget ind — udfyld dit navn, så er du klar. Bagefter kommer du ind på din spillerside, hvor du kan udfylde resten og tilmelde dig et hold." : "Opret dig som spiller med navn, email og en adgangskode. Bagefter kommer du ind på din spillerside, hvor du kan udfylde din profil og tilmelde dig et hold."}</p>
        <div className="grid sm:grid-cols-2 gap-3 max-w-xl">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Fornavn <span className="text-rose-500">*</span></label>
            <input value={firstName} onChange={(e) => { setFirstName(e.target.value); setPwErr(""); }} placeholder="fx Anna"
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Efternavn <span className="text-rose-500">*</span></label>
            <input value={lastName} onChange={(e) => { setLastName(e.target.value); setPwErr(""); }} placeholder="fx Sørensen"
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          </div>
          <div className={authEmail ? "sm:col-span-2" : ""}>
            <label className="text-xs text-slate-500 block mb-1">Din email <span className="text-rose-500">*</span></label>
            <input value={email} readOnly={!!authEmail} onChange={(e) => { if (!authEmail) { setEmail(e.target.value); setPwErr(""); } }} placeholder="dig@email.dk"
              className={`border border-slate-300 rounded-lg px-3 py-2 text-sm w-full ${authEmail ? "opacity-70 cursor-not-allowed" : ""}`} />
            {authEmail && <p className="text-xs text-slate-400 mt-1">Din login-email (kan ikke ændres her).</p>}
          </div>
          {!authEmail && (
            <div>
              <label className="text-xs text-slate-500 block mb-1">Adgangskode <span className="text-rose-500">*</span></label>
              <input type="password" value={pw} onChange={(e) => { setPw(e.target.value); setPwErr(""); }} placeholder="Vælg en adgangskode"
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
            </div>
          )}
          {!authEmail && (
            <div>
              <label className="text-xs text-slate-500 block mb-1">Gentag adgangskode <span className="text-rose-500">*</span></label>
              <input type="password" value={pw2} onChange={(e) => { setPw2(e.target.value); setPwErr(""); }} placeholder="Gentag adgangskoden"
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
            </div>
          )}
        </div>
        {pwErr && <p className="text-sm text-rose-600 mt-2">{pwErr}</p>}
        <button onClick={() => {
            if (!firstName.trim()) { setPwErr("Indtast dit fornavn."); return; }
            if (!lastName.trim()) { setPwErr("Indtast dit efternavn."); return; }
            const em = (authEmail || email).trim();
            if (!em) { setPwErr("Indtast din email."); return; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { setPwErr("Indtast en gyldig email."); return; }
            if (!authEmail) {
              if (!pw) { setPwErr("Vælg en adgangskode."); return; }
              if (pw !== pw2) { setPwErr("Adgangskoderne er ikke ens – prøv igen."); return; }
            }
            setPwErr(""); onSignupPlayer(name, em, authEmail ? "firebase-auth" : pw);
          }} disabled={!firstName.trim() || !lastName.trim() || (!authEmail && (!pw || !pw2))}
          className="mt-4 bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-indigo-800">{authEmail ? "Opret profil" : "Opret spiller"}</button>
      </Section>
    );
  }

  // Trin 3: hold oprettet – vis holdkode + tilmeld til liga
  if (created) {
    return (
      <Section title="Dit hold er oprettet" icon={CheckCircle2}>
        <div className="bg-lime-50 border border-lime-200 rounded-xl p-4">
          <div className="text-sm">Holdet <b>{created.name}</b> er oprettet, og du er kaptajn.</div>
          <div className="mt-2 text-sm text-slate-600">Holdkode:</div>
          <div className="font-mono text-3xl font-bold tracking-[0.3em] text-indigo-900">{created.code}</div>
          <div className="text-xs text-slate-500 mt-1">Del koden med dine holdkammerater, så de kan søge holdet frem og tilslutte sig.</div>
        </div>
        {openLeagues.length > 0 && (
          <div className="mt-5">
            <div className="text-sm font-medium text-slate-700 mb-2">Tilmeld dit hold til en åben liga</div>
            <ul className="space-y-2">
              {openLeagues.map((l) => {
                const past = l.registrationDeadline && today > l.registrationDeadline;
                const done = registeredIds.includes(l.id);
                return (
                  <li key={l.id} className="border border-slate-200 bg-white rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                    <div><div className="text-sm font-medium">{l.name}</div>{leagueLine(l)}</div>
                    {done ? <Pill tone="lime">Tilmeldt</Pill>
                      : <button onClick={() => { onRegister(created.id, l.id); setRegisteredIds((x) => [...x, l.id]); }} disabled={past}
                          className="bg-lime-600 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700">{past ? "Frist udløbet" : "Tilmeld hold"}</button>}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <button onClick={() => onFinishCaptain(created.id)}
          className="mt-5 bg-indigo-700 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-indigo-800">Gå til mit hold</button>
      </Section>
    );
  }

  // Trin 2: opret eller tilslut hold
  return (
    <div className="space-y-6">
      <Section title={`Velkommen, ${name}`} icon={LogIn}>
        <p className="text-sm text-slate-500 mb-4">Vil du oprette et nyt hold (så bliver du kaptajn), eller tilslutte dig et eksisterende hold med holdkoden?</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => { setMode("create"); setJoinErr(""); }}
            className={`text-sm font-medium px-4 py-2 rounded-lg border ${mode === "create" ? "bg-indigo-700 text-white border-indigo-700" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`}>Opret nyt hold</button>
          <button onClick={() => { setMode("join"); }}
            className={`text-sm font-medium px-4 py-2 rounded-lg border ${mode === "join" ? "bg-indigo-700 text-white border-indigo-700" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`}>Tilslut eksisterende hold</button>
        </div>

        {mode === "create" && (
          <div className="mt-4 border-t border-slate-100 pt-4 max-w-md">
            <label className="text-xs text-slate-500 block mb-1">Holdnavn</label>
            <div className="flex flex-wrap gap-2">
              <input value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="fx Smash United"
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-56" />
              <button onClick={() => { const c = onCreateTeam(name, email, teamName.trim(), pw); if (c) setCreated(c); }} disabled={!teamName.trim()}
                className="bg-slate-800 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-900">Opret hold</button>
            </div>
            <p className="text-xs text-slate-400 mt-2">Du får en unik 4-cifret holdkode, som dine holdkammerater bruger til at tilslutte sig.</p>
          </div>
        )}

        {mode === "join" && (
          <div className="mt-4 border-t border-slate-100 pt-4 max-w-lg">
            <label className="text-xs text-slate-500 block mb-1">Søg efter et hold</label>
            <input value={query} onChange={(e) => { setQuery(e.target.value); setSelClub(null); setJoinErr(""); }} placeholder="Skriv holdnavn…"
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
            {query.trim() && (
              <ul className="mt-2 space-y-1">
                {results.length === 0 && <li className="text-sm text-slate-400">Ingen hold matcher søgningen.</li>}
                {results.map((c) => (
                  <li key={c.id}>
                    <button onClick={() => { setSelClub(c); setJoinErr(""); setCode(""); }}
                      className={`w-full text-left rounded-lg px-3 py-2 text-sm border ${selClub?.id === c.id ? "border-indigo-300 bg-indigo-50" : "border-slate-200 hover:bg-slate-50"}`}>
                      <span className="font-medium">{c.name}</span> <span className="text-slate-500 text-xs">· kaptajn {capName(c)} · {c.playerIds.length} spiller(e)</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {selClub && (
              <div className="mt-3">
                <label className="text-xs text-slate-500 block mb-1">Indtast holdkoden (4 cifre) for {selClub.name}</label>
                <div className="flex flex-wrap gap-2 items-center">
                  <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" placeholder="1234"
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-28 font-mono tracking-widest text-center" />
                  <button onClick={() => { const r = onJoinTeam(name, email, selClub.id, code, pw); if (!r.ok) setJoinErr(r.msg); }} disabled={code.length !== 4}
                    className="bg-lime-600 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700">Tilslut hold</button>
                </div>
                {joinErr && <div className="text-rose-600 text-sm mt-2">{joinErr}</div>}
              </div>
            )}
          </div>
        )}
      </Section>

      <Section title="Mulige ligaer at deltage i" icon={Trophy}>
        {openLeagues.length === 0 ? (
          <Empty>Ingen ligaer er åbne for tilmelding lige nu.</Empty>
        ) : (
          <ul className="space-y-2">
            {openLeagues.map((l) => (
              <li key={l.id} className="border border-slate-200 bg-white rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap"><span className="text-sm font-medium">{l.name}</span> <Pill tone={statusMeta(l.status).tone}>{statusMeta(l.status).label} · åben for tilmelding</Pill></div>
                {leagueLine(l)}
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-slate-400 mt-3">Opret eller tilslut dig et hold for at kunne tilmelde det til en liga.</p>
      </Section>
    </div>
  );
}

/* ---------- Tilmelding: åbne ligaer (kaptajn) ---------- */

function RegistrationPanel({ container, club, myPersonId, onRegister }) {
  const [openReg, setOpenReg] = useState(null);
  const [pickClub, setPickClub] = useState("");
  const today = isoDate(new Date());
  // Kun hold hvor brugeren er holdkaptajn – kun kaptajner kan tilmelde
  const myCaptainClubs = (container.clubs || []).filter((c) => {
    const cap = (c.players || []).find((p) => p.id === c.captainId);
    return cap && cap.personId === myPersonId;
  });
  const clubList = myCaptainClubs;
  const myClubIds = clubList.map((c) => c.id);
  // Kun ligaer der er åbne for ALLE hold, eller hvor et af brugerens hold er inviteret
  const open = (container.leagues || []).filter((l) => l.status === "open" && (l.audience !== "selected" || (l.invitedClubs || []).some((id) => myClubIds.includes(id))));
  if (open.length === 0) return null;
  const startReg = (leagueId) => { setOpenReg(leagueId); setPickClub(clubList[0] ? clubList[0].id : ""); };
  const confirmReg = (leagueId) => { if (pickClub) { onRegister(pickClub, leagueId); setOpenReg(null); } };
  return (
    <Section title="Åbne ligaer – tilmelding" icon={Trophy}>
      <p className="text-sm text-slate-500 mb-3">{clubList.length ? "Vælg en liga og tilmeld dit hold inden fristen." : "Kun holdkaptajner kan tilmelde et hold. Opret eller bliv kaptajn for et hold for at deltage."}</p>
      <div className="space-y-3">
        {open.map((l) => {
          const past = l.registrationDeadline && today > l.registrationDeadline;
          const days = l.registrationDeadline ? daysUntil(l.registrationDeadline) : null;
          const regNames = clubList.map((c) => c.id);
          const registeredClub = clubList.find((c) => l.teams.some((t) => t.clubId === c.id));
          const isRegOpen = openReg === l.id;
          return (
            <div key={l.id} className="border border-slate-200 bg-white rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-br from-indigo-700 to-indigo-900 px-4 py-3 text-white">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-lg font-bold leading-tight">{l.name}</div>
                  {l.registrationDeadline && !past && <span className="bg-white/20 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap">Frist om {days} {days === 1 ? "dag" : "dage"}</span>}
                  {past && <span className="bg-rose-500/80 rounded-full px-2.5 py-1 text-xs font-semibold">Frist udløbet</span>}
                </div>
              </div>
              <div className="p-4">
                {l.description && <p className="text-[15px] leading-relaxed text-slate-700 mb-3 whitespace-pre-wrap">{l.description}</p>}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full px-2.5 py-1">{l.config.doubleRound ? "Dobbeltturnering" : "Enkeltturnering"}</span>
                  <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full px-2.5 py-1">{l.config?.teamSize || l.config?.playersPerTeam || 2} spillere pr. holdkamp</span>
                  <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full px-2.5 py-1">{matchesPerTie(l.config)} {matchesPerTie(l.config) === 1 ? "kamp" : "kampe"} pr. holdkamp</span>
                  <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full px-2.5 py-1">{l.teams.length} tilmeldte hold</span>
                  {l.registrationDeadline && <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full px-2.5 py-1">Frist {fmtDate(l.registrationDeadline)}</span>}
                </div>
                {registeredClub ? (
                  <div className="inline-flex items-center gap-1.5 text-sm font-medium text-lime-700 bg-lime-50 border border-lime-200 rounded-lg px-3 py-1.5"><CheckCircle2 size={15} /> {registeredClub.name} er tilmeldt</div>
                ) : !clubList.length ? (
                  <div className="text-sm text-slate-400">Kun holdkaptajner kan tilmelde et hold.</div>
                ) : isRegOpen ? (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Vælg hold der skal tilmeldes</div>
                    <div className="space-y-1">
                      {clubList.map((c) => {
                        const taken = l.teams.some((t) => t.clubId === c.id);
                        return (
                          <label key={c.id} className={`flex items-center gap-2 px-2 py-1.5 rounded-lg ${taken ? "opacity-50" : "hover:bg-white cursor-pointer"}`}>
                            <input type="radio" name={`reg-${l.id}`} disabled={taken} checked={pickClub === c.id} onChange={() => setPickClub(c.id)} />
                            <span className="text-sm text-slate-700 flex-1">{c.name}</span>
                            {taken && <span className="text-xs text-slate-400">allerede tilmeldt</span>}
                          </label>
                        );
                      })}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button onClick={() => confirmReg(l.id)} disabled={!pickClub || past} className="bg-lime-600 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700">Bekræft tilmelding</button>
                      <button onClick={() => setOpenReg(null)} className="text-slate-500 text-sm px-3 py-2 rounded-lg hover:bg-slate-100">Annullér</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => startReg(l.id)} disabled={past} className="bg-lime-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-lime-700">{past ? "Frist udløbet" : "Tilmeld hold"}</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------- Mit hold (kaptajn) ---------- */

function MyTeam({ state, update, updatePerson, teamId, rosterPeople = [], onReusePerson }) {
  const team = state.teams.find((t) => t.id === teamId);
  const players = playersOfTeam(state, teamId);
  const captain = state.players.find((p) => p.id === team.captainId);
  const [name, setName] = useState(team.name);
  const [newPlayer, setNewPlayer] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [reuseId, setReuseId] = useState("");
  const [editing, setEditing] = useState(players.find((p) => p.id !== team.captainId)?.id || null);

  const saveName = () => {
    if (teamNamesLocked(state)) return;
    update((s) => ({ ...s, teams: s.teams.map((t) => t.id === teamId ? { ...t, name: name.trim() || t.name } : t) }));
  };

  // Profil (navn/email) redigeres delt via personId, så den genbruges på tværs af ligaer
  const setPlayerField = (pid, patch) => {
    const person = state.players.find((p) => p.id === pid);
    if (person?.personId && updatePerson) updatePerson(person.personId, patch);
    else update((s) => ({ ...s, players: s.players.map((p) => p.id === pid ? { ...p, ...patch } : p) }));
  };

  const addPlayer = () => {
    const nm = newPlayer.trim(); if (!nm) return;
    const pid = `${teamId}-p${Date.now()}`;
    const email = newEmail.trim() || emailFor(nm);
    update((s) => ({
      ...s,
      players: [...s.players, { id: pid, personId: `pp-${pid}`, name: nm, email, teamId, availability: [], blocked: [], invited: false, token: makeToken() }],
      teams: s.teams.map((t) => t.id === teamId ? { ...t, playerIds: [...t.playerIds, pid] } : t),
    }));
    setNewPlayer(""); setNewEmail(""); setEditing(pid);
  };

  const removePlayer = (pid) => {
    if (team.captainId === pid) return;
    update((s) => ({
      ...s,
      players: s.players.filter((p) => p.id !== pid),
      teams: s.teams.map((t) => t.id === teamId ? { ...t, playerIds: t.playerIds.filter((x) => x !== pid) } : t),
    }));
    if (editing === pid) setEditing(null);
  };

  // Heatmap redigeres også delt via personId
  const toggleSlot = (pid, slotKey) => {
    const person = state.players.find((p) => p.id === pid);
    const cur = person?.availability || [];
    const next = cur.includes(slotKey) ? cur.filter((x) => x !== slotKey) : [...cur, slotKey];
    if (person?.personId && updatePerson) updatePerson(person.personId, { availability: next });
    else update((s) => ({ ...s, players: s.players.map((p) => p.id === pid ? { ...p, availability: next } : p) }));
  };


  // Personer der kan genbruges: fra ANDRE ligaer (ikke allerede i denne liga)
  const leaguePersonIds = new Set(state.players.map((p) => p.personId));
  const reusable = rosterPeople.filter((rp) => !leaguePersonIds.has(rp.personId));

  const missingHeatmap = players.filter((p) => (p.availability || []).length === 0);
  const missingEmail = players.filter((p) => !p.email);

  const editP = players.find((p) => p.id === editing);

  return (
    <div className="space-y-6">
      <Section title="Holdoverblik" icon={Users}
        right={<Pill tone={missingHeatmap.length || missingEmail.length ? "amber" : "lime"}>
          {missingHeatmap.length || missingEmail.length ? "Mangler input" : "Alt udfyldt"}
        </Pill>}>
        <div className="grid sm:grid-cols-3 gap-3 mb-4">
          <div className="bg-slate-50 rounded-xl p-3">
            <div className="text-2xl font-bold">{players.length}</div>
            <div className="text-xs text-slate-500">spillere på holdet</div>
          </div>
          <div className={`rounded-xl p-3 ${missingHeatmap.length ? "bg-amber-50" : "bg-lime-50"}`}>
            <div className="text-2xl font-bold">{missingHeatmap.length}</div>
            <div className="text-xs text-slate-500">mangler at udfylde heatmap</div>
          </div>
          <div className={`rounded-xl p-3 ${missingEmail.length ? "bg-amber-50" : "bg-lime-50"}`}>
            <div className="text-2xl font-bold">{missingEmail.length}</div>
            <div className="text-xs text-slate-500">mangler email</div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" style={{ minWidth: 460 }}>
            <thead className="text-slate-400 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="text-left font-medium py-2">Spiller</th>
                <th className="text-center font-medium py-2">Email</th>
                <th className="text-center font-medium py-2">Heatmap</th>
                <th className="text-center font-medium py-2">Invitation</th>
                <th className="text-right font-medium py-2"></th>
              </tr>
            </thead>
            <tbody>
              {players.map((p) => {
                const hasHeat = (p.availability || []).length > 0;
                return (
                  <tr key={p.id} className="border-b border-slate-100">
                    <td className="py-2 font-medium flex items-center gap-2">
                      {shortName(p.name)}{team.captainId === p.id && <Pill tone="blue">Kaptajn</Pill>}
                    </td>
                    <td className="py-2 text-center">
                      {p.email ? <CheckCircle2 size={15} className="inline text-lime-600" /> : <span className="text-amber-600 text-xs font-medium">Mangler</span>}
                    </td>
                    <td className="py-2 text-center">
                      {hasHeat ? <span className="text-lime-700 text-xs font-medium">{p.availability.length} tider</span> : <span className="text-amber-600 text-xs font-medium">Mangler</span>}
                    </td>
                    <td className="py-2 text-center">
                      {team.captainId === p.id ? <span className="text-slate-300 text-xs">–</span> : (p.invited ? <CheckCircle2 size={15} className="inline text-lime-600" /> : <span className="text-slate-400 text-xs">Ikke sendt</span>)}
                    </td>
                    <td className="py-2 text-right">
                      {hasHeat ? <CheckCircle2 size={14} className="inline text-lime-600" /> : <span className="text-slate-300 text-xs">–</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {(missingHeatmap.length > 0 || missingEmail.length > 0) && (
          <p className="text-xs text-slate-500 mt-3">
            {missingHeatmap.length > 0 && <>Mangler heatmap: <b>{missingHeatmap.map((p) => p.name).join(", ")}</b>. </>}
            {missingEmail.length > 0 && <>Mangler email: <b>{missingEmail.map((p) => p.name).join(", ")}</b>.</>}
          </p>
        )}
      </Section>

      <Section title="Holdoplysninger" icon={Users}>
        {teamNamesLocked(state) ? (
          <div>
            <div className="text-xs text-slate-500 mb-1">Holdnavn</div>
            <div className="flex items-center gap-2">
              <div className="border border-slate-200 bg-slate-50 rounded-lg px-3 py-2 text-sm w-64 text-slate-700">{team.name}</div>
              <Pill tone="slate">Låst</Pill>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
              <AlertTriangle size={12} /> Holdnavnet kan ikke ændres – {teamNameLockReason(state)}.
            </p>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="text-xs text-slate-500 block mb-1">Holdnavn</label>
                <input value={name} onChange={(e) => setName(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-64" />
              </div>
              <button onClick={saveName} className="bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-800">Gem navn</button>
            </div>
            {state.registrationDeadline && (
              <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                <Clock size={12} /> Holdnavne kan ændres til og med {fmtDate(state.registrationDeadline)} (tilmeldingsfristen).
              </p>
            )}
          </div>
        )}

        <div className="mt-5">
          <label className="text-xs text-slate-500 block mb-1">Din email (kaptajn)</label>
          <input value={captain?.email || ""} onChange={(e) => setPlayerField(team.captainId, { email: e.target.value })}
            placeholder="kaptajn@email.dk" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-72" />
        </div>

        {team.code && (
          <div className="mt-5 bg-indigo-50 border border-indigo-200 rounded-xl p-3 inline-block">
            <div className="text-xs text-slate-500">Holdkode – del med dine holdkammerater</div>
            <div className="font-mono text-2xl font-bold tracking-[0.3em] text-indigo-900">{team.code}</div>
          </div>
        )}

        <div className="mt-6">
          <div className="text-xs text-slate-500 mb-2">Spillere & invitationer</div>
          <ul className="space-y-2">
            {players.map((p) => (
              <li key={p.id} className="bg-slate-50 rounded-lg px-3 py-2.5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="text-sm font-medium flex items-center gap-2">
                      {shortName(p.name)} {team.captainId === p.id && <Pill tone="blue">Kaptajn</Pill>}
                    </div>
                    <div className="text-xs text-slate-500 truncate">{p.email || "ingen email"} · {p.availability.length} tider markeret</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {team.captainId !== p.id && (
                      <button onClick={() => removePlayer(p.id)} className="text-rose-500 hover:text-rose-700"><X size={15} /></button>
                    )}
                  </div>
                </div>
                {team.captainId !== p.id && (
                  <div className="mt-2"><InviteControl person={p} kind="player" update={update} /></div>
                )}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 mt-3">
            <input value={newPlayer} onChange={(e) => setNewPlayer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addPlayer()}
              placeholder="Spillerens navn" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-44" />
            <input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} type="email"
              onKeyDown={(e) => e.key === "Enter" && addPlayer()}
              placeholder="Spillerens email" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-56" />
            <button onClick={addPlayer} className="bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-800 flex items-center gap-1"><Plus size={14} /> Inviter spiller</button>
          </div>
          <p className="text-xs text-slate-400 mt-2">Angiv spillerens email — det er den, de logger ind med, og så lander de direkte på holdet og kan udfylde deres egen profil. Spillerens egne profilindstillinger redigeres kun af spilleren selv.</p>

          {reusable.length > 0 && onReusePerson && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="text-xs text-slate-500 mb-1">Tilføj en eksisterende person som spiller (fx en kaptajn eller spiller fra et andet hold)</div>
              <div className="flex flex-wrap gap-2 items-center">
                <select value={reuseId} onChange={(e) => setReuseId(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-64">
                  <option value="">Vælg person…</option>
                  {reusable.map((rp) => (
                    <option key={rp.personId} value={rp.personId}>
                      {rp.name}{rp.email ? ` · ${rp.email}` : ""} ({(rp.availability || []).length} tider)
                    </option>
                  ))}
                </select>
                <button onClick={() => { if (reuseId) { onReusePerson(reuseId, teamId); setReuseId(""); } }}
                  disabled={!reuseId}
                  className="bg-slate-800 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-900">Tilføj til holdet</button>
              </div>
              <p className="text-xs text-slate-400 mt-1">Personen tilføjes som almindelig spiller (bliver ikke kaptajn her). Profil og heatmap deles på tværs af hold, klubber og ligaer – man udfylder kun én gang.</p>
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}

/* ---------- Invitationsknap (simuleret mail/link) ---------- */

function InviteControl({ person, kind, update }) {
  const [copied, setCopied] = useState(false);
  const send = () => {
    const t = person.token || makeToken();
    update((s) => ({ ...s, players: s.players.map((p) => p.id === person.id ? { ...p, invited: true, token: t } : p) }));
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(inviteLink(kind, person.token)); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch (e) { /* clipboard ikke tilgængelig */ }
  };
  return (
    <div className="flex items-center gap-2 flex-wrap text-xs">
      {person.invited ? (
        <>
          <span className="inline-flex items-center gap-1 text-lime-700"><CheckCircle2 size={12} /> Inviteret{person.email ? ` · ${person.email}` : ""}</span>
          <input readOnly value={inviteLink(kind, person.token)} onFocus={(e) => e.target.select()}
            className="border border-slate-200 rounded px-2 py-1 text-slate-500 w-52" />
          <button onClick={copy} className="text-indigo-700 font-medium hover:underline">{copied ? "Kopieret!" : "Kopiér link"}</button>
        </>
      ) : (
        <>
          <button onClick={send} disabled={!person.email}
            className="bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-2.5 py-1 rounded-lg hover:bg-indigo-800">Send invitation</button>
          {!person.email
            ? <span className="text-amber-600">Tilføj en email først</span>
            : <span className="text-slate-400">(demo: der sendes ingen rigtig mail)</span>}
        </>
      )}
    </div>
  );
}

/* ---------- Mine hold (oversigt + kaptajn-administration) ---------- */

/* ---------- Holdtilmelding (søg + kode + invitationer) ---------- */

// Tilmelding: hub med underfaner (Holdtilmelding / Ligatilmelding)
function RegistrationHub({ tabs }) {
  const [sub, setSub] = useState(tabs[0].id);
  const active = tabs.find((t) => t.id === sub) || tabs[0];
  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setSub(t.id)}
            className={`px-4 py-2 text-sm font-medium ${sub === t.id ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>{t.label}</button>
        ))}
      </div>
      {active.render()}
    </div>
  );
}

// Ligatilmelding: åbne ligaer man kan tilmelde et hold til
function LeagueRegistration({ openLeagues, myClubs, onGoRegister }) {
  const openRegs = (openLeagues || []).map((l) => ({ league: l, clubs: (myClubs || []).filter((c) => !l.teams.some((t) => t.clubId === c.id)) }));
  return (
    <Section title="Ligaer åbne for tilmelding" icon={CalendarClock} right={<Pill tone={openRegs.length ? "lime" : "slate"}>{openRegs.length}</Pill>}>
      <div className="text-sm text-slate-600 mb-3 bg-white border border-lime-200 rounded-xl p-3">
        <div className="font-medium text-slate-800 mb-1">Sådan deltager du</div>
        Tilmeld et <b>eksisterende hold via din holdkaptajn</b> — eller bliv <b>holdkaptajn for dit eget hold</b> ved at oprette et hold under “Hold → Opret hold” og tilmelde det til en liga.
      </div>
      {openRegs.length === 0 ? <Empty>Ingen ligaer er åbne for tilmelding lige nu.</Empty> : (
        <ul className="space-y-2">
          {openRegs.map(({ league, clubs }) => (
            <li key={league.id} className="border border-lime-200 bg-lime-50 rounded-xl px-3 py-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-sm font-medium text-slate-800">{league.name}{league.registrationDeadline ? <span className="text-slate-400 font-normal"> · frist {fmtDate(league.registrationDeadline)}</span> : ""}</div>
                <Pill tone="lime">Åben for tilmelding</Pill>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Kræver <b>{league.config?.teamSize || league.config?.playersPerTeam || 2} spillere</b> pr. holdkamp{league.config?.matchesPerTie ? <> · {league.config.matchesPerTie} {league.config.matchesPerTie === 1 ? "kamp" : "kampe"} pr. holdkamp</> : ""}.</div>
              <div className="mt-2 space-y-1.5">
                {clubs.length === 0 ? (
                  <div className="text-xs text-slate-500">Du har intet hold, der kan tilmeldes her endnu. Opret et hold under “Hold → Opret hold” for at deltage som holdkaptajn.</div>
                ) : clubs.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-sm text-slate-600">{c.name}</div>
                    {c.isCaptain
                      ? <button onClick={() => onGoRegister && onGoRegister()} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700 flex items-center gap-1">Gå til tilmelding <ChevronRight size={14} /></button>
                      : <span className="text-xs text-slate-400">Din holdkaptajn kan tilmelde holdet</span>}
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function JoinTeam({ container, myPersonId, myInvites, myRequests, onJoinByCode, onCreateTeam, onAccept, onDecline, onCancelRequest }) {
  const [query, setQuery] = useState("");
  const [selClub, setSelClub] = useState(null);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [newTeam, setNewTeam] = useState("");
  const [createErr, setCreateErr] = useState("");
  const clubs = container.clubs || [];
  const allTeams = [
    ...clubs.map((c) => ({ id: c.id, name: c.name, code: c.code, kind: "club", count: c.players.length, mine: c.players.some((p) => p.personId === myPersonId) })),
  ];
  (container.leagues || []).forEach((lg) => lg.teams.forEach((t) => {
    if (t.clubId) return; // klub-baserede liga-hold vises via klubben
    const players = lg.players.filter((p) => t.playerIds.includes(p.id));
    allTeams.push({ id: t.id, name: t.name, code: t.code, kind: "league", leagueId: lg.id, leagueName: lg.name, count: players.length, mine: players.some((p) => p.personId === myPersonId) });
  }));
  const ql = query.trim().toLowerCase();
  const results = ql ? allTeams.filter((t) => t.name.toLowerCase().includes(ql)) : [];

  const join = () => {
    if (!selClub) return;
    const r = onJoinByCode(selClub, code);
    if (!r.ok) { setErr(r.msg); setOkMsg(""); }
    else { setErr(""); setOkMsg(`Din anmodning til ${r.teamName} er sendt. Du er tilmeldt, når holdets kaptajn har accepteret.`); setSelClub(null); setCode(""); setQuery(""); }
  };

  return (
    <div className="space-y-6">
      {myInvites.length > 0 && (
        <Section title="Holdinvitationer" icon={Bell} right={<Pill tone="amber">{myInvites.length}</Pill>}>
          <p className="text-sm text-slate-500 mb-3">Du er blevet inviteret til følgende hold. Accepter for at blive tilmeldt.</p>
          <ul className="space-y-2">
            {myInvites.map((inv) => (
              <li key={inv.id} className="border border-slate-200 bg-white rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-sm">Invitation til <b>{inv.clubName}</b></div>
                <div className="flex gap-2">
                  <button onClick={() => onAccept(inv.id)} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Acceptér</button>
                  <button onClick={() => onDecline(inv.id)} className="border border-rose-300 text-rose-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50">Afvis</button>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {myRequests && myRequests.length > 0 && (
        <Section title="Afventer accept" icon={Clock} right={<Pill tone="amber">{myRequests.length}</Pill>}>
          <p className="text-sm text-slate-500 mb-3">Du har sendt tilmeldingsanmodninger til følgende hold. Du bliver tilmeldt, når holdets kaptajn accepterer.</p>
          <ul className="space-y-2">
            {myRequests.map((r) => (
              <li key={r.id} className="border border-slate-200 bg-white rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-sm">Anmodning til <b>{r.teamName}</b> · <span className="text-amber-700">afventer kaptajnens accept</span></div>
                <button onClick={() => onCancelRequest(r.id)} className="border border-slate-300 text-slate-600 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-slate-50">Fortryd</button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Tilmeld dig et eksisterende hold" icon={LogIn}>
        <p className="text-sm text-slate-500 mb-4">Skriv hele eller en del af holdnavnet for at fremsøge aktive hold. Vælg holdet og tilmeld dig med holdets 4-cifrede kode, som du får af holdkaptajnen.</p>
        {okMsg && <div className="bg-lime-50 border border-lime-200 text-lime-800 text-sm rounded-lg p-3 mb-3">{okMsg}</div>}
        <input value={query} onChange={(e) => { setQuery(e.target.value); setSelClub(null); setErr(""); }} placeholder="Skriv holdnavn…"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full sm:w-80" />
        {query.trim() && (
          <ul className="mt-3 space-y-2">
            {results.length === 0 ? <Empty>Ingen hold matcher “{query}”.</Empty> : results.map((c) => {
              const mine = c.mine;
              return (
                <li key={c.kind + ":" + c.id} className={`border rounded-xl px-3 py-2.5 ${selClub?.id === c.id ? "border-indigo-300 bg-indigo-50" : "border-slate-200"}`}>
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="text-sm font-medium">{c.name} <span className="text-xs text-slate-400">· {c.count} spiller(e){c.kind === "league" ? ` · ${c.leagueName}` : ""}</span></div>
                    {mine ? <Pill tone="lime">Allerede tilmeldt</Pill>
                      : <button onClick={() => { setSelClub(c); setErr(""); }} className="text-indigo-700 text-sm font-medium hover:underline">Vælg</button>}
                  </div>
                  {selClub?.id === c.id && (
                    <div className="mt-3 flex flex-wrap items-end gap-2">
                      <div>
                        <label className="text-xs text-slate-500 block mb-1">Holdkode (4 cifre)</label>
                        <input value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 4)); setErr(""); }}
                          placeholder="1234" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-28 font-mono tracking-widest" />
                      </div>
                      <button onClick={join} disabled={code.length !== 4}
                        className="bg-lime-600 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700">Tilmeld dig holdet</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {err && <p className="text-sm text-rose-600 mt-2">{err}</p>}
      </Section>

      {onCreateTeam && (
        <Section title="Opret dit eget hold" icon={Users}>
          <p className="text-sm text-slate-500 mb-3">Har du ikke et hold at tilslutte dig? Opret dit eget – du bliver kaptajn og får en holdkode, du kan dele med dine holdkammerater.</p>
          <div className="flex flex-wrap items-end gap-2">
            <div>
              <label className="text-xs text-slate-500 block mb-1">Holdnavn</label>
              <input value={newTeam} onChange={(e) => { setNewTeam(e.target.value); setCreateErr(""); }} placeholder="fx Rackethuset"
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-64" />
            </div>
            <button onClick={() => { const r = onCreateTeam(newTeam.trim()); if (r && !r.ok) setCreateErr(r.msg); }} disabled={!newTeam.trim()}
              className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Opret hold</button>
          </div>
          {createErr && <p className="text-sm text-rose-600 mt-2">{createErr}</p>}
        </Section>
      )}
    </div>
  );
}

function MyTeams({ container, myPersonId, myInvites, onAcceptInvite, onDeclineInvite, onMutate, updatePerson, onDeleteTeam, onInvite, onAcceptRequest, onDeclineRequest, onOfferCaptain, onCreateTeam, onJoinByCode, leagueActions, onPlanMatch }) {
  const memberships = [];
  (container.clubs || []).forEach((c) => {
    if (c.players.some((p) => p.personId === myPersonId)) {
      const isCaptain = c.players.find((p) => p.id === c.captainId)?.personId === myPersonId;
      const viceIds = c.viceCaptainIds || (c.viceCaptainId ? [c.viceCaptainId] : []);
      const isVice = viceIds.some((vid) => c.players.find((p) => p.id === vid)?.personId === myPersonId);
      const leagueObjs = (container.leagues || []).filter((l) => l.teams.some((t) => t.clubId === c.id));
      const leagues = leagueObjs.map((l) => l.name);
      const lockedDelete = (container.leagues || []).some((l) => (l.status === "open" || l.status === "started") && l.teams.some((t) => t.clubId === c.id));
      const todayIso = isoDate(new Date());
      const lockingLeague = leagueObjs.find((l) => {
        if (l.status === "finished" || l.status === "archived") return false;
        if (l.status === "started") return true;
        return !!(l.registrationDeadline && l.registrationDeadline < todayIso);
      });
      const nameLocked = !!lockingLeague;
      const nameLockReason = lockingLeague ? `holdet er tilmeldt “${lockingLeague.name}”, hvor tilmeldingsfristen er overskredet` : "";
      memberships.push({ key: "club:" + c.id, kind: "club", id: c.id, name: c.name, code: c.code, image: c.image || null, players: c.players, captainId: c.captainId, viceCaptainId: c.viceCaptainId || null, viceCaptainIds: viceIds, isCaptain, isVice, leagues, leagueObjs, lockedDelete, nameLocked, nameLockReason });
    }
  });
  (container.leagues || []).forEach((lg) => {
    lg.teams.forEach((t) => {
      if (t.clubId) return; // klub-baserede hold vises ovenfor
      const players = lg.players.filter((p) => t.playerIds.includes(p.id));
      if (players.some((p) => p.personId === myPersonId)) {
        const isCaptain = players.find((p) => p.id === t.captainId)?.personId === myPersonId;
        const viceIds = t.viceCaptainIds || (t.viceCaptainId ? [t.viceCaptainId] : []);
        const isVice = viceIds.some((vid) => players.find((p) => p.id === vid)?.personId === myPersonId);
        const lockedDelete = lg.status === "open" || lg.status === "started";
        memberships.push({ key: "lt:" + lg.id + ":" + t.id, kind: "leagueTeam", id: t.id, leagueId: lg.id, leagueName: lg.name, league: lg, leagueObjs: [lg], name: t.name, players, captainId: t.captainId, viceCaptainId: t.viceCaptainId || null, viceCaptainIds: viceIds, isCaptain, isVice, lockedDelete });
      }
    });
  });

  return <MyTeamsView memberships={memberships} container={container} myPersonId={myPersonId} myInvites={myInvites} onAcceptInvite={onAcceptInvite} onDeclineInvite={onDeclineInvite} onMutate={onMutate} updatePerson={updatePerson} onDeleteTeam={onDeleteTeam} onInvite={onInvite} onAcceptRequest={onAcceptRequest} onDeclineRequest={onDeclineRequest} onOfferCaptain={onOfferCaptain} onCreateTeam={onCreateTeam} onJoinByCode={onJoinByCode} leagueActions={leagueActions} onPlanMatch={onPlanMatch} />;
}

function MyTeamsView({ memberships, container, myPersonId, myInvites, onAcceptInvite, onDeclineInvite, onMutate, updatePerson, onDeleteTeam, onInvite, onAcceptRequest, onDeclineRequest, onOfferCaptain, onCreateTeam, onJoinByCode, leagueActions, onPlanMatch }) {
  const [teamSel, setTeamSel] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [createErr, setCreateErr] = useState("");
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinMsg, setJoinMsg] = useState(null);

  const scoped = memberships;
  const activeNow = (m) => m.leagueObjs.some((l) => l.status === "started");
  const inLeague = (m) => m.leagueObjs.some((l) => l.status === "open" || l.status === "started");
  const byName = (a, b) => a.name.localeCompare(b.name, "da");
  const teamGroups = [
    { label: "Liga aktuel", items: scoped.filter(inLeague).sort(byName) },
    { label: "Ikke tilmeldt liga", items: scoped.filter((m) => !inLeague(m)).sort(byName) },
  ];

  const openMember = memberships.find((m) => m.key === teamSel);
  if (openMember) {
    return <TeamCard m={openMember} container={container} myPersonId={myPersonId} onBack={() => setTeamSel("")} onMutate={onMutate} updatePerson={updatePerson} onDeleteTeam={(k, id, lid) => { onDeleteTeam(k, id, lid); setTeamSel(""); }} onInvite={onInvite} requests={(container.joinRequests || []).filter((r) => r.teamId === openMember.id)} onAcceptRequest={onAcceptRequest} onDeclineRequest={onDeclineRequest} onOfferCaptain={onOfferCaptain} leagueActions={leagueActions} onPlanMatch={onPlanMatch} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <Shirt size={22} className="text-indigo-700" />
        <h1 className="text-xl font-bold text-indigo-900">Holdoverblik</h1>
      </div>
      {(myInvites || []).length > 0 && (
        <Section title="Holdinvitationer" icon={Bell} right={<Pill tone="amber">{myInvites.length}</Pill>}>
          <p className="text-sm text-slate-500 mb-3">Du er inviteret til at deltage på følgende hold.</p>
          <ul className="space-y-2">
            {myInvites.map((inv) => (
              <li key={inv.id} className="border border-amber-200 bg-amber-50 rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-sm">Invitation til <b>{inv.clubName}</b></div>
                <div className="flex gap-2">
                  <button onClick={() => onAcceptInvite(inv.id)} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Acceptér</button>
                  <button onClick={() => onDeclineInvite(inv.id)} className="border border-rose-300 text-rose-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50">Afvis</button>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {scoped.length === 0 ? <Empty>Du er ikke tilknyttet nogen hold endnu.</Empty> : (
        <ul className="space-y-2">
          {[...scoped].sort((a, b) => a.name.localeCompare(b.name, "da")).map((m) => (
            <li key={m.key}>
              <button onClick={() => setTeamSel(m.key)} className="w-full text-left border border-slate-200 rounded-xl px-3 py-2.5 flex items-center gap-3 hover:bg-slate-50">
                {m.image ? <img src={m.image} alt="" className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0" /> : <div className="w-11 h-11 rounded-lg bg-slate-100 border border-slate-200 grid place-items-center shrink-0"><Shirt size={18} className="text-slate-400" /></div>}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-slate-800 truncate">{m.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{m.isCaptain ? "Kaptajn" : m.isVice ? "Vicekaptajn" : "Spiller"}</div>
                </div>
                <ChevronRight size={16} className="text-slate-400 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="border border-slate-200 bg-white rounded-xl p-4">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Tilmeld dig et hold</div>
        <p className="text-sm text-slate-500 mb-2">Har du en 4-cifret holdkode, kan du anmode om at blive medlem. Kaptajnen skal godkende din anmodning.</p>
        <div className="flex gap-2">
          <input value={joinCode} onChange={(e) => { setJoinCode(e.target.value.replace(/\D/g, "").slice(0, 4)); setJoinMsg(null); }} placeholder="Holdkode (4 cifre)" inputMode="numeric" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-40" />
          <button onClick={() => { const r = onJoinByCode(joinCode); setJoinMsg(r); if (r && r.ok) setJoinCode(""); }} disabled={joinCode.length !== 4} className="bg-lime-600 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700 flex items-center gap-1"><LogIn size={14} /> Tilmeld</button>
        </div>
        {joinMsg && <p className={`text-xs mt-2 ${joinMsg.ok ? "text-lime-700" : "text-rose-600"}`}>{joinMsg.ok ? "Anmodning sendt – kaptajnen skal godkende den." : joinMsg.msg}</p>}
      </div>
    </div>
  );
}

function TeamCard({ m, container, myPersonId, onBack, onMutate, updatePerson, onDeleteTeam, onInvite, requests, onAcceptRequest, onDeclineRequest, onOfferCaptain, leagueActions, onPlanMatch }) {
  const isClub = m.kind === "club";
  const lockedName = isClub ? !!m.nameLocked : teamNamesLocked(m.league);
  const [name, setName] = useState(m.name);
  const [np, setNp] = useState({ name: "", email: "" });
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSent, setInviteSent] = useState("");
  const [setupOpen, setSetupOpen] = useState(false);
  const [playerMenu, setPlayerMenu] = useState(null);
  const [transferFor, setTransferFor] = useState(null);
  const [transferPw, setTransferPw] = useState("");
  const [transferErr, setTransferErr] = useState("");
  const [tab, setTab] = useState("kampe");
  const [postText, setPostText] = useState("");
  const [postTitle, setPostTitle] = useState("");
  const [postImage, setPostImage] = useState(null);
  const [postAllowComments, setPostAllowComments] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editText, setEditText] = useState("");
  const [editImage, setEditImage] = useState(null);
  const [editAllowComments, setEditAllowComments] = useState(true);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [readOpen, setReadOpen] = useState(null);
  const [postMenu, setPostMenu] = useState(null);
  const [confirmDelPost, setConfirmDelPost] = useState(null);
  const [confirmDelComment, setConfirmDelComment] = useState(null);
  const [detailMatch, setDetailMatch] = useState(null);
  const [matchFilter, setMatchFilter] = useState("upcoming");
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteCode, setDeleteCode] = useState("");
  const [deleteErr, setDeleteErr] = useState("");
  const [editPlayer, setEditPlayer] = useState(null);
  const [addEmail, setAddEmail] = useState("");
  const [addMsg, setAddMsg] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(null);

  const [nameErr, setNameErr] = useState("");
  const rename = () => {
    const v = name.trim(); if (!v) { setNameErr("Giv holdet et navn."); return; }
    const taken = (container?.clubs || []).some((c) => c.id !== m.id && (c.name || "").toLowerCase() === v.toLowerCase())
      || (container?.leagues || []).some((lg) => lg.teams.some((t) => !t.clubId && t.id !== m.id && (t.name || "").toLowerCase() === v.toLowerCase()));
    if (taken) { setNameErr("Der findes allerede et hold med det navn. Vælg et andet."); return; }
    setNameErr("");
    if (isClub) onMutate((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === m.id ? { ...c, name: v } : c) }));
    else onMutate((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id === m.leagueId ? { ...lg, teams: lg.teams.map((t) => t.id === m.id ? { ...t, name: v } : t) } : lg) }));
  };
  const addPlayer = () => {
    const nm = np.name.trim(); if (!nm) return;
    const email = np.email.trim() || emailFor(nm);
    const pid = `${m.id}-p${Date.now()}`;
    const player = { id: pid, personId: `pp-${pid}`, name: nm, email, teamId: m.id, availability: [], blocked: [], invited: false, token: makeToken() };
    if (isClub) onMutate((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === m.id ? { ...c, players: [...c.players, player], playerIds: [...c.playerIds, pid] } : c) }));
    else onMutate((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id === m.leagueId ? { ...lg, players: [...lg.players, player], teams: lg.teams.map((t) => t.id === m.id ? { ...t, playerIds: [...t.playerIds, pid] } : t) } : lg) }));
    setNp({ name: "", email: "" });
  };
  const removePlayer = (pid) => {
    if (pid === m.captainId) return;
    if (isClub) onMutate((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === m.id ? { ...c, players: c.players.filter((p) => p.id !== pid), playerIds: c.playerIds.filter((x) => x !== pid) } : c) }));
    else onMutate((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id === m.leagueId ? { ...lg, players: lg.players.filter((p) => p.id !== pid), teams: lg.teams.map((t) => t.id === m.id ? { ...t, playerIds: t.playerIds.filter((x) => x !== pid) } : t) } : lg) }));
  };
  const inviteUpdate = (mut) => {
    if (isClub) onMutate((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === m.id ? { ...c, players: mut({ players: c.players }).players } : c) }));
    else onMutate((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id === m.leagueId ? { ...lg, players: mut({ players: lg.players }).players } : lg) }));
  };
  const patchTeam = (fields) => {
    if (isClub) onMutate((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === m.id ? { ...c, ...fields } : c) }));
    else onMutate((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id === m.leagueId ? { ...lg, teams: lg.teams.map((t) => t.id === m.id ? { ...t, ...fields } : t) } : lg) }));
  };
  const setCaptain = (pid) => { if (pid && pid !== m.captainId) patchTeam({ captainId: pid, viceCaptainId: m.viceCaptainId === pid ? null : m.viceCaptainId }); };
  const viceIds = m.viceCaptainIds || (m.viceCaptainId ? [m.viceCaptainId] : []);
  const toggleVice = (pid) => { const next = viceIds.includes(pid) ? viceIds.filter((x) => x !== pid) : [...viceIds, pid]; patchTeam({ viceCaptainIds: next, viceCaptainId: next[0] || null }); };
  const setVice = (pid) => patchTeam({ viceCaptainIds: pid ? [pid] : [], viceCaptainId: pid || null });
  const nm = (id) => m.players.find((p) => p.id === id)?.name || "?";
  const myPlayerId = m.players.find((p) => p.personId === myPersonId)?.id || null;
  const leaveTeam = () => {
    const pid = myPersonId;
    if (isClub) {
      onMutate((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) => {
          if (c.id !== m.id) return c;
          const removed = c.players.filter((p) => p.personId === pid).map((p) => p.id);
          return { ...c, players: c.players.filter((p) => p.personId !== pid), playerIds: c.playerIds.filter((id) => !removed.includes(id)), viceCaptainIds: (c.viceCaptainIds || []).filter((id) => !removed.includes(id)) };
        }),
        leagues: prev.leagues.map((lg) => {
          const removed = lg.players.filter((p) => p.personId === pid && lg.teams.some((t) => t.clubId === m.id && t.playerIds.includes(p.id))).map((p) => p.id);
          if (removed.length === 0) return lg;
          return { ...lg, players: lg.players.filter((p) => !removed.includes(p.id)), teams: lg.teams.map((t) => t.clubId === m.id ? { ...t, playerIds: t.playerIds.filter((id) => !removed.includes(id)), viceCaptainIds: (t.viceCaptainIds || []).filter((id) => !removed.includes(id)) } : t) };
        }),
      }));
    } else {
      onMutate((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id !== m.leagueId ? lg : {
        ...lg,
        players: lg.players.filter((p) => !(p.personId === pid && lg.teams.find((t) => t.id === m.id)?.playerIds.includes(p.id))),
        teams: lg.teams.map((t) => t.id === m.id ? { ...t, playerIds: t.playerIds.filter((id) => lg.players.find((p) => p.id === id)?.personId !== pid), viceCaptainIds: (t.viceCaptainIds || []).filter((id) => lg.players.find((p) => p.id === id)?.personId !== pid) } : t),
      })}));
    }
    onBack && onBack();
  };

  const meName = m.players.find((p) => p.personId === myPersonId)?.name || "Spiller";
  const club = isClub ? (container?.clubs || []).find((c) => c.id === m.id) : null;
  const posts = (club?.posts) || (m.league?.teams.find((t) => t.id === m.id)?.posts) || [];
  const visiblePosts = posts.filter((p) => !p.visibleTo || p.personId === myPersonId || (p.visibleTo || []).includes(myPersonId));
  const nameOf = (pid) => { for (const c of (container?.clubs || [])) { const f = c.players.find((p) => p.personId === pid); if (f) return f.name; } for (const lg of (container?.leagues || [])) { const f = lg.players.find((p) => p.personId === pid); if (f) return f.name; } const sp = (container?.players || []).find((p) => p.personId === pid); return sp?.name || "Spiller"; };
  const mutatePosts = (fn) => {
    if (isClub) onMutate((prev) => ({ ...prev, clubs: prev.clubs.map((c) => c.id === m.id ? { ...c, posts: fn(c.posts || []) } : c) }));
    else onMutate((prev) => ({ ...prev, leagues: prev.leagues.map((lg) => lg.id === m.leagueId ? { ...lg, teams: lg.teams.map((t) => t.id === m.id ? { ...t, posts: fn(t.posts || []) } : t) } : lg) }));
  };
  const addPostFull = (title, text, image, allowComments) => {
    const post = { id: "post-" + Date.now(), author: meName, personId: myPersonId, title: (title || "").trim(), text: (text || "").trim(), image: image || null, allowComments: allowComments !== false, at: Date.now(), comments: [], reactions: {}, readBy: [myPersonId] };
    mutatePosts((posts) => [post, ...posts]);
  };
  const deletePost = (id) => mutatePosts((posts) => posts.filter((x) => x.id !== id));
  const editPost = (id, patch) => mutatePosts((posts) => posts.map((p) => p.id === id ? { ...p, ...patch } : p));
  const addComment = (id, text) => { const t = (text || "").trim(); if (!t) return; mutatePosts((posts) => posts.map((p) => p.id === id ? { ...p, comments: [...(p.comments || []), { id: "cm-" + Date.now(), author: meName, personId: myPersonId, text: t, at: Date.now() }] } : p)); };
  const deleteComment = (id, cid) => mutatePosts((posts) => posts.map((p) => p.id === id ? { ...p, comments: (p.comments || []).filter((c) => c.id !== cid) } : p));
  const toggleReaction = (id, emoji) => mutatePosts((posts) => posts.map((p) => { if (p.id !== id) return p; const r = { ...(p.reactions || {}) }; const arr = r[emoji] || []; r[emoji] = arr.includes(myPersonId) ? arr.filter((x) => x !== myPersonId) : [...arr, myPersonId]; if (r[emoji].length === 0) delete r[emoji]; return { ...p, reactions: r }; }));
  const REACTIONS = ["👍", "❤️", "🎾", "🔥", "😂", "👏"];
  // Marker indlæg som læst
  const unreadIds = visiblePosts.filter((p) => !(p.readBy || []).includes(myPersonId)).map((p) => p.id);
  useEffect(() => {
    if (tab === "indlaeg" && myPersonId && unreadIds.length) {
      mutatePosts((posts) => posts.map((p) => (p.readBy || []).includes(myPersonId) ? p : { ...p, readBy: [...(p.readBy || []), myPersonId] }));
    }
  }, [tab, unreadIds.join(",")]);

  const todayIso = isoDate(new Date());
  const teamMatches = [];
  (isClub ? (m.leagueObjs || []) : (m.league ? [m.league] : [])).forEach((lg) => {
    const t = isClub ? lg.teams.find((x) => x.clubId === m.id) : lg.teams.find((x) => x.id === m.id);
    if (!t) return;
    const lgDone = lg.status === "finished" || lg.status === "archived";
    lg.matches.forEach((mt) => {
      if (mt.home !== t.id && mt.away !== t.id) return;
      if (mt.status === "bye") return;
      const opp = teamName(lg, mt.home === t.id ? mt.away : mt.home);
      const home = mt.home === t.id;
      teamMatches.push({ id: mt.id, lg: lg.name, lgId: lg.id, date: mt.date, block: mt.block, opp, home, played: mt.status === "played", result: mt.result, upcoming: mt.status !== "played" && !lgDone && (!mt.date || mt.date >= todayIso), status: mt.status, deadline: (lg.roundDeadlines || {})[mt.round] || null });
    });
  });
  teamMatches.sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
  const scoreLine = (mt) => ((mt.result && mt.result.sets) || []).map(([hg, ag]) => mt.home ? `${hg}-${ag}` : `${ag}-${hg}`).join(", ");

  // Alle personer i systemet (til at slå email op ved tilføjelse)
  const personMap = {};
  const addP = (p) => { if (p.personId && !personMap[p.personId]) personMap[p.personId] = { personId: p.personId, name: p.name, email: p.email }; };
  (container?.clubs || []).forEach((c) => c.players.forEach(addP));
  (container?.leagues || []).forEach((lg) => lg.players.forEach(addP));
  (container?.players || []).forEach(addP);
  const pendingEmails = new Set((container?.invitations || []).filter((iv) => iv.clubId === m.id).map((iv) => (iv.email || "").toLowerCase()));
  const addByEmail = () => {
    const raw = addEmail.trim();
    const em = raw.toLowerCase();
    if (!em || !em.includes("@") || !em.includes(".")) { setAddMsg("Indtast en gyldig email."); return; }
    if (m.players.some((p) => (p.email || "").toLowerCase() === em)) { setAddMsg("Spilleren er allerede på holdet."); return; }
    if (pendingEmails.has(em)) { setAddMsg("Spilleren er allerede inviteret – afventer accept."); return; }
    const existing = Object.values(personMap).find((pp) => (pp.email || "").toLowerCase() === em);
    onInvite(m.id, existing?.name || "", raw);
    setAddEmail("");
    if (existing) setAddMsg(`Invitationen er sendt til ${existing.name} i TimmLiga. Spilleren skal acceptere, før vedkommende er medlem.`);
    else setAddMsg(`Der er sendt en email-invitation til ${raw}. Spilleren opretter sig først og accepterer derefter invitationen.`);
  };
  const upcomingMatches = teamMatches.filter((mt) => mt.upcoming && mt.date);
  const unscheduledMatches = teamMatches.filter((mt) => mt.upcoming && !mt.date);
  const pastMatches = teamMatches.filter((mt) => !mt.upcoming).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const nowD2 = new Date(); nowD2.setHours(0, 0, 0, 0);
  const dow2 = (nowD2.getDay() + 6) % 7;
  const shift2 = (days) => { const x = new Date(nowD2); x.setDate(x.getDate() + days); return isoDate(x); };
  const monThis2 = shift2(-dow2), monNext2 = shift2(7 - dow2), monAfter2 = shift2(14 - dow2), monPrev2 = shift2(-dow2 - 7);
  const bucketOfTeam = (dateStr, mode) => {
    if (mode === "upcoming") { if (!dateStr) return "Ikke planlagt"; return dateStr < monNext2 ? "Denne uge" : dateStr < monAfter2 ? "Næste uge" : "Fremtidige"; }
    if (!dateStr) return "Tidligere";
    return dateStr >= monThis2 ? "Denne uge" : dateStr >= monPrev2 ? "Sidste uge" : "Tidligere";
  };

  const TeamTab = ({ id, label, icon: Ico }) => (
    <button onClick={() => setTab(id)} className={`px-3 py-2 text-sm font-medium flex items-center gap-1.5 ${tab === id ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>{Ico && <Ico size={15} />}{label && <span>{label}</span>}</button>
  );

  const ep = editPlayer ? m.players.find((p) => p.id === editPlayer) : null;
  if (ep) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <button onClick={() => setEditPlayer(null)} className="text-slate-500 hover:text-slate-800 text-sm flex items-center gap-1"><ChevronRight size={16} className="rotate-180" /> Tilbage til holdet</button>
        </div>
        <PlayerPage state={{ players: [] }} container={container} update={() => {}} updatePerson={updatePerson} playerId={editPlayer} onRespondFriendly={() => {}} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {detailMatch && <MatchDetailModal container={container} leagueId={detailMatch.leagueId} matchId={detailMatch.matchId} myPersonId={myPersonId} {...(leagueActions || {})} onReplan={(lid, mid) => { setDetailMatch(null); leagueActions && leagueActions.onPlanLeagueMatch && leagueActions.onPlanLeagueMatch(lid, mid); }} onGoToLeagueMatch={(lid, mid) => { setDetailMatch(null); leagueActions && leagueActions.onGoToLeagueMatch && leagueActions.onGoToLeagueMatch(lid, mid); }} onClose={() => setDetailMatch(null)} />}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && <button onClick={onBack} className="text-slate-500 hover:text-slate-800 text-sm flex items-center gap-1"><ChevronRight size={16} className="rotate-180" /> Tilbage</button>}
          <h1 className="text-xl font-bold text-indigo-900 truncate">{m.name}</h1>
        </div>
        <div className="text-xs text-slate-500">
          {isClub
            ? <>{m.leagues.length ? <>Tilmeldt: {m.leagues.join(", ")}</> : <>Ikke tilmeldt nogen liga</>}</>
            : <>Hold i ligaen <b>{m.leagueName}</b></>}
        </div>
      </div>

      <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200">
        <TeamTab id="kampe" label="Kampe" icon={CalendarClock} />
        <TeamTab id="indlaeg" label="Indlæg" icon={Bell} />
        <TeamTab id="medlemmer" label="Spillere" icon={Users} />
        <TeamTab id="indstillinger" icon={Settings} />
      </div>

      {tab === "kampe" && (
        <>
        <Section title="Kampe" icon={CalendarClock}
          right={<div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200 text-xs">
            <button onClick={() => setMatchFilter("upcoming")} className={`px-2.5 py-1 font-medium ${matchFilter === "upcoming" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Kommende</button>
            <button onClick={() => setMatchFilter("past")} className={`px-2.5 py-1 font-medium ${matchFilter === "past" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Tidligere</button>
          </div>}>
          {(() => {
            const list = matchFilter === "past" ? pastMatches : upcomingMatches;
            if (list.length === 0) return <Empty>{matchFilter === "past" ? "Ingen tidligere kampe." : "Ingen planlagte kampe."}</Empty>;
            const renderRow = (mt) => (
              <li key={mt.id} className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm hover:bg-slate-50 cursor-pointer flex items-center justify-between gap-2" onClick={() => setDetailMatch({ leagueId: mt.lgId, matchId: mt.id })}>
                <div>
                  <b>{mt.date ? fmtDate(mt.date) : "Ikke planlagt"}</b>{mt.block ? ` kl. ${mt.block}` : ""} · {mt.home ? "hjemme mod" : "ude mod"} <b>{mt.opp}</b>
                  {mt.played && mt.result ? <span className="text-slate-500"> · {scoreLine(mt)}</span> : mt.status === "played" ? <span className="text-slate-400"> · spillet</span> : matchFilter === "past" ? <span className="text-slate-400"> · ikke indrapporteret</span> : null}
                  {mt.deadline && matchFilter !== "past" && <div className="text-xs text-amber-600">Spilles inden {fmtDate(mt.deadline)}</div>}
                  <div className="text-xs text-slate-400">{mt.lg}</div>
                </div>
                <span className="text-indigo-700 text-xs font-medium shrink-0">Se kamp</span>
              </li>
            );
            const buckets = matchFilter === "past" ? ["Denne uge", "Sidste uge", "Tidligere"] : ["Denne uge", "Næste uge", "Fremtidige"];
            const grouped = {}; buckets.forEach((b) => { grouped[b] = []; });
            list.forEach((mt) => { grouped[bucketOfTeam(mt.date, matchFilter)].push(mt); });
            return (
              <div className="space-y-4">
                {buckets.filter((b) => grouped[b].length > 0).map((b) => (
                  <div key={b}>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{b}</div>
                    <ul className="space-y-2">{grouped[b].map(renderRow)}</ul>
                  </div>
                ))}
              </div>
            );
          })()}
        </Section>
        {(m.isCaptain || m.isVice) && unscheduledMatches.length > 0 && (
          <Section title="Ikke planlagte kampe" icon={AlertTriangle}>
            <p className="text-sm text-slate-500 mb-3">Disse kampe mangler at blive planlagt. De vises kun for kaptajn og vicekaptajner, indtil de er planlagt og spillerne indkaldt.</p>
            <ul className="space-y-2">
              {unscheduledMatches.map((mt) => (
                <li key={mt.id} className="border border-amber-200 bg-amber-50 rounded-xl px-3 py-2.5 text-sm flex items-center justify-between gap-3 flex-wrap">
                  <div className="cursor-pointer hover:underline" onClick={() => setDetailMatch({ leagueId: mt.lgId, matchId: mt.id })}>
                    {mt.home ? "hjemme mod" : "ude mod"} <b>{mt.opp}</b>
                    {mt.deadline && <div className="text-xs text-amber-600">Spilles inden {fmtDate(mt.deadline)}</div>}
                    <div className="text-xs text-slate-400">{mt.lg}</div>
                  </div>
                  {mt.home
                    ? (onPlanMatch && <button onClick={() => onPlanMatch(mt.lgId)} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800 flex items-center gap-1 shrink-0"><CalendarClock size={14} /> Planlæg</button>)
                    : <span className="text-sm text-slate-500 shrink-0">Afventer modstander</span>}
                </li>
              ))}
            </ul>
          </Section>
        )}
        </>
      )}

      {tab === "indlaeg" && (
        <Section title="Indlæg" icon={Bell}>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4">
            <input value={postTitle} onChange={(e) => setPostTitle(e.target.value)} placeholder="Titel" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full font-semibold mb-2" />
            <textarea value={postText} onChange={(e) => setPostText(e.target.value)} placeholder="Skriv et indlæg til holdet…" rows={3} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full mb-2" />
            {postImage && (
              <div className="relative mb-2 inline-block">
                <img src={postImage} alt="" className="max-h-40 rounded-lg border border-slate-200" />
                <button onClick={() => setPostImage(null)} className="absolute top-1 right-1 bg-white/90 rounded-full p-0.5 text-slate-600 hover:text-rose-600 shadow"><X size={14} /></button>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer border border-slate-300 text-slate-700 text-sm font-medium px-3 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-1">
                <Plus size={14} /> Vedhæft billede
                <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setPostImage(r.result); r.readAsDataURL(f); }} />
              </label>
              <label className="text-sm text-slate-600 flex items-center gap-1.5 cursor-pointer px-1">
                <input type="checkbox" checked={postAllowComments} onChange={(e) => setPostAllowComments(e.target.checked)} /> Tillad kommentarer
              </label>
              <button onClick={() => { if (!postTitle.trim() && !postText.trim()) return; addPostFull(postTitle, postText, postImage, postAllowComments); setPostTitle(""); setPostText(""); setPostImage(null); setPostAllowComments(true); }}
                disabled={!postTitle.trim() && !postText.trim()}
                className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Slå op</button>
            </div>
          </div>
          {visiblePosts.length === 0 ? <Empty>Ingen indlæg endnu. Skriv det første!</Empty> : (
            <ul className="space-y-3">
              {visiblePosts.map((po) => {
                const mine = po.personId === myPersonId;
                const readers = (po.readBy || []).filter((pid) => pid !== po.personId);
                const comments = po.comments || [];
                const reactions = po.reactions || {};
                if (editingId === po.id) {
                  return (
                    <li key={po.id} className="border border-indigo-300 bg-indigo-50 rounded-xl p-3">
                      <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Titel" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full font-semibold mb-2" />
                      <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={3} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full mb-2" />
                      {editImage && (
                        <div className="relative mb-2 inline-block">
                          <img src={editImage} alt="" className="max-h-40 rounded-lg border border-slate-200" />
                          <button onClick={() => setEditImage(null)} className="absolute top-1 right-1 bg-white/90 rounded-full p-0.5 text-slate-600 hover:text-rose-600 shadow"><X size={14} /></button>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer border border-slate-300 text-slate-700 text-xs font-medium px-2.5 py-1.5 rounded-lg hover:bg-slate-100 flex items-center gap-1"><Plus size={12} /> {editImage ? "Skift billede" : "Vedhæft billede"}<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setEditImage(r.result); r.readAsDataURL(f); }} /></label>
                        <label className="text-xs text-slate-600 flex items-center gap-1.5 cursor-pointer px-1"><input type="checkbox" checked={editAllowComments} onChange={(e) => setEditAllowComments(e.target.checked)} /> Tillad kommentarer</label>
                        <button onClick={() => { editPost(po.id, { title: editTitle.trim(), text: editText.trim(), image: editImage || null, allowComments: editAllowComments }); setEditingId(null); }} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800">Gem</button>
                        <button onClick={() => setEditingId(null)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
                      </div>
                    </li>
                  );
                }
                return (
                  <li key={po.id} className="border border-slate-200 bg-white rounded-xl p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        {po.title && <div className="text-base font-bold text-slate-900">{po.title}</div>}
                        <div className="text-xs text-slate-400">{shortName(po.author)} · {fmtDate(isoDate(new Date(po.at)))}</div>
                      </div>
                      {(mine || m.isCaptain) && (
                        <div className="relative shrink-0">
                          <button onClick={() => setPostMenu(postMenu === po.id ? null : po.id)} className="text-slate-400 hover:text-slate-700 rounded-lg p-1 hover:bg-slate-100" title="Indstillinger"><Settings size={15} /></button>
                          {postMenu === po.id && (
                            <>
                              <div className="fixed inset-0 z-20" onClick={() => setPostMenu(null)} />
                              <div className="absolute right-0 mt-1 z-30 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden" style={{ width: 190 }}>
                                <button onClick={() => { setPostMenu(null); setEditingId(po.id); setEditTitle(po.title || ""); setEditText(po.text || ""); setEditImage(po.image || null); setEditAllowComments(po.allowComments !== false); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2"><Settings size={14} className="text-indigo-700" /> Rediger indlæg</button>
                                <button onClick={() => { setPostMenu(null); setConfirmDelPost(po.id); }} className="w-full text-left px-3 py-2 text-sm hover:bg-rose-50 text-rose-700 flex items-center gap-2 border-t border-slate-100"><X size={14} /> Slet indlæg</button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    {confirmDelPost === po.id && (
                      <div className="mt-2 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                        <p className="text-sm text-rose-800 mb-2">Slet dette indlæg? Det kan ikke fortrydes.</p>
                        <div className="flex gap-2">
                          <button onClick={() => { deletePost(po.id); setConfirmDelPost(null); }} className="bg-rose-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-700">Ja, slet</button>
                          <button onClick={() => setConfirmDelPost(null)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
                        </div>
                      </div>
                    )}
                    {po.text && <div className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">{po.text}</div>}
                    {po.image && <img src={po.image} alt="" className="mt-2 max-h-72 rounded-lg border border-slate-200" />}

                    <div className="flex flex-wrap items-center gap-1.5 mt-3">
                      {REACTIONS.map((emoji) => {
                        const arr = reactions[emoji] || [];
                        const on = arr.includes(myPersonId);
                        return (
                          <button key={emoji} onClick={() => toggleReaction(po.id, emoji)}
                            className={`text-sm rounded-full px-2 py-0.5 border ${on ? "border-indigo-400 bg-indigo-50" : "border-slate-200 hover:bg-slate-50"}`}>
                            {emoji}{arr.length > 0 && <span className="ml-1 text-xs text-slate-500">{arr.length}</span>}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 border-t border-slate-100 pt-2">
                      <button onClick={() => setReadOpen(readOpen === po.id ? null : po.id)} className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"><Eye size={12} /> Læst af {readers.length}</button>
                      {readOpen === po.id && readers.length > 0 && (
                        <div className="text-xs text-slate-500 mt-1">{readers.map(nameOf).join(", ")}</div>
                      )}
                    </div>

                    <div className="mt-2 space-y-2">
                      {comments.map((cm) => (
                        <div key={cm.id} className="bg-slate-50 rounded-lg px-3 py-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-sm"><b className="text-slate-700">{shortName(cm.author)}</b> <span className="text-slate-600">{cm.text}</span></div>
                            {(cm.personId === myPersonId || mine || m.isCaptain) && <button onClick={() => setConfirmDelComment({ p: po.id, c: cm.id })} className="text-slate-400 hover:text-rose-600 shrink-0"><X size={13} /></button>}
                          </div>
                          {confirmDelComment && confirmDelComment.p === po.id && confirmDelComment.c === cm.id && (
                            <div className="mt-1.5 flex items-center gap-2">
                              <span className="text-xs text-rose-700">Slet kommentar?</span>
                              <button onClick={() => { deleteComment(po.id, cm.id); setConfirmDelComment(null); }} className="bg-rose-600 text-white text-xs font-semibold px-2.5 py-1 rounded-lg hover:bg-rose-700">Ja, slet</button>
                              <button onClick={() => setConfirmDelComment(null)} className="text-slate-500 text-xs px-2 py-1 rounded-lg hover:bg-slate-100">Annullér</button>
                            </div>
                          )}
                        </div>
                      ))}
                      {po.allowComments !== false ? (
                        <div className="flex items-center gap-2">
                          <input value={commentDrafts[po.id] || ""} onChange={(e) => setCommentDrafts({ ...commentDrafts, [po.id]: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") { addComment(po.id, commentDrafts[po.id]); setCommentDrafts({ ...commentDrafts, [po.id]: "" }); } }} placeholder="Skriv en kommentar…" className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm flex-1" />
                          <button onClick={() => { addComment(po.id, commentDrafts[po.id]); setCommentDrafts({ ...commentDrafts, [po.id]: "" }); }} disabled={!(commentDrafts[po.id] || "").trim()} className="text-indigo-700 disabled:opacity-40 text-sm font-medium hover:underline">Kommentér</button>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400">Kommentarer er slået fra for dette indlæg.</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      )}

      {tab === "medlemmer" && (
        <Section title={`Spillere (${m.players.length})`} icon={Users}>
          {m.isCaptain && requests && requests.length > 0 && (
            <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3">
              <div className="text-xs font-semibold text-amber-800 uppercase tracking-wide mb-2 flex items-center gap-1.5"><Bell size={13} /> Ventende tilmeldingsanmodninger ({requests.length})</div>
              <ul className="space-y-2">
                {requests.map((r) => (
                  <li key={r.id} className="bg-white border border-amber-200 rounded-lg px-3 py-2 flex items-center justify-between gap-3 flex-wrap">
                    <div className="text-sm"><b>{r.name}</b>{r.email ? <span className="text-slate-400"> · {r.email}</span> : ""} vil tilmelde sig holdet</div>
                    <div className="flex gap-2">
                      <button onClick={() => onAcceptRequest(r.id)} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Acceptér</button>
                      <button onClick={() => onDeclineRequest(r.id)} className="border border-rose-300 text-rose-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50">Afvis</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ul className="space-y-1.5">
            {m.players.map((p) => (
              <li key={p.id} className="bg-slate-50 rounded-lg px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full overflow-hidden bg-lime-400 grid place-items-center shrink-0">
                      {p.avatar ? (String(p.avatar).startsWith("data:") ? <img src={p.avatar} alt="" className="w-full h-full object-cover" /> : <span className="text-lg">{p.avatar}</span>) : <span className="text-indigo-950 font-bold text-xs">{(() => { const parts = (p.name || "").trim().split(/\s+/).filter(Boolean); return parts.length ? (parts.length === 1 ? parts[0][0] : parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : "?"; })()}</span>}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium flex items-center gap-2 flex-wrap">{shortName(p.name)} {p.id === m.captainId && <Pill tone="blue">Kaptajn</Pill>}{viceIds.includes(p.id) && <Pill tone="slate">Vicekaptajn</Pill>}</div>
                      {p.rating != null && <div className="text-xs text-slate-500 mt-0.5">{fmtRating(p.rating)} {dpfLevel(p.rating)?.name}</div>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-2.5">
                      {[
                        { Icon: Grid3x3, ok: (p.availability || []).length > 0, label: "Heatmap" },
                        { Icon: Mail, ok: !!p.email, label: "Email" },
                        { Icon: Cake, ok: !!p.birthDate, label: "Fødselsdato" },
                        { Icon: Phone, ok: !!p.phone && String(p.phone).length === 8, label: "Mobilnr." },
                        { Icon: Home, ok: !!p.street && !!p.zip && !!p.city, label: "Adresse" },
                        { bars: true, ok: p.rating != null, label: "Spilniveau" },
                      ].map((s, i) => (
                        <span key={i} title={`${s.label}: ${s.ok ? "udfyldt" : "mangler"}`} className={`inline-flex items-center ${s.ok ? "text-lime-600" : "text-slate-300"}`}>
                          {s.bars ? (
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="13" x2="3" y2="10" /><line x1="8" y1="13" x2="8" y2="7" /><line x1="13" y1="13" x2="13" y2="4" /></svg>
                          ) : <s.Icon size={16} />}
                        </span>
                      ))}
                    </div>
                    <div className="w-6 flex justify-center shrink-0">
                    {m.isCaptain && (
                      <div className="relative">
                        <button onClick={() => setPlayerMenu(playerMenu === p.id ? null : p.id)} className="text-slate-400 hover:text-slate-700 rounded-lg p-1 hover:bg-slate-200" title="Handlinger"><span className="font-bold tracking-widest leading-none">⋯</span></button>
                        {playerMenu === p.id && (
                          <>
                            <div className="fixed inset-0 z-20" onClick={() => setPlayerMenu(null)} />
                            <div className="absolute right-0 mt-1 z-30 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden" style={{ width: 240 }}>
                              {p.id !== m.captainId ? (
                                <>
                                  {viceIds.includes(p.id)
                                    ? <button onClick={() => { setPlayerMenu(null); toggleVice(p.id); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2"><Shield size={14} className="text-slate-500" /> Fjern som vicekaptajn</button>
                                    : <button onClick={() => { setPlayerMenu(null); toggleVice(p.id); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2"><Shield size={14} className="text-indigo-700" /> Udnævn til vicekaptajn</button>}
                                  <button onClick={() => { setPlayerMenu(null); setTransferFor(p.id); setTransferPw(""); setTransferErr(""); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><Crown size={14} className="text-amber-500" /> Gør til kaptajn</button>
                                  <button onClick={() => { setPlayerMenu(null); setEditPlayer(p.id); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><Settings size={14} className="text-indigo-700" /> Rediger spillerens profil</button>
                                  <button onClick={() => { setPlayerMenu(null); setConfirmRemove(p.id); }} className="w-full text-left px-3 py-2 text-sm hover:bg-rose-50 text-rose-700 flex items-center gap-2 border-t border-slate-100"><X size={14} /> Fjern fra holdet</button>
                                </>
                              ) : (
                                <button onClick={() => { setPlayerMenu(null); setEditPlayer(p.id); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2"><Settings size={14} className="text-indigo-700" /> Rediger din profil</button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                    </div>
                  </div>
                </div>
                {m.isCaptain && confirmRemove === p.id && (
                  <div className="mt-2 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    <p className="text-sm text-rose-800 mb-2">Er du sikker på, at du vil fjerne <b>{shortName(p.name)}</b> fra holdet?</p>
                    <div className="flex gap-2">
                      <button onClick={() => { removePlayer(p.id); setConfirmRemove(null); }} className="bg-rose-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-700">Ja, fjern</button>
                      <button onClick={() => setConfirmRemove(null)} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>

          {m.isCaptain && (
            <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Invitér ny spiller</div>
              <p className="text-xs text-slate-500 mb-2">Indtast spillerens email og tryk Tilføj. Der sendes en mail med et invitationslink, hvor spilleren opretter sig og tilslutter holdet.</p>
              <div className="flex flex-wrap items-center gap-2">
                <input type="email" value={addEmail} onChange={(e) => { setAddEmail(e.target.value); setAddMsg(""); }} placeholder="Spillerens email" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-64" />
                <button onClick={addByEmail} disabled={!addEmail.trim()} className="bg-lime-600 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700 flex items-center gap-1"><Plus size={14} /> Tilføj</button>
              </div>
              {addMsg && <p className="text-sm text-lime-700 mt-2">{addMsg}</p>}
              <p className="text-xs text-slate-400 mt-1">(demo: der sendes ingen rigtig mail)</p>
            </div>
          )}

          {m.isCaptain && transferFor && (() => {
            const target = m.players.find((p) => p.id === transferFor);
            const capPw = m.players.find((p) => p.id === m.captainId)?.password || null;
            if (!target) return null;
            return (
              <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
                <div className="text-sm text-amber-900 mb-2 flex items-center gap-2"><Crown size={15} className="text-amber-500" /> Overdrag kaptajnrollen til <b>{target.name}</b></div>
                <p className="text-xs text-slate-600 mb-2">Bekræft med din adgangskode. {target.name} skal derefter acceptere kaptajnrollen på sin profilside.</p>
                <div className="flex flex-wrap items-end gap-2">
                  {capPw != null && (
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">Din adgangskode</label>
                      <input type="password" value={transferPw} onChange={(e) => { setTransferPw(e.target.value); setTransferErr(""); }} placeholder="Adgangskode" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-48" />
                    </div>
                  )}
                  <button onClick={() => { if (capPw != null && transferPw !== String(capPw)) { setTransferErr("Forkert adgangskode."); return; } onOfferCaptain(m.kind, m.id, m.leagueId, m.name, target, m.players.find((p) => p.id === m.captainId)?.name || ""); setTransferFor(null); setTransferPw(""); }} className="bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Send tilbud</button>
                  <button onClick={() => { setTransferFor(null); setTransferPw(""); setTransferErr(""); }} className="text-slate-500 text-sm px-3 py-2 rounded-lg hover:bg-slate-100">Annullér</button>
                </div>
                {transferErr && <p className="text-sm text-rose-600 mt-1">{transferErr}</p>}
              </div>
            );
          })()}

          {!m.isCaptain && <p className="text-xs text-slate-400 mt-3">Du har kigge-adgang. Kun holdkaptajnen kan administrere medlemmer.</p>}
        </Section>
      )}

      {tab === "indstillinger" && (
        <Section title="Indstillinger" icon={Settings}>
          <div className="space-y-5">
            {m.isCaptain && (
              <>
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Holdnavn</div>
                  {lockedName ? (
                    <div>
                      <div className="flex items-center gap-2"><div className="border border-slate-200 bg-slate-50 rounded-lg px-3 py-2 text-sm w-64 text-slate-700">{m.name}</div><Pill tone="slate">Låst</Pill></div>
                      <p className="text-xs text-slate-400 mt-1">Kan ikke ændres – {isClub ? m.nameLockReason : teamNameLockReason(m.league)}. Navnet kan ændres igen, når ligaen er afsluttet.</p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex flex-wrap items-end gap-2">
                        <input value={name} onChange={(e) => { setName(e.target.value); setNameErr(""); }} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-64" />
                        <button onClick={rename} className="bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-800">Gem navn</button>
                      </div>
                      {nameErr && <p className="text-sm text-rose-600 mt-1">{nameErr}</p>}
                    </div>
                  )}
                </div>
                {isClub && (
                  <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Holdlogo</div>
                    <div className="flex items-center gap-3">
                      {m.image ? <img src={m.image} alt="" className="w-14 h-14 rounded-lg object-cover border border-slate-200" /> : <div className="w-14 h-14 rounded-lg bg-white border border-slate-200 grid place-items-center"><Shirt size={20} className="text-slate-400" /></div>}
                      <div className="flex gap-2">
                        <label className="bg-indigo-700 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-800 cursor-pointer">Upload billede<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => patchTeam({ image: rd.result }); rd.readAsDataURL(f); }} /></label>
                        {m.image && <button onClick={() => patchTeam({ image: null })} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Fjern</button>}
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Vises ud for holdet på din holdliste.</p>
                  </div>
                )}
                {m.code && (
                  <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Holdkode</div>
                    <div className="font-mono text-2xl font-bold tracking-widest text-indigo-900">{m.code}</div>
                    <p className="text-xs text-slate-400 mt-1">Del koden med spillere, der skal tilmelde sig holdet.</p>
                  </div>
                )}
              </>
            )}

            {/* Forlad holdet */}
            <div className="border-t border-slate-100 pt-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Forlad holdet</div>
              {m.isCaptain ? (
                m.players.length <= 1 ? (
                  <p className="text-xs text-slate-500 flex items-center gap-1"><AlertTriangle size={13} className="text-amber-500" /> Du er holdets eneste medlem. For at forlade holdet skal du slette det (nedenfor).</p>
                ) : (
                  <p className="text-xs text-slate-500 flex items-center gap-1"><AlertTriangle size={13} className="text-amber-500" /> Du er kaptajn. Overdrag først kaptajnrollen (under fanen Medlemmer), før du kan forlade holdet.</p>
                )
              ) : !confirmLeave ? (
                <button onClick={() => setConfirmLeave(true)} disabled={!myPlayerId} className="border border-slate-300 text-slate-700 disabled:opacity-40 text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-1"><LogIn size={14} className="rotate-180" /> Forlad holdet</button>
              ) : (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <p className="text-sm text-amber-900 mb-2">Er du sikker på, at du vil forlade <b>{m.name}</b>? Du fjernes fra holdet og mister adgangen til det.</p>
                  <div className="flex gap-2">
                    <button onClick={leaveTeam} className="bg-rose-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-rose-700">Ja, forlad holdet</button>
                    <button onClick={() => setConfirmLeave(false)} className="text-slate-500 text-sm px-3 py-2 rounded-lg hover:bg-slate-100">Annullér</button>
                  </div>
                </div>
              )}
            </div>

            {/* Slet hold (kun kaptajn) */}
            {m.isCaptain && (
              <div className="border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Slet hold</div>
                {m.lockedDelete ? (
                  <p className="text-xs text-slate-500 flex items-center gap-1"><AlertTriangle size={13} className="text-amber-500" /> Holdet er tilmeldt eller i gang med en aktuel liga og kan ikke slettes. Afslut eller arkivér ligaen først.</p>
                ) : !confirmDelete ? (
                  <button onClick={() => setConfirmDelete(true)} className="border border-rose-300 text-rose-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-rose-50 flex items-center gap-1"><X size={14} /> Slet hold</button>
                ) : (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-3">
                    <div className="text-sm font-semibold text-rose-800 mb-1">Sletning af “{m.name}” kan ikke fortrydes</div>
                    <ul className="text-sm text-rose-700 list-disc pl-5 mb-3 space-y-0.5">
                      <li>Alle medlemmer fjernes fra holdet</li>
                      <li>Alle kampe slettes</li>
                      <li>Alle indlæg slettes</li>
                    </ul>
                    {m.code && (
                      <div className="mb-3">
                        <label className="text-xs text-slate-600 block mb-1">Indtast holdkoden <span className="font-mono tracking-widest">{m.code}</span> for at bekræfte</label>
                        <input value={deleteCode} onChange={(e) => { setDeleteCode(e.target.value.replace(/\D/g, "").slice(0, 4)); setDeleteErr(""); }} inputMode="numeric" placeholder="4-cifret holdkode"
                          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-40 font-mono tracking-widest" />
                        {deleteErr && <p className="text-sm text-rose-600 mt-1">{deleteErr}</p>}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button onClick={() => { if (m.code && deleteCode !== String(m.code)) { setDeleteErr("Forkert holdkode."); return; } if (onDeleteTeam) onDeleteTeam(m.kind, m.id, m.leagueId); }}
                        disabled={!!m.code && deleteCode.length !== 4}
                        className="bg-rose-600 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-rose-700">Bekræft sletning</button>
                      <button onClick={() => { setConfirmDelete(false); setDeleteCode(""); setDeleteErr(""); }} className="text-slate-500 text-sm px-3 py-2 rounded-lg hover:bg-slate-100">Annullér</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Section>
      )}
    </div>
  );
}

/* ---------- Spiller-selvbetjening ---------- */

/* ---------- Profil-forside (dashboard) ---------- */

function PlayerHome({ container, myPersonId, myName, myInvites, incomingRequests, onApproveRequest, onDeclineRequest, captainOffers, onAcceptCaptain, onDeclineCaptain, onRespond, onAcceptInvite, onDeclineInvite, onGoUpcoming, onPlanMatch, onMatchAccept, onMatchReject, onMatchToPlayers, onRespondCall, onReportResult, onReportEventResult, onProposeMatch, onSendAway, onAwayAccept, onAwayDecline, onAwayGather, onCancelLeagueCall, onSetCallResponse, onRemoveCallPlayer, onAddMatchComment, onDeleteMatchComment, onReactMatchComment, onAddCallPlayers, onPlanLeagueMatch, onEventRespond, onEventCancel, onEventReactivate, onEventDelete, onEventUpdate, openEventTarget, onClearEventTarget, openMatchTarget, onClearMatchTarget, onGoToLeagueMatch, onGoJoin }) {
  const findName = () => {
    for (const c of (container.clubs || [])) { const f = c.players.find((p) => p.personId === myPersonId); if (f) return f.name; }
    for (const lg of container.leagues) { const f = lg.players.find((p) => p.personId === myPersonId); if (f) return f.name; }
    const sp = (container.players || []).find((p) => p.personId === myPersonId); return sp?.name || "";
  };
  const name = myName || findName();
  const first = (name || "").trim().split(" ")[0] || name || "spiller";
  const [matchFilter, setMatchFilter] = useState("all");
  const [acceptFor, setAcceptFor] = useState(null);
  const [acceptSel, setAcceptSel] = useState([]);
  const [detailMatch, setDetailMatch] = useState(null);
  const [detailEvent, setDetailEvent] = useState(null);
  useEffect(() => {
    if (openEventTarget) { setDetailEvent({ clubId: openEventTarget.clubId, eventId: openEventTarget.eventId }); onClearEventTarget && onClearEventTarget(); }
  }, [openEventTarget]);
  useEffect(() => {
    if (openMatchTarget) { setDetailMatch({ leagueId: openMatchTarget.leagueId, matchId: openMatchTarget.matchId }); onClearMatchTarget && onClearMatchTarget(); }
  }, [openMatchTarget]);

  const today = isoDate(new Date());
  const callInvites = [];
  const matchInvites = [];
  const upcoming = [];
  const unscheduled = [];
  const past = [];
  (container.leagues || []).forEach((lg) => {
    const myP = lg.players.find((p) => p.personId === myPersonId);
    if (!myP) return;
    const myTeamId = myP.teamId;
    const myTeam = lg.teams.find((t) => t.id === myTeamId);
    const iAmScheduler = !!myTeam && (myTeam.captainId === myP.id || (myTeam.viceCaptainIds || (myTeam.viceCaptainId ? [myTeam.viceCaptainId] : [])).includes(myP.id));
    lg.matches.forEach((m) => {
      if (m.home !== myTeamId && m.away !== myTeamId) return;
      const home = m.home === myTeamId;
      const oppTeamId = m.home === myTeamId ? m.away : m.home;
      const opp = teamName(lg, oppTeamId);
      const oppClubId = (lg.teams.find((t) => t.id === oppTeamId) || {}).clubId || null;
      const myTeamCall = (m.call && m.call.team === myTeamId) ? m.call : (m.awayCall && m.awayCall.team === myTeamId) ? m.awayCall : null;
      if (myTeamCall && !(myP.id in (myTeamCall.responses || {}))) {
        callInvites.push({ leagueId: lg.id, leagueName: lg.name, matchId: m.id, opp, date: myTeamCall.date, block: myTeamCall.block });
      }
      const dl = (lg.roundDeadlines || {})[m.round] || null;
      let callStats = null;
      if (myTeamCall) {
        const sg = callSignup(lg, container.clubs, myTeamCall);
        const nm = (ids) => (ids || []).map((id) => (lg.players.find((p) => p.id === id || p.personId === id) || {}).name || "?");
        callStats = { yes: sg.yes.length, no: sg.no.length, pend: sg.pend.length, yesN: nm(sg.yes), noN: nm(sg.no), pendN: nm(sg.pend) };
      }
      let roleDL = null;
      if (iAmScheduler && !m.date && m.status !== "played" && m.status !== "bye") {
        if (home && m.status !== "proposed" && m.status !== "scheduled" && !m.proposal) {
          if (lg.proposalDeadline) roleDL = { label: "Send forslag inden", date: lg.proposalDeadline };
        } else if (!home && m.status === "proposed") {
          if (lg.responseDeadline) roleDL = { label: "Svar inden", date: lg.responseDeadline };
        }
      }
      const procStage = m.status === "played" ? 4 : (m.awayResponse === "accepted" ? 3 : (m.awayInvitedAt ? 2 : (m.call ? 1 : 0)));
      const base = { leagueId: lg.id, matchId: m.id, leagueName: lg.name, opp, oppClubId, date: m.date, block: m.block, venue: m.venue, home, status: m.status, deadline: dl, callStats, roleDL, procStage, awayDeclined: m.awayResponse === "declined" };
      const lgDone = lg.status === "finished" || lg.status === "archived";
      if (m.status === "played") {
        past.push({ ...base, played: true, result: m.result });
      } else if (m.status !== "bye") {
        // Udekamp der endnu ikke er inviteret af hjemmeholdet → vis som ikke planlagt · afventer hjemmeholdet
        if (!home && !m.awayInvitedAt) { upcoming.push({ ...base, date: null, block: null, venue: null, deadline: dl, unplanned: true, awaitingHome: true }); return; }
        // Ude: hjemmeholdet har inviteret – kaptajnen skal returnere svar (bekræft/afslå tidspunktet)
        if (!home && m.awayInvitedAt && m.awayResponse !== "accepted" && iAmScheduler) { upcoming.push({ ...base, date: m.date || (m.call && m.call.date) || null, block: m.block || (m.call && m.call.block) || null, deadline: dl, awayNeedsResponse: true }); return; }
        // Spilletidspunkt-invitation fra modstanderen (afventer mit hold)
        if (!lgDone && m.status === "proposed" && m.proposal && m.proposal.by !== myTeamId && iAmScheduler) {
          matchInvites.push({ leagueId: lg.id, leagueName: lg.name, matchId: m.id, opp, home, date: m.proposal.date, block: m.proposal.block, venue: m.venue, deadline: dl, hasCall: !!m.call, players: lg.players.filter((pl) => pl.teamId === myTeamId), need: lg.config.playersPerTeam || 2 });
        } else if (lgDone) { if (m.date && m.date < today) past.push({ ...base, played: false }); }
        else if (m.status === "proposed" && m.proposal && m.proposal.by === myTeamId) { if (iAmScheduler) upcoming.push({ ...base, unplanned: true, proposalPending: true }); }
        else if (!m.date) {
          if (iAmScheduler) upcoming.push({ ...base, unplanned: true });
          else if (m.call && m.call.team === myTeamId && (!m.call.invited || m.call.invited.includes(myP.id))) upcoming.push({ ...base, date: m.call.date, block: m.call.block });
        }
        else if (m.date >= today) upcoming.push(base);
        else past.push({ ...base, played: false });
      }
    });
  });
  upcoming.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  past.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  // Uge-grænser (mandag-baseret) til gruppering
  const nowD = new Date(); nowD.setHours(0, 0, 0, 0);
  const dow = (nowD.getDay() + 6) % 7; // 0 = mandag
  const shift = (d, days) => { const x = new Date(d); x.setDate(x.getDate() + days); return isoDate(x); };
  const monThis = shift(nowD, -dow), monNext = shift(nowD, 7 - dow), monAfter = shift(nowD, 14 - dow), monPrev = shift(nowD, -dow - 7);
  const bucketOf = (dateStr, mode) => {
    if (mode !== "past") { if (!dateStr) return "Ikke planlagt"; return dateStr < monNext ? "Denne uge" : dateStr < monAfter ? "Næste uge" : "Fremtidige"; }
    if (!dateStr) return "Tidligere";
    return dateStr >= monThis ? "Denne uge" : dateStr >= monPrev ? "Sidste uge" : "Tidligere";
  };
  const myRequests = (container.joinRequests || []).filter((r) => r.personId === myPersonId);
  const scoreLine = (u) => ((u.result && u.result.sets) || []).map(([hg, ag]) => u.home ? `${hg}-${ag}` : `${ag}-${hg}`).join(", ");
  // Kampe oprettet af spillere (events), som jeg er inviteret til eller som er synlige for alle
  const myEvents = [];
  (container.clubs || []).forEach((c) => {
    const iAmMember = c.players.some((p) => p.personId === myPersonId);
    if (!iAmMember) return;
    (c.events || []).forEach((ev) => {
      const invited = (ev.invited || []).includes(myPersonId) || ev.createdBy === myPersonId;
      if (ev.visibility === "all" || invited) myEvents.push({ ...ev, clubName: c.name, clubId: c.id, audience: Array.from(new Set([ev.createdBy, ...(ev.visibility === "all" ? c.players.map((p) => p.personId) : (ev.invited || []))].filter(Boolean))) });
    });
  });
  myEvents.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  // Vis kampinvitationer (events) i samme Kampe-rubrik som liga-kampe
  myEvents.forEach((ev) => {
    const entry = { ev, date: ev.date, block: ev.start, leagueName: ev.clubName };
    if (ev.date && ev.date < today) past.push(entry); else upcoming.push(entry);
  });
  upcoming.sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
  past.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  // ── Liva-inspireret forside-hero ──────────────────────────────────────────
  const _WD = ["Søndag", "Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag"];
  const _MO = ["januar", "februar", "marts", "april", "maj", "juni", "juli", "august", "september", "oktober", "november", "december"];
  const _now = new Date();
  const heroDate = `${_WD[_now.getDay()]} ${_now.getDate()}. ${_MO[_now.getMonth()]}`;
  const _ligaUp = upcoming.filter((u) => u.matchId && !u.ev);
  const nextMatch = _ligaUp.find((u) => u.date && !u.awaitingHome) || _ligaUp.find((u) => u.date) || _ligaUp[0] || null;
  const heroStageLabels = ["Ikke planlagt", "Planlagt", "Inviteret", "Bekræftet", "Spillet"];

  return (
    <div className="space-y-6">
      {detailMatch && <MatchDetailModal container={container} leagueId={detailMatch.leagueId} matchId={detailMatch.matchId} myPersonId={myPersonId} onRespondCall={onRespondCall} onReportResult={onReportResult} onPropose={onProposeMatch} onSendAway={onSendAway} onAwayAccept={onAwayAccept} onAwayDecline={onAwayDecline} onAwayGather={onAwayGather} onReplan={(lid, mid) => { setDetailMatch(null); onPlanLeagueMatch && onPlanLeagueMatch(lid, mid); }} onCancelCall={onCancelLeagueCall} onSetCallResponse={onSetCallResponse} onRemoveCallPlayer={onRemoveCallPlayer} onAddComment={onAddMatchComment} onDeleteComment={onDeleteMatchComment} onReactComment={onReactMatchComment} onAddCallPlayers={onAddCallPlayers} onGoToLeagueMatch={(lid, mid) => { setDetailMatch(null); onGoToLeagueMatch && onGoToLeagueMatch(lid, mid); }} onClose={() => setDetailMatch(null)} />}
      <div>
        <div className="flex items-center gap-2"><span className="h-1.5 w-9 rounded-full" style={{ background: THEME.goldGrad }} /><span className="hero-accent text-[11px] font-black uppercase tracking-[0.22em] capitalize">{heroDate}</span></div>
        <h1 className="hero-title text-[36px] font-black tracking-tight leading-[0.95] mt-1.5">Hej {first}</h1>
        {nextMatch ? (() => {
          const cs = nextMatch.callStats || { yes: 0, no: 0, pend: 0 };
          const tot = (cs.yes || 0) + (cs.no || 0) + (cs.pend || 0);
          const pct = tot ? (cs.yes || 0) / tot : 0;
          const r = 20, circ = 2 * Math.PI * r;
          const title = nextMatch.home === true ? `Hjemme mod ${nextMatch.opp}` : nextMatch.home === false ? `Ude mod ${nextMatch.opp}` : `Mod ${nextMatch.opp}`;
          const stg = nextMatch.procStage || 0;
          const canPlan = !!(nextMatch.unplanned && nextMatch.home && onPlanLeagueMatch);
          const openHero = () => canPlan ? onPlanLeagueMatch(nextMatch.leagueId, nextMatch.matchId) : setDetailMatch({ leagueId: nextMatch.leagueId, matchId: nextMatch.matchId });
          return (
            <div onClick={openHero}
              className="nextmatch-card mt-4 rounded-[26px] p-5 text-white relative overflow-hidden cursor-pointer shadow-xl"
              style={{ background: THEME.heroGrad, boxShadow: "0 18px 40px -16px rgba(26,17,66,0.7)" }}>
              <div className="absolute -right-10 -top-12 w-52 h-52 rounded-full" style={{ background: THEME.heroGlow }} />
              <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(180deg,transparent 55%,rgba(0,0,0,0.25))" }} />
              <div className="relative">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full" style={{ background: THEME.goldGrad, color: THEME.goldText }}><Trophy size={12} /> {nextMatch.leagueName || "Kamp"}</span>
                  {!nextMatch.awayDeclined && <span className="inline-flex items-center gap-1 bg-white/15 text-white text-xs font-semibold px-2.5 py-1 rounded-full">{heroStageLabels[stg]}</span>}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: THEME.gold }}>Din næste kamp</div>
                <div className="nm-title text-[27px] font-black leading-[1.05] mt-1">{title}</div>
                {nextMatch.date && (
                  <div className="mt-3 flex items-center gap-2 text-sm flex-wrap">
                    <span className="inline-flex items-center gap-1.5 bg-white/15 rounded-full px-3 py-1.5 font-semibold"><CalendarClock size={13} /> {fmtDate(nextMatch.date)}</span>
                    {nextMatch.block && <span className="inline-flex items-center gap-1.5 bg-white/15 rounded-full px-3 py-1.5 font-semibold"><Clock size={13} /> {nextMatch.block}</span>}
                    {(() => { const d = new Date(nextMatch.date); const t = new Date(); d.setHours(0, 0, 0, 0); t.setHours(0, 0, 0, 0); const diff = Math.round((d - t) / 86400000); const lbl = diff < 0 ? null : diff === 0 ? "I DAG" : diff === 1 ? "I MORGEN" : `OM ${diff} DAGE`; return lbl ? <span className="inline-flex items-center rounded-full px-3 py-1.5 font-black text-xs tracking-wide" style={{ background: THEME.goldGrad, color: THEME.goldText }}>{lbl}</span> : null; })()}
                  </div>
                )}
                {!canPlan && (() => {
                  const _ini = (n) => ((n || "").split(" ").filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase() || "?");
                  const avs = [
                    ...(cs.yesN || []).map((n) => ({ n, ring: "#4ade80" })),
                    ...(cs.pendN || []).map((n) => ({ n, ring: "rgba(255,255,255,0.45)" })),
                    ...(cs.noN || []).map((n) => ({ n, ring: "#f87171" })),
                  ];
                  if (!avs.length) return null;
                  return (
                    <div className="mt-3 flex -space-x-2">
                      {avs.slice(0, 6).map((a, i) => (
                        <div key={i} title={a.n} className="w-8 h-8 rounded-full grid place-items-center text-[10px] font-bold text-white"
                          style={{ background: "rgba(255,255,255,0.18)", boxShadow: `0 0 0 2px ${a.ring}, 0 0 0 3.5px #140d33` }}>{_ini(a.n)}</div>
                      ))}
                      {avs.length > 6 && <div className="w-8 h-8 rounded-full grid place-items-center text-[10px] font-bold bg-white/20 border-2 border-[#140d33]">+{avs.length - 6}</div>}
                    </div>
                  );
                })()}
                <div className="mt-4 flex items-center justify-between gap-3">
                  {canPlan ? (
                    <div className="text-sm text-indigo-100 leading-tight">
                      <div className="font-bold text-white">Kampen mangler at blive planlagt</div>
                      {nextMatch.proposalPending ? <div className="text-xs">Forslag sendt · afventer svar</div>
                        : nextMatch.deadline ? <div className="text-xs">Spilles inden {fmtDate(nextMatch.deadline)}</div>
                        : <div className="text-xs">Sæt tidspunkt og indkald dine spillere</div>}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <div className="relative" style={{ width: 48, height: 48 }}>
                        <svg width="48" height="48" className="-rotate-90">
                          <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="5" />
                          <circle cx="24" cy="24" r={r} fill="none" stroke={THEME.gold} strokeWidth="5" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)} />
                        </svg>
                        <div className="absolute inset-0 grid place-items-center text-[13px] font-extrabold">{cs.yes || 0}</div>
                      </div>
                      <div className="text-xs text-indigo-100 leading-tight">
                        <div className="font-bold text-white text-sm">{cs.yes || 0} af {tot} klar</div>
                        {(cs.pend || 0) > 0 ? <div>{cs.pend} mangler svar</div> : <div>Holdet er samlet</div>}
                      </div>
                    </div>
                  )}
                  <span className="inline-flex items-center gap-1 text-sm font-black px-4 py-2 rounded-full shrink-0" style={{ background: THEME.goldGrad, color: THEME.goldText }}>{canPlan ? "Planlæg" : "Se kamp"} <ChevronRight size={15} /></span>
                </div>
              </div>
            </div>
          );
        })() : null}
      </div>

      {(() => {
        const myLeagues = (container.leagues || []).filter((lg) => (lg.players || []).some((p) => p.personId === myPersonId));
        const primaryLg = myLeagues.find((lg) => (lg.matches || []).some((m) => m.status === "played")) || myLeagues.find((lg) => (lg.matches || []).length) || myLeagues[0] || null;
        if (!primaryLg) return null;
        const clubOf = (teamId) => { const tm = (primaryLg.teams || []).find((t) => t.id === teamId); return tm ? (container.clubs || []).find((c) => c.id === tm.clubId) : null; };
        const _t = new Date(); const pad = (n) => String(n).padStart(2, "0");
        const todayISO = `${_t.getFullYear()}-${pad(_t.getMonth() + 1)}-${pad(_t.getDate())}`;
        const nowH = _t.getHours();
        const todayM = (primaryLg.matches || []).filter((m) => m.date === todayISO && m.status !== "bye").map((m) => { const bh = m.block ? parseInt(m.block, 10) : null; const live = bh != null && nowH >= bh && nowH < bh + 2 && m.status !== "played"; return { m, live, homeC: clubOf(m.home), awayC: clubOf(m.away), homeN: teamName(primaryLg, m.home), awayN: teamName(primaryLg, m.away) }; });
        const scorers = (primaryLg.players || []).map((pl) => { const s = personStatsInLeague(primaryLg, pl.personId) || {}; return { id: pl.id, name: pl.name, avatar: pl.avatar, w: s.w || 0, played: s.played || 0, sf: s.sf || 0, sa: s.sa || 0 }; }).filter((x) => x.played > 0).sort((a, b) => b.w - a.w || (b.sf - b.sa) - (a.sf - a.sa)).slice(0, 5);
        const myP = (primaryLg.players || []).find((p) => p.personId === myPersonId);
        const myTeamId = myP ? myP.teamId : null;
        const pairMap = {};
        if (myTeamId) {
          (primaryLg.matches || []).forEach((m) => {
            if (m.status !== "played" || !m.result || !m.result.games) return;
            const iAmHome = m.home === myTeamId, iAmAway = m.away === myTeamId;
            if (!iAmHome && !iAmAway) return;
            m.result.games.forEach((g) => {
              const mine = iAmHome ? g.home : g.away; if (!mine || mine.length < 2) return;
              let hw = 0, aw = 0; (g.sets || []).forEach(([h, a]) => { if (h > a) hw++; else if (a > h) aw++; });
              const won = iAmHome ? hw > aw : aw > hw;
              const ids = [...mine].slice(0, 2).sort();
              const e = pairMap[ids.join("|")] || (pairMap[ids.join("|")] = { ids, g: 0, w: 0 }); e.g++; if (won) e.w++;
            });
          });
        }
        const nameOf = (pid) => (primaryLg.players.find((p) => p.id === pid) || {}).name || "?";
        const recOf = (pid) => primaryLg.players.find((p) => p.id === pid) || null;
        const pairs = Object.values(pairMap).filter((p) => p.g >= 1).sort((a, b) => (b.w / b.g) - (a.w / a.g) || b.g - a.g).slice(0, 3);
        // Turneringens afvikling — kampe + tidslinje
        const allM = (primaryLg.matches || []).filter((m) => m.status !== "bye");
        const totalN = allM.length;
        const playedN = allM.filter((m) => m.status === "played").length;
        const matchPct = totalN ? playedN / totalN : 0;
        const roundsAll = [...new Set(allM.map((m) => m.round))].sort((a, b) => a - b);
        const totalRounds = roundsAll.length;
        const curRound = Math.min(primaryLg.currentRound || (roundsAll.find((r) => allM.some((m) => m.round === r && m.status !== "played")) || totalRounds) || 0, totalRounds || 0);
        const startD = primaryLg.startedAt ? new Date(primaryLg.startedAt) : null;
        const endCands = [...Object.values(primaryLg.roundDeadlines || {}).filter(Boolean), ...allM.map((m) => m.date).filter(Boolean)].map((d) => new Date(d)).filter((d) => !isNaN(d));
        const endD = endCands.length ? endCands.sort((a, b) => b - a)[0] : null;
        const datePct = (startD && endD && endD > startD) ? Math.min(1, Math.max(0, (_t - startD) / (endD - startD))) : null;
        const started = primaryLg.status === "started" || primaryLg.status === "finished" || primaryLg.status === "archived" || playedN > 0;
        if (!totalN && !todayM.length && !scorers.length && !pairs.length) return null;
        const medal = (i) => i === 0 ? THEME.gold : i === 1 ? "#cbd5e1" : "#e9a86a";
        return (
          <>
            {totalN > 0 && started && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2"><BarChart3 size={18} style={{ color: THEME.gold }} /><span className="font-black text-slate-900 tracking-tight">Turneringens status</span></div>
                  {totalRounds > 0 && <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: THEME.goldGrad, color: THEME.goldText }}>Runde {curRound} / {totalRounds}</span>}
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1"><span className="text-slate-500">Kampe spillet</span><span className="text-slate-700">{playedN} af {totalN} · {Math.round(matchPct * 100)}%</span></div>
                    <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.round(matchPct * 100)}%`, background: THEME.goldGrad }} /></div>
                  </div>
                  {datePct != null && (
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1"><span className="text-slate-500">Tidslinje</span><span className="text-slate-700">{Math.round(datePct * 100)}%</span></div>
                      <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.round(datePct * 100)}%`, background: "linear-gradient(90deg,#4d7c0f,#C6F24E)" }} /></div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1"><span>{fmtDate(`${startD.getFullYear()}-${pad(startD.getMonth() + 1)}-${pad(startD.getDate())}`)}</span><span>{fmtDate(`${endD.getFullYear()}-${pad(endD.getMonth() + 1)}-${pad(endD.getDate())}`)}</span></div>
                    </div>
                  )}
                </div>
              </div>
            )}
            {todayM.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-3 flex items-center gap-2" style={{ background: THEME.heroGrad, color: "#fff" }}>
                  {todayM.some((x) => x.live) ? <span className="inline-flex items-center gap-1.5 text-xs font-black px-2 py-0.5 rounded-full" style={{ background: "#ef4444", color: "#fff" }}><span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> LIVE</span> : <CalendarClock size={16} style={{ color: THEME.gold }} />}
                  <span className="font-black tracking-tight">I dag i {primaryLg.name}</span>
                </div>
                <ul className="divide-y divide-slate-100">
                  {todayM.map((x, i) => (
                    <li key={i} onClick={() => setDetailMatch({ leagueId: primaryLg.id, matchId: x.m.id })} className="px-4 py-2.5 flex items-center gap-2.5 cursor-pointer hover:bg-slate-50">
                      <TeamLogo club={x.homeC} name={x.homeN} size={30} />
                      <span className="text-sm font-bold text-slate-800 truncate flex-1 text-right">{x.homeN}</span>
                      <span className="text-[11px] font-black text-slate-400 shrink-0">vs</span>
                      <span className="text-sm font-bold text-slate-800 truncate flex-1">{x.awayN}</span>
                      <TeamLogo club={x.awayC} name={x.awayN} size={30} />
                      <span className="shrink-0 text-xs font-bold ml-1 w-16 text-right" style={{ color: x.live ? "#ef4444" : THEME.goldDeep }}>{x.live ? "Spiller nu" : x.m.block ? `kl. ${x.m.block}` : ""}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {scorers.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 mb-3"><Trophy size={18} style={{ color: THEME.gold }} /><span className="font-black text-slate-900 tracking-tight">Topscorere · {primaryLg.name}</span></div>
                <ul className="space-y-1.5">
                  {scorers.map((s, i) => (
                    <li key={s.id} className="flex items-center gap-3 py-1">
                      <span className="w-6 text-center font-black" style={{ color: medal(i), fontSize: i < 3 ? 16 : 13 }}>{i + 1}</span>
                      <PlayerAvatar player={s} size={38} />
                      <span className="flex-1 min-w-0 font-bold text-slate-800 truncate">{s.name}</span>
                      <span className="shrink-0 text-right"><b className="text-lg font-black" style={{ color: THEME.goldDeep }}>{s.w}</b> <span className="text-xs text-slate-400">sejre</span></span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {pairs.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 mb-3"><Users size={18} style={{ color: THEME.gold }} /><span className="font-black text-slate-900 tracking-tight">Stærkeste makkerpar</span></div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {pairs.map((p, i) => { const a = recOf(p.ids[0]), b = recOf(p.ids[1]); const pct = Math.round((p.w / p.g) * 100); return (
                    <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="flex items-center mb-2"><PlayerAvatar player={a} size={34} /><span className="-ml-2"><PlayerAvatar player={b} size={34} /></span><span className="ml-auto text-xl font-black" style={{ color: THEME.goldDeep }}>{pct}%</span></div>
                      <div className="text-sm font-bold text-slate-800 truncate">{nameOf(p.ids[0])} & {nameOf(p.ids[1])}</div>
                      <div className="text-xs text-slate-400">{p.w} sejre · {p.g} kampe sammen</div>
                    </div>
                  ); })}
                </div>
              </div>
            )}
          </>
        );
      })()}

      {callInvites.length > 0 && (
        <Section title="Svar udbedes" icon={AlertTriangle}>
          <p className="text-sm text-slate-500 mb-2">Din kaptajn har foreslået et tidspunkt. Giv besked om du kan spille.</p>
          <ul className="space-y-2">
            {callInvites.map((ci, i) => (
              <li key={i} className="border border-amber-300 bg-amber-50 rounded-xl p-3 flex items-center justify-between gap-3">
                <div className="min-w-0 cursor-pointer" onClick={() => setDetailMatch({ leagueId: ci.leagueId, matchId: ci.matchId })}>
                  <div className="text-sm font-medium text-slate-800">Kan du spille mod {ci.opp}?</div>
                  <div className="text-xs text-slate-500 capitalize">{ci.date ? <>{fmtDate(ci.date)}{ci.block ? ` · kl. ${ci.block}` : ""}</> : "Tidspunkt foreslået"} · {ci.leagueName}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => onRespondCall(ci.leagueId, ci.matchId, "yes")} className="bg-lime-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Jeg kan</button>
                  <button onClick={() => onRespondCall(ci.leagueId, ci.matchId, "no")} className="border border-slate-300 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-slate-50">Kan ikke</button>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Kampe" icon={CalendarClock}
        right={<div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200 text-xs flex-wrap">
          <button onClick={() => setMatchFilter("all")} className={`px-2.5 py-1 font-medium ${matchFilter === "all" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Alle</button>
          <button onClick={() => setMatchFilter("planned")} className={`px-2.5 py-1 font-medium ${matchFilter === "planned" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Planlagte</button>
          <button onClick={() => setMatchFilter("unplanned")} className={`px-2.5 py-1 font-medium ${matchFilter === "unplanned" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Ikke planlagte</button>
          <button onClick={() => setMatchFilter("past")} className={`px-2.5 py-1 font-medium ${matchFilter === "past" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Tidligere</button>
        </div>}>
        {(() => {
          const list = matchFilter === "past" ? past
            : matchFilter === "planned" ? upcoming.filter((u) => u.date && !u.unplanned)
            : matchFilter === "unplanned" ? upcoming.filter((u) => u.unplanned || !u.date)
            : upcoming;
          const showInv = matchFilter === "all" || matchFilter === "unplanned";
          const invEls = showInv && matchInvites.length > 0 ? (
            <ul className="space-y-3 mb-3">
              {matchInvites.map((mi) => (
                <li key={mi.matchId} className="border border-indigo-200 bg-indigo-50 rounded-xl p-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="font-semibold text-indigo-900 capitalize">{fmtDate(mi.date)} · kl. {mi.block}</div>
                    <Pill tone="amber">Invitation</Pill>
                  </div>
                  <div className="text-sm text-slate-600 mt-0.5">{mi.home ? "Hjemme mod" : "Ude mod"} <b>{mi.opp}</b></div>
                  <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                    {mi.venue?.name && <div className="flex items-center gap-1"><MapPin size={12} /> {mi.venue.name}{mi.venue.address ? ` · ${mi.venue.address}` : ""}</div>}
                    {mi.deadline && <div>Spilles inden {fmtDate(mi.deadline)}</div>}
                    {mi.hasCall && <div className="text-amber-600">Du har allerede sendt tidspunktet til dine spillere.</div>}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button onClick={() => onMatchToPlayers && onMatchToPlayers(mi.leagueId, mi.matchId)} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800 flex items-center gap-1"><Bell size={14} /> Send til spillere</button>
                    <button onClick={() => { setAcceptFor(acceptFor === mi.matchId ? null : mi.matchId); setAcceptSel([]); }} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700 flex items-center gap-1"><CheckCircle2 size={14} /> Acceptér</button>
                    <button onClick={() => onMatchReject && onMatchReject(mi.leagueId, mi.matchId)} className="border border-rose-300 text-rose-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50 flex items-center gap-1"><X size={14} /> Afvis</button>
                  </div>
                  {acceptFor === mi.matchId && (
                    <div className="mt-3 border-t border-indigo-200 pt-3">
                      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">Vælg holdkort ({acceptSel.length}/{mi.need})</div>
                      <p className="text-xs text-slate-500 mb-2">Godkender du uden at spørge spillerne, skal du selv udvælge, hvilke spillere der er klar på holdkortet (mindst {mi.need}).</p>
                      <div className="border border-slate-200 rounded-lg p-2 max-h-40 overflow-auto bg-white space-y-1">
                        {mi.players.length === 0 ? <div className="text-xs text-slate-400 px-1">Holdet har ingen spillere.</div> : mi.players.map((pl) => (
                          <label key={pl.id} className="flex items-center gap-2 text-sm px-1 py-1 rounded hover:bg-slate-50 cursor-pointer">
                            <input type="checkbox" checked={acceptSel.includes(pl.id)} onChange={() => setAcceptSel((cur) => cur.includes(pl.id) ? cur.filter((x) => x !== pl.id) : [...cur, pl.id])} />
                            {pl.name}
                          </label>
                        ))}
                      </div>
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => { onMatchAccept && onMatchAccept(mi.leagueId, mi.matchId, acceptSel); setAcceptFor(null); setAcceptSel([]); }}
                          disabled={acceptSel.length < mi.need}
                          className="bg-lime-600 disabled:opacity-40 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Bekræft holdkort & godkend</button>
                        <button onClick={() => { setAcceptFor(null); setAcceptSel([]); }} className="text-slate-500 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100">Annullér</button>
                      </div>
                      {acceptSel.length < mi.need && <p className="text-xs text-amber-600 mt-1">Vælg mindst {mi.need} spiller(e) for at kunne godkende.</p>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : null;
          const emptyText = matchFilter === "past" ? "Ingen tidligere kampe." : matchFilter === "planned" ? "Ingen planlagte kampe." : matchFilter === "unplanned" ? "Ingen kampe mangler at blive planlagt." : "Ingen kampe endnu.";
          if (list.length === 0) return invEls || <Empty>{emptyText}</Empty>;
          const MONTHS_DA = ["JAN", "FEB", "MAR", "APR", "MAJ", "JUN", "JUL", "AUG", "SEP", "OKT", "NOV", "DEC"];
          const WD_DA = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];
          const dbox = (ds) => { if (!ds) return { m: "", d: "—" }; const dt = new Date(ds + "T00:00:00"); return { m: MONTHS_DA[dt.getMonth()], d: dt.getDate() }; };
          const wd = (ds) => { if (!ds) return ""; return WD_DA[new Date(ds + "T00:00:00").getDay()]; };
          const DateBox = ({ ds }) => { const b = dbox(ds); return (
            <div className="border border-slate-200 rounded-lg flex flex-col items-center justify-center shrink-0 bg-white" style={{ width: 76, height: 76 }}>
              <div className="text-xs text-slate-500 font-semibold tracking-wide">{b.m}</div>
              <div className="text-2xl font-bold text-slate-800 leading-none mt-0.5">{b.d}</div>
            </div>
          ); };
          // Deltagerstatus som farvede ikon-badges: trøje = tilmeldt, kryds = afbud, ur = afventer svar.
          const attendanceBar = (yes, no, pend) => {
            const badge = (Icon, n, color, tint, label) => (
              <span title={`${n} ${label}`} className="inline-flex items-center gap-1 rounded-full px-2 py-1" style={{ background: tint }}>
                <Icon size={13} style={{ color }} strokeWidth={2.4} />
                <b style={{ color }}>{n}</b>
              </span>
            );
            return (
              <div className="flex items-center gap-1.5 text-xs">
                {badge(Shirt, yes, "#15803d", "#dcfce7", "tilmeldt")}
                {badge(X, no, "#be123c", "#ffe4e6", "afbud")}
                {badge(Clock, pend, "#b45309", "#fef3c7", "mangler svar")}
              </div>
            );
          };
          const renderRow = (u, i) => {
            if (u.ev) {
              const ev = u.ev;
              const myResp = (ev.responses || {})[myPersonId];
              const cancelled = ev.status === "cancelled";
              const yes = (ev.audience || []).filter((pid) => (ev.responses || {})[pid] === "yes").length;
              const no = (ev.audience || []).filter((pid) => (ev.responses || {})[pid] === "no").length;
              const pend = (ev.audience || []).filter((pid) => !((ev.responses || {})[pid])).length;
              const grey = cancelled || myResp === "no";
              return (
                <li key={i} onClick={() => setDetailEvent({ clubId: ev.clubId, eventId: ev.id })}
                  className={`border rounded-xl p-3 cursor-pointer hover:bg-slate-50 flex items-start gap-3 ${grey ? "opacity-60 bg-white border-slate-200" : "bg-white border-slate-200"}`}>
                  <DateBox ds={ev.date} />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-indigo-700 truncate">{ev.title}</div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-slate-600 capitalize truncate">{ev.date ? wd(ev.date) : "dato mangler"}{ev.start ? ` kl. ${ev.start}` : ""}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {ev.matchKind === "friendly" ? <Pill tone="amber">Holdkamp</Pill> : ev.matchKind === "training" ? <Pill tone="slate">Intern kamp</Pill> : null}
                        {cancelled && <Pill tone="red">Aflyst</Pill>}
                      </div>
                    </div>
                    <div className="flex items-end justify-between gap-2 mt-1.5">
                      <div className="flex items-center gap-4 text-sm text-slate-500">
                        {attendanceBar(yes, no, pend)}
                      </div>
                      <span className="text-indigo-700 text-sm font-medium shrink-0">Se kamp</span>
                    </div>
                  </div>
                </li>
              );
            }
            return (
              <li key={i} className="border border-slate-200 bg-white rounded-xl p-3 flex items-start gap-3 hover:bg-slate-50 cursor-pointer" onClick={() => { if (u.matchId && u.unplanned && u.home && onPlanLeagueMatch) { onPlanLeagueMatch(u.leagueId, u.matchId); } else if (u.matchId) { setDetailMatch({ leagueId: u.leagueId, matchId: u.matchId }); } }}>
                <div className="relative shrink-0">
                  <TeamLogo club={(container.clubs || []).find((c) => c.id === u.oppClubId)} name={u.opp} size={52} />
                  {u.date && <div className="absolute -bottom-1.5 -right-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-black leading-none" style={{ background: THEME.goldGrad, color: THEME.goldText }}>{new Date(u.date).getDate()}/{new Date(u.date).getMonth() + 1}</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-slate-900 truncate">{u.home ? "Hjemme mod" : "Ude mod"} {u.opp}</div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-slate-600 capitalize truncate">{u.date ? `${wd(u.date)}${u.block ? ` kl. ${u.block}` : ""}` : "ikke planlagt"}</span>
                    <Pill tone="blue">Ligakamp</Pill>
                  </div>
                  <div className="mt-1.5"><MatchProgressBar stage={u.procStage || 0} declined={u.awayDeclined} /></div>
                  {u.proposalPending && matchFilter !== "past" ? <div className="text-xs font-medium text-amber-700 mt-0.5">Forslag sendt · afventer modstanderens svar</div> : null}
                  {u.roleDL && matchFilter !== "past" ? <div className="text-xs font-medium text-amber-700 mt-0.5">{u.roleDL.label} {fmtDate(u.roleDL.date)}</div> : null}
                  {u.deadline && matchFilter !== "past" ? <div className="text-xs text-amber-600 mt-0.5">Spilles inden {fmtDate(u.deadline)}</div>
                    : (matchFilter === "past" && !u.played) ? <div className="text-xs text-slate-400 mt-0.5">ikke indrapporteret</div> : null}
                  <div className="flex items-end justify-between gap-2 mt-1.5">
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      {u.callStats ? attendanceBar(u.callStats.yes, u.callStats.no, u.callStats.pend) : null}
                    </div>
                    <span className="text-indigo-700 text-sm font-medium shrink-0">{u.awaitingHome ? "Afventer" : u.awayNeedsResponse ? "Svar →" : (u.unplanned && u.home) ? "Planlæg →" : "Se kamp"}</span>
                  </div>
                  {u.callStats && matchFilter !== "past" && ((u.callStats.yesN || []).length || (u.callStats.noN || []).length || (u.callStats.pendN || []).length) ? (
                    <div className="mt-1.5 pt-1.5 border-t border-slate-100 text-xs space-y-0.5">
                      {(u.callStats.yesN || []).length ? <div><span className="text-lime-700 font-semibold">Kan:</span> <span className="text-slate-600">{u.callStats.yesN.join(", ")}</span></div> : null}
                      {(u.callStats.noN || []).length ? <div><span className="text-rose-700 font-semibold">Kan ikke:</span> <span className="text-slate-600">{u.callStats.noN.join(", ")}</span></div> : null}
                      {(u.callStats.pendN || []).length ? <div><span className="text-amber-700 font-semibold">Mangler svar:</span> <span className="text-slate-600">{u.callStats.pendN.join(", ")}</span></div> : null}
                    </div>
                  ) : null}
                </div>
              </li>
            );
          };
          const buckets = matchFilter === "past" ? ["Denne uge", "Sidste uge", "Tidligere"] : ["Ikke planlagt", "Denne uge", "Næste uge", "Fremtidige"];
          const grouped = {}; buckets.forEach((b) => { grouped[b] = []; });
          list.forEach((u) => { grouped[bucketOf(u.date, matchFilter)].push(u); });
          return (
            <div className="space-y-4">
              {invEls}
              {buckets.filter((b) => grouped[b].length > 0).map((b) => (
                <div key={b}>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{b}</div>
                  <ul className="space-y-2">{grouped[b].map(renderRow)}</ul>
                </div>
              ))}
            </div>
          );
        })()}
      </Section>

      {detailEvent && <EventDetailModal container={container} clubId={detailEvent.clubId} eventId={detailEvent.eventId} myPersonId={myPersonId} onRespond={onEventRespond} onCancel={onEventCancel} onReactivate={onEventReactivate} onDelete={onEventDelete} onUpdate={onEventUpdate} onReportResult={onReportEventResult} onClose={() => setDetailEvent(null)} />}

      {captainOffers && captainOffers.length > 0 && (
        <Section title="Tilbud om kaptajnrolle" icon={Crown} right={<Pill tone="amber">{captainOffers.length}</Pill>}>
          <p className="text-sm text-slate-500 mb-3">Du er blevet tilbudt at overtage kaptajnrollen. Accepterer du, bliver du kaptajn for holdet.</p>
          <ul className="space-y-2">
            {captainOffers.map((o) => (
              <li key={o.id} className="border border-amber-200 bg-amber-50 rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-sm">Kaptajnrollen for <b>{o.teamName}</b> tilbydes dig{o.fromName ? <> af <b>{o.fromName}</b></> : ""}.</div>
                <div className="flex gap-2">
                  <button onClick={() => onAcceptCaptain(o.id)} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Acceptér</button>
                  <button onClick={() => onDeclineCaptain(o.id)} className="border border-rose-300 text-rose-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50">Afvis</button>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {incomingRequests && incomingRequests.length > 0 && (
        <Section title="Ansøgninger til dine hold" icon={Bell} right={<Pill tone="amber">{incomingRequests.length}</Pill>}>
          <p className="text-sm text-slate-500 mb-3">Følgende spillere ønsker at blive medlem af et af dine hold. Godkend eller afvis ansøgningen.</p>
          <ul className="space-y-2">
            {incomingRequests.map((r) => (
              <li key={r.id} className="border border-amber-200 bg-amber-50 rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-sm"><b>{r.name}</b>{r.email ? <span className="text-slate-400"> · {r.email}</span> : ""} vil tilmelde sig <b>{r.teamName}</b></div>
                <div className="flex gap-2">
                  <button onClick={() => onApproveRequest(r.id)} className="bg-lime-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-lime-700">Godkend</button>
                  <button onClick={() => onDeclineRequest(r.id)} className="border border-rose-300 text-rose-700 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-rose-50">Afvis</button>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {myRequests.length > 0 && (
        <Section title="Afventer accept på holdtilmelding" icon={Clock} right={<Pill tone="amber">{myRequests.length}</Pill>}>
          <ul className="space-y-2">
            {myRequests.map((r) => (
              <li key={r.id} className="border border-amber-200 bg-amber-50 rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-sm">Tilmelding til <b>{r.teamName}</b> · <span className="text-amber-700">afventer kaptajnens accept</span></div>
                <button onClick={() => onGoJoin && onGoJoin()} className="text-indigo-700 text-sm font-medium hover:underline">Se holdtilmelding</button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {(() => {
        const amCaptain = (container.clubs || []).some((c) => { const cap = c.players.find((p) => p.id === c.captainId); return cap && cap.personId === myPersonId; });
        if (!amCaptain) return null;
        const myClubIds = (container.clubs || []).filter((c) => { const cap = (c.players || []).find((p) => p.id === c.captainId); return cap && cap.personId === myPersonId; }).map((c) => c.id);
        const openLeagues = (container.leagues || []).filter((lg) => lg.status === "open" && !(lg.registrationDeadline && isoDate(new Date()) > lg.registrationDeadline) && (lg.audience !== "selected" || (lg.invitedClubs || []).some((id) => myClubIds.includes(id))));
        if (openLeagues.length === 0) return null;
        return (
          <Section title="Åbne ligaer – tilmelding" icon={Trophy} right={<Pill tone="lime">{openLeagues.length}</Pill>}>
            <p className="text-sm text-slate-500 mb-3">Disse ligaer er åbne for tilmelding. Tryk for at tilmelde dit hold.</p>
            <ul className="space-y-2">
              {openLeagues.map((lg) => {
                const myTeam = (lg.teams || []).find((t) => myClubIds.includes(t.clubId));
                return (
                <li key={lg.id} className="border border-slate-200 bg-white rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 flex-wrap hover:bg-slate-50">
                  <div>
                    <div className="font-medium text-slate-800">{lg.name}</div>
                    <div className="text-xs text-slate-500">
                      {(lg.teams || []).length} hold tilmeldt{lg.maxTeams ? ` af maks. ${lg.maxTeams}` : ""}
                      {lg.minTeams ? ` · min. ${lg.minTeams} hold` : ""}
                      {lg.registrationDeadline ? ` · frist ${fmtDate(lg.registrationDeadline)}` : ""}
                    </div>
                    {(lg.minTeams && (lg.teams || []).length < lg.minTeams) ? <div className="text-xs text-amber-600">Mangler {lg.minTeams - (lg.teams || []).length} hold før ligaen kan starte</div>
                      : (lg.maxTeams && (lg.teams || []).length >= lg.maxTeams) ? <div className="text-xs text-rose-600">Ligaen er fuld</div> : null}
                    <div className="text-xs text-slate-500">{lg.config?.teamSize || lg.config?.playersPerTeam || 2} spillere pr. holdkamp · {matchesPerTie(lg.config)} {matchesPerTie(lg.config) === 1 ? "kamp" : "kampe"} pr. holdkamp</div>
                  </div>
                  {myTeam
                    ? <span className="inline-flex items-center gap-1.5 text-sm font-medium text-lime-700 bg-lime-50 border border-lime-200 rounded-lg px-3 py-1.5 shrink-0"><CheckCircle2 size={15} /> {myTeam.name} er tilmeldt</span>
                    : <button onClick={() => onGoJoin && onGoJoin(lg.id)} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-800 shrink-0">Tilmeld dig her</button>}
                </li>
                );
              })}
            </ul>
          </Section>
        );
      })()}

    </div>
  );
}

function PlayerPage({ state, container, update, updatePerson, playerId, onRespondFriendly, show = "all" }) {
  const [pwNew, setPwNew] = useState("");
  const [pwNew2, setPwNew2] = useState("");
  const [pwOpen, setPwOpen] = useState(false);
  const [picOpen, setPicOpen] = useState(true);
  const [addrOpen, setAddrOpen] = useState(true);
  const [phoneOpen, setPhoneOpen] = useState(true);
  const [birthOpen, setBirthOpen] = useState(true);
  const [handOpen, setHandOpen] = useState(true);
  const [ratingOpen, setRatingOpen] = useState(true);
  const [availOpen, setAvailOpen] = useState(show === "availability");
  const [pwMsg, setPwMsg] = useState("");
  const [editing, setEditing] = useState(false);
  let p = state.players.find((x) => x.id === playerId);
  let teamNm = p ? teamName(state, p.teamId) : null;
  if (!p && container) {
    for (const lg of container.leagues) { const f = lg.players.find((x) => x.id === playerId); if (f) { p = f; teamNm = lg.teams.find((t) => t.id === f.teamId)?.name; break; } }
    if (!p) for (const c of (container.clubs || [])) { const f = c.players.find((x) => x.id === playerId); if (f) { p = f; teamNm = c.name; break; } }
    if (!p) { const f = (container.players || []).find((x) => x.id === playerId); if (f) { p = f; teamNm = null; } }
  }
  if (!p) return <Section title="Min side" icon={Users}><Empty>Spilleren blev ikke fundet.</Empty></Section>;
  // Spillerens id i den aktive liga (kan afvige fra login-id'et i den person-baserede model)
  const myLeagueId = state.players.find((x) => x.personId === p.personId)?.id || playerId;
  const setField = (patch) => {
    if (p.personId && updatePerson) updatePerson(p.personId, patch);
    else update((s) => ({ ...s, players: s.players.map((x) => x.id === playerId ? { ...x, ...patch } : x) }));
  };
  const nameParts = (p.name || "").trim().split(/\s+/).filter(Boolean);
  const fName = nameParts[0] || "";
  const lName = nameParts.slice(1).join(" ");
  const setName = (first, last) => setField({ name: `${(first || "").trim()} ${(last || "").trim()}`.replace(/\s+/g, " ").trim() });
  const toggleSlot = (slotKey) => {
    // Simpelt: kan spille / ikke angivet. Rydder gamle niveauer (meget/rød) for slotten.
    const av = p.availability || [], st = p.availabilityStrong || [], no = p.availabilityNo || [];
    const isOn = av.includes(slotKey) || st.includes(slotKey);
    const rmAv = av.filter((k) => k !== slotKey), rmSt = st.filter((k) => k !== slotKey), rmNo = no.filter((k) => k !== slotKey);
    const nextAv = isOn ? rmAv : [...rmAv, slotKey];
    setField({ availability: nextAv, availabilityStrong: rmSt, availabilityNo: rmNo });
  };
  const AVATARS = ["🎾", "🏆", "🔥", "⭐", "🦊", "🐼", "🚀", "🎯", "🦁", "🐧"];
  const onAvatarFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 256;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        setField({ avatar: canvas.toDataURL("image/jpeg", 0.82) });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="space-y-6">

      {show !== "availability" && (() => {
        const handLbl = p.hand === "right" ? "Højrehåndet" : p.hand === "left" ? "Venstrehåndet" : "—";
        const sideLbl = p.side === "left" ? "Venstre" : p.side === "right" ? "Højre" : p.side === "both" ? "Begge" : "—";
        const birthLbl = p.birthDate ? new Date(p.birthDate + "T00:00:00").toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" }) : "—";
        const phoneLbl = p.phone ? p.phone.replace(/(\d{2})(?=\d)/g, "$1 ").trim() : "—";
        const addrParts = [p.street, [p.zip, p.city].filter(Boolean).join(" ")].filter(Boolean);
        const addrLbl = addrParts.length ? addrParts.join(", ") : "—";
        const SummaryRow = ({ label, value }) => (
          <div className="flex items-baseline justify-between gap-3 py-2 border-b border-slate-100 last:border-0">
            <span className="text-xs text-slate-500 shrink-0">{label}</span>
            <span className="text-sm font-semibold text-slate-800 text-right min-w-0 truncate">{value}</span>
          </div>
        );
        return (
      <Section title="Mine oplysninger" icon={Users}
        right={<button onClick={() => { setEditing((e) => !e); setPwOpen(false); setPwMsg(""); }} className={`flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg ${editing ? "bg-lime-600 text-white hover:bg-lime-700" : "bg-indigo-700 text-white hover:bg-indigo-800"}`}>{editing ? <><Check size={15} /> Færdig</> : <><Settings size={15} /> Rediger</>}</button>}>
        {!editing && (
          <div>
            <div className="flex items-center gap-4 mb-3">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-indigo-100 text-indigo-800 grid place-items-center text-2xl font-bold shrink-0">
                {p.avatar ? (String(p.avatar).startsWith("data:") ? <img src={p.avatar} alt="" className="w-full h-full object-cover" /> : <span>{p.avatar}</span>) : <span>{(p.name || "?").trim().charAt(0).toUpperCase()}</span>}
              </div>
              <div className="min-w-0">
                <div className="font-black text-lg text-slate-900 truncate">{p.name || "—"}</div>
                <div className="text-sm text-slate-500 truncate">{p.email || ""}</div>
              </div>
            </div>
            <SummaryRow label="Mobilnummer" value={phoneLbl} />
            <SummaryRow label="Fødselsdato" value={birthLbl} />
            <SummaryRow label="Spillehånd" value={handLbl} />
            <SummaryRow label="Favoritside" value={sideLbl} />
            <SummaryRow label="Spilleniveau" value={p.rating != null && p.rating !== "" ? String(p.rating) : "—"} />
            <SummaryRow label="Adresse" value={addrLbl} />
            <p className="text-xs text-slate-400 mt-3">Tryk på <b>Rediger</b> øverst for at ændre dine oplysninger.</p>
          </div>
        )}
        {editing && (<>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Fornavn</label>
            <input value={fName} onChange={(e) => setName(e.target.value, lName)} placeholder="fx Anna"
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Efternavn</label>
            <input value={lName} onChange={(e) => setName(fName, e.target.value)} placeholder="fx Sørensen"
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Email</label>
            <input value={p.email || ""} readOnly disabled title="Emailen blev valgt ved oprettelsen og kan ikke ændres"
              className="border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed rounded-lg px-3 py-2 text-sm w-full" />
            <p className="text-xs text-slate-400 mt-1">Emailen blev valgt ved oprettelsen og kan ikke ændres.</p>
          </div>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Profilbillede</div>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-indigo-100 text-indigo-800 grid place-items-center text-2xl font-bold shrink-0">
              {p.avatar ? (String(p.avatar).startsWith("data:") ? <img src={p.avatar} alt="" className="w-full h-full object-cover" /> : <span>{p.avatar}</span>)
                : <span>{(p.name || "?").trim().charAt(0).toUpperCase()}</span>}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer bg-indigo-700 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-800">
                  Upload fra kamerarulle
                  <input type="file" accept="image/*" capture="user" className="hidden" onChange={onAvatarFile} />
                </label>
                {p.avatar && <button onClick={() => setField({ avatar: null })} className="text-sm text-slate-500 hover:text-slate-800 px-2 py-1.5">Fjern</button>}
              </div>
              <div className="text-xs text-slate-500 mt-2 mb-1">…eller vælg en avatar</div>
              <div className="flex flex-wrap gap-1.5">
                {AVATARS.map((a) => (
                  <button key={a} onClick={() => setField({ avatar: a })}
                    className={`w-9 h-9 rounded-full grid place-items-center text-lg border ${p.avatar === a ? "border-indigo-600 ring-2 ring-indigo-200" : "border-slate-200 hover:bg-slate-50"}`}>{a}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <button onClick={() => setPhoneOpen((o) => !o)} className="w-full flex items-center justify-between text-left">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Mobilnummer</span>
            <ChevronRight size={16} className={`text-slate-400 transition-transform ${phoneOpen ? "rotate-90" : ""}`} />
          </button>
          {phoneOpen && (
            <div className="mt-3">
              <input value={p.phone || ""} onChange={(e) => setField({ phone: e.target.value.replace(/\D/g, "").slice(0, 8) })} placeholder="fx 12345678" inputMode="numeric" type="tel" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
              {p.phone && p.phone.length !== 8 && <p className="text-xs text-amber-600 mt-1">Et dansk mobilnummer består af 8 cifre.</p>}
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <button onClick={() => setBirthOpen((o) => !o)} className="w-full flex items-center justify-between text-left">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Fødselsdato</span>
            <ChevronRight size={16} className={`text-slate-400 transition-transform ${birthOpen ? "rotate-90" : ""}`} />
          </button>
          {birthOpen && (
            <div className="mt-3">
              <input type="date" value={p.birthDate || ""} onClick={(e) => { try { e.target.showPicker(); } catch (err) {} }} onChange={(e) => setField({ birthDate: e.target.value || null })} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full cursor-pointer" />
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <button onClick={() => setHandOpen((o) => !o)} className="w-full flex items-center justify-between text-left">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Spillehånd</span>
            <ChevronRight size={16} className={`text-slate-400 transition-transform ${handOpen ? "rotate-90" : ""}`} />
          </button>
          {handOpen && (
            <div className="mt-3 flex flex-wrap gap-2">
              {[["right", "Højrehåndet"], ["left", "Venstrehåndet"]].map(([val, label]) => (
                <button key={val} onClick={() => setField({ hand: p.hand === val ? null : val })} className={`px-3 py-1.5 text-sm font-semibold rounded-lg border ${p.hand === val ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}>{label}</button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-3">Favoritside på banen</span>
          <div className="flex flex-wrap gap-2">
            {[["left", "Venstre"], ["right", "Højre"], ["both", "Begge"]].map(([val, label]) => (
              <button key={val} onClick={() => setField({ side: p.side === val ? null : val })} className={`px-3 py-1.5 text-sm font-semibold rounded-lg border ${p.side === val ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}>{label}</button>
            ))}
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <button onClick={() => setRatingOpen((o) => !o)} className="w-full flex items-center justify-between text-left">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Spilleniveau (DPF-rating)</span>
            <ChevronRight size={16} className={`text-slate-400 transition-transform ${ratingOpen ? "rotate-90" : ""}`} />
          </button>
          {ratingOpen && (
            <div className="mt-3">
              <RatingField value={p.rating} onChange={(v) => setField({ rating: v })} />
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <button onClick={() => setAddrOpen((o) => !o)} className="w-full flex items-center justify-between text-left">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Adresse</span>
            <ChevronRight size={16} className={`text-slate-400 transition-transform ${addrOpen ? "rotate-90" : ""}`} />
          </button>
          {addrOpen && (
            <div className="mt-3 space-y-3">
              <div>
                <label className="text-xs text-slate-500 block mb-1">Vejnavn og husnummer</label>
                <input value={p.street || ""} onChange={(e) => setField({ street: e.target.value })} placeholder="fx Heimdalsgade 35" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Postnr.</label>
                  <input value={p.zip || ""} onChange={(e) => setField({ zip: e.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="fx 2200" inputMode="numeric" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 block mb-1">By</label>
                  <input value={p.city || ""} onChange={(e) => setField({ city: e.target.value })} placeholder="fx København" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <button onClick={() => { setPwOpen((o) => !o); setPwMsg(""); }} className="w-full flex items-center justify-between text-left">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Skift adgangskode</span>
            <ChevronRight size={16} className={`text-slate-400 transition-transform ${pwOpen ? "rotate-90" : ""}`} />
          </button>
          {pwOpen && (
            <div className="mt-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Ny adgangskode</label>
                  <input type="password" value={pwNew} onChange={(e) => { setPwNew(e.target.value); setPwMsg(""); }} placeholder="Ny adgangskode"
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Gentag ny adgangskode</label>
                  <input type="password" value={pwNew2} onChange={(e) => { setPwNew2(e.target.value); setPwMsg(""); }} placeholder="Gentag ny adgangskode"
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <button onClick={() => {
                    if (!pwNew) { setPwMsg("Indtast en ny adgangskode."); return; }
                    if (pwNew !== pwNew2) { setPwMsg("Adgangskoderne er ikke ens – prøv igen."); return; }
                    setField({ password: pwNew }); setPwNew(""); setPwNew2(""); setPwMsg("ok");
                  }} disabled={!pwNew || !pwNew2}
                  className="bg-slate-800 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-900">Skift adgangskode</button>
                {pwMsg === "ok" ? <span className="text-sm text-lime-700">Adgangskoden er ændret.</span>
                  : pwMsg ? <span className="text-sm text-rose-600">{pwMsg}</span> : null}
              </div>
            </div>
          )}
        </div>
        </>)}

      </Section>
      );
      })()}

      {show !== "info" && (
      <Section title="Min tilgængelighed (heatmap)" icon={CalendarClock} onTitleClick={() => setAvailOpen((o) => !o)}
        right={<button onClick={() => setAvailOpen((o) => !o)} className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"><span>{availOpen ? "Skjul" : "Vis"}</span><ChevronRight size={16} className={`transition-transform ${availOpen ? "rotate-90" : ""}`} /></button>}>
        {availOpen && (
          <>
            <p className="text-sm text-slate-500 mb-2">Marker de faste ugentlige tidspunkter i 2-timers vinduer, hvor du typisk kan spille. <b>Tryk</b> for at slå til eller fra.</p>
            <div className="flex flex-wrap items-center gap-3 mb-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-slate-100 inline-block" /> Ikke angivet</span>
              <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-lime-500 inline-block" /> Kan spille</span>
            </div>
            <AvailabilityGrid availability={p.availability} availabilityStrong={p.availabilityStrong} availabilityNo={p.availabilityNo} onToggle={toggleSlot} />
            <div className="mt-6 border-t border-slate-100 pt-4">
              <div className="text-sm font-medium text-slate-700 mb-1 flex items-center gap-2"><AlertTriangle size={15} className="text-amber-500" /> Blokerede datoer & ferie</div>
              <p className="text-sm text-slate-500 mb-3">Har du enkelte datoer eller en hel ferieperiode, hvor du ikke kan spille, så blokér dem her. De tæller som utilgængelige, selvom dit heatmap ellers siger, at du normalt kan spille den ugedag.</p>
              <BlockedDatesEditor blocked={p.blocked || []} onChange={(next) => setField({ blocked: next })} />
            </div>
          </>
        )}
      </Section>
      )}
    </div>
  );
}

function RatingField({ value, onChange }) {
  const lvl = dpfLevel(value);
  return (
    <div>
      <label className="text-xs text-slate-500 block mb-1">Spiller-rating (DPF-rangering)</label>
      <div className="flex items-center gap-2 flex-wrap">
        <select value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : parseFloat(e.target.value))}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
          <option value="">Ikke angivet</option>
          {ratingOptions().map((r) => <option key={r} value={r}>{fmtRating(r)}</option>)}
        </select>
        {lvl && <Pill tone="blue">{lvl.name} ({fmtRange(lvl)})</Pill>}
      </div>
      {lvl && <p className="text-xs text-slate-500 mt-1">{lvl.desc}</p>}
    </div>
  );
}

function MapsButton({ address, label = "Åbn i Google Maps", small }) {
  if (!address) return null;
  return (
    <a href={mapsUrl(address)} target="_blank" rel="noreferrer"
      className={`inline-flex items-center gap-1 text-indigo-700 hover:underline ${small ? "text-xs" : "text-sm"}`}>
      <MapPin size={small ? 12 : 14} /> {label}
    </a>
  );
}

function BlockedDatesEditor({ blocked = [], onChange }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const fmt = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("da-DK", { day: "numeric", month: "short", year: "numeric" });
  const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000) + 1;
  const add = () => {
    if (!from) return;
    const t = to && to >= from ? to : from;
    const next = [...blocked, { from, to: t }].sort((a, b) => a.from.localeCompare(b.from));
    onChange(next); setFrom(""); setTo("");
  };
  const remove = (i) => onChange(blocked.filter((_, j) => j !== i));
  return (
    <div>
      <div className="flex flex-wrap items-end gap-2 mb-3">
        <div>
          <label className="text-xs text-slate-500 block mb-1">Fra dato</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="text-xs text-slate-500 block mb-1">Til dato (valgfri)</label>
          <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
        </div>
        <button onClick={add} disabled={!from}
          className="bg-rose-600 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-rose-700">Bloker dato(er)</button>
      </div>
      {blocked.length === 0 ? (
        <p className="text-sm text-slate-400">Ingen blokerede datoer. Lad "Til dato" stå tom for at blokere en enkelt dag, eller vælg både fra og til for fx en ferieperiode.</p>
      ) : (
        <ul className="space-y-1.5">
          {blocked.map((r, i) => (
            <li key={i} className="flex items-center justify-between bg-rose-50 rounded-lg px-3 py-2 text-sm">
              <span className="flex items-center gap-2">
                <X size={13} className="text-rose-600" />
                {r.from === (r.to || r.from) ? fmt(r.from) : <>{fmt(r.from)} – {fmt(r.to)} <span className="text-slate-400 text-xs">({days(r.from, r.to)} dage)</span></>}
              </span>
              <button onClick={() => remove(i)} className="text-slate-400 hover:text-rose-700 text-xs font-medium">Fjern</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AvailabilityGrid({ availability, availabilityStrong = [], availabilityNo = [], onToggle, readOnly = false, heat = null, hideNumbers = false, warm = false }) {
  return (
    <div className="w-full">
      <table className="w-full table-fixed border-separate border-spacing-1 text-xs">
        <colgroup><col style={{ width: "2.6rem" }} />{DAY_KEYS.map((d) => <col key={d} />)}</colgroup>
        <thead>
          <tr>
            <th></th>
            {DAY_KEYS.map((d) => <th key={d} className="text-slate-500 font-medium pb-1">{d}</th>)}
          </tr>
        </thead>
        <tbody>
          {BLOCKS.map((b) => (
            <tr key={b}>
              <td className="text-slate-500 pr-1 text-right whitespace-nowrap text-[10px]">{blockLabel(b)}</td>
              {DAY_KEYS.map((d) => {
                const key = `${d}-${b}`;
                if (heat) {
                  const n = heat[key] || 0;
                  const bg = warm
                    ? (n === 0 ? "bg-slate-100 text-slate-300"
                      : n <= 1 ? "bg-amber-200 text-amber-900"
                      : n <= 3 ? "bg-orange-300 text-orange-900"
                      : n <= 5 ? "bg-orange-500 text-white"
                      : "bg-rose-600 text-white")
                    : (n === 0 ? "bg-slate-100 text-slate-300"
                      : n <= 1 ? "bg-lime-100 text-lime-800"
                      : n <= 3 ? "bg-lime-300 text-lime-900"
                      : "bg-lime-500 text-white");
                  return <td key={key} className={`h-7 rounded text-center align-middle font-semibold ${bg}`}>{hideNumbers ? "" : (n || "")}</td>;
                }
                const on = availability.includes(key) || (availabilityStrong || []).includes(key);
                const cls = on ? "bg-lime-500 hover:bg-lime-600" : "bg-slate-100 hover:bg-slate-200";
                return (
                  <td key={key}>
                    <button
                      disabled={readOnly}
                      onClick={() => onToggle && onToggle(key)}
                      className={`w-full h-7 rounded transition-colors ${cls}`}
                      aria-label={key} title={on ? "Kan spille" : "Ikke angivet"}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Venskabskampe (uden turnering) ---------- */

function FriendlyPlanner({ container, friendlyState, friendlyUpdate, onCreate, onDelete, myClubId }) {
  const [opp, setOpp] = useState("");
  const others = (container.clubs || []).filter((c) => c.id !== myClubId);
  const mine = (container.friendlies || []).filter((f) => f.home === myClubId || f.away === myClubId);
  const oppName = (f) => (container.clubs || []).find((c) => c.id === (f.home === myClubId ? f.away : f.home))?.name || "?";

  return (
    <div className="space-y-6">
      <Section title="Venskabskampe" icon={CalendarClock} right={<Pill tone="slate">uden turnering</Pill>}>
        <p className="text-sm text-slate-500 mb-4">Planlæg venskabskampe mod andre hold uden at være tilmeldt en turnering. Vælg en modstander, find et tidspunkt (samme flow som i ligaen) og sæt holdkortet.</p>
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Modstander</label>
            <select value={opp} onChange={(e) => setOpp(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
              <option value="">Vælg hold…</option>
              {others.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <button onClick={() => { if (opp) { onCreate(opp); setOpp(""); } }} disabled={!opp}
            className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Opret venskabskamp</button>
        </div>
        {others.length === 0 && <p className="text-xs text-slate-400 mt-2">Der er ingen andre hold at spille mod endnu.</p>}
        {mine.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {mine.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 text-sm">
                <span>{f.home === myClubId ? "Hjemme" : "Ude"} mod <b>{oppName(f)}</b> {f.status === "scheduled" ? <Pill tone="lime">Aftalt {f.date ? fmtDate(f.date) : ""}</Pill> : f.status === "proposed" ? <Pill tone="amber">Forslag sendt</Pill> : <Pill tone="slate">Ikke aftalt</Pill>}</span>
                {f.status !== "played" && <button onClick={() => { if (confirm("Fjern denne venskabskamp?")) onDelete(f.id); }} className="text-rose-500 hover:text-rose-700"><X size={14} /></button>}
              </li>
            ))}
          </ul>
        )}
      </Section>

      {mine.length > 0
        ? <ScheduleAssistant state={friendlyState} update={friendlyUpdate} teamId={myClubId} />
        : <Empty>Opret en venskabskamp ovenfor for at planlægge tid og holdkort.</Empty>}
    </div>
  );
}


/* ---------- Planlæg & koordinér kampe (forslags-flow) ---------- */

function ScheduleAssistant({ state, update, teamId }) {
  const myTeamObj = state.teams.find((t) => t.id === teamId);
  const relevant = state.matches.filter(
    (m) => m.status !== "bye" && m.status !== "played" && (m.home === teamId || m.away === teamId)
  );

  const needsMe = [], waiting = [], confirmed = [];
  relevant.forEach((m) => {
    if (m.status === "scheduled") return confirmed.push(m);
    if (m.status === "unscheduled") return (m.home === teamId ? needsMe : waiting).push(m);
    if (m.status === "proposed") return (m.proposal?.by === teamId ? waiting : needsMe).push(m);
  });

  const [selected, setSelected] = useState((needsMe[0] || waiting[0] || confirmed[0])?.id || null);
  const [counterMode, setCounterMode] = useState(false);
  const [venueDraft, setVenueDraft] = useState(null);
  const emptyVenue = { name: "", address: "", postalCode: "", city: "" };
  const [newVenue, setNewVenue] = useState(emptyVenue);
  const [editVenueId, setEditVenueId] = useState(null);
  const [editVenue, setEditVenue] = useState(emptyVenue);
  const [draftSlot, setDraftSlot] = useState(null);
  const [lineup, setLineup] = useState([]);
  const [showHeat, setShowHeat] = useState(false);
  const [heatView, setHeatView] = useState("both");
  const [manualDate, setManualDate] = useState("");
  const [manualBlock, setManualBlock] = useState("18:00");
  const [callSpots, setCallSpots] = useState(state.config.teamSize || state.config.playersPerTeam);
  const [callDeadline, setCallDeadline] = useState("");
  const [callSelf, setCallSelf] = useState(true);
  const [callRecipients, setCallRecipients] = useState(null); // null = alle spillere på holdet
  const [showNewVenue, setShowNewVenue] = useState(false);

  const need = state.config.playersPerTeam;
  const lockedSlots = Math.max(need, state.config.teamSize || need); // pladser låst til ligaopsætningen

  const select = (id) => { setSelected(id); setCounterMode(false); setVenueDraft(null); setDraftSlot(null); setLineup([]); setEditVenueId(null); setManualDate(""); setCallRecipients(null); };

  const match = state.matches.find((m) => m.id === selected);
  const iAmHome = match && match.home === teamId;
  const dl = match ? roundDeadline(state, match.round) : null;
  // Rullegardin over de spillesteder, dette hold selv har oprettet før
  const myVenues = myTeamObj?.venues || [];
  const selectedVenueId = venueDraft || myVenues[0]?.id || "";
  const selectedVenue = myVenues.find((v) => v.id === selectedVenueId) || null;
  const addNewVenue = () => {
    const name = newVenue.name.trim();
    if (!name || !newVenue.address.trim() || !newVenue.city.trim()) return;
    const id = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
    const v = { id, name, address: newVenue.address.trim(), postalCode: newVenue.postalCode.trim(), city: newVenue.city.trim() };
    update((s) => ({ ...s, teams: s.teams.map((t) => t.id === teamId ? { ...t, venues: [...(t.venues || []), v] } : t) }));
    setVenueDraft(id); setNewVenue(emptyVenue);
  };
  const startEditVenue = (v) => { setEditVenueId(v.id); setEditVenue({ name: v.name || "", address: v.address || "", postalCode: v.postalCode || "", city: v.city || "" }); };
  const saveEditVenue = () => {
    if (!editVenue.name.trim() || !editVenue.address.trim() || !editVenue.city.trim()) return;
    update((s) => ({ ...s, teams: s.teams.map((t) => t.id === teamId ? { ...t, venues: (t.venues || []).map((v) => v.id === editVenueId ? { ...v, name: editVenue.name.trim(), address: editVenue.address.trim(), postalCode: editVenue.postalCode.trim(), city: editVenue.city.trim() } : v) } : t) }));
    setEditVenueId(null);
  };
  const removeVenue = (id) => {
    update((s) => ({ ...s, teams: s.teams.map((t) => t.id === teamId ? { ...t, venues: (t.venues || []).filter((v) => v.id !== id) } : t) }));
    if (venueDraft === id) setVenueDraft(null);
    if (editVenueId === id) setEditVenueId(null);
  };

  const proposeMode = match && match.status === "unscheduled" && iAmHome;
  const incoming = match && match.status === "proposed" && match.proposal.by !== teamId;
  const showSuggest = match && (proposeMode || counterMode || incoming);

  const suggestions = useMemo(
    () => (showSuggest ? suggestSlots(state, match, { deadline: dl }) : []),
    [state, match?.id, showSuggest, dl]
  );

  // Nulstil kladde ved kampskift; forudfyld holdkort ved indgående forslag
  useEffect(() => {
    setDraftSlot(null);
    setCounterMode(false);
    if (match && match.status === "proposed" && match.proposal.by !== teamId) {
      const p = match.proposal;
      setLineup(freeAt(state, teamId, p.date, p.block).map((x) => x.id).slice(0, need));
    } else {
      setLineup([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, match?.status, match?.proposal?.by]);

  const myFreeOf = (slot) => (iAmHome ? slot.homeFree : slot.awayFree);
  const pickDraft = (slot) => { setDraftSlot(slot); setLineup(myFreeOf(slot).slice(0, need).map((p) => p.id)); if (slot?.dISO) setManualDate(slot.dISO); if (slot?.block) setManualBlock(slot.block); };
  const toggleLineup = (id) => setLineup((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  // Manuel dato/tid – kan altid bruges, uanset om der er anbefalede tider
  const applyManual = () => {
    if (!manualDate || !match) return;
    const lookupBlock = blockForTime(manualBlock);
    const homeFree = freeAt(state, match.home, manualDate, lookupBlock);
    const awayFree = freeAt(state, match.away, manualDate, lookupBlock);
    const slot = { key: `manual-${manualDate}-${manualBlock}`, dISO: manualDate, block: manualBlock, homeFree, awayFree, manual: true };
    setDraftSlot(slot);
    setLineup((iAmHome ? homeFree : awayFree).slice(0, need).map((p) => p.id));
  };
  // Alle holdets spillere kan altid vælges til holdkortet – også dem der ikke har markeret tidspunktet.
  const draftCandidates = draftSlot ? playersOfTeam(state, teamId) : [];
  const draftFreeIds = draftSlot ? myFreeOf(draftSlot).map((p) => p.id) : [];

  const patch = (fields, extra = {}) =>
    update((s) => ({
      ...s,
      matches: s.matches.map((m) => (m.id === match.id ? { ...m, ...fields, ...extra } : m)),
    }));

  // Kaptajnen kan svare på vegne af en spiller (fx efter besked uden for appen)
  const setPlayerResponse = (pid, answer) => {
    const c = match.call; if (!c) return;
    const responses = { ...c.responses };
    let order = c.order.filter((x) => x !== pid);
    if (answer === "yes") { responses[pid] = "yes"; order = [...order, pid]; }
    else if (answer === "no") { responses[pid] = "no"; }
    else { delete responses[pid]; }
    const nm = playerName(state, pid);
    patch({
      call: { ...c, responses, order, lastResponse: { playerId: pid, answer: answer || "clear", at: Date.now() }, log: [...(c.log || []), { playerId: pid, answer: answer || "clear", at: Date.now() }] },
      lastNote: `${myTeamObj.name}s kaptajn svarede for ${nm}: ${answer === "yes" ? "kan spille" : answer === "no" ? "kan ikke" : "svar nulstillet"}.`,
    });
  };
  const removeFromCall = (pid) => {
    const c = match.call; if (!c) return;
    const responses = { ...c.responses }; delete responses[pid];
    const order = c.order.filter((x) => x !== pid);
    const invited = (c.invited || playersOfTeam(state, c.team || match.home).map((p) => p.id)).filter((x) => x !== pid);
    patch({ call: { ...c, responses, order, invited }, lastNote: `${playerName(state, pid)} blev fjernet fra kampen.` });
  };

  const sendProposal = (slot) => {
    if (!selectedVenue) { alert("Vælg eller opret et spillested først."); return; }
    patch({
      status: "proposed", venue: { name: selectedVenue.name, address: fullAddress(selectedVenue) },
      proposal: { by: teamId, date: slot.dISO, block: slot.block, lineup: { [teamId]: lineup } },
      lastNote: `${myTeamObj.name} foreslog ${fmtDate(slot.dISO)} kl. ${slot.block} på ${selectedVenue.name} og valgte holdkort (${lineup.length} spillere).`,
    });
    setDraftSlot(null);
  };

  // --- Intern indkaldelse af eget hold (før forslag sendes til udehold) ---
  const teamCaptainId = myTeamObj?.captainId;
  const createCall = () => {
    if (!draftSlot) return;
    if (!selectedVenue) { alert("Vælg eller opret et spillested først."); return; }
    const spots = lockedSlots;
    patch({
      call: {
        team: teamId, date: draftSlot.dISO, block: draftSlot.block, spots,
        deadline: callDeadline || null,
        captainIncluded: callSelf, captainId: teamCaptainId,
        venue: { name: selectedVenue.name, address: fullAddress(selectedVenue) },
        responses: callSelf && teamCaptainId ? { [teamCaptainId]: "yes" } : {},
        order: callSelf && teamCaptainId ? [teamCaptainId] : [],
      },
      lastNote: `${myTeamObj.name}s kaptajn har indkaldt holdet til ${fmtDate(draftSlot.dISO)} kl. ${draftSlot.block}.`,
    });
    setDraftSlot(null);
  };
  const cancelCall = () => patch({ call: null, lastNote: "Indkaldelsen til eget hold blev annulleret." });
  // Skift spillested senere (fx ved ændringer) – opdaterer den aktive indkaldelse eller det foreslåede/planlagte spillested
  const changeVenue = (vid) => {
    const v = myVenues.find((x) => x.id === vid);
    if (!v) return;
    const nv = { name: v.name, address: fullAddress(v) };
    if (match.call) patch({ call: { ...match.call, venue: nv }, lastNote: `Spillestedet blev ændret til ${v.name}.` });
    else patch({ venue: nv, lastNote: `Spillestedet blev ændret til ${v.name}.` });
  };
  // Send tidspunktet til egne spillere (kræver at både spillested og tid er valgt)
  const myTeamPlayers = playersOfTeam(state, teamId);
  const recipientIds = callRecipients ?? myTeamPlayers.map((p) => p.id);
  const toggleRecipient = (pid) => setCallRecipients((cur) => { const base = cur ?? myTeamPlayers.map((p) => p.id); return base.includes(pid) ? base.filter((x) => x !== pid) : [...base, pid]; });
  const sendToPlayers = () => {
    if (!selectedVenue) { alert("Vælg eller opret et spillested først."); return; }
    if (!manualDate || !manualBlock) { alert("Vælg et tidspunkt først."); return; }
    let invited = [...recipientIds];
    if (callSelf && teamCaptainId && !invited.includes(teamCaptainId)) invited = [...invited, teamCaptainId];
    if (invited.length === 0) { alert("Vælg mindst én spiller, forespørgslen skal sendes til."); return; }
    patch({
      call: {
        team: teamId, date: manualDate, block: manualBlock, spots: lockedSlots,
        deadline: callDeadline || null, invited,
        captainIncluded: callSelf, captainId: teamCaptainId,
        venue: { name: selectedVenue.name, address: fullAddress(selectedVenue) },
        responses: callSelf && teamCaptainId ? { [teamCaptainId]: "yes" } : {},
        order: callSelf && teamCaptainId ? [teamCaptainId] : [],
      },
      lastNote: `${myTeamObj.name}s kaptajn har sendt tidspunktet til ${invited.length} spiller(e): ${fmtDate(manualDate)} kl. ${manualBlock} på ${selectedVenue.name}.`,
    });
    setDraftSlot(null);
  };
  const addToCall = (pid) => {
    const c = match.call; if (!c) return;
    const invited = c.invited || playersOfTeam(state, c.team || match.home).map((p) => p.id);
    if (invited.includes(pid)) return;
    patch({ call: { ...c, invited: [...invited, pid] }, lastNote: `${playerName(state, pid)} blev også inviteret til kampen.` });
  };
  const sendCallToAway = () => {
    const c = match.call; if (!c) return;
    const confirmed = c.order.slice(0, c.spots);
    if (confirmed.length < need) { alert("Der er endnu ikke nok spillere til et holdkort."); return; }
    patch({
      status: "proposed", venue: c.venue,
      proposal: { by: teamId, date: c.date, block: c.block, lineup: { [teamId]: confirmed } },
      call: null,
      lastNote: `${myTeamObj.name} har samlet holdet og sendt forslag til ${teamName(state, match.away)}.`,
    });
  };

  // --- Udeholdets indkaldelse (som svar på hjemmeholdets forslag) ---
  // counter=false: indkald til hjemmeholdets foreslåede tid → godkendelse planlægger kampen.
  // counter=true: indkald til et NYT tidspunkt → godkendelse sender modforslag til hjemmeholdet.
  const startAwayCall = (counter, date, block) => {
    const cap = myTeamObj?.captainId;
    patch({
      call: {
        team: teamId, counter, date, block,
        spots: lockedSlots,
        deadline: callDeadline || null, captainIncluded: callSelf, captainId: cap,
        venue: match.venue,
        responses: callSelf && cap ? { [cap]: "yes" } : {},
        order: callSelf && cap ? [cap] : [],
      },
      lastNote: `${myTeamObj.name}s kaptajn har indkaldt holdet til ${fmtDate(date)} kl. ${block}.`,
    });
    setCounterMode(false); setDraftSlot(null);
  };
  const approveOrCounterFromCall = () => {
    const c = match.call; if (!c) return;
    const confirmed = c.order.slice(0, c.spots);
    if (confirmed.length < need) { alert("Ikke nok spillere har meldt sig endnu."); return; }
    if (!c.counter) {
      patch({
        status: "scheduled", date: c.date, block: c.block, venue: c.venue,
        lineup: { ...(match.proposal?.lineup || {}), [teamId]: confirmed },
        proposal: null, call: null,
        lastNote: `Aftalt af ${myTeamObj.name}. Husk at hjemmeholdet booker en bane på spillestedet.`,
      });
    } else {
      patch({
        status: "proposed", venue: match.venue,
        proposal: { by: teamId, date: c.date, block: c.block, lineup: { [teamId]: confirmed } },
        call: null,
        lastNote: `${myTeamObj.name} foreslog et nyt tidspunkt: ${fmtDate(c.date)} kl. ${c.block}.`,
      });
    }
  };
  const counterPropose = (slot) => {
    patch({
      status: "proposed",
      proposal: { by: teamId, date: slot.dISO, block: slot.block, lineup: { [teamId]: lineup } },
      lastNote: `${myTeamObj.name} foreslog en anden tid: ${fmtDate(slot.dISO)} kl. ${slot.block}, og valgte holdkort.`,
    });
    setCounterMode(false); setDraftSlot(null);
  };
  const approve = () => {
    const p = match.proposal;
    patch({
      status: "scheduled", date: p.date, block: p.block, proposal: null,
      lineup: { ...(p.lineup || {}), [teamId]: [] },
      lastNote: `Aftalt af ${myTeamObj.name}. Husk at hjemmeholdet booker en bane på spillestedet.`,
    });
  };
  const decline = () => patch({
    status: "unscheduled", proposal: null,
    lastNote: `${myTeamObj.name} afslog forslaget. Hjemmeholdet kan sende et nyt.`,
  });
  const withdraw = () => patch({ status: "unscheduled", proposal: null, lastNote: null });
  const cancelBooking = () => patch({
    status: "unscheduled", proposal: null, lineup: null, date: null, block: null,
    lastNote: `Aftale annulleret af ${myTeamObj.name}.`,
  });

  const draftPanel = (onSend, label) => draftSlot ? (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <div className="text-sm font-medium text-slate-700 mb-1 capitalize">Holdkort til {fmtDate(draftSlot.dISO)} kl. {draftSlot.block}{draftSlot.manual ? " (manuel tid)" : ""}</div>
      <p className="text-xs text-slate-500 mb-3">Vælg {teamName(state, teamId)}s holdkort (mindst {need}). Tag gerne flere med som reserve.{draftSlot.manual ? " Ved manuel tid kan du vælge frit blandt alle holdets spillere." : ""}</p>
      <LineupPicker candidates={draftCandidates} selected={lineup} need={need} onToggle={toggleLineup} freeIds={draftFreeIds} />
      <button disabled={lineup.length < need} onClick={onSend}
        className="mt-3 bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-800">{label}</button>
    </div>
  ) : null;

  // Manuel dato/tid-vælger – altid tilgængelig i planlægning/modforslag
  const manualPicker = (isHome) => (
    <div className="mt-3 border border-slate-300 bg-slate-50 rounded-xl p-3">
      <div className="text-sm font-medium text-slate-700 mb-1 flex items-center gap-1"><CalendarClock size={15} className="text-indigo-700" /> Valgt tid</div>
      <p className="text-xs text-slate-500 mb-2">Vælg en anbefalet tid nedenfor, så udfyldes den her – eller sæt selv dato og tidspunkt.{isHome ? " Både spillested og tidspunkt skal være valgt, før du kan sende til spillerne." : ""}</p>
      <div className="flex flex-wrap items-center gap-2">
        <input type="date" value={manualDate} onChange={(e) => setManualDate(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
        <select value={manualBlock} onChange={(e) => setManualBlock(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
          {HALF_HOUR_TIMES.map((t) => <option key={t} value={t}>kl. {t}</option>)}
        </select>
        {!isHome && (
          <button onClick={applyManual} disabled={!manualDate}
            className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Vælg tid</button>
        )}
      </div>
      {isHome && (
        <>
          <div className="flex flex-wrap items-end gap-3 mt-3">
            <div>
              <label className="text-xs text-slate-500 block mb-1">Pladser på holdkortet</label>
              <div className="flex items-center gap-2">
                <div className="border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm w-28 text-slate-700 font-medium">{lockedSlots} spillere</div>
                <Pill tone="slate">Fra ligaopsætning</Pill>
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">Svarfrist (valgfri)</label>
              <input type="date" value={callDeadline} onChange={(e) => setCallDeadline(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <label className="flex items-center gap-2 text-sm pb-2">
              <input type="checkbox" checked={callSelf} onChange={(e) => setCallSelf(e.target.checked)} />
              Jeg deltager selv som spiller
            </label>
          </div>
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Send forespørgsel til ({recipientIds.length})</label>
              <div className="flex gap-2 text-xs">
                <button onClick={() => setCallRecipients(myTeamPlayers.map((p) => p.id))} className="text-indigo-700 font-medium hover:underline">Vælg alle</button>
                <button onClick={() => setCallRecipients([])} className="text-slate-500 hover:underline">Fravælg alle</button>
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-2 max-h-40 overflow-auto bg-white space-y-1">
              {myTeamPlayers.length === 0 ? <div className="text-xs text-slate-400 px-1">Holdet har ingen spillere.</div> : myTeamPlayers.map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-sm px-1 py-1 rounded hover:bg-slate-50 cursor-pointer">
                  <input type="checkbox" checked={recipientIds.includes(p.id)} onChange={() => toggleRecipient(p.id)} />
                  {shortName(p.name)}{p.id === teamCaptainId ? " (kaptajn)" : ""}
                </label>
              ))}
            </div>
          </div>
          {!selectedVenue && <p className="text-xs text-amber-600 mt-1">Vælg et spillested ovenfor, før du kan sende til spillerne.</p>}
          <button onClick={sendToPlayers} disabled={!manualDate || !selectedVenue || recipientIds.length === 0}
            className="mt-2 bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800 flex items-center gap-1.5"><Bell size={15} /> Send til spillere</button>
          <p className="text-xs text-slate-500 mt-1.5">Kun de valgte spillere modtager forespørgslen. Pladserne fyldes i den rækkefølge, de melder klar; resten kommer på venteliste. Du kan tilføje flere spillere senere.</p>
        </>
      )}
    </div>
  );

  const statusPill = !match ? null :
    match.status === "scheduled" ? <Pill tone="lime">Bekræftet</Pill> :
    match.status === "proposed"
      ? (match.proposal.by === teamId ? <Pill tone="blue">Afventer svar</Pill> : <Pill tone="amber">Kræver dit svar</Pill>)
      : iAmHome ? <Pill tone="amber">Du skal foreslå tid</Pill> : <Pill tone="slate">Afventer hjemmehold</Pill>;

  const anyMatches = relevant.length > 0;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-900 to-indigo-700 text-white rounded-2xl p-5 flex items-start gap-3">
        <Sparkles className="shrink-0 mt-0.5 text-lime-300" />
        <div>
          <div className="font-semibold">Planlæg & koordinér kampe</div>
          <p className="text-indigo-100 text-sm mt-0.5">
            Hjemmeholdets kaptajn vælger spillested og sender et forslag. <b>AI'en anbefaler automatisk den bedste tid</b> ud fra begge holds kalendre – så I slipper for selv at sammenholde heatmaps. Udeholdets kaptajn kan godkende, afslå eller foreslå en anden tid. Selve banen bookes manuelt hos spillestedet.
          </p>
        </div>
      </div>

      {!anyMatches ? (
        <Section title="Dine kampe" icon={CalendarClock}>
          <Empty>Alle jeres kampe er bekræftet eller spillet. 🎉</Empty>
        </Section>
      ) : (
        <>
          {match && (
            <Section
              title={`${teamName(state, match.home)} vs ${teamName(state, match.away)} · Runde ${match.round}`}
              icon={Sparkles}
              right={statusPill}
            >
              <div className="text-xs text-slate-500 mb-4">
                {teamName(state, match.home)} er hjemmehold{match.venue ? ` · Spillested: ${match.venue.name}` : ""}.
                {dl && (
                  <span className="block mt-1 flex items-center gap-1 text-slate-600">
                    <Clock size={12} className="text-indigo-700" /> Frist for runde {match.round}: {fmtDate(dl)}
                    {daysUntil(dl) >= 0 ? ` (${daysUntil(dl)} dage igen)` : " (overskredet)"}
                  </span>
                )}
                {match.lastNote && <span className="block mt-1 text-slate-600">{match.lastNote}</span>}
              </div>

              {/* Heatmaps er nu sekundære – AI'en anbefaler tiden direkte nedenfor */}
              <div className="mb-6">
                <button onClick={() => setShowHeat((v) => !v)}
                  className="text-sm text-indigo-700 font-medium flex items-center gap-1 hover:underline">
                  <Grid3x3 size={15} /> {showHeat ? "Skjul samlet heatmap" : "Vis samlet heatmap"}
                  <ChevronRight size={15} className={`transition-transform ${showHeat ? "rotate-90" : ""}`} />
                </button>
                {showHeat && (
                  <>
                    <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden mt-4 text-sm">
                      {[
                        { id: "home", label: teamName(state, match.home) },
                        { id: "away", label: teamName(state, match.away) },
                        { id: "both", label: "Samlet" },
                      ].map((o, i) => (
                        <button key={o.id} onClick={() => setHeatView(o.id)}
                          className={`px-3 py-1.5 ${i > 0 ? "border-l border-slate-200" : ""} ${heatView === o.id ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>{o.label}</button>
                      ))}
                    </div>
                    <div className="mt-4">
                      {heatView === "both" ? (
                        <HeatBlock label={`${teamName(state, match.home)} + ${teamName(state, match.away)} · begge hold samlet`} heat={bothTeamsHeat(state, match)} hideNumbers warm />
                      ) : heatView === "home" ? (
                        <HeatBlock label={`${teamName(state, match.home)} · hjemmehold`} heat={teamHeat(state, match.home)} hideNumbers />
                      ) : (
                        <HeatBlock label={`${teamName(state, match.away)} · udehold`} heat={teamHeat(state, match.away)} hideNumbers />
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-3">Det <b>samlede</b> heatmap viser <b>overlap</b>: et felt bliver kun varmt (gul → orange → rød), når <b>begge</b> hold har spillere, der kan spille tidspunktet. Har det ene hold ingen spillere på et tidspunkt, forbliver feltet koldt – uanset hvor mange fra det andet hold der kan. Heatmap er en præference, ikke et fast tilsagn.</p>
                  </>
                )}
              </div>

              {/* Handlingsområde afhænger af status og rolle */}
              {proposeMode && !match.call && (
                <div>
                  <div className="border border-slate-200 bg-white rounded-xl p-3 mb-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-medium text-slate-700 flex items-center gap-1"><MapPin size={15} className="text-indigo-700" /> Spillested</span>
                      {myVenues.length > 0 && (
                        <select value={selectedVenueId} onChange={(e) => { setVenueDraft(e.target.value); setDraftSlot(null); setEditVenueId(null); }}
                          className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
                          {myVenues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                        </select>
                      )}
                      {selectedVenue && editVenueId !== selectedVenue.id && (
                        <button onClick={() => startEditVenue(selectedVenue)} className="text-indigo-700 text-xs font-medium hover:underline">Rediger</button>
                      )}
                      {selectedVenue && <MapsButton address={fullAddress(selectedVenue)} label="Google Maps" small />}
                    </div>
                    {selectedVenue && editVenueId !== selectedVenue.id && (
                      <div className="text-xs text-slate-500 mt-2">{fullAddress(selectedVenue)}</div>
                    )}

                    {/* Rediger valgt spillested */}
                    {editVenueId && (
                      <div className="mt-3 border-t border-slate-100 pt-3">
                        <div className="text-xs font-medium text-slate-600 mb-2">Rediger spillested</div>
                        <div className="grid sm:grid-cols-2 gap-2">
                          <input value={editVenue.name} onChange={(e) => setEditVenue((s) => ({ ...s, name: e.target.value }))} placeholder="Spillested navn" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                          <input value={editVenue.address} onChange={(e) => setEditVenue((s) => ({ ...s, address: e.target.value }))} placeholder="Adresse (vej og nr.)" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                          <input value={editVenue.postalCode} onChange={(e) => setEditVenue((s) => ({ ...s, postalCode: e.target.value }))} placeholder="Postnummer" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                          <input value={editVenue.city} onChange={(e) => setEditVenue((s) => ({ ...s, city: e.target.value }))} placeholder="By" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={saveEditVenue} disabled={!editVenue.name.trim() || !editVenue.address.trim() || !editVenue.city.trim()}
                            className="bg-indigo-700 disabled:opacity-40 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-indigo-800">Gem ændringer</button>
                          <button onClick={() => setEditVenueId(null)} className="text-slate-500 text-xs px-3 py-2 rounded-lg hover:bg-slate-100">Annullér</button>
                          <button onClick={() => { if (confirm("Fjern dette spillested?")) removeVenue(editVenueId); }} className="text-rose-500 text-xs px-3 py-2 rounded-lg hover:bg-rose-50 ml-auto">Fjern</button>
                        </div>
                      </div>
                    )}

                    {/* Opret nyt spillested */}
                    {!editVenueId && (
                      <div className="mt-3 border-t border-slate-100 pt-3">
                        {myVenues.length > 0 && !showNewVenue ? (
                          <button onClick={() => setShowNewVenue(true)} className="text-indigo-700 text-sm font-medium hover:underline flex items-center gap-1"><MapPin size={14} /> Opret spillested</button>
                        ) : (
                          <>
                            <div className="flex items-center justify-between mb-2">
                              <div className="text-xs text-slate-500">{myVenues.length > 0 ? "Opret et nyt spillested (gemmes til jeres hold):" : "Opret jeres første spillested (gemmes og kan genbruges til senere kampe):"}</div>
                              {myVenues.length > 0 && (
                                <button onClick={() => { setShowNewVenue(false); setNewVenue(emptyVenue); }} className="text-slate-400 hover:text-slate-700 text-xs">Annullér</button>
                              )}
                            </div>
                            <div className="grid sm:grid-cols-2 gap-2">
                              <input value={newVenue.name} onChange={(e) => setNewVenue((s) => ({ ...s, name: e.target.value }))} placeholder="Spillested navn" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                              <input value={newVenue.address} onChange={(e) => setNewVenue((s) => ({ ...s, address: e.target.value }))} placeholder="Adresse (vej og nr.)" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                              <input value={newVenue.postalCode} onChange={(e) => setNewVenue((s) => ({ ...s, postalCode: e.target.value }))} placeholder="Postnummer" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                              <input value={newVenue.city} onChange={(e) => setNewVenue((s) => ({ ...s, city: e.target.value }))} placeholder="By" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <button onClick={() => { addNewVenue(); setShowNewVenue(false); }} disabled={!newVenue.name.trim() || !newVenue.address.trim() || !newVenue.city.trim()}
                              className="mt-2 bg-slate-800 disabled:opacity-40 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-slate-900">Opret & vælg</button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  {manualPicker(true)}
                  <RecommendationCard state={state} match={match} suggestions={suggestions} deadline={dl} onChoose={pickDraft} venue={selectedVenue} />
                  <div className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-1"><CalendarClock size={15} className="text-indigo-700" /> Alle mulige tider</div>
                  <SuggestionList state={state} match={match} suggestions={suggestions} ctaLabel="Vælg tid" selectedKey={draftSlot?.key} recommendedKey={suggestions[0]?.key} onSelect={pickDraft} deadline={dl} />
                </div>
              )}

              {proposeMode && match.call && (
                <CallStatusPanel state={state} match={match} onSend={sendCallToAway} onCancel={cancelCall} need={need} sendLabel="Send til modstander" onSetResponse={setPlayerResponse} onRemove={removeFromCall}
                  filledText={`Holdet er samlet. Send spilletidspunktet som forslag til ${teamName(state, match.away)}s kaptajn, som sender det videre til sine spillere.`} />
              )}
              {proposeMode && match.call && (() => {
                const inv = match.call.invited || myTeamPlayers.map((p) => p.id);
                const notInvited = myTeamPlayers.filter((p) => !inv.includes(p.id));
                return notInvited.length > 0 ? (
                  <div className="border border-slate-200 bg-white rounded-xl p-3">
                    <div className="text-sm font-medium text-slate-700 mb-1 flex items-center gap-1"><Plus size={15} className="text-indigo-700" /> Tilføj flere spillere</div>
                    <p className="text-xs text-slate-500 mb-2">Mangler du svar, kan du sende forespørgslen til flere spillere.</p>
                    <div className="flex flex-wrap gap-2">
                      {notInvited.map((p) => (
                        <button key={p.id} onClick={() => addToCall(p.id)} className="border border-slate-300 text-slate-700 text-sm px-3 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-1"><Plus size={13} /> {shortName(p.name)}</button>
                      ))}
                    </div>
                  </div>
                ) : null;
              })()}
              {iAmHome && (match.call || match.status === "proposed" || match.status === "scheduled") && myVenues.length > 0 && (
                <div className="border border-slate-200 bg-white rounded-xl p-3 flex flex-wrap items-center gap-2">
                  <span className="text-sm text-slate-600 flex items-center gap-1"><MapPin size={15} className="text-slate-500" /> Skift spillested:</span>
                  <select value="" onChange={(e) => { if (e.target.value) changeVenue(e.target.value); }} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
                    <option value="">Vælg nyt spillested…</option>
                    {myVenues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                  <span className="text-xs text-slate-400">Nuværende: {(match.call?.venue || match.venue)?.name || "ikke valgt"}</span>
                </div>
              )}

              {match.status === "unscheduled" && !iAmHome && (
                <InfoBox tone="slate">
                  Afventer at hjemmeholdet ({teamName(state, match.home)}) sender et forslag til spillested og tid. I får det vist her, så snart det kommer.
                </InfoBox>
              )}

              {incoming && (match.call && match.call.team === teamId ? (
                <div className="space-y-4">
                  <SlotSummary state={state} match={match} myTeamId={teamId} p={match.proposal} byTeam={match.proposal.by} deadline={dl} lineup={match.proposal.lineup} />
                  <CallStatusPanel state={state} match={match} onSend={approveOrCounterFromCall} onCancel={cancelCall} need={need} onSetResponse={setPlayerResponse} onRemove={removeFromCall}
                    sendLabel={match.call.counter ? "Send modforslag til hjemmehold" : "Godkend tidspunkt"}
                    filledTitle="Holdet er samlet 🎉"
                    filledText={match.call.counter
                      ? `Send jeres nye tidspunkt (${fmtDate(match.call.date)} kl. ${match.call.block}) som modforslag til hjemmeholdet.`
                      : "I har spillere nok – godkend det foreslåede tidspunkt, så kampen er aftalt."}
                    extraWhenUnfilled={suggestions[0] && !match.call.counter ? (
                      <div className="mt-3 bg-white border border-amber-200 rounded-xl p-3">
                        <div className="text-xs font-medium text-slate-700 mb-1">AI foreslår i stedet et mere sandsynligt tidspunkt:</div>
                        <div className="text-sm capitalize mb-2">{fmtDate(suggestions[0].dISO)} kl. {suggestions[0].block} <span className="text-slate-400 normal-case">· {pct(suggestions[0].prob)}% chance</span></div>
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => startAwayCall(true, suggestions[0].dISO, suggestions[0].block)}
                            className="bg-indigo-700 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-indigo-800">Indkald til dette tidspunkt i stedet</button>
                          <button onClick={() => { cancelCall(); setCounterMode(true); }}
                            className="border border-slate-300 text-slate-700 text-xs font-medium px-3 py-2 rounded-lg hover:bg-slate-50">Vælg en anden tid</button>
                          <button onClick={() => { cancelCall(); decline(); }}
                            className="border border-rose-300 text-rose-700 text-xs font-medium px-3 py-2 rounded-lg hover:bg-rose-50">Afvis forslaget</button>
                        </div>
                      </div>
                    ) : null} />
                </div>
              ) : (
                <div className="space-y-4">
                  <SlotSummary state={state} match={match} myTeamId={teamId} p={match.proposal} byTeam={match.proposal.by} deadline={dl} lineup={match.proposal.lineup} />
                  {!counterMode ? (
                    <>
                      <div className="rounded-xl border-2 border-lime-300 bg-lime-50 p-4">
                        <div className="text-sm font-semibold text-lime-900 mb-1 flex items-center gap-1"><CheckCircle2 size={15} /> Godkend tidspunktet direkte</div>
                        <p className="text-xs text-lime-900/80 mb-3">Er du sikker på, at I kan stille hold? Så accepter det foreslåede tidspunkt med det samme – uden at rundsende og uden at markere holdkortet nu. Holdkortet kan sættes senere.</p>
                        <button onClick={approve}
                          className="bg-lime-500 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-600">Godkend og book</button>
                      </div>

                      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                        <div className="text-sm font-medium text-indigo-900 mb-1">Eller rundsend til dine spillere</div>
                        <p className="text-xs text-indigo-900/80 mb-3">Er du i tvivl om fremmødet? Send det foreslåede tidspunkt til holdet. De melder til/fra, og når der er nok – inkl. dig selv, hvis du deltager – kan du godkende tidspunktet.</p>
                        <div className="flex flex-wrap items-end gap-3">
                          <div>
                            <label className="text-xs text-slate-500 block mb-1">Pladser</label>
                            <div className="flex items-center gap-2">
                              <div className="border border-slate-200 bg-slate-50 rounded-lg px-3 py-2 text-sm w-24 text-slate-700 font-medium">{lockedSlots}</div>
                              <Pill tone="slate">Fra ligaopsætning</Pill>
                            </div>
                          </div>
                          <div>
                            <label className="text-xs text-slate-500 block mb-1">Frist (valgfri)</label>
                            <input type="date" value={callDeadline} onChange={(e) => setCallDeadline(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                          </div>
                          <label className="flex items-center gap-2 text-sm pb-2"><input type="checkbox" checked={callSelf} onChange={(e) => setCallSelf(e.target.checked)} /> Jeg deltager selv</label>
                        </div>
                        <button onClick={() => startAwayCall(false, match.proposal.date, match.proposal.block)}
                          className="mt-3 bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Rundsend til mine spillere</button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => { setCounterMode(true); setDraftSlot(null); }} className="border border-indigo-300 text-indigo-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-50">Foreslå en anden tid</button>
                        <button onClick={decline} className="border border-rose-300 text-rose-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-rose-50">Afslå</button>
                      </div>
                    </>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-slate-700">Foreslå en anden tid på {match.venue?.name || "spillestedet"}</span>
                        <button onClick={() => { setCounterMode(false); setDraftSlot(null); }} className="text-slate-400 hover:text-slate-700 text-sm">Fortryd</button>
                      </div>
                      {manualPicker(false)}
                      <RecommendationCard state={state} match={match} suggestions={suggestions} deadline={dl} onChoose={pickDraft} venue={match.venue} />
                      <div className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-1"><CalendarClock size={15} className="text-indigo-700" /> Alle mulige tider</div>
                      <SuggestionList state={state} match={match} suggestions={suggestions} ctaLabel="Vælg tid" selectedKey={draftSlot?.key} recommendedKey={suggestions[0]?.key} onSelect={pickDraft} deadline={dl} />
                      {draftSlot && (
                        <div className="mt-4 border-t border-slate-100 pt-4">
                          <div className="text-sm font-medium text-slate-700 mb-2 capitalize">Indkald dit hold til {fmtDate(draftSlot.dISO)} kl. {draftSlot.block}, eller send som modforslag</div>
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => startAwayCall(true, draftSlot.dISO, draftSlot.block)}
                              className="bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Rundsend til mine spillere</button>
                            {draftPanel(() => counterPropose(draftSlot), "Send modforslag direkte")}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {match.status === "proposed" && match.proposal.by === teamId && (
                <div className="space-y-4">
                  <SlotSummary state={state} match={match} myTeamId={teamId} p={match.proposal} byTeam={teamId} deadline={dl} lineup={match.proposal.lineup} />
                  <InfoBox tone="blue">
                    Afventer svar fra {teamName(state, match.home === teamId ? match.away : match.home)}. De godkender (og vælger deres eget holdkort), afslår eller sender et modforslag.
                  </InfoBox>
                  <button onClick={withdraw} className="text-slate-500 text-sm px-4 py-2 rounded-lg hover:bg-slate-100">Træk forslag tilbage</button>
                </div>
              )}

              {match.status === "scheduled" && (
                <div className="space-y-4">
                  <SlotSummary state={state} match={match} myTeamId={teamId}
                    p={{ date: match.date, block: match.block }} confirmed deadline={dl} lineup={match.lineup} />
                  {match.call && match.call.confirmedMatch && (
                    <CallStatusPanel state={state} match={match} onCancel={cancelCall} need={need} hideSend
                      filledTitle="Holdet er samlet 🎉" filledText="Alle pladser er besat til den bekræftede kamp."
                      cancelLabel="Fjern forespørgslen til spillerne" onSetResponse={setPlayerResponse} onRemove={removeFromCall} />
                  )}
                  {iAmHome && (
                    <button onClick={cancelBooking} className="border border-rose-300 text-rose-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-rose-50">Aflys booking</button>
                  )}
                </div>
              )}
            </Section>
          )}
        </>
      )}
    </div>
  );
}

function ChipGroup({ label, tone, state, teamId, matches, selected, onSelect }) {
  if (matches.length === 0) return null;
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Pill tone={tone}>{label}</Pill>
        <span className="text-xs text-slate-400">{matches.length}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {matches.map((m) => {
          const opp = m.home === teamId ? m.away : m.home;
          const iAmHome = m.home === teamId;
          const isSel = selected === m.id;
          return (
            <button key={m.id} onClick={() => onSelect(m.id)}
              className={`text-left rounded-xl px-3 py-2 border ${isSel ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-slate-300"}`}>
              <div className="text-sm font-medium">R{m.round} · mod {teamName(state, opp)}</div>
              <div className="text-xs text-slate-500">
                {iAmHome ? "Hjemme" : "Ude"}
                {m.status === "scheduled" ? ` · ${fmtDate(m.date)} ${m.block}` : ""}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function HeatBlock({ label, heat, hideNumbers, warm = false }) {
  return (
    <div>
      <div className="text-xs font-medium text-slate-600 mb-2">{label}</div>
      <AvailabilityGrid availability={[]} heat={heat} readOnly hideNumbers={hideNumbers} warm={warm} />
    </div>
  );
}

function SlotSummary({ state, match, myTeamId, p, byTeam, confirmed, deadline, lineup, detail }) {
  const homeFree = freeAt(state, match.home, p.date, p.block);
  const awayFree = freeAt(state, match.away, p.date, p.block);
  const homeLine = lineup && lineup[match.home];
  const awayLine = lineup && lineup[match.away];
  const late = deadline && p.date > deadline;
  const venue = match.venue;
  const lookupBlock = blockForTime(p.block);
  const slotKey = `${JS_DAY_TO_KEY[new Date(p.date + "T00:00:00").getDay()]}-${lookupBlock}`;
  const markedOf = (tid) => playersOfTeam(state, tid).filter((pl) => (pl.availability || []).includes(slotKey)).length;
  const homeIsMine = match.home === myTeamId;
  const awayIsMine = match.away === myTeamId;
  return (
    <div className={`border rounded-xl p-4 ${confirmed ? "border-lime-300 bg-lime-50" : "border-indigo-200 bg-indigo-50"}`}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="font-semibold capitalize">{fmtDate(p.date)} · kl. {p.block}</div>
          <div className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
            <MapPin size={12} /> {venue?.name || "spillested ikke valgt"}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {late && <Pill tone="red">Efter fristen</Pill>}
          {confirmed
            ? <Pill tone="lime">Aftalt</Pill>
            : byTeam && <Pill tone="blue">Foreslået af {teamName(state, byTeam)}</Pill>}
        </div>
      </div>
      {venue?.address && (
        <div className="text-xs text-slate-500 mt-2 flex items-center gap-2 flex-wrap">
          <span>{venue.address}</span>
          <MapsButton address={venue.address} label="Google Maps" small />
        </div>
      )}
      {late && (
        <div className="text-xs text-rose-700 mt-2 flex items-center gap-1">
          <AlertTriangle size={12} /> Dette tidspunkt er efter rundens frist ({fmtDate(deadline)}).
        </div>
      )}
      <div className="grid sm:grid-cols-2 gap-3 mt-3 text-xs">
        <TeamSlotLine state={state} teamId={match.home} label={`${teamName(state, match.home)} (hjemme)`} line={homeLine} free={homeFree} need={state.config.playersPerTeam} hideNames={!homeIsMine} markedCount={markedOf(match.home)} detail={detail} />
        <TeamSlotLine state={state} teamId={match.away} label={`${teamName(state, match.away)} (ude)`} line={awayLine} free={awayFree} need={state.config.playersPerTeam} hideNames={!awayIsMine} markedCount={markedOf(match.away)} detail={detail} />
      </div>
    </div>
  );
}

function TeamSlotLine({ state, label, line, free, need, hideNames, markedCount, detail }) {
  const hasLine = Array.isArray(line) && line.length > 0;
  if (detail) {
    // Detalje-visning: vis KUN holdkortet (ikke tilgængelighed/heatmap)
    return (
      <div className="bg-white/70 rounded-lg p-2.5 border border-slate-100">
        <div className="font-medium text-slate-700 mb-1 flex items-center justify-between">
          <span className="truncate">{label}</span>
          {hasLine ? <span className="text-indigo-700 flex items-center gap-1"><ClipboardList size={12} /> Holdkort ({line.length})</span> : <span className="text-slate-400">Holdkort ikke valgt</span>}
        </div>
        <div className="text-slate-500">
          {!hasLine ? "Ingen spillere sat på endnu" : hideNames ? `${line.length} spiller(e) · modstanderens navne vises ikke` : line.map((id) => playerName(state, id)).join(", ")}
        </div>
      </div>
    );
  }
  if (hideNames) {
    return (
      <div className="bg-white/70 rounded-lg p-2.5 border border-slate-100">
        <div className="font-medium text-slate-700 mb-1 flex items-center justify-between">
          <span className="truncate">{label}</span>
          <span className="text-slate-600">{markedCount} har forvalgt</span>
        </div>
        <div className="text-slate-400">Modstanderens spillere vises ikke.</div>
      </div>
    );
  }
  return (
    <div className="bg-white/70 rounded-lg p-2.5 border border-slate-100">
      <div className="font-medium text-slate-700 mb-1 flex items-center justify-between">
        <span className="truncate">{label}</span>
        {hasLine
          ? <span className="text-indigo-700 flex items-center gap-1"><ClipboardList size={12} /> Holdkort ({line.length})</span>
          : <span className={free.length >= need ? "text-lime-700" : "text-amber-600"}>{free.length} kan</span>}
      </div>
      <div className="text-slate-500">
        {hasLine ? line.map((id) => playerName(state, id)).join(", ") : (free.length ? free.map((x) => x.name).join(", ") : "afventer holdkort")}
      </div>
    </div>
  );
}

function slotReasons(state, match, s, deadline) {
  const reasons = [];
  reasons.push(`Ca. ${pct(s.prob)}% sandsynlighed for at begge hold kan stille (hjemme ${pct(s.pHome)}%, ude ${pct(s.pAway)}%)`);
  reasons.push(`${s.homeMarked} fra ${teamName(state, match.home)} og ${s.awayMarked} fra ${teamName(state, match.away)} foretrækker dette tidspunkt (markeret i heatmap)`);
  reasons.push(`Forventet fremmøde: ca. ${s.expHome.toFixed(1)} hjemme og ${s.expAway.toFixed(1)} ude`);
  if (s.prob < 0.5) reasons.push("Sandsynligheden er ikke høj – overvej at indkalde holdet for at få bekræftet, eller vælg en anden tid");
  const late = deadline && s.dISO > deadline;
  if (late) reasons.push(`OBS: ligger efter rundens frist (${fmtDate(deadline)})`);
  else if (deadline) reasons.push(`I god tid før fristen – ${daysUntil(deadline)} dage til deadline`);
  else reasons.push(`Kan spilles allerede om ${s.daysAway} ${s.daysAway === 1 ? "dag" : "dage"}`);
  return reasons;
}

function RecommendationCard({ state, match, suggestions, deadline, onChoose, venue }) {
  if (!suggestions.length) return null;
  const top = suggestions[0];
  const alts = suggestions.slice(1, 3);
  const reasons = slotReasons(state, match, top, deadline);
  const conf = probBadge(top.prob);
  const low = top.prob < 0.5;
  return (
    <div className={`rounded-2xl border-2 p-5 mb-5 ${low ? "border-amber-400 bg-gradient-to-br from-amber-50 to-white" : "border-lime-400 bg-gradient-to-br from-lime-50 to-white"}`}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className={`flex items-center gap-2 font-semibold ${low ? "text-amber-800" : "text-lime-800"}`}><Sparkles size={18} /> {low ? "AI anbefaler den mest sandsynlige tid" : "AI anbefaler denne tid"}</div>
        <Pill tone={conf.tone}>{pct(top.prob)}% · {conf.t}</Pill>
      </div>
      <div className="mt-2 flex items-end justify-between gap-3 flex-wrap">
        <div>
          <div className="text-xl font-bold capitalize text-slate-800">{fmtDate(top.dISO)} · kl. {top.block}</div>
          <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5 flex-wrap">
            <span className="flex items-center gap-1"><MapPin size={12} /> {venue?.name || "vælg spillested"}</span>
            {venue?.address && <MapsButton address={venue.address} label="Google Maps" small />}
          </div>
        </div>
        <button onClick={() => onChoose(top)} className="bg-lime-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700">Vælg denne tid</button>
      </div>
      <ul className="mt-3 space-y-1">
        {reasons.map((r, i) => (
          <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
            <CheckCircle2 size={14} className="text-lime-600 mt-0.5 shrink-0" /> {r}
          </li>
        ))}
      </ul>
      {alts.length > 0 && (
        <div className="mt-3 pt-3 border-t border-lime-200">
          <div className="text-xs text-slate-500 mb-1.5">Også gode muligheder</div>
          <div className="flex flex-wrap gap-2">
            {alts.map((a) => (
              <button key={a.key} onClick={() => onChoose(a)}
                className="text-xs rounded-lg px-2.5 py-1.5 border border-slate-200 hover:border-lime-400 hover:bg-lime-50 capitalize">
                {fmtDate(a.dISO)} · {a.block}
                <span className="text-slate-400 normal-case"> · {pct(a.prob)}% chance</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Status for en intern indkaldelse: hvem er bekræftet, venteliste, mangler svar
function CallStatusPanel({ state, match, onSend, onCancel, need, sendLabel = "Send forespørgsel til udehold", filledTitle = "Alle pladser er besat – holdet er klar 🎉", filledText, extraWhenUnfilled, onSetResponse, onRemove, hideSend, cancelLabel = "Annullér og vælg nyt tidspunkt" }) {
  const c = match.call;
  const [menuId, setMenuId] = useState(null);
  const teamPlayers = playersOfTeam(state, c.team || match.home).filter((p) => !c.invited || c.invited.includes(p.id));
  const nm = (id) => playerName(state, id);
  const confirmed = c.order.slice(0, c.spots);
  const waitlist = c.order.slice(c.spots);
  const declined = teamPlayers.filter((p) => c.responses[p.id] === "no").map((p) => p.id);
  const pending = teamPlayers.filter((p) => !(p.id in c.responses)).map((p) => p.id);
  const filled = confirmed.length >= c.spots;
  const past = c.deadline && isoDate(new Date()) > c.deadline;
  const playerLine = (id, suffix) => (
    <li key={id} className="flex items-center justify-between gap-2 py-0.5">
      <span>{nm(id)}{suffix || ""}</span>
      {onSetResponse && (
        <div className="relative">
          <button onClick={() => setMenuId(menuId === id ? null : id)} className="text-slate-400 hover:text-slate-700 px-1.5 rounded hover:bg-slate-200 font-bold leading-none" title="Svar for spilleren">⋯</button>
          {menuId === id && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setMenuId(null)} />
              <div className="absolute right-0 mt-1 z-30 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden" style={{ width: 160 }}>
                <button onClick={() => { setMenuId(null); onSetResponse(id, "yes"); }} className="w-full text-left px-3 py-2 text-sm hover:bg-lime-50 flex items-center gap-2"><CheckCircle2 size={14} className="text-lime-600" /> Kan spille</button>
                <button onClick={() => { setMenuId(null); onSetResponse(id, "no"); }} className="w-full text-left px-3 py-2 text-sm hover:bg-rose-50 flex items-center gap-2 border-t border-slate-100"><X size={14} className="text-rose-500" /> Kan ikke</button>
                <button onClick={() => { setMenuId(null); onSetResponse(id, null); }} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"><RefreshCw size={14} className="text-slate-500" /> Nulstil svar</button>
                {onRemove && <button onClick={() => { setMenuId(null); onRemove(id); }} className="w-full text-left px-3 py-2 text-sm hover:bg-rose-50 text-rose-700 flex items-center gap-2 border-t border-slate-100"><X size={14} /> Fjern fra kampen</button>}
              </div>
            </>
          )}
        </div>
      )}
    </li>
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="font-semibold text-indigo-900 capitalize flex items-center gap-2"><CalendarClock size={16} /> Indkaldelse: {fmtDate(c.date)} kl. {c.block}</div>
          <Pill tone={filled ? "lime" : "amber"}>{confirmed.length}/{c.spots} pladser besat</Pill>
        </div>
        <div className="text-xs text-indigo-900/80 mt-1">
          {c.venue?.name ? <>Spillested: {c.venue.name}. </> : ""}
          {c.deadline ? <>Tilmeldingsfrist: {fmtDate(c.deadline)}{past ? " (udløbet)" : ""}. </> : "Ingen tilmeldingsfrist. "}
          Spillerne svarer via deres notifikationsklokke og “Min side”.
        </div>
        {c.lastResponse && (
          <div className="text-xs text-indigo-900 mt-1.5 font-medium flex items-center gap-1">
            <Bell size={12} /> Seneste: {playerName(state, c.lastResponse.playerId)} {c.lastResponse.answer === "yes" ? "meldte til" : "meldte fra"}
          </div>
        )}
      </div>

      {filled ? (
        <div className="bg-lime-50 border-2 border-lime-300 rounded-2xl p-4 flex items-start gap-3">
          <CheckCircle2 className="text-lime-600 shrink-0 mt-0.5" size={22} />
          <div className="flex-1">
            <div className="font-bold text-lime-800">{filledTitle}</div>
            {filledText && <p className="text-sm text-lime-700 mt-0.5">{filledText}</p>}
            {!hideSend && <button onClick={onSend} className="mt-3 bg-lime-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700">{sendLabel}</button>}
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={22} />
          <div className="flex-1">
            <div className="font-bold text-amber-900">Mangler {c.spots - confirmed.length} {c.spots - confirmed.length === 1 ? "plads" : "pladser"}</div>
            <p className="text-sm text-amber-800 mt-0.5">
              {pending.length > 0 ? `Afventer svar fra ${pending.length} spiller(e). ` : "Alle har svaret. "}
              Bliver pladserne ikke fyldt, så vælg et nyt tidspunkt at indkalde til.
            </p>
            {extraWhenUnfilled}
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-3 text-sm">
        <div className="bg-slate-50 rounded-xl p-3">
          <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Bekræftet ({confirmed.length}/{c.spots})</div>
          {confirmed.length === 0 ? <div className="text-slate-400 text-xs">Ingen endnu</div> : (
            <ul className="text-slate-700">
              {confirmed.map((id) => playerLine(id, id === c.captainId ? " (kaptajn)" : ""))}
            </ul>
          )}
        </div>
        <div className="bg-slate-50 rounded-xl p-3">
          <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Venteliste ({waitlist.length})</div>
          {waitlist.length === 0 ? <div className="text-slate-400 text-xs">Ingen</div> : (
            <ul className="text-slate-700">
              {waitlist.map((id) => playerLine(id))}
            </ul>
          )}
        </div>
        <div className="bg-slate-50 rounded-xl p-3">
          <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Afventer svar ({pending.length})</div>
          {pending.length === 0 ? <div className="text-slate-400 text-xs">Alle har svaret</div> : (
            <ul className="text-slate-700">
              {pending.map((id) => playerLine(id))}
            </ul>
          )}
        </div>
        <div className="bg-slate-50 rounded-xl p-3">
          <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Kan ikke ({declined.length})</div>
          {declined.length === 0 ? <div className="text-slate-400 text-xs">Ingen</div> : (
            <ul className="text-slate-700">
              {declined.map((id) => playerLine(id))}
            </ul>
          )}
        </div>
      </div>

      <button onClick={() => { if (confirm("Fjern denne forespørgsel til spillerne?")) onCancel(); }}
        className="text-rose-600 text-sm font-medium hover:underline">{cancelLabel}</button>
    </div>
  );
}

function SuggestionList({ state, match, suggestions, ctaLabel, onSelect, selectedKey, recommendedKey, deadline }) {
  if (suggestions.length === 0) {
    return (
      <div className="text-sm text-slate-500 py-4 flex items-start gap-2">
        <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={18} />
        <span>Ingen mulige tider de næste 3 uger. Bed spillerne markere flere tider under “Mit hold”, eller sæt en tid manuelt nedenfor.</span>
      </div>
    );
  }
  const lowProb = suggestions[0]?.prob < 0.5;
  return (
    <div>
      {lowProb && (
        <div className="mb-3 bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800 flex items-start gap-2">
          <AlertTriangle className="shrink-0 mt-0.5" size={16} />
          <span>Ingen tidspunkter med høj sandsynlighed. Herunder er de <b>mest sandsynlige</b> tider – heatmap er en præference, så en indkaldelse kan stadig lykkes.</span>
        </div>
      )}
      <ul className="space-y-3">
        {suggestions.map((s, idx) => {
          const late = deadline && s.dISO > deadline;
          const sel = s.key === selectedKey;
          const badge = probBadge(s.prob);
          return (
            <li key={s.key} className={`border rounded-xl p-4 transition-colors ${sel ? "border-indigo-600 ring-1 ring-indigo-200" : late ? "border-rose-200 hover:border-rose-300" : "border-slate-200 hover:border-indigo-300"}`}>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-700 text-white grid place-items-center font-bold">{idx + 1}</div>
                  <div>
                    <div className="font-semibold capitalize">{fmtDate(s.dISO)} · kl. {s.block}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {s.key === recommendedKey && <Pill tone="lime">Anbefalet</Pill>}
                  {late && <Pill tone="red">Efter fristen</Pill>}
                  <Pill tone={badge.tone}>{pct(s.prob)}% chance</Pill>
                  <button onClick={() => onSelect(s)} className={`text-sm font-medium px-3.5 py-2 rounded-lg ${sel ? "bg-indigo-800 text-white" : "bg-indigo-700 text-white hover:bg-indigo-800"}`}>{sel ? "Valgt" : ctaLabel}</button>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 mt-3 text-xs">
                <div className="bg-slate-50 rounded-lg p-2.5">
                  <div className="font-medium text-slate-700 mb-1 flex items-center justify-between">
                    <span className="truncate">{teamName(state, match.home)} (hjemme)</span>
                    <span className={probTextTone(s.pHome)}>{pct(s.pHome)}%</span>
                  </div>
                  <div className="text-slate-500">{s.homeMarked} foretrækker tidspunktet{s.homeFree.length ? `: ${s.homeFree.map((p) => p.name).join(", ")}` : ""}</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-2.5">
                  <div className="font-medium text-slate-700 mb-1 flex items-center justify-between">
                    <span className="truncate">{teamName(state, match.away)} (ude)</span>
                    <span className={probTextTone(s.pAway)}>{pct(s.pAway)}%</span>
                  </div>
                  <div className="text-slate-500">{s.awayMarked} foretrækker dette tidspunkt</div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function LineupPicker({ candidates, selected, need, onToggle, freeIds }) {
  if (candidates.length === 0) {
    return <div className="text-xs text-amber-600">Holdet har ingen spillere endnu. Tilføj spillere under “Mit hold”.</div>;
  }
  const freeSet = new Set(freeIds || candidates.map((c) => c.id));
  const noneFree = freeIds && candidates.every((c) => !freeSet.has(c.id));
  return (
    <div>
      {noneFree && <div className="text-xs text-amber-600 mb-2">Ingen har markeret dette tidspunkt i deres heatmap – vælg holdkortet manuelt herunder.</div>}
      <div className="flex flex-wrap gap-2">
        {candidates.map((c) => {
          const on = selected.includes(c.id);
          const free = freeSet.has(c.id);
          return (
            <button key={c.id} onClick={() => onToggle(c.id)}
              className={`flex items-center gap-1.5 text-sm rounded-lg px-3 py-1.5 border ${on ? "border-indigo-600 bg-indigo-50 text-indigo-800" : free ? "border-slate-200 text-slate-600 hover:border-slate-300" : "border-slate-200 text-slate-400 hover:border-slate-300"}`}>
              {on ? <CheckCircle2 size={14} /> : <Circle size={14} />} {c.name}
              {!free && <span className="text-[10px] text-amber-600 font-medium">ikke markeret</span>}
            </button>
          );
        })}
      </div>
      <div className={`text-xs mt-2 ${selected.length >= need ? "text-lime-700" : "text-amber-600"}`}>
        {selected.length} valgt{selected.length < need ? ` · vælg mindst ${need}` : ""} · markerede spillere har angivet, at de kan på dette tidspunkt
      </div>
    </div>
  );
}

function InfoBox({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-50 text-slate-600 border-slate-200",
    blue: "bg-indigo-50 text-indigo-800 border-indigo-200",
  };
  return <div className={`text-sm rounded-xl border p-3 ${tones[tone]}`}>{children}</div>;
}

function BufferBadge({ buffer }) {
  if (buffer >= 2) return <Pill tone="lime">Stor buffer</Pill>;
  if (buffer === 1) return <Pill tone="blue">God buffer</Pill>;
  return <Pill tone="amber">Præcis nok</Pill>;
}

function AvailList({ label, names, need }) {
  return (
    <div className="bg-slate-50 rounded-lg p-2.5">
      <div className="font-medium text-slate-700 mb-1 flex items-center justify-between">
        <span className="truncate">{label}</span>
        <span className={names.length >= need ? "text-lime-700" : "text-amber-600"}>{names.length} kan</span>
      </div>
      <div className="text-slate-500">{names.join(", ")}</div>
    </div>
  );
}

// Kun antal (ingen navne) – bruges til udeholdet i opsummeringen
function AvailCount({ label, count, need }) {
  const ok = count >= need;
  return (
    <div className="bg-slate-50 rounded-lg p-2.5">
      <div className="font-medium text-slate-700 mb-1 flex items-center justify-between">
        <span className="truncate">{label}</span>
        <span className={ok ? "text-lime-700" : "text-amber-600"}>{count} kan</span>
      </div>
      <div className="text-slate-500">{count} {count === 1 ? "spiller" : "spillere"} kan spille{count < need ? ` · mangler ${need - count}` : ""}</div>
    </div>
  );
}

/* ---------- Opsæt kampe (kaptajn) ---------- */

function ReportResult({ state, update, teamId }) {
  const mine = state.matches.filter(
    (m) => m.status !== "bye" && (m.home === teamId || m.away === teamId)
  ).sort((a, b) => a.round - b.round);
  const [selected, setSelected] = useState(null);
  const match = state.matches.find((m) => m.id === selected);
  const [sets, setSets] = useState([["", ""], ["", ""], ["", ""]]);

  const open = (m) => {
    setSelected(m.id);
    if (m.result) {
      const s = m.result.sets.map((x) => [String(x[0]), String(x[1])]);
      while (s.length < 3) s.push(["", ""]);
      setSets(s);
    } else setSets([["", ""], ["", ""], ["", ""]]);
  };

  const save = () => {
    const clean = sets
      .map(([h, a]) => [parseInt(h, 10), parseInt(a, 10)])
      .filter(([h, a]) => Number.isFinite(h) && Number.isFinite(a));
    if (clean.length < 2) { alert("Indtast mindst 2 sæt."); return; }
    const w = setsWon({ sets: clean });
    if (w.h === w.a) { alert("Der skal være en vinder – tjek sætresultaterne."); return; }
    update((s) => ({
      ...s,
      matches: s.matches.map((m) => m.id === match.id
        ? { ...m, status: "played", result: { sets: clean }, date: m.date || isoDate(new Date()) }
        : m),
    }));
    setSelected(null);
  };

  return (
    <div className="space-y-6">
      <Section title="Opsæt kampe" icon={CheckCircle2}>
        <p className="text-sm text-slate-500 mb-4">Padel spilles bedst af 3 sæt. Indtast partier pr. sæt (fx 6-3). Ved afgørende super-tiebreak indtastes point (fx 10-7).</p>
        <ul className="divide-y divide-slate-100">
          {mine.map((m) => {
            const opp = m.home === teamId ? m.away : m.home;
            return (
              <li key={m.id} className="py-3 flex items-center justify-between gap-3">
                <div className="text-sm">
                  <span className="text-slate-400 mr-2">R{m.round}</span>
                  <span className="font-medium">{teamName(state, m.home)}</span>
                  <span className="text-slate-300 mx-1">vs</span>
                  <span className="font-medium">{teamName(state, m.away)}</span>
                  {m.status === "scheduled" && <span className="text-slate-400 text-xs ml-2">· {fmtDate(m.date)} {m.block} · {m.venue?.name || "—"}</span>}
                  {m.status === "proposed" && <span className="text-indigo-500 text-xs ml-2">· forslag afventer</span>}
                </div>
                <div className="flex items-center gap-2">
                  {m.status === "played" ? (
                    <>
                      <span className="text-xs font-mono text-slate-500">{m.result.sets.map((s) => `${s[0]}-${s[1]}`).join("  ")}</span>
                      <button onClick={() => open(m)} className="text-indigo-700 text-xs font-medium hover:underline">Ret</button>
                    </>
                  ) : (
                    <button onClick={() => open(m)} className="bg-indigo-700 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-800">Indtast</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      {match && (
        <Section title={`Resultat · ${teamName(state, match.home)} vs ${teamName(state, match.away)}`} icon={ClipboardList}
          right={<button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>}>
          <div className="space-y-3">
            {sets.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm text-slate-500 w-16">Sæt {i + 1}{i === 2 ? " *" : ""}</span>
                <input inputMode="numeric" value={s[0]} onChange={(e) => setSets(sets.map((x, j) => j === i ? [e.target.value, x[1]] : x))}
                  className="border border-slate-300 rounded-lg w-16 px-3 py-2 text-center text-sm" placeholder={teamName(state, match.home).split(" ")[0]} />
                <span className="text-slate-400">–</span>
                <input inputMode="numeric" value={s[1]} onChange={(e) => setSets(sets.map((x, j) => j === i ? [x[0], e.target.value] : x))}
                  className="border border-slate-300 rounded-lg w-16 px-3 py-2 text-center text-sm" placeholder={teamName(state, match.away).split(" ")[0]} />
              </div>
            ))}
            <p className="text-xs text-slate-400">* Tredje sæt er valgfrit / super-tiebreak.</p>
            <div className="flex gap-2 pt-2">
              <button onClick={save} className="bg-lime-500 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-lime-600">Gem resultat</button>
              <button onClick={() => setSelected(null)} className="text-slate-500 text-sm px-4 py-2 rounded-lg hover:bg-slate-100">Annullér</button>
            </div>
          </div>
        </Section>
      )}
    </div>
  );
}

/* ---------- Liga-opsætning (admin) ---------- */

/* ---------- Hold & spillere (admin-opslag) ---------- */

function Directory({ container, onLoginAs, leagueAdmins, onSetLeagueAdmin, onRenameTeam }) {
  const [view, setView] = useState("players");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const [sortBy, setSortBy] = useState("name");
  const [roleFilter, setRoleFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [renameId, setRenameId] = useState(null);
  const [renameVal, setRenameVal] = useState("");
  const [renameErr, setRenameErr] = useState("");
  const clubs = container.clubs || [];
  const leagues = container.leagues || [];

  // Saml alle hold: klubber + evt. liga-hold uden klub (fx demo/seed)
  const teams = [];
  clubs.forEach((c) => teams.push({
    id: c.id, name: c.name, code: c.code, players: c.players, venues: c.venues || [],
    captainId: c.captainId, viceCaptainId: c.viceCaptainId || null,
    leagues: leagues.filter((l) => l.teams.some((t) => t.clubId === c.id)).map((l) => l.name),
  }));
  leagues.forEach((l) => l.teams.filter((t) => !t.clubId).forEach((t) => teams.push({
    id: l.id + ":" + t.id, name: t.name, code: t.code || null, venues: t.venues || [],
    players: l.players.filter((p) => t.playerIds.includes(p.id)),
    captainId: t.captainId, viceCaptainId: t.viceCaptainId || null, leagues: [l.name],
  })));

  const players = teams.flatMap((t) => t.players.map((p) => ({
    ...p, teamName: t.name, teamId: t.id, teamCode: t.code, teamLeagues: t.leagues,
    isCap: p.id === t.captainId, isVice: p.id === t.viceCaptainId,
  })));
  (container.players || []).forEach((p) => players.push({
    ...p, teamName: "Uden hold", teamId: "none:" + p.id, teamCode: null, teamLeagues: [], isCap: false, isVice: false,
  }));

  const ql = q.trim().toLowerCase();
  const matchP = (p) => {
    if (ql && !(p.name.toLowerCase().includes(ql) || (p.email || "").toLowerCase().includes(ql) || p.teamName.toLowerCase().includes(ql) || String(p.teamCode || "").includes(ql))) return false;
    if (roleFilter === "captain" && !p.isCap) return false;
    if (roleFilter === "vice" && !p.isVice) return false;
    if (levelFilter === "none" && p.rating != null) return false;
    if (levelFilter !== "all" && levelFilter !== "none" && dpfLevel(p.rating)?.name !== levelFilter) return false;
    return true;
  };
  const matchT = (t) => !ql || t.name.toLowerCase().includes(ql) || String(t.code || "").includes(ql) || t.players.some((p) => p.name.toLowerCase().includes(ql));
  const byName = (a, b) => a.name.localeCompare(b.name, "da");
  const fPlayers = players.filter(matchP).sort((a, b) => {
    if (sortBy === "team") return a.teamName.localeCompare(b.teamName, "da") || byName(a, b);
    if (sortBy === "rating") { const ra = a.rating == null ? -1 : a.rating, rb = b.rating == null ? -1 : b.rating; return rb - ra || byName(a, b); }
    return byName(a, b);
  });
  const fTeams = teams.filter(matchT).sort(byName);

  const Toggle = ({ id, label, n }) => (
    <button onClick={() => { setView(id); setOpenId(null); }}
      className={`px-3 py-1.5 text-sm font-medium ${view === id ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>{label} <span className={view === id ? "text-indigo-100" : "text-slate-400"}>({n})</span></button>
  );

  return (
    <Section title="Hold og spillere" icon={Users}>
      <p className="text-sm text-slate-500 mb-4">Søg og find alle hold og spillere på tværs af ligaer. Her ses hvilke spillere der er tilknyttet hvilke hold, deres kontaktinfo, spilleniveau og heatmap.</p>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200">
          <Toggle id="players" label="Spillere" n={players.length} />
          <Toggle id="teams" label="Hold" n={teams.length} />
        </div>
        <div className="flex-1 min-w-48">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={view === "players" ? "Søg efter spiller, email eller hold…" : "Søg efter hold eller spiller…"}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
        </div>
        {view === "players" && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <label className="text-xs text-slate-500">Rolle</label>
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="border border-slate-300 rounded-lg px-2.5 py-2 text-sm">
                <option value="all">Alle</option>
                <option value="captain">Kaptajn</option>
                <option value="vice">Vicekaptajn</option>
              </select>
            </div>
            <div className="flex items-center gap-1.5">
              <label className="text-xs text-slate-500">Niveau</label>
              <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="border border-slate-300 rounded-lg px-2.5 py-2 text-sm">
                <option value="all">Alle</option>
                {DPF_LEVELS.map((lv) => <option key={lv.name} value={lv.name}>{lv.name} ({lv.min.toFixed(1)}–{lv.max.toFixed(1)})</option>)}
                <option value="none">Ikke angivet</option>
              </select>
            </div>
            <div className="flex items-center gap-1.5">
              <label className="text-xs text-slate-500">Sortér efter</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="border border-slate-300 rounded-lg px-2.5 py-2 text-sm">
                <option value="name">Navn (A–Å)</option>
                <option value="team">Hold</option>
                <option value="rating">Niveau (højest først)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {view === "players" ? (
        fPlayers.length === 0 ? <Empty>Ingen spillere fundet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{ minWidth: 640 }}>
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
                  <th className="py-2 pr-3 font-semibold">Navn</th>
                  <th className="py-2 pr-3 font-semibold">Hold</th>
                  <th className="py-2 pr-3 font-semibold">Kontakt</th>
                  <th className="py-2 pr-3 font-semibold">Niveau (DPF)</th>
                  <th className="py-2 pr-3 font-semibold">Heatmap</th>
                  <th className="py-2 pr-3 font-semibold text-right">Handlinger</th>
                </tr>
              </thead>
              <tbody>
                {fPlayers.map((p) => (
                  <React.Fragment key={p.teamId + ":" + p.id}>
                    <tr className="border-b border-slate-100 align-top">
                      <td className="py-2 pr-3">
                        <div className="font-medium flex items-center gap-1.5">{shortName(p.name)}
                          {p.isCap && <Pill tone="blue">Kaptajn</Pill>}
                          {p.isVice && <Pill tone="slate">Vice</Pill>}
                          {(leagueAdmins || []).includes(p.personId) && <Pill tone="lime">Liga-admin</Pill>}</div>
                      </td>
                      <td className="py-2 pr-3">{p.teamName}{p.teamCode && <span className="ml-1.5 font-mono text-xs bg-slate-100 text-slate-600 rounded px-1.5 py-0.5 tracking-widest">kode {p.teamCode}</span>}{p.teamLeagues.length > 0 && <div className="text-xs text-slate-400">{p.teamLeagues.join(", ")}</div>}</td>
                      <td className="py-2 pr-3 text-slate-600">{p.email || <span className="text-slate-400">ingen email</span>}</td>
                      <td className="py-2 pr-3">{p.rating != null ? <span>{fmtRating(p.rating)} <span className="text-xs text-slate-500">{dpfLevel(p.rating)?.name}</span></span> : <span className="text-slate-400">ikke angivet</span>}</td>
                      <td className="py-2 pr-3">
                        <button onClick={() => setOpenId(openId === p.teamId + ":" + p.id ? null : p.teamId + ":" + p.id)}
                          className="text-indigo-700 text-xs font-medium hover:underline flex items-center gap-1"><Grid3x3 size={13} /> {openId === p.teamId + ":" + p.id ? "Skjul" : "Vis"}</button>
                      </td>
                      <td className="py-2 pr-3 text-right">
                        <div className="relative inline-block">
                          <button onClick={() => setMenuId(menuId === p.id ? null : p.id)} className="text-slate-400 hover:text-slate-700 rounded-lg p-1.5 hover:bg-slate-100" title="Handlinger">
                            <span className="font-bold tracking-widest leading-none">⋯</span>
                          </button>
                          {menuId === p.id && (
                            <>
                              <div className="fixed inset-0 z-20" onClick={() => setMenuId(null)} />
                              <div className="absolute right-0 mt-1 z-30 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden" style={{ width: 240 }}>
                                <button className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2"
                                  onClick={() => { setMenuId(null); onLoginAs && onLoginAs(p.id); }}><LogIn size={14} className="text-indigo-700" /> Log ind som denne spiller</button>
                                {onSetLeagueAdmin && p.personId && (
                                  (leagueAdmins || []).includes(p.personId)
                                    ? <button className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"
                                        onClick={() => { setMenuId(null); onSetLeagueAdmin(p.personId); }}><Shield size={14} className="text-rose-600" /> Fjern liga administrator-rolle</button>
                                    : <button className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"
                                        onClick={() => { setMenuId(null); onSetLeagueAdmin(p.personId); }}><Shield size={14} className="text-indigo-700" /> Tildel liga administrator-rolle</button>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                    {openId === p.teamId + ":" + p.id && (
                      <tr className="border-b border-slate-100 bg-slate-50/50">
                        <td colSpan={6} className="py-3 px-3">
                          <div className="text-xs font-medium text-slate-600 mb-2">Heatmap for {shortName(p.name)}</div>
                          <AvailabilityGrid availability={p.availability || []} readOnly />
                          {(p.blocked || []).length > 0 && (
                            <div className="text-xs text-slate-500 mt-2">Blokerede datoer: {(p.blocked || []).map((b) => b.to && b.to !== b.from ? `${fmtDate(b.from)}–${fmtDate(b.to)}` : fmtDate(b.from)).join(", ")}</div>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        fTeams.length === 0 ? <Empty>Ingen hold fundet.</Empty> : (
          <div className="space-y-2">
            {fTeams.map((t) => {
              const cap = t.players.find((p) => p.id === t.captainId);
              const vice = t.players.find((p) => p.id === t.viceCaptainId);
              const isOpen = openId === "team:" + t.id;
              return (
                <div key={t.id} className="border border-slate-200 bg-white rounded-xl px-3 py-2.5">
                  <button onClick={() => setOpenId(isOpen ? null : "team:" + t.id)} className="w-full text-left">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="min-w-0">
                        <div className="text-sm font-medium flex items-center gap-2">{t.name}</div>
                        <div className="text-xs text-slate-500">Kaptajn: {cap?.name || "?"}{vice ? ` · Vice: ${vice.name}` : ""} · {t.players.length} spiller(e)</div>
                        <div className="text-xs text-slate-400 mt-0.5">{t.leagues.length ? <>Tilmeldt: {t.leagues.join(", ")}</> : "Ikke tilmeldt nogen liga"}</div>
                      </div>
                      <ChevronRight size={16} className={`text-slate-400 mt-1 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                    </div>
                  </button>
                  {isOpen && (
                    <div className="mt-3 border-t border-slate-100 pt-3 space-y-3">
                      {onRenameTeam && (
                        <div>
                          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Holdnavn (som administrator)</div>
                          {renameId === t.id ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <input value={renameVal} onChange={(e) => { setRenameVal(e.target.value); setRenameErr(""); }} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-56" />
                              <button onClick={() => { const r = onRenameTeam(t.id, renameVal); if (r && !r.ok) { setRenameErr(r.msg); } else { setRenameId(null); setRenameVal(""); } }} className="bg-indigo-700 text-white text-sm font-semibold px-3 py-2 rounded-lg hover:bg-indigo-800">Gem</button>
                              <button onClick={() => { setRenameId(null); setRenameVal(""); setRenameErr(""); }} className="text-slate-500 text-sm px-3 py-2 rounded-lg hover:bg-slate-100">Annullér</button>
                              {renameErr && <p className="text-sm text-rose-600 w-full">{renameErr}</p>}
                            </div>
                          ) : (
                            <button onClick={() => { setRenameId(t.id); setRenameVal(t.name); setRenameErr(""); }} className="text-indigo-700 text-sm font-medium hover:underline flex items-center gap-1"><Settings size={13} /> Omdøb hold</button>
                          )}
                          <p className="text-xs text-slate-400 mt-1">Som administrator kan du ændre holdnavnet, også selvom holdets egen frist er overskredet.</p>
                        </div>
                      )}
                      <div className="space-y-1.5">
                        {t.players.map((p) => (
                          <div key={p.id} className="flex items-center justify-between gap-2 text-sm">
                            <span className="flex items-center gap-1.5">{shortName(p.name)}
                              {p.id === t.captainId && <Pill tone="blue">Kaptajn</Pill>}
                              {p.id === t.viceCaptainId && <Pill tone="slate">Vice</Pill>}</span>
                            <span className="text-xs text-slate-500">{p.rating != null ? `${fmtRating(p.rating)} · ` : ""}{p.email || "ingen email"}</span>
                          </div>
                        ))}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 flex items-center gap-1"><MapPin size={13} /> Spillesteder ({t.venues.length})</div>
                        {t.venues.length === 0 ? (
                          <div className="text-xs text-slate-400">Holdet har ikke oprettet nogen spillesteder endnu.</div>
                        ) : (
                          <ul className="space-y-1">
                            {t.venues.map((v) => (
                              <li key={v.id} className="text-sm flex items-start justify-between gap-2">
                                <span><span className="font-medium">{v.name}</span>{fullAddress(v) ? <span className="text-slate-500"> · {fullAddress(v)}</span> : ""}</span>
                                {fullAddress(v) && <a href={mapsUrl(fullAddress(v))} target="_blank" rel="noreferrer" className="text-indigo-700 text-xs hover:underline shrink-0">Kort</a>}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}
    </Section>
  );
}

// Tre-prikker-menu pr. liga med handlinger
function LeagueMenu({ league, isActive, canDelete, canRunAnother, onEdit, onCopy, onRunAnother, onArchive, onFinish, onDelete }) {
  const [open, setOpen] = useState(false);
  const item = "w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2";
  const isStarted = league.status === "started";
  const notFullyPlayed = isStarted && !allMatchesPlayed(league);
  const finishLeague = () => {
    const msg = notFullyPlayed
      ? `ADVARSEL: “${league.name}” er ikke spillet færdig.\n\nAfslutter du ligaen nu, låses den, resterende kampe kan ikke længere planlægges eller indrapporteres, og det påvirker de tilmeldte hold og spillere.\n\nEr du helt sikker på, at du vil afslutte ligaen?`
      : `Afslut ligaen “${league.name}”? Den markeres som afsluttet.`;
    if (confirm(msg)) onFinish();
  };
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="text-slate-400 hover:text-slate-700 rounded-lg p-1.5 hover:bg-slate-100" title="Handlinger">
        <span className="font-bold tracking-widest leading-none">⋯</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 z-30 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden" style={{ width: 268 }}>
            <button className={item} onClick={() => { setOpen(false); onEdit(); }}><Settings size={14} className="text-indigo-700" /> Redigér liga</button>
            <button className={item} onClick={() => { setOpen(false); onCopy(); }}><ClipboardList size={14} className="text-slate-500" /> Kopiér opsætning til ny liga</button>
            {canRunAnother && (
              <button className={item} onClick={() => { setOpen(false); if (confirm("Kør en runde mere med de eksisterende hold? Der tilføjes et nyt sæt kampe.")) onRunAnother(); }}><RefreshCw size={14} className="text-indigo-700" /> Kør en runde mere</button>
            )}
            {isStarted && (
              <button className={item} onClick={() => { setOpen(false); finishLeague(); }}><CheckCircle2 size={14} className="text-indigo-700" /> Afslut liga</button>
            )}
            <button className={item} onClick={() => { setOpen(false); onArchive(); }}>
              {league.status === "archived" ? <><RefreshCw size={14} className="text-lime-600" /> Genaktivér liga</> : <><Eye size={14} className="text-amber-600" /> Arkivér liga</>}
            </button>
            {canDelete && (
              isStarted ? (
                <div className="px-3 py-2 text-xs text-slate-400 border-t border-slate-100 flex items-start gap-1.5"><AlertTriangle size={13} className="text-amber-500 shrink-0 mt-0.5" /> En igangværende liga kan ikke slettes. Afslut den først.</div>
              ) : (
                <button className={`${item} text-rose-600`} onClick={() => { setOpen(false); if (confirm(`Slet ligaen “${league.name}”? Dette kan ikke fortrydes.`)) onDelete(); }}><X size={14} /> Slet liga</button>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}

// Holdvælger til "udbyd liga til udvalgte": filtrér på område (geografi), køn og niveau.
function InviteClubsPicker({ container, state, update, onUpdateClub }) {
  const [region, setRegion] = useState("");
  const [gender, setGender] = useState("");
  const [minL, setMinL] = useState("");
  const [maxL, setMaxL] = useState("");
  const clubs = container.clubs || [];
  const levelOf = (c) => { const rs = (c.players || []).map((p) => p.rating).filter((x) => typeof x === "number"); return rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : null; };
  const regions = Array.from(new Set(clubs.map((c) => c.region).filter(Boolean))).sort();
  const genderLabel = (g) => g === "herre" ? "Herrer" : g === "dame" ? "Damer" : g === "mix" ? "Mix" : "—";
  const min = parseFloat(minL), max = parseFloat(maxL);
  const shown = clubs.filter((c) => {
    if (region && (c.region || "") !== region) return false;
    if (gender && (c.gender || "") !== gender) return false;
    const lv = levelOf(c);
    if (!isNaN(min) && (lv == null || lv < min)) return false;
    if (!isNaN(max) && (lv == null || lv > max)) return false;
    return true;
  });
  const selected = state.invitedClubs || [];
  const toggle = (id) => update((lg) => { const cur = lg.invitedClubs || []; return { ...lg, invitedClubs: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] }; });
  const selectAllShown = () => update((lg) => { const cur = new Set(lg.invitedClubs || []); shown.forEach((c) => cur.add(c.id)); return { ...lg, invitedClubs: [...cur] }; });
  const clearShown = () => update((lg) => { const ids = new Set(shown.map((c) => c.id)); return { ...lg, invitedClubs: (lg.invitedClubs || []).filter((x) => !ids.has(x)) }; });
  const inp = "border border-slate-300 rounded-lg px-2 py-1.5 text-sm";
  return (
    <div className="border border-slate-200 rounded-xl p-3 space-y-3">
      <div className="flex flex-wrap gap-2">
        <select value={region} onChange={(e) => setRegion(e.target.value)} className={inp}>
          <option value="">Alle områder</option>
          {regions.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select value={gender} onChange={(e) => setGender(e.target.value)} className={inp}>
          <option value="">Alle køn</option>
          <option value="herre">Herrer</option>
          <option value="dame">Damer</option>
          <option value="mix">Mix</option>
        </select>
        <input value={minL} onChange={(e) => setMinL(e.target.value)} inputMode="decimal" placeholder="Niveau min" className={`${inp} w-24`} />
        <input value={maxL} onChange={(e) => setMaxL(e.target.value)} inputMode="decimal" placeholder="Niveau maks" className={`${inp} w-24`} />
      </div>
      <div className="flex items-center gap-3 text-xs flex-wrap">
        <button onClick={selectAllShown} className="text-indigo-700 font-semibold hover:underline">Vælg alle viste</button>
        <button onClick={clearShown} className="text-slate-500 hover:underline">Fravælg viste</button>
        <span className="text-slate-400 ml-auto">{shown.length} vist · {selected.length} valgt</span>
      </div>
      {clubs.length === 0 ? <p className="text-sm text-slate-400 px-1">Der er ingen hold i systemet endnu.</p>
        : shown.length === 0 ? <p className="text-sm text-slate-400 px-1">Ingen hold matcher filtrene.</p> : (
          <div className="max-h-72 overflow-y-auto space-y-1">
            {shown.map((c) => {
              const checked = selected.includes(c.id);
              const lv = levelOf(c);
              return (
                <div key={c.id} className={`px-2 py-2 rounded-lg ${checked ? "bg-lime-50" : "hover:bg-slate-50"}`}>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={checked} onChange={() => toggle(c.id)} />
                    <span className="text-sm font-medium text-slate-800 flex-1 min-w-0 truncate">{c.name}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">{c.region || "—"} · {genderLabel(c.gender)} · {lv != null ? `niv ${lv.toFixed(1).replace(".", ",")}` : "niv —"}</span>
                    {checked && <CheckCircle2 size={14} className="text-lime-600 shrink-0" />}
                  </label>
                  {onUpdateClub && (
                    <div className="flex flex-wrap gap-2 mt-1.5 pl-6">
                      <input defaultValue={c.region || ""} onBlur={(e) => { const v = e.target.value.trim(); if (v !== (c.region || "")) onUpdateClub(c.id, () => ({ region: v })); }} placeholder="Område" className="border border-slate-200 rounded px-2 py-1 text-xs w-32" />
                      <select value={c.gender || ""} onChange={(e) => onUpdateClub(c.id, () => ({ gender: e.target.value || null }))} className="border border-slate-200 rounded px-2 py-1 text-xs">
                        <option value="">Køn —</option>
                        <option value="herre">Herrer</option>
                        <option value="dame">Damer</option>
                        <option value="mix">Mix</option>
                      </select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      <p className="text-xs text-slate-400 px-1">Niveau er holdets gennemsnit. Kun valgte hold kan se og tilmelde sig ligaen. Område/køn kan sættes på hvert hold her.</p>
    </div>
  );
}

function Admin({ state, update, reset, container, onAddLeague, onSwitchLeague, onStartLeague, onDeleteLeague, onReuseTeam, onOpenForRegistration, onSetRegistrationDeadline, onArchiveLeague, onCopyLeague, onRunAnotherRound, onFinishLeague, onCreateClub, onDeleteClub, onUpdateClub, hideDemo, openCreate, onOpenedCreate }) {
  const noLeague = !state;
  state = state || { id: "__new__", name: "Ny liga", status: "draft", config: { ...DEFAULT_CONFIG }, teams: [], players: [], matches: [], roundDeadlines: {}, currentRound: 1, minTeams: null, maxTeams: null, registrationDeadline: null, proposalDeadline: null, responseDeadline: null };
  const cfg = state.config;
  const setCfg = (patch) => update((s) => ({ ...s, config: { ...s.config, ...patch } }));

  const [newLeagueName, setNewLeagueName] = useState("");
  const [newLeagueDesc, setNewLeagueDesc] = useState("");
  const [newLeagueDouble, setNewLeagueDouble] = useState(false);
  const [newPeriodStart, setNewPeriodStart] = useState("");
  const [newPeriodEnd, setNewPeriodEnd] = useState("");
  const [newRegDeadline, setNewRegDeadline] = useState("");
  const [newMin, setNewMin] = useState("");
  const [newMax, setNewMax] = useState("");
  const [newAudience, setNewAudience] = useState("all"); // all | selected
  const [newFormat, setNewFormat] = useState("double"); // double (2v2) | single (1v1)
  const [newMatches, setNewMatches] = useState(2);
  const [newSets, setNewSets] = useState("bo3"); // bo3 | one
  const [newSuperTB, setNewSuperTB] = useState(true);
  const [newDecider, setNewDecider] = useState("superTiebreak");
  const [createErr, setCreateErr] = useState("");
  const [showCreate, setShowCreate] = useState(noLeague);
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState(false);
  // Åbn opret-formularen direkte, når man kom fra "Opret liga" i profilmenuen
  useEffect(() => { if (openCreate) { setShowCreate(true); setEditing(false); onOpenedCreate && onOpenedCreate(); } }, [openCreate]);
  const [minInput, setMinInput] = useState(state.minTeams != null ? String(state.minTeams) : "");
  const [maxInput, setMaxInput] = useState(state.maxTeams != null ? String(state.maxTeams) : "");
  const [teamsErr, setTeamsErr] = useState("");
  useEffect(() => { setMinInput(state.minTeams != null ? String(state.minTeams) : ""); setMaxInput(state.maxTeams != null ? String(state.maxTeams) : ""); setTeamsErr(""); }, [state.id]);
  const commitMin = () => {
    if (minInput.trim() === "") { update((s) => ({ ...s, minTeams: null })); setTeamsErr(""); return; }
    const n = parseInt(minInput, 10);
    if (isNaN(n) || n < 2) { setTeamsErr("Minimum skal være mindst 2 hold."); return; }
    if (state.maxTeams && n > state.maxTeams) { setTeamsErr("Minimum kan ikke være større end maksimum."); return; }
    update((s) => ({ ...s, minTeams: n })); setTeamsErr("");
  };
  const commitMax = () => {
    if (maxInput.trim() === "") { update((s) => ({ ...s, maxTeams: null })); setTeamsErr(""); return; }
    const n = parseInt(maxInput, 10);
    if (isNaN(n) || n < 2) { setTeamsErr("Maksimum skal være mindst 2 hold – ret antallet."); return; }
    if (state.minTeams && n < state.minTeams) { setTeamsErr(`Maksimum kan ikke være mindre end minimum (${state.minTeams}) – ret antallet.`); return; }
    update((s) => ({ ...s, maxTeams: n })); setTeamsErr("");
  };
  const submitLeague = () => {
    const nm = newLeagueName.trim();
    if (!nm) { setCreateErr("Giv ligaen et navn."); return; }
    const minN = newMin.trim() ? parseInt(newMin, 10) : null;
    const maxN = newMax.trim() ? parseInt(newMax, 10) : null;
    if (minN != null && (isNaN(minN) || minN < 2)) { setCreateErr("Minimum antal hold skal være mindst 2."); return; }
    if (maxN != null && (isNaN(maxN) || maxN < 2)) { setCreateErr("Maksimum antal hold skal være mindst 2."); return; }
    if (minN != null && maxN != null && minN > maxN) { setCreateErr("Minimum kan ikke være større end maksimum."); return; }
    if (newPeriodStart && newPeriodEnd && newPeriodEnd < newPeriodStart) { setCreateErr("Slutdato kan ikke være før startdato."); return; }
    const opts = {
      registrationDeadline: newRegDeadline || null,
      minTeams: minN, maxTeams: maxN,
      audience: newAudience,
      periodStart: newPeriodStart || null,
      periodEnd: newPeriodEnd || null,
      config: {
        playersPerTeam: newFormat === "single" ? 1 : 2,
        matchesPerTie: Math.max(1, parseInt(newMatches, 10) || 2),
        setsPerMatch: newSets === "bo3" ? 3 : 1,
        thirdSetSuperTiebreak: newSets === "bo3" ? !!newSuperTB : false,
        decider: newDecider,
      },
    };
    onAddLeague(nm, newLeagueDouble, newLeagueDesc, opts);
    setNewLeagueName(""); setNewLeagueDesc(""); setNewLeagueDouble(false); setShowCreate(false); setCreateErr("");
    setNewPeriodStart(""); setNewPeriodEnd(""); setNewRegDeadline(""); setNewMin(""); setNewMax(""); setNewAudience("all");
    setNewFormat("double"); setNewMatches(2); setNewSets("bo3"); setNewSuperTB(true); setNewDecider("superTiebreak");
    setEditing(true); // gå direkte til den nye kladde (klar til at invitere hold)
  };

  // Åbn-for-tilmelding (kladde → åben) med frist
  const defOpenDeadline = () => { const d = new Date(); d.setDate(d.getDate() + 21); return isoDate(d); };
  const [openDeadline, setOpenDeadline] = useState(state.registrationDeadline || defOpenDeadline());

  // Tilføj/fjern hold på den AKTIVE liga (kun i kladde) og regenerér kampprogrammet
  const addTeamToActive = (teamName, captainName, captainEmail) => {
    const nm = teamName.trim(); if (!nm) return;
    update((lg) => {
      const tid = `${lg.id}-t${lg.teams.length + 1}-${Math.random().toString(36).slice(2, 5)}`;
      const cid = `${tid}-c`;
      const captain = { id: cid, personId: `pp-${cid}`, name: captainName.trim() || "Kaptajn", email: captainEmail.trim() || "", teamId: tid, availability: [], blocked: [], invited: false, token: makeToken() };
      const team = { id: tid, name: nm, captainId: cid, playerIds: [cid], venues: [] };
      const teams = [...lg.teams, team];
      const matches = buildMatchesFromRounds(generateRounds(teams.map((t) => t.id), lg.config.doubleRound));
      return { ...lg, teams, players: [...lg.players, captain], matches };
    });
  };
  const removeTeamFromActive = (tid) => {
    update((lg) => {
      const teams = lg.teams.filter((t) => t.id !== tid);
      const playerIds = new Set(teams.flatMap((t) => t.playerIds));
      const players = lg.players.filter((p) => playerIds.has(p.id));
      const matches = buildMatchesFromRounds(generateRounds(teams.map((t) => t.id), lg.config.doubleRound));
      return { ...lg, teams, players, matches };
    });
  };

  const maxRound = state.matches.length ? Math.max(...state.matches.map((m) => m.round)) : 0;
  const rounds = Array.from({ length: maxRound }, (_, i) => i + 1);
  const deadlines = state.roundDeadlines || {};

  const defaultStart = () => { const d = new Date(); d.setDate(d.getDate() + 7); return isoDate(d); };
  const [startDraft, setStartDraft] = useState(deadlines[1] || defaultStart());
  const [intervalDraft, setIntervalDraft] = useState(14);
  const [intervalUnit, setIntervalUnit] = useState("days"); // "days" | "months"
  const [sameDeadline, setSameDeadline] = useState("");

  const setRoundDeadline = (r, iso) =>
    update((s) => ({ ...s, roundDeadlines: { ...(s.roundDeadlines || {}), [r]: iso } }));

  const setAllRoundDeadlines = () => {
    if (!sameDeadline) { alert("Vælg en dato."); return; }
    update((s) => { const dl = {}; rounds.forEach((r) => { dl[r] = sameDeadline; }); return { ...s, roundDeadlines: dl }; });
  };

  // Frist for runde-index i (0-baseret), regnet fra startdatoen
  const stepDate = (start, i) => {
    const iv = Math.max(1, parseInt(intervalDraft || "1", 10));
    if (intervalUnit === "months") return addMonths(start, i * iv);
    const d = new Date(start); d.setDate(start.getDate() + i * iv); return d;
  };

  const distribute = () => {
    if (!startDraft) { alert("Vælg en dato for første frist."); return; }
    const start = new Date(startDraft + "T00:00:00");
    const dl = {};
    rounds.forEach((r, i) => { dl[r] = isoDate(stepDate(start, i)); });
    update((s) => ({ ...s, roundDeadlines: dl }));
  };

  const regenerate = () => {
    const rnds = generateRounds(state.teams.map((t) => t.id), cfg.doubleRound);
    const fresh = buildMatchesFromRounds(rnds);
    const mr = Math.max(...fresh.map((m) => m.round));
    const start = new Date((startDraft || defaultStart()) + "T00:00:00");
    const dl = {};
    for (let r = 1; r <= mr; r++) dl[r] = isoDate(stepDate(start, r - 1));
    update((s) => ({ ...s, matches: fresh, currentRound: 1, roundDeadlines: dl }));
    alert("Nyt kampprogram genereret med fordelte deadlines. Tidligere resultater er nulstillet.");
  };

  return (
    <div className="space-y-6">
      {noLeague && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-sm text-indigo-900">
          <b>Du har endnu ingen ligaer.</b> Udfyld navnet nedenfor og tryk <b>“Opret liga”</b> for at oprette din første. Herefter kan du sætte hold, deadlines og kampafvikling op.
        </div>
      )}
      {!editing && (<Section title="Ligaer" icon={Trophy} right={
        <button onClick={() => setShowCreate((v) => !v)} className="bg-indigo-700 text-white text-sm font-semibold px-3.5 py-1.5 rounded-lg hover:bg-indigo-800 flex items-center gap-1">
          <span className="text-base leading-none">＋</span> Opret ny liga
        </button>
      }>
        <p className="text-sm text-slate-500 mb-4">Oversigt over dine ligaer. Tryk på en liga for at se og redigere dens opsætning. Brug tre-prikker-menuen for at kopiere, arkivere eller slette.</p>

        {showCreate && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-5 space-y-4">
            <div className="text-sm font-medium text-indigo-900">Opret ny liga</div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Titel</label>
              <input value={newLeagueName} onChange={(e) => setNewLeagueName(e.target.value)} autoFocus
                placeholder="fx Dame 1. division" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Beskrivelse <span className="text-slate-400 font-normal">(vises på tilmeldingssiden)</span></label>
              <textarea value={newLeagueDesc} onChange={(e) => setNewLeagueDesc(e.target.value)} rows={3} placeholder="Fx: Danmarks hyggeligste 2. division – kampe hver uge, pokal til vinderen og fælles afslutningsfest." className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Turneringsperiode – start</label>
                <input type="date" value={newPeriodStart} onChange={(e) => setNewPeriodStart(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Turneringsperiode – slut</label>
                <input type="date" value={newPeriodEnd} onChange={(e) => setNewPeriodEnd(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Turneringsform</label>
                <select value={newLeagueDouble ? "double" : "single"} onChange={(e) => setNewLeagueDouble(e.target.value === "double")} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
                  <option value="single">Enkeltturnering (alle mod alle én gang)</option>
                  <option value="double">Dobbeltturnering (ude og hjemme)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Tilmeldingsfrist</label>
                <input type="date" value={newRegDeadline} onChange={(e) => setNewRegDeadline(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
              </div>
            </div>

            <div className="border-t border-indigo-200 pt-3">
              <div className="text-xs font-semibold text-slate-600 mb-2">Kampafvikling</div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Kampformat</label>
                  <select value={newFormat} onChange={(e) => setNewFormat(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
                    <option value="double">Double (2 mod 2)</option>
                    <option value="single">Single (1 mod 1)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Kampe pr. holdkamp</label>
                  <select value={newMatches} onChange={(e) => setNewMatches(parseInt(e.target.value, 10))} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
                    {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} {n === 1 ? "kamp" : "kampe"}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Format pr. kamp</label>
                  <select value={newSets} onChange={(e) => setNewSets(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
                    <option value="bo3">Bedst af 3 sæt</option>
                    <option value="one">Ét sæt</option>
                  </select>
                </div>
              </div>
              {newSets === "bo3" && (
                <label className="flex items-center gap-2 mt-2 text-sm text-slate-700">
                  <input type="checkbox" checked={newSuperTB} onChange={(e) => setNewSuperTB(e.target.checked)} /> 3. sæt afgøres som super-tiebreak
                </label>
              )}
              <div className="mt-3">
                <label className="text-xs text-slate-500 block mb-1">Afgørende kamp ved uafgjort holdkamp</label>
                <select value={newDecider} onChange={(e) => setNewDecider(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full sm:w-80">
                  <option value="superTiebreak">Ekstra kamp: super-tiebreak</option>
                  <option value="oneSet">Ekstra kamp: ét sæt</option>
                  <option value="bestOf3">Ekstra kamp: bedst af 3 sæt</option>
                  <option value="none">Ingen – kan ende uafgjort</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 border-t border-indigo-200 pt-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Minimum antal hold</label>
                <input type="number" min="2" value={newMin} onChange={(e) => setNewMin(e.target.value)} placeholder="fx 4" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Maksimum antal hold</label>
                <input type="number" min="2" value={newMax} onChange={(e) => setNewMax(e.target.value)} placeholder="fx 10" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
              </div>
            </div>

            <div className="border-t border-indigo-200 pt-3">
              <label className="text-xs font-semibold text-slate-600 block mb-1">Synlighed</label>
              <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden divide-x divide-slate-300 bg-white">
                <button onClick={() => setNewAudience("all")} className={`px-3 py-1.5 text-sm font-medium ${newAudience === "all" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Synlig for alle hold</button>
                <button onClick={() => setNewAudience("selected")} className={`px-3 py-1.5 text-sm font-medium ${newAudience === "selected" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Kun inviterede hold</button>
              </div>
            </div>

            {createErr && <p className="text-xs text-rose-600 font-medium">{createErr}</p>}
            <div className="flex flex-wrap gap-2 border-t border-indigo-200 pt-3">
              <button onClick={submitLeague} className="bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-800">Opret liga</button>
              <button onClick={() => { setShowCreate(false); setCreateErr(""); }} className="text-slate-500 text-sm px-3 py-2 rounded-lg hover:bg-slate-100">Annullér</button>
            </div>
            <p className="text-xs text-slate-400">Ligaen oprettes som kladde. Bagefter kan du publicere den og invitere hold – i appen og via tilmeldingslink.</p>
          </div>
        )}

        {(() => {
          const leagues = container?.leagues || [state];
          const activeId = container?.activeLeagueId;
          const filtered = statusFilter === "all" ? leagues : leagues.filter((l) => l.status === statusFilter);
          const inList = filtered.some((l) => l.id === state.id);
          const row = (lg) => {
            const active = lg.id === activeId;
            const meta = statusMeta(lg.status);
            const dates = (lg.matches || []).map((m) => m.date).filter(Boolean).sort();
            const deadlines = Object.values(lg.roundDeadlines || {}).filter(Boolean).sort();
            const start = lg.startedAt || dates[0] || lg.registrationDeadline || null;
            const end = (deadlines.length ? deadlines[deadlines.length - 1] : null) || (dates.length ? dates[dates.length - 1] : null);
            const running = lg.status === "started";
            const openReg = lg.status === "open";
            return (
              <div key={lg.id} onClick={() => { onSwitchLeague(lg.id); setEditing(true); }} className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 cursor-pointer hover:bg-slate-50 ${active ? "border-indigo-300 bg-indigo-50" : "border-slate-200"}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-slate-800">{lg.name}</span>
                    {running
                      ? <span className="inline-flex items-center gap-1.5 text-xs font-bold text-lime-700"><span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse" /> Igangværende</span>
                      : <Pill tone={meta.tone}>{meta.label}</Pill>}
                    {openReg && <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 whitespace-nowrap">Åben for tilmelding{lg.registrationDeadline ? ` · frist ${fmtDate(lg.registrationDeadline)}` : ""}</span>}
                    {active && <span className="text-xs font-medium text-indigo-700">· valgt</span>}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {start ? <>Afvikles {fmtDate(start)}{end ? ` – ${fmtDate(end)}` : ""}</> : "Periode ikke fastsat"} · {lg.teams.length} hold
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <LeagueMenu league={lg} isActive={active} canDelete={leagues.length > 1} canRunAnother={lg.status === "started" || lg.status === "finished"}
                    onEdit={() => { onSwitchLeague(lg.id); setEditing(true); }}
                    onCopy={() => onCopyLeague(lg.id)}
                    onRunAnother={() => onRunAnotherRound(lg.id)}
                    onFinish={() => onFinishLeague(lg.id)}
                    onArchive={() => onArchiveLeague(lg.id, lg.status !== "archived")}
                    onDelete={() => onDeleteLeague(lg.id)} />
                </div>
              </div>
            );
          };
          return (
            <div className="space-y-4">
              <div className="bg-slate-50 rounded-xl p-3 flex flex-wrap items-end gap-3">
                <div>
                  <label className="text-xs text-slate-500 block mb-1">Filtrér efter status</label>
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
                    <option value="all">Alle ({leagues.length})</option>
                    <option value="draft">Kladder</option>
                    <option value="open">Åben for tilmelding</option>
                    <option value="started">Igangværende</option>
                    <option value="finished">Afsluttede</option>
                    <option value="archived">Arkiverede</option>
                  </select>
                </div>
              </div>

              {filtered.length === 0
                ? <p className="text-xs text-slate-400">Ingen ligaer med denne status.</p>
                : <div className="space-y-2">{filtered.map(row)}</div>}
            </div>
          );
        })()}
      </Section>)}

      {editing && !noLeague && (<>
      <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 text-sm font-medium text-indigo-700 hover:underline -mb-2"><ChevronRight size={16} className="rotate-180" /> Tilbage til oversigt</button>
      <div className="text-sm text-slate-500">Opsætning for <b>{state.name}</b> ({statusMeta(state.status).label}).</div>

      {state.status === "draft" && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
          <div className="text-sm text-indigo-900 mb-3"><b>{state.name}</b> er en kladde. Sæt ligaen op nedenfor, og vælg derefter hvad der skal ske:</div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { onOpenForRegistration(openDeadline); setEditing(false); }}
              className="bg-lime-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700 flex items-center gap-1.5"><Trophy size={15} /> Publicér og åbn for tilmelding</button>
            <button onClick={() => setEditing(false)}
              className="border border-slate-300 text-slate-700 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-slate-50">Gem som kladde</button>
            <button onClick={() => { if (window.confirm(`Slet ligaen "${state.name}"? Dette kan ikke fortrydes.`)) { onDeleteLeague(state.id); setEditing(false); } }}
              className="border border-rose-300 text-rose-700 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-rose-50 flex items-center gap-1.5"><X size={15} /> Slet og luk</button>
          </div>
          <div className="mt-3">
            <label className="text-xs text-slate-500 block mb-1">Tilmeldingsfrist</label>
            <input type="date" value={openDeadline} onChange={(e) => setOpenDeadline(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>
      )}

      <Section title="Inviter hold – hvem kan se ligaen" icon={Users}>
        <p className="text-sm text-slate-500 mb-3">Send tilmeldingsinfo til de hold, du vil have med. Hold der <b>ikke</b> er valgt, kan ikke se ligaen.</p>
        <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden divide-x divide-slate-200 bg-white mb-3">
          <button onClick={() => update((lg) => ({ ...lg, audience: "all" }))} className={`px-3 py-1.5 text-sm font-medium ${state.audience !== "selected" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Alle hold</button>
          <button onClick={() => update((lg) => ({ ...lg, audience: "selected", invitedClubs: lg.invitedClubs || [] }))} className={`px-3 py-1.5 text-sm font-medium ${state.audience === "selected" ? "bg-indigo-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Kun udvalgte hold</button>
        </div>
        {state.audience === "selected" && (
          <InviteClubsPicker container={container} state={state} update={update} onUpdateClub={onUpdateClub} />
        )}
        <div className="mt-4 border-t border-slate-100 pt-3">
          <div className="text-xs font-semibold text-slate-600 mb-1">Tilmeldingslink</div>
          <p className="text-xs text-slate-500 mb-2">Del et link til tilmeldingssiden, så hold kan tilmelde sig direkte.</p>
          <button onClick={async () => {
            const link = (typeof window !== "undefined" ? window.location.origin + window.location.pathname : "") + "?tilmelding=" + state.id;
            try { await navigator.clipboard.writeText(link); alert("Tilmeldingslink kopieret:\n" + link); } catch (e) { window.prompt("Kopiér tilmeldingslinket:", link); }
          }} className="border border-slate-300 text-slate-700 text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-1.5"><Copy size={14} /> Kopiér tilmeldingslink</button>
        </div>
      </Section>

      <Section title="Tilmelding" icon={CalendarClock}>
        <p className="text-sm text-slate-500 mb-4">Sidste dato for tilmelding til ligaen. Samme dato er også sidste frist for at ændre holdnavn – derefter låses holdnavnene.</p>
        <div className="bg-slate-50 rounded-xl p-3 flex flex-wrap items-end gap-4 mb-3">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Minimum antal hold</label>
            <input type="number" min="2" value={minInput} placeholder="fx 4"
              onChange={(e) => setMinInput(e.target.value)} onBlur={commitMin}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm" style={{ width: 110 }} />
            <p className="text-xs text-slate-400 mt-1" style={{ maxWidth: 200 }}>Ligaen kan først startes, når mindst så mange hold er tilmeldt.</p>
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Maks antal hold</label>
            <input type="number" min="2" value={maxInput} placeholder="ubegrænset"
              onChange={(e) => setMaxInput(e.target.value)} onBlur={commitMax}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm" style={{ width: 110 }} />
            <p className="text-xs text-slate-400 mt-1" style={{ maxWidth: 200 }}>Begrænser ligaens størrelse – tilmelding lukkes, når antallet er nået.</p>
          </div>
          <div className="text-xs text-slate-500">
            Tilmeldt nu: <b>{(state.teams || []).length}</b> hold
            {state.minTeams && (state.teams || []).length < state.minTeams ? <span className="text-amber-600"> · mangler {state.minTeams - (state.teams || []).length} for at kunne starte</span> : null}
            {state.maxTeams && (state.teams || []).length >= state.maxTeams ? <span className="text-rose-600"> · ligaen er fuld</span> : null}
          </div>
        </div>
        {teamsErr && <p className="text-sm text-rose-600 -mt-1 mb-3">{teamsErr}</p>}
        <div className="bg-slate-50 rounded-xl p-3 flex flex-wrap items-end gap-3">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Sidste frist for tilmelding til liga</label>
            <input type="date" value={state.registrationDeadline || ""}
              onChange={(e) => update((s) => ({ ...s, registrationDeadline: e.target.value || null }))}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          {state.registrationDeadline && (
            <button onClick={() => update((s) => ({ ...s, registrationDeadline: null }))}
              className="text-slate-500 text-sm px-3 py-2 rounded-lg hover:bg-slate-100">Fjern frist</button>
          )}
          <div className="text-xs">
            {teamNamesLocked(state)
              ? <span className="text-rose-600 font-medium">Tilmelding og holdnavne er låst ({teamNameLockReason(state)}).</span>
              : state.registrationDeadline
                ? <span className="text-slate-500">Tilmelding og holdnavne kan ændres til og med {fmtDate(state.registrationDeadline)} ({daysUntil(state.registrationDeadline)} dage).</span>
                : <span className="text-slate-500">Ingen frist sat – tilmelding er åben, indtil ligaen startes.</span>}
          </div>
        </div>
      </Section>

      <Section title="Kampafvikling (holdkamp)" icon={ClipboardList}>
        <p className="text-sm text-slate-500 mb-4">Bestem hvordan en holdkamp afvikles. Vælg om ligaen spilles som double (par mod par) eller single (én mod én). Reglerne vises for alle under fanen “Spilleregler”.</p>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Kampformat</label>
            <select value={(cfg.playersPerTeam || 2) === 1 ? "single" : "double"} onChange={(e) => setCfg({ playersPerTeam: e.target.value === "single" ? 1 : 2 })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
              <option value="double">Double (2 mod 2)</option>
              <option value="single">Single (1 mod 1)</option>
            </select>
            <p className="text-xs text-slate-400 mt-1">Om hver enkeltkamp spilles som double (par mod par) eller single (én mod én).</p>
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Antal spillere pr. holdkamp</label>
            <select value={cfg.teamSize || 4} onChange={(e) => setCfg({ teamSize: parseInt(e.target.value, 10) })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
              {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => <option key={n} value={n}>{n} spillere</option>)}
            </select>
            <p className="text-xs text-slate-400 mt-1">Hvor mange spillere fra hvert hold der er i aktion i en holdkamp. Påvirker ikke holdets størrelse – et hold kan have flere spillere.</p>
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Antal kampe pr. holdkamp</label>
            <select value={matchesPerTie(cfg)} onChange={(e) => setCfg({ matchesPerTie: parseInt(e.target.value, 10) })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} {n === 1 ? "kamp" : "kampe"}</option>)}
            </select>
            <p className="text-xs text-slate-400 mt-1">Antal enkeltkampe i én holdkamp – sættes uafhængigt af antal spillere.</p>
          </div>
        </div>

        <div className="mt-4">
          <label className="text-xs text-slate-500 block mb-1">Makker-regel</label>
          <select value={cfg.partnerRule || "any"} onChange={(e) => setCfg({ partnerRule: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full sm:w-96">
            <option value="any">Samme makker må gerne gentages</option>
            <option value="unique">Forskellig makker i hver kamp</option>
          </select>
          <p className="text-xs text-slate-400 mt-1">Bestemmer om en spiller må stille med den samme makker i flere af holdkampens kampe, eller skal have en ny makker i hver kamp.</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Format pr. kamp</label>
            <select value={cfg.setsPerMatch >= 3 ? "bo3" : "one"} onChange={(e) => setCfg({ setsPerMatch: e.target.value === "bo3" ? 3 : 1 })}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full">
              <option value="bo3">Bedst af 3 sæt</option>
              <option value="one">Ét sæt</option>
            </select>
            {cfg.setsPerMatch >= 3 && (
              <label className="flex items-center gap-2 mt-2 text-sm">
                <input type="checkbox" checked={!!cfg.thirdSetSuperTiebreak} onChange={(e) => setCfg({ thirdSetSuperTiebreak: e.target.checked })} />
                3. sæt afgøres som super-tiebreak
              </label>
            )}
          </div>
        </div>
        <div className="mt-4">
          <label className="text-xs text-slate-500 block mb-1">Afgørende kamp ved uafgjort holdkamp</label>
          <select value={cfg.decider || "none"} onChange={(e) => setCfg({ decider: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full sm:w-80">
            <option value="superTiebreak">Ekstra kamp: super-tiebreak</option>
            <option value="oneSet">Ekstra kamp: ét sæt</option>
            <option value="bestOf3">Ekstra kamp: bedst af 3 sæt</option>
            <option value="none">Ingen – holdkampen kan ende uafgjort</option>
          </select>
          <p className="text-xs text-slate-400 mt-1">Med {matchesPerTie(cfg)} kampe kan holdkampen ende {matchesPerTie(cfg) % 2 === 0 ? "uafgjort" : "med en klar vinder"} – {cfg.decider && cfg.decider !== "none" ? `en afgørende kamp (${deciderLabel(cfg.decider)}) bruges ved uafgjort.` : "der spilles ingen afgørende kamp."}</p>
        </div>
      </Section>

      <Section title="Pointsystem" icon={Settings}>
        <div className="grid sm:grid-cols-2 gap-4">
          <NumField label="Point for sejr" value={cfg.pointsWin} onChange={(v) => setCfg({ pointsWin: v })} />
          <NumField label="Point for tabt kamp" value={cfg.pointsLoss} onChange={(v) => setCfg({ pointsLoss: v })} />
        </div>
      </Section>

      <Section title="Kampprogram" icon={ClipboardList}>
        <label className="flex items-center gap-2 text-sm mb-4">
          <input type="checkbox" checked={cfg.doubleRound} onChange={(e) => setCfg({ doubleRound: e.target.checked })} />
          Dobbelt turnering (ude + hjemme)
        </label>
        <div className="bg-amber-50 text-amber-800 text-sm rounded-lg p-3 mb-3 flex items-start gap-2">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>Ved {state.teams.length} hold (ulige) sætter cirkelmetoden automatisk ét hold til at <b>oversidde</b> hver runde. Med dobbelt turnering spilles alt to gange.</span>
        </div>
        <button onClick={regenerate} className="bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-800">Generér nyt kampprogram</button>
      </Section>

      <Section title="Runde-deadlines" icon={CalendarClock}>
        <p className="text-sm text-slate-500 mb-4">Sæt en frist for, hvornår hver runde senest skal være afviklet. Du kan sætte <b>samme frist for alle runder</b>, fordele automatisk fra en startdato, eller rette den enkelte runde manuelt.</p>

        <div className="bg-slate-50 rounded-xl p-3 mb-5">
          <div className="text-sm font-medium text-slate-700 mb-1">Planlægnings-deadlines</div>
          <p className="text-xs text-slate-500 mb-3">Fastsæt datoerne for, hvornår kampforslag skal være sendt, og hvornår der skal være svaret. De vises i tidslinjen og i spillereglerne, og der sendes notifikationer til kaptajner og vicekaptajner.</p>
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="text-xs text-slate-500 block mb-1">Forslagsfrist (hjemmehold sender)</label>
              <input type="date" value={state.proposalDeadline || ""}
                onChange={(e) => update((s) => ({ ...s, proposalDeadline: e.target.value || null }))}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">Svarfrist (udehold svarer)</label>
              <input type="date" value={state.responseDeadline || ""}
                onChange={(e) => update((s) => ({ ...s, responseDeadline: e.target.value || null }))}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-5">
          <div className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><CalendarClock size={15} className="text-indigo-700" /> Tidslinje over deadlines</div>
          <DeadlineTimeline lg={state} />
        </div>

        <div className="flex flex-wrap items-end gap-3 mb-4 bg-slate-50 rounded-xl p-3">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Samme frist for alle runder</label>
            <input type="date" value={sameDeadline} onChange={(e) => setSameDeadline(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <button onClick={setAllRoundDeadlines} className="bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-800">Sæt for alle runder</button>
          <span className="text-xs text-slate-400">Bruges når der ikke er behov for en frist pr. runde.</span>
        </div>

        <p className="text-xs text-slate-500 mb-2">Eller fordel automatisk fra en startdato – vælg <b>dage</b> eller <b>måneder</b> mellem runderne.</p>
        <div className="flex flex-wrap items-end gap-3 mb-5 bg-slate-50 rounded-xl p-3">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Frist for første runde</label>
            <input type="date" value={startDraft} onChange={(e) => setStartDraft(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Tid mellem runder</label>
            <div className="flex gap-2">
              <input type="number" min="1" value={intervalDraft} onChange={(e) => setIntervalDraft(parseInt(e.target.value || "0", 10))}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-20" />
              <select value={intervalUnit} onChange={(e) => setIntervalUnit(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
                <option value="days">dage</option>
                <option value="months">måneder</option>
              </select>
            </div>
          </div>
          <button onClick={distribute} className="bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-800">Fordel automatisk</button>
        </div>
        <div className="space-y-2">
          {rounds.map((r) => {
            const rs = roundStatus(state, r);
            const left = daysUntil(deadlines[r]);
            return (
              <div key={r} className="flex items-center gap-3 flex-wrap">
                <span className="w-20 text-sm font-medium text-slate-600">Runde {r}</span>
                <input type="date" value={deadlines[r] || ""} onChange={(e) => setRoundDeadline(r, e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                {rs.allPlayed ? <Pill tone="lime">Afviklet</Pill>
                  : rs.overdue ? <Pill tone="red">Overskredet</Pill>
                  : deadlines[r] ? <Pill tone={left <= 3 ? "amber" : "slate"}>{left} dage igen</Pill>
                  : <Pill tone="slate">Ingen frist</Pill>}
              </div>
            );
          })}
        </div>
      </Section>

      {state.status === "open" && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
          <div className="text-sm text-amber-900 flex items-start gap-2 mb-3">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <span><b>{state.name}</b> er <b>åben for tilmelding</b>. Hold tilmelder sig via kaptajnernes side. Start ligaen, når tilmeldingen er slut – så låses holdene og spillet går i gang.</span>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="text-xs text-slate-500 block mb-1">Tilmeldingsfrist</label>
              <input type="date" value={state.registrationDeadline || ""} onChange={(e) => onSetRegistrationDeadline(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <button onClick={onStartLeague} className="bg-lime-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-lime-700">Start ligaen ({state.teams.length} hold)</button>
          </div>
        </div>
      )}
      </>)}

      {!hideDemo && (
        <Section title="Demo" icon={RefreshCw}>
          <p className="text-sm text-slate-500 mb-3">Nulstil alt til demodata (hold, spillere, tilgængelighed, resultater).</p>
          <button onClick={reset} className="border border-rose-300 text-rose-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-rose-50">Nulstil demo-data</button>
        </Section>
      )}
    </div>
  );
}

function NumField({ label, value, onChange, disabled }) {
  return (
    <div>
      <label className="text-xs text-slate-500 block mb-1">{label}</label>
      <input type="number" value={value} disabled={disabled}
        onChange={(e) => onChange(parseInt(e.target.value || "0", 10))}
        className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full disabled:bg-slate-100 disabled:text-slate-400" />
    </div>
  );
}

function AddTeamForm({ onAdd }) {
  const [t, setT] = useState("");
  const [cn, setCn] = useState("");
  const [ce, setCe] = useState("");
  const submit = () => { if (!t.trim()) return; onAdd(t, cn, ce); setT(""); setCn(""); setCe(""); };
  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <div className="text-sm font-semibold text-slate-700 mb-0.5">Inviter hold + kaptajn</div>
      <p className="text-xs text-slate-500 mb-2">Opret holdet og angiv kaptajnens email. Kaptajnen logger bare ind med den email og lander direkte som kaptajn — og kan så selv invitere sine spillere.</p>
      <div className="flex flex-wrap gap-2 items-center">
        <input value={t} onChange={(e) => setT(e.target.value)} placeholder="Holdnavn"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-44" />
        <input value={cn} onChange={(e) => setCn(e.target.value)} placeholder="Kaptajnens navn"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-44" />
        <input value={ce} onChange={(e) => setCe(e.target.value)} type="email" placeholder="Kaptajnens email"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-52" />
        <button onClick={submit} disabled={!t.trim()} className="bg-indigo-700 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-800 flex items-center gap-1"><Plus size={14} /> Inviter hold</button>
      </div>
    </div>
  );
}

function ReuseTeamForm({ container, onReuse }) {
  const [val, setVal] = useState("");
  // Alle hold i ANDRE ligaer, der kan genbruges
  const options = [];
  container.leagues.forEach((lg) => {
    if (lg.id === container.activeLeagueId) return;
    lg.teams.forEach((t) => options.push({ value: `${lg.id}::${t.id}`, label: `${t.name} · ${lg.name} (${t.playerIds.length} spillere)` }));
  });
  if (options.length === 0) return null;
  const submit = () => {
    if (!val) return;
    const [lid, tid] = val.split("::");
    onReuse(lid, tid); setVal("");
  };
  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <div className="text-xs text-slate-500 mb-2">Genbrug et helt hold fra en anden liga (holdnavn + spillere med heatmap)</div>
      <div className="flex flex-wrap gap-2 items-center">
        <select value={val} onChange={(e) => setVal(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-80">
          <option value="">Vælg hold…</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button onClick={submit} disabled={!val}
          className="bg-slate-800 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-900">Genbrug hold</button>
      </div>
      <p className="text-xs text-slate-400 mt-1">Holdet kopieres ind i denne liga med samme navn og spillere. Spillernes profil og heatmap deles på tværs af ligaer.</p>
    </div>
  );
}

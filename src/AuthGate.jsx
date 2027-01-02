import React, { useState, useEffect } from "react";
import { auth } from "./firebase.js";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";

// Port foran appen: ingen kommer ind uden at være logget ind med Firebase (email + kode).
// Det sikrer databasen (Firestore-reglerne kræver login) og giver hver bruger sin egen session,
// uden at påvirke andre indloggede.
export default function AuthGate({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setReady(true); });
    return () => unsub();
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen grid place-items-center" style={{ background: "#06080f", color: "#C6F24E" }}>
        <div className="animate-pulse font-black tracking-widest">TIMMLIGA…</div>
      </div>
    );
  }

  if (!user) return <LoginScreen />;

  return children({ email: user.email, uid: user.uid, onSignOut: () => signOut(auth) });
}

function LoginScreen() {
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [pin, setPin] = useState("");
  const openScreen = () => { const p = pin.trim(); if (p) window.location.search = "?skaerm=" + encodeURIComponent(p); };

  const niceErr = (code) => {
    const m = {
      "auth/invalid-email": "Ugyldig email.",
      "auth/missing-password": "Indtast en adgangskode.",
      "auth/invalid-credential": "Forkert email eller adgangskode.",
      "auth/wrong-password": "Forkert adgangskode.",
      "auth/user-not-found": "Ingen bruger med den email.",
      "auth/email-already-in-use": "Der findes allerede en bruger med den email — log ind i stedet.",
      "auth/weak-password": "Adgangskoden skal være mindst 6 tegn.",
      "auth/too-many-requests": "For mange forsøg. Prøv igen om lidt.",
    };
    return m[code] || "Noget gik galt. Prøv igen.";
  };

  const submit = async (e) => {
    e && e.preventDefault();
    setErr(""); setInfo(""); setBusy(true);
    try {
      if (mode === "signup") {
        if (pw !== pw2) { setErr("De to adgangskoder er ikke ens."); setBusy(false); return; }
        await createUserWithEmailAndPassword(auth, email.trim(), pw);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), pw);
      }
    } catch (e2) { setErr(niceErr(e2.code)); }
    setBusy(false);
  };

  const reset = async () => {
    setErr(""); setInfo("");
    if (!email.trim()) { setErr("Indtast din email først, så sender vi et nulstillingslink."); return; }
    try { await sendPasswordResetEmail(auth, email.trim()); setInfo("Vi har sendt et link til at nulstille adgangskoden."); }
    catch (e2) { setErr(niceErr(e2.code)); }
  };

  const gold = "#C6F24E";
  const goldGrad = "linear-gradient(135deg,#e4ff8f 0%,#C6F24E 50%,#84cc16 100%)";
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-10"
      style={{ background: "radial-gradient(120% 80% at 50% -10%, #13261a 0%, #0b140e 38%, #070a08 70%, #050605 100%)", color: "#EAF2EA" }}>
      <div className="flex items-center gap-2 mb-6">
        <span className="w-10 h-10 grid place-items-center rounded-xl" style={{ background: goldGrad, color: "#0a1200" }}>🏆</span>
        <span className="font-black text-2xl tracking-tight">Timm<span style={{ color: gold }}>Liga</span></span>
      </div>
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl p-6" style={{ background: "#10140f", border: "1px solid rgba(198,242,78,0.16)", boxShadow: "0 20px 48px -22px rgba(0,0,0,.85)" }}>
        <h1 className="text-xl font-black mb-1">{mode === "signup" ? "Opret login" : "Log ind"}</h1>
        <p className="text-sm mb-4" style={{ color: "#9FB29C" }}>
          {mode === "signup" ? "Brug den email, din kaptajn/administrator har tilmeldt dig med." : "Velkommen tilbage."}
        </p>
        <label className="block text-xs font-semibold mb-1" style={{ color: "#9FB29C" }}>Email</label>
        <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required
          className="w-full rounded-lg px-3 py-2.5 mb-3 text-sm" style={{ background: "rgba(0,0,0,0.35)", color: "#F2F7F0", border: "1px solid rgba(255,255,255,0.12)" }} />
        <label className="block text-xs font-semibold mb-1" style={{ color: "#9FB29C" }}>Adgangskode</label>
        <input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={pw} onChange={(e) => setPw(e.target.value)} required
          className="w-full rounded-lg px-3 py-2.5 text-sm" style={{ background: "rgba(0,0,0,0.35)", color: "#F2F7F0", border: "1px solid rgba(255,255,255,0.12)" }} />
        {mode === "signup" && (
          <>
            <label className="block text-xs font-semibold mb-1 mt-3" style={{ color: "#9FB29C" }}>Gentag adgangskode</label>
            <input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} required
              className="w-full rounded-lg px-3 py-2.5 text-sm" style={{ background: "rgba(0,0,0,0.35)", color: "#F2F7F0", border: "1px solid rgba(255,255,255,0.12)" }} />
          </>
        )}
        {err && <div className="mt-3 text-sm rounded-lg px-3 py-2" style={{ background: "rgba(244,63,94,0.12)", color: "#fda4af" }}>{err}</div>}
        {info && <div className="mt-3 text-sm rounded-lg px-3 py-2" style={{ background: "rgba(198,242,78,0.12)", color: gold }}>{info}</div>}
        <button type="submit" disabled={busy}
          className="w-full mt-4 py-3 rounded-xl font-black text-sm disabled:opacity-50"
          style={{ background: goldGrad, color: "#0a1200" }}>
          {busy ? "…" : mode === "signup" ? "Opret login" : "Log ind"}
        </button>
        <div className="flex items-center justify-between mt-4 text-xs">
          <button type="button" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setErr(""); setInfo(""); }} className="font-semibold" style={{ color: gold }}>
            {mode === "signup" ? "Har du allerede et login? Log ind" : "Ny her? Opret login"}
          </button>
          {mode === "login" && <button type="button" onClick={reset} style={{ color: "#9FB29C" }}>Glemt kode?</button>}
        </div>
      </form>
      <div className="w-full max-w-sm mt-5 rounded-2xl p-4" style={{ background: "#10140f", border: "1px solid rgba(198,242,78,0.16)" }}>
        <div className="text-sm font-black mb-1" style={{ color: "#EAF2EA" }}>Følg en turnering på storskærm</div>
        <p className="text-xs mb-3" style={{ color: "#9FB29C" }}>Ingen login — indtast bare pinkoden fra arrangøren.</p>
        <div className="flex gap-2">
          <input value={pin} onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ""))} onKeyDown={(e) => { if (e.key === "Enter") openScreen(); }} inputMode="numeric" placeholder="Pinkode" maxLength={8}
            className="flex-1 rounded-lg px-3 py-2.5 text-sm tracking-widest text-center" style={{ background: "rgba(0,0,0,0.35)", color: "#F2F7F0", border: "1px solid rgba(255,255,255,0.12)" }} />
          <button type="button" onClick={openScreen} disabled={!pin.trim()} className="px-4 py-2.5 rounded-lg font-black text-sm disabled:opacity-40" style={{ background: goldGrad, color: "#0a1200" }}>Vis</button>
        </div>
      </div>
      <p className="text-xs mt-6 max-w-sm text-center" style={{ color: "#6E8069" }}>
        Dit login er personligt. Du ser og tilmelder dig som dig selv — det påvirker ikke andre indloggede.
      </p>
    </div>
  );
}

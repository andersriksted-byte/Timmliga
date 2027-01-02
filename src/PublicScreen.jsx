// Login-fri storskærm via pinkode.
// Hvis anonym Firebase-adgang er slået til: fuld interaktiv visning (indtast point, næste runde mv.)
// ved at genbruge den rigtige Play-visning mod den delte tilstand.
// Ellers: read-only visning fra publicScreens/{pin}.
import React, { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { db, auth } from "./firebase.js";
import { Play } from "./Americano.jsx";
import { STICKER_CSS } from "./App.jsx";

const STATE_KEY = "padel-league-state";
const PAPER = "#ffdf3d";
const INK = "#101010";
const BLUE = "#2f6bff";

export default function PublicScreen({ pin }) {
  const [mode, setMode] = useState("connecting"); // connecting | live | readonly
  const [container, setContainer] = useState(null);
  const [snap, setSnap] = useState(undefined);

  useEffect(() => {
    let unsub = () => {};
    let cancelled = false;
    const startReadonly = () => {
      setMode("readonly");
      try {
        unsub = onSnapshot(doc(db, "publicScreens", String(pin)),
          (s) => setSnap(s.exists() ? s.data() : null),
          () => setSnap(null));
      } catch (e) { setSnap(null); }
    };
    signInAnonymously(auth).then(() => {
      if (cancelled) return;
      setMode("live");
      try {
        unsub = window.storage.subscribe(STATE_KEY, (val) => { try { setContainer(JSON.parse(val)); } catch (e) {} });
      } catch (e) {}
      window.storage.get(STATE_KEY, true).then((r) => {
        if (r && r.value && !cancelled) { try { setContainer(JSON.parse(r.value)); } catch (e) {} }
      }).catch(() => {});
    }).catch(() => { if (!cancelled) startReadonly(); });
    return () => { cancelled = true; try { unsub(); } catch (e) {} };
  }, [pin]);

  if (mode === "connecting") return <Centered title="Forbinder…" sub={`Pinkode ${pin}`} />;

  if (mode === "live") {
    if (!container) return <Centered title="Indlæser…" sub={`Pinkode ${pin}`} />;
    const t = (container.americano || []).find((a) => String(a.screenPin) === String(pin) && a.screenActive);
    if (!t) return <Centered title="Ingen aktiv turnering" sub={`Pinkoden (${pin}) passer ikke på en aktiv storskærm. Bed arrangøren aktivere storskærmen i appen.`} />;
    const avatarByPid = (pidv) => {
      const s = String(pidv || ""); if (!s.startsWith("r-")) return null;
      const personId = s.slice(2);
      for (const c of (container.clubs || [])) { const f = (c.players || []).find((p) => p.personId === personId); if (f && f.avatar) return f.avatar; }
      for (const lg of (container.leagues || [])) { const f = (lg.players || []).find((p) => p.personId === personId); if (f && f.avatar) return f.avatar; }
      return null;
    };
    const onUpdate = (tid, fn) => setContainer((prev) => {
      const next = { ...prev, americano: (prev.americano || []).map((a) => (a.id === tid ? fn(a) : a)) };
      try { window.storage.set(STATE_KEY, JSON.stringify(next), true); } catch (e) {}
      return next;
    });
    const leave = () => { window.location.href = window.location.origin + window.location.pathname; };
    return (
      <div className="skin" style={{ minHeight: "100vh" }}>
        <style>{STICKER_CSS}</style>
        <div style={{ maxWidth: 1600, margin: "0 auto", padding: 16 }}>
          <Play t={t} canEdit={true} onUpdate={onUpdate} photoOf={avatarByPid} onBack={leave} publicMode />
        </div>
      </div>
    );
  }

  // READ-ONLY fallback (anonym adgang ikke slået til i Firebase)
  return <ReadOnlyView pin={pin} data={snap} />;
}

function ReadOnlyView({ pin, data }) {
  const [view, setView] = useState("detail");
  const medalCol = ["#f5c542", "#c2cad6", "#cd8a54"];
  const card = { background: "#fff", border: `3px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, borderRadius: 2 };
  const title = { fontFamily: '"Archivo Black", Archivo, system-ui, sans-serif', textTransform: "uppercase", letterSpacing: "-0.01em" };
  if (data === undefined) return <Centered title="Indlæser…" sub={`Pinkode ${pin}`} />;
  if (data === null) return <Centered title="Ingen turnering fundet" sub={`Tjek pinkoden (${pin}) — eller bed arrangøren aktivere storskærmen i appen.`} />;
  const matches = data.matches || [];
  const standings = data.standings || [];
  const detail = data.detail || null;
  const Arrow = ({ d }) => { const n = d || 0; return n > 0 ? <span style={{ color: "#16a34a", fontWeight: 900 }}>▲{n}</span> : n < 0 ? <span style={{ color: "#e11d48", fontWeight: 900 }}>▼{-n}</span> : <span style={{ color: "#cbd5e1" }}>–</span>; };
  return (
    <div style={{ minHeight: "100vh", background: `radial-gradient(${INK}14 1.5px, transparent 1.5px) 0 0 / 22px 22px, ${PAPER}`, color: INK, fontFamily: "Archivo, system-ui, sans-serif" }}>
      <div style={{ position: "sticky", top: 0, zIndex: 10, background: BLUE, color: "#fff", padding: "10px 24px", borderBottom: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ ...title, fontWeight: 900, fontSize: 26, lineHeight: 1 }}>{data.name || "Turnering"}</div>
          <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4, fontWeight: 600 }}>{(data.type === "mexicano" ? "Mexicano" : "Americano")}{data.points ? ` · ${data.points} point` : ""}{data.roundLabel ? ` · ${data.roundLabel}` : ""}{data.finished ? " · Afsluttet" : ""}</div>
        </div>
        <button onClick={() => { window.location.href = window.location.origin + window.location.pathname; }} style={{ ...title, flexShrink: 0, background: "rgba(255,255,255,0.18)", color: "#fff", border: "2px solid rgba(255,255,255,0.5)", borderRadius: 4, fontWeight: 900, fontSize: 14, padding: "8px 14px", cursor: "pointer" }}>Log ud</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: 16 }}>
        <div>
          <h2 style={{ ...title, fontWeight: 900, fontSize: 20, margin: "0 0 10px" }}>Kampe</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 14 }}>
            {matches.length === 0 && <div style={{ color: "#6b7280", fontWeight: 700 }}>Venter på næste runde…</div>}
            {matches.map((m, i) => {
              const done = m.sa != null && m.sb != null;
              const aWin = done && Number(m.sa) > Number(m.sb);
              const bWin = done && Number(m.sb) > Number(m.sa);
              const nm = (win) => ({ fontSize: 16, lineHeight: 1.2, fontWeight: win ? 900 : done ? 500 : 700, color: win ? INK : done ? "#9aa3af" : "#334155", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" });
              const col = (win) => (win ? "#4d8000" : done ? "#9aa3af" : INK);
              return (
                <div key={i} style={{ ...card, padding: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                    <span style={{ ...title, display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 900, fontSize: 14, color: INK }}><span style={{ width: 10, height: 10, borderRadius: 99, background: "#7bf03a", border: `2px solid ${INK}` }} /> {m.courtName || `Bane ${(m.court ?? 0) + 1}`}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}><div style={nm(aWin)}>{(m.a || [])[0]}</div><div style={nm(aWin)}>{(m.a || [])[1]}</div></div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      <span style={{ ...title, width: 40, textAlign: "center", fontSize: 28, fontWeight: 900, color: col(aWin) }}>{m.sa == null ? "–" : m.sa}</span>
                      <span style={{ fontSize: 20, fontWeight: 900, color: "#cbd5e1" }}>:</span>
                      <span style={{ ...title, width: 40, textAlign: "center", fontSize: 28, fontWeight: 900, color: col(bWin) }}>{m.sb == null ? "–" : m.sb}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}><div style={nm(bWin)}>{(m.b || [])[0]}</div><div style={nm(bWin)}>{(m.b || [])[1]}</div></div>
                  </div>
                </div>
              );
            })}
            {data.sitOut && data.sitOut.length > 0 && <div style={{ color: "#6b7280", fontWeight: 700, gridColumn: "1/-1" }}>Sidder over: {data.sitOut.join(", ")}</div>}
          </div>
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, gap: 12, flexWrap: "wrap" }}>
            <h2 style={{ ...title, fontWeight: 900, fontSize: 24, margin: 0 }}>Stilling</h2>
            {detail && detail.rounds && detail.rounds.length > 0 && (
              <div style={{ display: "flex", gap: 0, border: `3px solid ${INK}`, borderRadius: 2, overflow: "hidden", background: "#fff" }}>
                {[["sum", "Sammenfatning"], ["detail", "Detaljeret"]].map(([v, lbl]) => (
                  <button key={v} onClick={() => setView(v)} style={{ ...title, fontWeight: 900, fontSize: 13, padding: "6px 12px", border: "none", cursor: "pointer", background: view === v ? BLUE : "#fff", color: view === v ? "#fff" : "#475569" }}>{lbl}</button>
                ))}
              </div>
            )}
          </div>
          {(view === "sum" || !detail) && (
            <div style={{ ...card, padding: 14 }}>
              {standings.length === 0 && <div style={{ color: "#6b7280", fontWeight: 700 }}>Ingen point endnu.</div>}
              {standings.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 8px", borderRadius: 2, background: i < 3 ? "rgba(123,240,58,0.18)" : "transparent" }}>
                  <span style={{ width: 32, height: 32, display: "grid", placeItems: "center", borderRadius: 99, fontWeight: 900, fontSize: 15, background: i < 3 ? medalCol[i] : "#eef2f7", color: i < 3 ? "#1b1300" : "#64748b", border: i < 3 ? `2px solid ${INK}` : "none", flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ width: 16, textAlign: "center", fontSize: 14, flexShrink: 0 }}><Arrow d={s.trend} /></span>
                  <span style={{ flex: 1, minWidth: 0, fontWeight: 800, fontSize: 21, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</span>
                  <span style={{ fontSize: 15, color: "#6b7280", flexShrink: 0, fontWeight: 600 }}>{s.wins} {s.wins === 1 ? "sejr" : "sejre"}</span>
                  <span style={{ ...title, width: 56, textAlign: "right", fontSize: 26, fontWeight: 900, color: "#4d8000", flexShrink: 0 }}>{s.pts}</span>
                </div>
              ))}
            </div>
          )}
          {view === "detail" && detail && (
            <div style={{ ...card, padding: 10, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15, tableLayout: "fixed" }}>
                <colgroup><col style={{ width: 180 }} />{detail.rounds.map((_, i) => <col key={i} />)}<col style={{ width: 56 }} /></colgroup>
                <thead>
                  <tr>
                    <th style={{ textAlign: "left", fontWeight: 900, padding: "4px 8px", whiteSpace: "nowrap", position: "sticky", left: 0, background: "#fff" }}>Spiller</th>
                    {detail.rounds.map((r, i) => <th key={i} style={{ textAlign: "center", fontWeight: 800, color: "#64748b", padding: "4px 2px", whiteSpace: "nowrap", fontSize: 13 }}>{r}</th>)}
                    <th style={{ textAlign: "center", fontWeight: 900, padding: "4px 6px" }}>I alt</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.rows.map((row, ri) => (
                    <tr key={ri} style={{ background: ri % 2 ? "rgba(0,0,0,0.03)" : "transparent" }}>
                      <td style={{ fontWeight: 800, padding: "5px 8px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", position: "sticky", left: 0, background: ri % 2 ? "#f6f6f4" : "#fff" }}>{ri + 1}. <span style={{ fontSize: 12 }}><Arrow d={row.trend} /></span> {row.name}</td>
                      {row.perRound.map((c, i) => {
                        const obj = c && typeof c === "object";
                        const val = c == null ? null : (obj ? c.pts : c);
                        const won = obj && c.won;
                        return <td key={i} style={{ textAlign: "center", color: won ? INK : "#94a3b8", fontWeight: won ? 900 : 500, padding: "5px 2px", fontVariantNumeric: "tabular-nums" }}>{val == null ? "·" : val}</td>;
                      })}
                      <td style={{ ...title, textAlign: "center", fontWeight: 900, fontSize: 15, color: "#4d8000", padding: "5px 6px", fontVariantNumeric: "tabular-nums" }}>{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Centered({ title: t, sub }) {
  const card = { background: "#fff", border: `3px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, borderRadius: 2 };
  const title = { fontFamily: '"Archivo Black", Archivo, system-ui, sans-serif', textTransform: "uppercase", letterSpacing: "-0.01em" };
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: `radial-gradient(${INK}14 1.5px, transparent 1.5px) 0 0 / 22px 22px, ${PAPER}`, fontFamily: "Archivo, system-ui, sans-serif", padding: 24, textAlign: "center" }}>
      <div style={{ ...card, padding: "28px 32px", maxWidth: 480 }}>
        <div style={{ ...title, fontWeight: 900, fontSize: 26, color: INK }}>{t}</div>
        {sub && <div style={{ color: "#475569", marginTop: 10, fontSize: 16, fontWeight: 600 }}>{sub}</div>}
      </div>
    </div>
  );
}

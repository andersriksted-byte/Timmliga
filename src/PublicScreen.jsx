// Login-fri storskærms-visning af en americano-turnering via pinkode.
// Læser publicScreens/{pin} live (Firestore-reglen tillader læsning uden login).
import React, { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase.js";

const medalCol = ["#f5c542", "#c2cad6", "#cd8a54"];

export default function PublicScreen({ pin }) {
  const [data, setData] = useState(undefined); // undefined=indlæser, null=findes ikke
  const [err, setErr] = useState(false);

  useEffect(() => {
    if (!pin) { setData(null); return; }
    let unsub = () => {};
    try {
      unsub = onSnapshot(doc(db, "publicScreens", String(pin)),
        (snap) => { setData(snap.exists() ? snap.data() : null); },
        () => { setErr(true); });
    } catch (e) { setErr(true); }
    return () => unsub();
  }, [pin]);

  if (err) return <Centered title="Kunne ikke hente visningen" sub="Prøv at genindlæse siden." />;
  if (data === undefined) return <Centered title="Indlæser…" sub={`Pinkode ${pin}`} />;
  if (data === null) return <Centered title="Ingen turnering fundet" sub={`Tjek pinkoden (${pin}) — eller bed arrangøren aktivere storskærmen i appen.`} />;

  const matches = data.matches || [];
  const standings = data.standings || [];

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#101010", fontFamily: "Archivo, system-ui, sans-serif" }}>
      <div style={{ position: "sticky", top: 0, zIndex: 10, background: "#2f6bff", color: "#fff", padding: "16px 24px" }}>
        <div style={{ fontWeight: 900, fontSize: 30, lineHeight: 1, textTransform: "uppercase", letterSpacing: "-0.02em" }}>{data.name || "Turnering"}</div>
        <div style={{ fontSize: 15, opacity: 0.85, marginTop: 6 }}>
          {(data.type === "mexicano" ? "Mexicano" : "Americano")}{data.points ? ` · ${data.points} point` : ""}{data.roundLabel ? ` · ${data.roundLabel}` : ""}{data.finished ? " · Afsluttet" : ""}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 24, padding: 24 }} className="ps-grid">
        {/* Kampe */}
        <div>
          <h2 style={{ fontWeight: 900, fontSize: 22, textTransform: "uppercase", letterSpacing: "-0.02em", margin: "0 0 12px" }}>Kampe</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 16 }}>
            {matches.length === 0 && <div style={{ color: "#94a3b8" }}>Venter på næste runde…</div>}
            {matches.map((m, i) => {
              const done = m.sa != null && m.sb != null;
              const aWin = done && Number(m.sa) > Number(m.sb);
              const bWin = done && Number(m.sb) > Number(m.sa);
              const nm = (win) => ({ fontSize: 20, lineHeight: 1.15, fontWeight: win ? 900 : done ? 500 : 700, color: win ? "#101010" : done ? "#94a3b8" : "#334155", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" });
              const col = (win) => (win ? "#65a30d" : done ? "#94a3b8" : "#101010");
              return (
                <div key={i} style={{ background: "#fff", borderRadius: 18, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,.08)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 900, fontSize: 15, textTransform: "uppercase", color: "#334155" }}><span style={{ width: 10, height: 10, borderRadius: 99, background: "#7bf03a" }} /> Bane {(m.court ?? 0) + 1}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}><div style={nm(aWin)}>{(m.a || [])[0]}</div><div style={nm(aWin)}>{(m.a || [])[1]}</div></div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                      <span style={{ width: 52, textAlign: "center", fontSize: 34, fontWeight: 900, color: col(aWin) }}>{m.sa == null ? "–" : m.sa}</span>
                      <span style={{ fontSize: 26, fontWeight: 900, color: "#cbd5e1" }}>:</span>
                      <span style={{ width: 52, textAlign: "center", fontSize: 34, fontWeight: 900, color: col(bWin) }}>{m.sb == null ? "–" : m.sb}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}><div style={nm(bWin)}>{(m.b || [])[0]}</div><div style={nm(bWin)}>{(m.b || [])[1]}</div></div>
                  </div>
                </div>
              );
            })}
          </div>
          {data.sitOut && data.sitOut.length > 0 && <div style={{ color: "#94a3b8", marginTop: 12, fontSize: 15 }}>Sidder over: {data.sitOut.join(", ")}</div>}
        </div>

        {/* Stilling */}
        <div>
          <h2 style={{ fontWeight: 900, fontSize: 22, textTransform: "uppercase", letterSpacing: "-0.02em", margin: "0 0 12px" }}>Stilling</h2>
          <div style={{ background: "#fff", borderRadius: 18, padding: 16 }}>
            {standings.length === 0 && <div style={{ color: "#94a3b8" }}>Ingen point endnu.</div>}
            {standings.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 8px", borderRadius: 10, background: i < 3 ? "linear-gradient(90deg,rgba(198,242,78,0.14),transparent)" : "transparent" }}>
                <span style={{ width: 30, height: 30, display: "grid", placeItems: "center", borderRadius: 99, fontWeight: 900, fontSize: 15, background: i < 3 ? medalCol[i] : "#eef2f7", color: i < 3 ? "#1b1300" : "#64748b", flexShrink: 0 }}>{i + 1}</span>
                <span style={{ flex: 1, minWidth: 0, fontWeight: 700, fontSize: 20, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</span>
                <span style={{ fontSize: 15, color: "#94a3b8", flexShrink: 0 }}>{s.wins} {s.wins === 1 ? "sejr" : "sejre"}</span>
                <span style={{ width: 54, textAlign: "right", fontSize: 28, fontWeight: 900, color: "#65a30d", flexShrink: 0 }}>{s.pts}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`@media (max-width: 820px){ .ps-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function Centered({ title, sub }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f1f5f9", fontFamily: "Archivo, system-ui, sans-serif", padding: 24, textAlign: "center" }}>
      <div>
        <div style={{ fontWeight: 900, fontSize: 26, color: "#101010" }}>{title}</div>
        {sub && <div style={{ color: "#64748b", marginTop: 8, fontSize: 16 }}>{sub}</div>}
      </div>
    </div>
  );
}

// Login-fri storskærms-visning af en americano-turnering via pinkode.
// Læser publicScreens/{pin} live (Firestore-reglen tillader læsning uden login).
// Samme "sticker"-look som appen.
import React, { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase.js";

const PAPER = "#ffdf3d";
const INK = "#101010";
const BLUE = "#2f6bff";
const LIME = "#7bf03a";
const medalCol = ["#f5c542", "#c2cad6", "#cd8a54"];
const card = { background: "#fff", border: `3px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, borderRadius: 2 };
const title = { fontFamily: '"Archivo Black", Archivo, system-ui, sans-serif', textTransform: "uppercase", letterSpacing: "-0.01em" };

export default function PublicScreen({ pin }) {
  const [data, setData] = useState(undefined); // undefined=indlæser, null=findes ikke
  const [err, setErr] = useState(false);
  const [view, setView] = useState("detail"); // sum | detail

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
  const detail = data.detail || null;

  return (
    <div style={{ minHeight: "100vh", background: `radial-gradient(${INK}14 1.5px, transparent 1.5px) 0 0 / 22px 22px, ${PAPER}`, color: INK, fontFamily: "Archivo, system-ui, sans-serif" }}>
      <div style={{ position: "sticky", top: 0, zIndex: 10, background: BLUE, color: "#fff", padding: "10px 24px", borderBottom: `3px solid ${INK}` }}>
        <div style={{ ...title, fontWeight: 900, fontSize: 26, lineHeight: 1 }}>{data.name || "Turnering"}</div>
        <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4, fontWeight: 600 }}>
          {(data.type === "mexicano" ? "Mexicano" : "Americano")}{data.points ? ` · ${data.points} point` : ""}{data.roundLabel ? ` · ${data.roundLabel}` : ""}{data.finished ? " · Afsluttet" : ""}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: 16 }}>
        {/* Kampe / baner øverst */}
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
                <div key={i} style={{ ...card, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <span style={{ ...title, display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 900, fontSize: 14, color: INK }}><span style={{ width: 10, height: 10, borderRadius: 99, background: LIME, border: `2px solid ${INK}` }} /> Bane {(m.court ?? 0) + 1}</span>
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

        {/* Stilling */}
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
            <>
              {standings.length >= 3 && (
                <div style={{ ...card, padding: 18, marginBottom: 18, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 14 }}>
                  {[1, 0, 2].map((idx) => {
                    const s = standings[idx]; if (!s) return null;
                    const place = idx + 1;
                    const h = place === 1 ? 70 : place === 2 ? 52 : 38;
                    return (
                      <div key={idx} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <div style={{ width: place === 1 ? 54 : 44, height: place === 1 ? 54 : 44, borderRadius: 99, border: `3px solid ${INK}`, background: medalCol[place - 1], display: "grid", placeItems: "center", fontWeight: 900, fontSize: place === 1 ? 22 : 18, color: "#1b1300" }}>{place}</div>
                        <div style={{ marginTop: 8, fontWeight: 800, fontSize: 15, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>{s.name}</div>
                        <div style={{ fontWeight: 900, fontSize: 14, color: "#4d8000" }}>{s.pts} point</div>
                        <div style={{ width: "100%", height: h, marginTop: 6, background: BLUE, border: `3px solid ${INK}`, borderBottom: "none", borderTopLeftRadius: 4, borderTopRightRadius: 4 }} />
                      </div>
                    );
                  })}
                </div>
              )}
              <div style={{ ...card, padding: 14 }}>
                {standings.length === 0 && <div style={{ color: "#6b7280", fontWeight: 700 }}>Ingen point endnu.</div>}
                {standings.map((s, i) => {
                  const isTop = standings[0] && s.pts === standings[0].pts;
                  return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 8px", borderRadius: 2, background: i < 3 ? "rgba(123,240,58,0.18)" : "transparent" }}>
                    <span style={{ width: 32, height: 32, display: "grid", placeItems: "center", borderRadius: 99, fontWeight: 900, fontSize: 15, background: i < 3 ? medalCol[i] : "#eef2f7", color: i < 3 ? "#1b1300" : "#64748b", border: i < 3 ? `2px solid ${INK}` : "none", flexShrink: 0 }}>{i + 1}</span>
                    <span style={{ flex: 1, minWidth: 0, fontWeight: 800, fontSize: 21, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</span>
                    <span style={{ fontSize: 15, color: "#6b7280", flexShrink: 0, fontWeight: 600 }}>{s.wins} {s.wins === 1 ? "sejr" : "sejre"}</span>
                    <span style={{ ...title, width: 56, textAlign: "right", fontSize: isTop ? 32 : 24, fontWeight: isTop ? 900 : 600, color: "#4d8000", flexShrink: 0 }}>{s.pts}</span>
                  </div>
                  );
                })}
              </div>
            </>
          )}

          {view === "detail" && detail && (
            <div style={{ ...card, padding: 10, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15, tableLayout: "fixed" }}>
                <colgroup>
                  <col style={{ width: 180 }} />
                  {detail.rounds.map((_, i) => <col key={i} />)}
                  <col style={{ width: 56 }} />
                </colgroup>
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
                      <td style={{ fontWeight: 800, padding: "5px 8px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", position: "sticky", left: 0, background: ri % 2 ? "#f6f6f4" : "#fff" }}>{ri + 1}. {row.name}</td>
                      {row.perRound.map((c, i) => {
                        const obj = c && typeof c === "object";
                        const val = c == null ? null : (obj ? c.pts : c);
                        const won = obj && c.won;
                        return <td key={i} style={{ textAlign: "center", color: won ? INK : "#94a3b8", fontWeight: won ? 900 : 500, padding: "5px 2px", fontVariantNumeric: "tabular-nums" }}>{val == null ? "·" : val}</td>;
                      })}
                      <td style={{ ...title, textAlign: "center", fontWeight: detail.rows[0] && row.total === detail.rows[0].total ? 900 : 600, fontSize: detail.rows[0] && row.total === detail.rows[0].total ? 18 : 15, color: "#4d8000", padding: "5px 6px", fontVariantNumeric: "tabular-nums" }}>{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <style>{`@media (max-width: 820px){ .ps-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function Centered({ title: t, sub }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: `radial-gradient(${INK}14 1.5px, transparent 1.5px) 0 0 / 22px 22px, ${PAPER}`, fontFamily: "Archivo, system-ui, sans-serif", padding: 24, textAlign: "center" }}>
      <div style={{ ...card, padding: "28px 32px", maxWidth: 480 }}>
        <div style={{ ...title, fontWeight: 900, fontSize: 26, color: INK }}>{t}</div>
        {sub && <div style={{ color: "#475569", marginTop: 10, fontSize: 16, fontWeight: 600 }}>{sub}</div>}
      </div>
    </div>
  );
}

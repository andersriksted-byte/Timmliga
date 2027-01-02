import React, { useState, useEffect } from "react";
import { Trophy, Plus, X, ChevronLeft, ChevronDown, ChevronUp, Shuffle, Users, Zap, Trash2, Check, Info, Monitor, Copy } from "lucide-react";
import { doc as fsDoc, setDoc as fsSetDoc, deleteDoc as fsDeleteDoc } from "firebase/firestore";
import { db } from "./firebase.js";

const SCREEN_COL = "publicScreens";
function buildScreenSnapshot(t, nameOf, standings, currentRoundIdx) {
  const r = t.rounds[currentRoundIdx];
  const tr = standingsTrend(t, standings);
  return {
    name: t.name || "Turnering",
    type: t.type || "americano",
    points: t.points || 0,
    courts: t.courts || 1,
    status: t.status || "active",
    finished: isAmericanoFinished(t),
    roundLabel: r ? (r.isFinal ? "Slutrunde" : `Runde ${currentRoundIdx + 1}`) : "",
    matches: r ? (r.matches || []).map((m) => ({ court: m.court, courtName: courtLabel(t, m.court), a: [nameOf(m.a[0]), nameOf(m.a[1])], b: [nameOf(m.b[0]), nameOf(m.b[1])], sa: m.sa == null ? null : m.sa, sb: m.sb == null ? null : m.sb })) : [],
    sitOut: r && r.sitOut ? r.sitOut.map(nameOf) : [],
    standings: standings.map((s) => ({ name: s.name, pts: s.pts, wins: s.wins, trend: tr[s.id] || 0 })),
    detail: (() => { const d = buildRoundDetail(t, standings); return { rounds: d.rounds, rows: d.rows.map((row, i) => ({ ...row, trend: tr[standings[i] && standings[i].id] || 0 })) }; })(),
    updatedAt: Date.now(),
  };
}

// ── Skemalægning ───────────────────────────────────────────────────────────
// Del spillere i grupper af 4 pr. bane pr. runde, og variér makkere pr. runde.
function pairOfGroup(g, pat) {
  if (pat % 3 === 0) return { a: [g[0], g[1]], b: [g[2], g[3]] };
  if (pat % 3 === 1) return { a: [g[0], g[2]], b: [g[1], g[3]] };
  return { a: [g[0], g[3]], b: [g[1], g[2]] };
}
// Én americano-runde ud fra den faste spillerrækkefølge + rundens indeks.
// Rotationen wrapper automatisk (% n), så når alle har spillet med alle
// begynder den forfra af sig selv.
function genAmericanoRound(order, courts, roundIndex) {
  const n = order.length;
  if (n < 4) return { matches: [], sitOut: order.slice() };
  const perRound = Math.min(courts, Math.floor(n / 4)) * 4;
  const off = (roundIndex * perRound) % n;
  const rot = order.slice(off).concat(order.slice(0, off));
  const playing = rot.slice(0, perRound);
  const sitOut = rot.slice(perRound);
  const matches = [];
  for (let c = 0; c < playing.length / 4; c++) {
    const g = playing.slice(c * 4, c * 4 + 4);
    const { a, b } = pairOfGroup(g, roundIndex + c);
    matches.push({ court: c, a, b, sa: null, sb: null });
  }
  return { matches, sitOut };
}
// Mexicano: par efter stilling (1&3 mod 2&4 i hver 4-mands gruppe)
function genMexicanoRound(rankedIds, courts) {
  const perRound = Math.min(courts, Math.floor(rankedIds.length / 4)) * 4;
  const playing = rankedIds.slice(0, perRound);
  const sitOut = rankedIds.slice(perRound);
  const matches = [];
  for (let c = 0; c < playing.length / 4; c++) {
    const g = playing.slice(c * 4, c * 4 + 4); // g sorteret efter rang
    matches.push({ court: c, a: [g[0], g[3]], b: [g[1], g[2]], sa: null, sb: null });
  }
  return { matches, sitOut };
}
// Slutrunde: par efter den aktuelle stilling + valgt parring fra opsætningen.
function genFinalRound(rankedIds, courts, pairing) {
  const perRound = Math.min(courts, Math.floor(rankedIds.length / 4)) * 4;
  const playing = rankedIds.slice(0, perRound);
  const sitOut = rankedIds.slice(perRound);
  const matches = [];
  for (let c = 0; c < playing.length / 4; c++) {
    const g = playing.slice(c * 4, c * 4 + 4); // g sorteret efter rang
    let a, b;
    if (pairing === "1-3") { a = [g[0], g[2]]; b = [g[1], g[3]]; }
    else if (pairing === "1-4") { a = [g[0], g[3]]; b = [g[1], g[2]]; }
    else { a = [g[0], g[1]]; b = [g[2], g[3]]; } // "1-2": top mod bund
    matches.push({ court: c, a, b, sa: null, sb: null });
  }
  return { matches, sitOut, isFinal: true };
}

// Oversidder-point: halvdelen af pointene, rundet op ved ulige (fx 21 -> 11, 24 -> 12)
function sitOutPoints(points) { return Math.ceil((Number(points) || 0) / 2); }

function computeStandings(t) {
  const stats = {};
  t.players.forEach((p) => { stats[p.id] = { id: p.id, name: shortName(p.name), pts: 0, diff: 0, wins: 0, played: 0 }; });
  const so = sitOutPoints(t.points);
  (t.rounds || []).forEach((rnd) => {
    (rnd.matches || []).forEach((m) => {
      if (m.sa == null || m.sb == null) return;
      const sa = Number(m.sa), sb = Number(m.sb);
      m.a.forEach((pid) => { if (stats[pid]) { stats[pid].pts += sa; stats[pid].diff += sa - sb; stats[pid].played++; if (sa > sb) stats[pid].wins++; } });
      m.b.forEach((pid) => { if (stats[pid]) { stats[pid].pts += sb; stats[pid].diff += sb - sa; stats[pid].played++; if (sb > sa) stats[pid].wins++; } });
    });
    const roundDone = (rnd.matches || []).length > 0 && (rnd.matches || []).every((m) => m.sa != null && m.sb != null);
    if (roundDone) (rnd.sitOut || []).forEach((pid) => { if (stats[pid]) { stats[pid].pts += so; stats[pid].played++; } });
  });
  const arr = Object.values(stats);
  arr.sort((x, y) => (t.sortBy === "wins" ? (y.wins - x.wins || y.pts - x.pts) : (y.pts - x.pts || y.wins - x.wins)) || y.diff - x.diff);
  return arr;
}

// Point pr. spiller i den enkelte runde (ikke akkumuleret). null = spillede ikke / ikke udfyldt
function runningPoints(t) {
  const perRound = [];
  (t.rounds || []).forEach((rnd, ri) => {
    const map = {};
    (rnd.matches || []).forEach((m) => {
      if (m.sa == null || m.sb == null) return;
      const sa = Number(m.sa), sb = Number(m.sb);
      (m.a || []).forEach((pid) => { map[pid] = (map[pid] || 0) + sa; });
      (m.b || []).forEach((pid) => { map[pid] = (map[pid] || 0) + sb; });
    });
    perRound.push({ label: rnd.isFinal ? "Slut" : `R${ri + 1}`, map });
  });
  return perRound;
}

// Detaljeret per-runde: point + om man vandt kampen den runde. null = spillede ikke / ikke udfyldt
function buildRoundDetail(t, standings) {
  const rounds = [];
  const perPlayer = {};
  (t.players || []).forEach((p) => { perPlayer[p.id] = []; });
  (t.rounds || []).forEach((rnd, ri) => {
    rounds.push(rnd.isFinal ? "Slut" : `R${ri + 1}`);
    const cell = {};
    (rnd.matches || []).forEach((m) => {
      if (m.sa == null || m.sb == null) return;
      const sa = Number(m.sa), sb = Number(m.sb);
      (m.a || []).forEach((pid) => { cell[pid] = { pts: sa, won: sa > sb }; });
      (m.b || []).forEach((pid) => { cell[pid] = { pts: sb, won: sb > sa }; });
    });
    const roundDone = (rnd.matches || []).length > 0 && (rnd.matches || []).every((m) => m.sa != null && m.sb != null);
    if (roundDone) (rnd.sitOut || []).forEach((pid) => { if (!cell[pid]) cell[pid] = { pts: sitOutPoints(t.points), won: false, sat: true }; });
    (t.players || []).forEach((p) => { perPlayer[p.id].push(cell[p.id] || null); });
  });
  return { rounds, rows: (standings || []).map((s) => ({ name: s.name, total: s.pts, perRound: perPlayer[s.id] || [] })) };
}

// Udvikling i placering siden forrige runde: id -> antal pladser (positiv = op, negativ = ned, 0 = uændret)
function standingsTrend(t, standings) {
  const rounds = t.rounds || [];
  const trend = {};
  if (rounds.length < 2) { (standings || []).forEach((s) => { trend[s.id] = 0; }); return trend; }
  const prev = computeStandings({ ...t, rounds: rounds.slice(0, -1) });
  const prevPos = {}; prev.forEach((s, i) => { prevPos[s.id] = i; });
  (standings || []).forEach((s, i) => {
    const pi = prevPos[s.id];
    trend[s.id] = pi == null ? 0 : pi - i; // op hvis man er rykket til et lavere indeks
  });
  return trend;
}

const courtLabel = (t, idx) => (t && t.courtNames && t.courtNames[idx]) ? t.courtNames[idx] : `Bane ${idx + 1}`;

const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
const shortName = (full) => {
  const s = String(full || "").trim();
  if (!s) return "";
  const parts = s.split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
};

export function isAmericanoFinished(t) {
  if (!t) return false;
  if (t.status === "finished") return true;
  const rounds = t.rounds || [];
  const last = rounds[rounds.length - 1];
  const lastDone = !!(last && (last.matches || []).every((m) => m.sa != null && m.sb != null));
  const hasFinal = !!(last && last.isFinal);
  const roundsMode = t.endMode === "rounds";
  const planned = t.roundsPlanned || 0;
  const roundsReached = roundsMode && planned > 0 && rounds.length >= planned;
  return !!((hasFinal && lastDone) || (roundsReached && lastDone));
}

export function canSeeAmericano(t, pid) {
  if (!t) return false;
  if (t.createdByPersonId && t.createdByPersonId === pid) return true;
  const vis = t.visibility || "all"; // ældre turneringer uden indstilling = synlige for alle
  if (vis === "all") return true;
  if (vis === "participants") return (t.participantPersonIds || []).includes(pid);
  return false;
}
function canEditAmericano(t, pid) {
  if (!t) return false;
  if (!t.createdByPersonId) return true; // ældre turneringer: redigerbare (bagudkompatibelt)
  if (t.createdByPersonId === pid) return true;
  return !!t.editableByOthers && (t.participantPersonIds || []).includes(pid);
}

export default function AmericanoTool({ container, onSave, onUpdate, onDelete, currentUserName, myPersonId, initialView = "list", allowCreate = true, openTournamentId = null, onOpened }) {
  const [view, setView] = useState(initialView);
  const [openId, setOpenId] = useState(null);
  // Åbn en bestemt turnering direkte (fx fra forsiden)
  useEffect(() => {
    if (openTournamentId) { setOpenId(openTournamentId); setView("play"); onOpened && onOpened(); }
  }, [openTournamentId]);
  const tournaments = (container.americano || []).filter((t) => canSeeAmericano(t, myPersonId)).slice().sort((a, b) => {
    const af = isAmericanoFinished(a) ? 1 : 0, bf = isAmericanoFinished(b) ? 1 : 0;
    return af - bf || (b.createdAt || "").localeCompare(a.createdAt || "");
  });
  const open = tournaments.find((t) => t.id === openId) || null;
  const avatarByPid = (pid) => {
    const s = String(pid || "");
    if (!s.startsWith("r-")) return null;
    const personId = s.slice(2);
    for (const c of (container.clubs || [])) { const f = (c.players || []).find((p) => p.personId === personId); if (f && f.avatar) return f.avatar; }
    for (const lg of (container.leagues || [])) { const f = (lg.players || []).find((p) => p.personId === personId); if (f && f.avatar) return f.avatar; }
    return null;
  };

  if (view === "setup") return <Setup container={container} currentUserName={currentUserName} myPersonId={myPersonId} onCancel={() => setView("list")} onCreate={(t) => { onSave(t); setOpenId(t.id); setView("play"); }} />;
  if (view === "play" && open) return <Play t={open} canEdit={canEditAmericano(open, myPersonId)} photoOf={avatarByPid} onBack={() => setView("list")} onUpdate={onUpdate} />;

  return (
    <div className="space-y-4">
      {allowCreate && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-4 flex items-center gap-3" style={{ background: "linear-gradient(160deg,#0f1a10,#060807)", color: "#fff" }}>
            <span className="w-9 h-9 grid place-items-center rounded-xl" style={{ background: "linear-gradient(135deg,#e4ff8f,#84cc16)", color: "#0a1200" }}><Zap size={18} /></span>
            <div className="flex-1">
              <div className="font-black tracking-tight text-lg leading-none">Americano / Mexicano</div>
              <div className="text-xs mt-1" style={{ color: "#C6F24E" }}>Sæt en hurtig turnering op — alle kan oprette</div>
            </div>
          </div>
          <div className="p-4">
            <button onClick={() => setView("setup")} className="w-full py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2" style={{ background: "linear-gradient(135deg,#e4ff8f,#C6F24E,#84cc16)", color: "#0a1200" }}><Plus size={16} /> Ny turnering</button>
          </div>
        </div>
      )}

      {(() => {
        const active = tournaments.filter((t) => !isAmericanoFinished(t));
        const finishedList = tournaments.filter((t) => isAmericanoFinished(t));
        const row = (t) => {
          const fin = isAmericanoFinished(t);
          return (
            <li key={t.id} onClick={() => { setOpenId(t.id); setView("play"); }} className="flex items-center gap-3 border border-slate-100 rounded-xl p-3 cursor-pointer">
              <span className={`w-8 h-8 grid place-items-center rounded-lg shrink-0 ${fin ? "bg-slate-100 text-slate-400" : "bg-lime-100 text-lime-700"}`}><Trophy size={16} /></span>
              <div className="flex-1 min-w-0 text-left">
                <div className="font-semibold text-slate-800 truncate flex items-center gap-2">{t.name || "Turnering"}
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${fin ? "bg-slate-100 text-slate-500" : "bg-lime-100 text-lime-700"}`}>{fin ? "Afsluttet" : "Igangværende"}</span>
                </div>
                <div className="text-xs text-slate-500">{t.type === "mexicano" ? "Mexicano" : "Americano"} · {t.players.length} spillere · {(t.rounds || []).length} {(t.rounds || []).length === 1 ? "runde" : "runder"} · {t.points} point</div>
              </div>
              {(!t.createdByPersonId || t.createdByPersonId === myPersonId) && <button onClick={(e) => { e.stopPropagation(); if (typeof window !== "undefined" && window.confirm("Slet denne turnering?")) onDelete(t.id); }} className="shrink-0 text-slate-300 hover:text-rose-500 p-1"><Trash2 size={16} /></button>}
            </li>
          );
        };
        return (
          <>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <h3 className="font-bold text-slate-800 mb-2">Igangværende turneringer</h3>
              {active.length === 0 ? (
                <p className="text-sm text-slate-400">{allowCreate ? "Ingen igangværende turneringer. Tryk “Ny turnering” for at sætte en op." : "Ingen igangværende turneringer. Opret en via “Opret → Americano / Mexicano”."}</p>
              ) : (
                <ul className="space-y-2">{active.map(row)}</ul>
              )}
            </div>
            {finishedList.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <h3 className="font-bold text-slate-800 mb-2">Afsluttede turneringer</h3>
                <ul className="space-y-2">{finishedList.map(row)}</ul>
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
}

function Setup({ container, currentUserName, myPersonId, onCancel, onCreate }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("americano");
  const [points, setPoints] = useState(24);
  const [courts, setCourts] = useState(1);
  const [courtNames, setCourtNames] = useState([]);
  const setCourtName = (i, v) => setCourtNames((prev) => { const a = prev.slice(); a[i] = v; return a; });
  const [finalPairing, setFinalPairing] = useState("1-2");
  const [showFinalInfo, setShowFinalInfo] = useState(false);
  const [endMode, setEndMode] = useState("open"); // open | rounds
  // Alle-mod-alle kræver (antal spillere − 1) runder; med fyldte baner = 4×baner spillere → 4×baner − 1
  const suggestedRounds = Math.max(1, 4 * courts - 1);
  const [plannedRounds, setPlannedRounds] = useState(suggestedRounds);
  // Forvælg antal runder ud fra antal baner (kan stadig rettes manuelt)
  useEffect(() => { setPlannedRounds(Math.max(1, 4 * courts - 1)); }, [courts]);
  const [visibility, setVisibility] = useState("participants"); // me | participants | all
  const [othersCanEdit, setOthersCanEdit] = useState(false);
  const [players, setPlayers] = useState([]); // {id, name}
  const [manual, setManual] = useState("");

  // Kandidater = kun personer fra hold/ligaer, du selv er medlem af (dine holdkammerater)
  const roster = (() => {
    const seen = new Set(); const out = [];
    const add = (arr) => (arr || []).forEach((p) => { if (p && p.personId && !seen.has(p.personId)) { seen.add(p.personId); out.push({ id: `r-${p.personId}`, name: p.name }); } });
    const onTeam = (arr) => (arr || []).some((p) => p && p.personId && p.personId === myPersonId);
    // Jeg selv skal altid kunne vælges
    if (myPersonId) {
      let myName = currentUserName || "";
      if (!myName) { (container.clubs || []).forEach((c) => (c.players || []).forEach((p) => { if (p && p.personId === myPersonId) myName = p.name; })); }
      seen.add(myPersonId); out.push({ id: `r-${myPersonId}`, name: myName || "Mig" });
    }
    (container.clubs || []).filter((c) => onTeam(c.players)).forEach((c) => add(c.players));
    (container.leagues || []).filter((lg) => onTeam(lg.players)).forEach((lg) => add(lg.players));
    return out.sort((a, b) => a.name.localeCompare(b.name));
  })();
  const has = (id) => players.some((p) => p.id === id);
  const sameName = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  const toggleRoster = (r) => setPlayers((prev) => {
    if (has(r.id)) return prev.filter((p) => p.id !== r.id);
    if (prev.some((p) => sameName(p.name, r.name))) { if (typeof window !== "undefined") window.alert(`Der er allerede en spiller ved navn “${r.name}” i turneringen.`); return prev; }
    return [...prev, r];
  });
  const addManual = () => { const nm = manual.trim(); if (!nm) return; if (players.some((p) => sameName(p.name, nm))) { if (typeof window !== "undefined") window.alert(`Der er allerede en spiller ved navn “${nm}” i turneringen.`); return; } setPlayers((prev) => [...prev, { id: uid("m"), name: nm }]); setManual(""); };
  const removePlayer = (id) => setPlayers((prev) => prev.filter((p) => p.id !== id));

  const canStart = players.length >= 4;
  const start = () => {
    const ids = players.map((p) => p.id);
    const order = ids.slice().sort(() => Math.random() - 0.5);
    const first = type === "mexicano" ? genMexicanoRound(order, courts) : genAmericanoRound(order, courts, 0);
    const participantPersonIds = players.filter((p) => String(p.id).startsWith("r-")).map((p) => String(p.id).slice(2));
    onCreate({ id: uid("t"), name: name.trim() || (type === "mexicano" ? "Mexicano" : "Americano"), type, points, courts, courtNames: Array.from({ length: courts }, (_, i) => (courtNames[i] || "").trim()), finalPairing, endMode, roundsPlanned: endMode === "rounds" ? Math.max(1, plannedRounds) : null, order, sortBy: "points", players, rounds: [first], createdAt: new Date().toISOString(), createdBy: currentUserName || "", createdByPersonId: myPersonId || null, participantPersonIds, visibility, editableByOthers: othersCanEdit, status: "active" });
  };

  const Radio = ({ on }) => <span className={`w-4 h-4 rounded-full border-2 grid place-items-center shrink-0 ${on ? "border-indigo-600" : "border-slate-300"}`}>{on && <span className="w-2 h-2 rounded-full bg-indigo-600" />}</span>;
  const opt = "flex items-center gap-2 py-1.5 cursor-pointer text-sm text-slate-700";

  return (
    <div className="space-y-4">
      <button onClick={onCancel} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"><ChevronLeft size={16} /> Tilbage</button>
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-5">
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Turneringens navn</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="fx Fredagsamericano" className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Type</span>
          <label className={opt} onClick={() => setType("americano")}><Radio on={type === "americano"} /> Americano <span className="text-xs text-slate-400">(faste rotationer)</span></label>
          <label className={opt} onClick={() => setType("mexicano")}><Radio on={type === "mexicano"} /> Mexicano <span className="text-xs text-slate-400">(par efter stilling)</span></label>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Point pr. kamp</span>
          <div className="flex flex-wrap gap-2">
            {[11, 16, 21, 24, 32].map((v) => (
              <button key={v} onClick={() => setPoints(v)} className={`px-3 py-1.5 text-sm font-semibold rounded-lg border ${points === v ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-600 border-slate-200"}`}>{v}</button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Baner</span>
          <input type="number" min="1" max="10" value={courts} onChange={(e) => setCourts(Math.max(1, parseInt(e.target.value) || 1))} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-20" />
          <div className="mt-2 space-y-1.5">
            {Array.from({ length: courts }, (_, i) => (
              <input key={i} value={courtNames[i] || ""} onChange={(e) => setCourtName(i, e.target.value)} placeholder={`Bane ${i + 1} (navn, valgfrit)`} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full" />
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Afslutning</span>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setEndMode("open")} className={`px-3 py-1.5 text-sm font-semibold rounded-lg border ${endMode === "open" ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-600 border-slate-200"}`}>Løbende</button>
            <button onClick={() => setEndMode("rounds")} className={`px-3 py-1.5 text-sm font-semibold rounded-lg border ${endMode === "rounds" ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-600 border-slate-200"}`}>Antal runder</button>
          </div>
          {endMode === "rounds" ? (
            <div className="mt-2 flex items-center gap-2">
              <input type="number" min="1" max="30" value={plannedRounds} onChange={(e) => setPlannedRounds(Math.max(1, parseInt(e.target.value) || 1))} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-20" />
              <span className="text-xs text-slate-500">runder, så afsluttes turneringen automatisk</span>
            </div>
          ) : (
            <p className="text-xs text-slate-400 mt-1">Turneringen kører, til du trykker “Sidste runde” eller “Afslut”.</p>
          )}
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Hvem kan se turneringen?</span>
          <div className="flex flex-wrap gap-2">
            {[["me", "Kun mig"], ["participants", "Deltagerne"], ["all", "Alle"]].map(([v, lbl]) => (
              <button key={v} onClick={() => setVisibility(v)} className={`px-3 py-1.5 text-sm font-semibold rounded-lg border ${visibility === v ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-600 border-slate-200"}`}>{lbl}</button>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-1">Valgte spillere fra holdlisten kan følge turneringen i deres egen app.</p>
          <label className="flex items-center gap-2 mt-3 cursor-pointer">
            <input type="checkbox" checked={othersCanEdit} onChange={(e) => setOthersCanEdit(e.target.checked)} />
            <span className="text-sm text-slate-700">Deltagere må også redigere (indtaste resultater m.m.)</span>
          </label>
          {!othersCanEdit && <p className="text-xs text-slate-400 mt-1">Ellers kan de kun se — ikke rette eller slette.</p>}
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1.5">
            Slutrunde (parring efter stilling)
            <button type="button" onClick={() => setShowFinalInfo((v) => !v)} aria-label="Info om slutrunde" className="text-slate-400 hover:text-slate-700"><Info size={14} /></button>
          </span>
          <div className="flex flex-wrap gap-2">
            {[["1-2", "1 & 2 mod 3 & 4"], ["1-3", "1 & 3 mod 2 & 4"], ["1-4", "1 & 4 mod 2 & 3"]].map(([v, lbl]) => (
              <button key={v} onClick={() => setFinalPairing(v)} className={`px-3 py-1.5 text-sm font-semibold rounded-lg border ${finalPairing === v ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-600 border-slate-200"}`}>{lbl}</button>
            ))}
          </div>
          {showFinalInfo && <p className="text-xs text-slate-400 mt-1">Turneringen kører løbende — du trykker selv “Sidste runde”, når I vil afslutte.</p>}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800">Spillere <span className="text-slate-400 font-normal">({players.length})</span></h3>
          {players.length < 4 && <span className="text-xs text-rose-500">Mindst 4</span>}
        </div>

        {players.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {players.map((p) => (
              <span key={p.id} className="inline-flex items-center gap-1 bg-lime-100 text-lime-800 rounded-full pl-3 pr-1.5 py-1 text-sm font-medium">{shortName(p.name)}<button onClick={() => removePlayer(p.id)} className="hover:text-rose-600"><X size={14} /></button></span>
            ))}
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Tilføj manuelt</label>
          <div className="flex gap-2">
            <input value={manual} onChange={(e) => setManual(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addManual()} placeholder="Navn" className="border border-slate-300 rounded-lg px-3 py-2 text-sm flex-1" />
            <button onClick={addManual} className="bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded-lg">Tilføj</button>
          </div>
          <p className="text-xs text-slate-400 mt-1">Manuelt tilføjede spillere gemmes ikke andre steder.</p>
        </div>

        {roster.length > 0 && (
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Vælg fra holdlisten</label>
            <div className="max-h-56 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-50">
              {roster.map((r) => (
                <label key={r.id} className={`flex items-center gap-2 px-3 py-2 cursor-pointer ${has(r.id) ? "bg-lime-50" : "hover:bg-slate-50"}`}>
                  <input type="checkbox" checked={has(r.id)} onChange={() => toggleRoster(r)} />
                  <span className="text-sm text-slate-700 flex-1 truncate">{shortName(r.name)}</span>
                  {has(r.id) && <Check size={14} className="text-lime-600" />}
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <button onClick={start} disabled={!canStart} className="w-full py-3 rounded-xl font-black text-sm disabled:opacity-40" style={{ background: "linear-gradient(135deg,#e4ff8f,#C6F24E,#84cc16)", color: "#0a1200" }}>Start turnering</button>
    </div>
  );
}

function Initials({ name }) {
  const parts = String(name || "?").trim().split(/\s+/);
  const ini = (parts[0] || "?").slice(0, 1).toUpperCase() + (parts.length > 1 ? parts[parts.length - 1].slice(0, 1).toUpperCase() : "");
  return <span className="w-7 h-7 rounded-full grid place-items-center text-[11px] font-black shrink-0" style={{ background: "linear-gradient(135deg,#e4ff8f,#84cc16)", color: "#14240a" }}>{ini}</span>;
}

export function Play({ t, onBack, onUpdate, canEdit = true, photoOf, publicMode = false }) {
  const [tab, setTab] = useState("spil");
  const [big, setBig] = useState(false); // storskærms-visning
  const [picker, setPicker] = useState(null); // { ri, mi, field } – point-tastatur
  const [stView, setStView] = useState("sum"); // sum | detail
  const [openRounds, setOpenRounds] = useState({}); // ri -> true/false override; ellers er kun seneste runde åben
  const currentRoundIdx = (() => {
    const rs = t.rounds || [];
    for (let i = 0; i < rs.length; i++) { const all = (rs[i].matches || []).every((m) => m.sa != null && m.sb != null); if (!all) return i; }
    return rs.length - 1;
  })();
  const isRoundOpen = (ri) => (openRounds[ri] != null ? openRounds[ri] : ri === currentRoundIdx);
  const toggleRound = (ri) => setOpenRounds((p) => ({ ...p, [ri]: !isRoundOpen(ri) }));
  const nameOf = (id) => shortName((t.players.find((p) => p.id === id) || {}).name) || "?";
  const standings = computeStandings(t);
  const trend = standingsTrend(t, standings);
  const TrendArrow = ({ d }) => { const n = d || 0; return n > 0 ? <span style={{ color: "#16a34a" }} className="font-black">▲{n}</span> : n < 0 ? <span style={{ color: "#e11d48" }} className="font-black">▼{-n}</span> : <span className="text-slate-300">–</span>; };
  const medalCol = ["#f5c542", "#c2cad6", "#cd8a54"];
  const PodAv = ({ s, size }) => {
    const a = photoOf ? photoOf(s.id) : null;
    const inits = String(s.name || "?").trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
    if (a && String(a).startsWith("data:")) return <img src={a} alt="" className="rounded-full object-cover" style={{ width: size, height: size }} />;
    if (a) return <span className="rounded-full grid place-items-center bg-white" style={{ width: size, height: size, fontSize: size * 0.5 }}>{a}</span>;
    return <span className="rounded-full grid place-items-center font-black text-slate-700" style={{ width: size, height: size, background: "#e8efdc", fontSize: size * 0.34 }}>{inits}</span>;
  };
  const PodCol = ({ s, place }) => {
    const sz = place === 1 ? 60 : 48;
    const h = place === 1 ? 64 : place === 2 ? 48 : 36;
    return (
      <div className="flex flex-col items-center flex-1 min-w-0">
        <div className="relative">
          <span className="block rounded-full" style={{ padding: 3, background: medalCol[place - 1] }}><PodAv s={s} size={sz} /></span>
          <span className="absolute -bottom-1 -right-1 w-5 h-5 grid place-items-center rounded-full text-[11px] font-black border-2 border-white" style={{ background: medalCol[place - 1], color: "#1b1300" }}>{place}</span>
        </div>
        <div className="mt-1.5 text-[12px] font-bold text-slate-800 text-center truncate w-full px-0.5">{s.name}</div>
        <div className="text-[11px] font-black" style={{ color: "#65a30d" }}>{s.pts} point</div>
        <div className="w-full rounded-t-lg mt-1" style={{ height: h, background: "linear-gradient(180deg,#2f6bff,#244fce)" }} />
      </div>
    );
  };
  const setScore = (roundIdx, matchIdx, field, val) => {
    onUpdate(t.id, (prev) => {
      const max = prev.points || 0;
      const other = field === "sa" ? "sb" : "sa";
      const num = val === "" ? null : Math.max(0, Math.min(max, parseInt(val) || 0));
      const otherVal = num == null ? null : Math.max(0, max - num); // summen er altid = pointtallet
      const rounds = prev.rounds.map((r, ri) => ri !== roundIdx ? r : { ...r, matches: r.matches.map((m, mi) => mi !== matchIdx ? m : { ...m, [field]: num, [other]: otherVal }) });
      return { ...prev, rounds };
    });
  };
  const roundDone = (r) => (r.matches || []).every((m) => m.sa != null && m.sb != null);
  const nextRound = () => {
    onUpdate(t.id, (prev) => {
      const order = prev.order && prev.order.length ? prev.order : prev.players.map((p) => p.id);
      const nr = prev.type === "mexicano"
        ? genMexicanoRound(computeStandings(prev).map((s) => s.id), prev.courts)
        : genAmericanoRound(order, prev.courts, prev.rounds.length);
      return { ...prev, rounds: [...prev.rounds, nr] };
    });
  };
  const finalRound = () => {
    onUpdate(t.id, (prev) => {
      const ranked = computeStandings(prev).map((s) => s.id);
      const nr = genFinalRound(ranked, prev.courts, prev.finalPairing || "1-2");
      return { ...prev, rounds: [...prev.rounds, nr] };
    });
  };
  const finish = () => onUpdate(t.id, (prev) => ({ ...prev, status: "finished" }));
  const lastRound = t.rounds[t.rounds.length - 1];
  const hasFinal = !!(lastRound && lastRound.isFinal);
  const lastDone = lastRound && roundDone(lastRound);
  // Har alle spillet med alle? (alle makker-par har været på hold sammen)
  const fullRotation = (() => {
    const set = new Set();
    (t.rounds || []).forEach((r) => (r.matches || []).forEach((m) => {
      [[m.a && m.a[0], m.a && m.a[1]], [m.b && m.b[0], m.b && m.b[1]]].forEach(([x, y]) => { if (x != null && y != null) set.add([x, y].sort().join("|")); });
    }));
    const n = t.players.length;
    const target = (n * (n - 1)) / 2;
    return !hasFinal && target > 0 && set.size >= target;
  })();
  const roundsMode = t.endMode === "rounds";
  const planned = t.roundsPlanned || 0;
  const roundsReached = roundsMode && planned > 0 && t.rounds.length >= planned;
  const finished = isAmericanoFinished(t);

  // Storskærm (login-fri visning via pinkode)
  const screenUrl = typeof window !== "undefined" && t.screenPin ? `${window.location.origin}${window.location.pathname}?skaerm=${t.screenPin}` : "";
  const activateScreen = () => {
    const pin = t.screenPin || String(Math.floor(100000 + Math.random() * 900000));
    onUpdate(t.id, (prev) => ({ ...prev, screenActive: true, screenPin: prev.screenPin || pin }));
  };
  const deactivateScreen = () => {
    onUpdate(t.id, (prev) => ({ ...prev, screenActive: false }));
    if (t.screenPin) { try { fsDeleteDoc(fsDoc(db, SCREEN_COL, String(t.screenPin))); } catch (e) {} }
  };
  // Hold den offentlige visning opdateret, så længe storskærmen er aktiv
  useEffect(() => {
    if (!t.screenActive || !t.screenPin) return;
    try { fsSetDoc(fsDoc(db, SCREEN_COL, String(t.screenPin)), buildScreenSnapshot(t, nameOf, standings, currentRoundIdx)); } catch (e) {}
  }, [t, t.screenActive, t.screenPin]);
  const copyScreenLink = async () => {
    try { await navigator.clipboard.writeText(screenUrl); alert("Link kopieret:\n" + screenUrl); }
    catch (e) { if (typeof window !== "undefined") window.prompt("Kopiér link til storskærmen:", screenUrl); }
  };

  return (
    <div className={publicMode ? "space-y-2" : "space-y-4"}>
      {!publicMode && (
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-black uppercase tracking-tight px-3 py-1.5" style={{ background: "#fff", color: "#101010", border: "3px solid #101010", boxShadow: "3px 3px 0 #101010", borderRadius: 2, transform: "rotate(-2deg)" }}><ChevronLeft size={18} strokeWidth={3} /> Alle turneringer</button>
        <button onClick={() => setBig(true)} className="flex items-center gap-1.5 text-sm font-bold bg-indigo-700 text-white px-3 py-1.5 rounded-lg"><Monitor size={15} /> Storskærm</button>
      </div>
      )}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-indigo-700 text-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-black text-lg leading-none uppercase tracking-tight">{t.name}</div>
            <div className="text-xs mt-1 text-white/80">{t.type === "mexicano" ? "Mexicano" : "Americano"} · {t.players.length} spillere · {t.points} point · {t.courts} {t.courts === 1 ? "bane" : "baner"}</div>
          </div>
          {publicMode && <button onClick={onBack} className="shrink-0 inline-flex items-center gap-1.5 text-sm font-black uppercase tracking-tight px-3 py-1.5 rounded-lg" style={{ background: "rgba(255,255,255,0.18)", color: "#fff", border: "2px solid rgba(255,255,255,0.5)" }}><ChevronLeft size={16} strokeWidth={3} /> Log ud</button>}
        </div>
        {!publicMode && (
          <div className="flex border-b border-slate-100">
            <button onClick={() => setTab("spil")} className={`flex-1 py-2.5 text-sm font-bold ${tab === "spil" ? "text-lime-700 border-b-2 border-lime-500" : "text-slate-400"}`}>Kampe</button>
            <button onClick={() => setTab("stilling")} className={`flex-1 py-2.5 text-sm font-bold ${tab === "stilling" ? "text-lime-700 border-b-2 border-lime-500" : "text-slate-400"}`}>Stilling</button>
          </div>
        )}

        <div className={publicMode && stView === "sum" ? "grid lg:grid-cols-[1.4fr_1fr] gap-2 items-start" : ""}>

        {(publicMode ? stView === "sum" : tab === "spil") && (
          <div className={publicMode ? "p-4 space-y-5 order-1" : "p-4 space-y-5"}>
            {t.rounds.map((r, ri) => (
              <div key={ri}>
                {(() => { const open = isRoundOpen(ri); const doneCount = r.matches.filter((m) => m.sa != null && m.sb != null).length; return (
                <button onClick={() => toggleRound(ri)} className="w-full flex items-center gap-2 mb-2.5">
                  <span className="w-1.5 h-5 rounded-full" style={{ background: r.isFinal ? "linear-gradient(180deg,#fbbf24,#f59e0b)" : "linear-gradient(180deg,#C6F24E,#84cc16)" }} />
                  <span className="text-sm font-black tracking-tight" style={{ color: r.isFinal ? "#b45309" : "#3f6212" }}>{r.isFinal ? "🏆 Slutrunde" : `Runde ${ri + 1}`}</span>
                  {!open && <span className="text-[11px] font-semibold text-slate-400">{doneCount}/{r.matches.length} spillet</span>}
                  <span className="ml-auto text-slate-400">{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
                </button>
                ); })()}
                {isRoundOpen(ri) && (
                <div className={publicMode ? "grid grid-cols-2 gap-3" : "space-y-3"}>
                  {r.matches.map((m, mi) => {
                    const done = m.sa != null && m.sb != null;
                    const aWin = done && Number(m.sa) > Number(m.sb);
                    const bWin = done && Number(m.sb) > Number(m.sa);
                    const nameCls = (win) => `text-[13px] truncate ${win ? "font-black text-slate-900" : done ? "font-medium text-slate-400" : "font-semibold text-slate-700"}`;
                    const scoreCol = (win) => (win ? "#65a30d" : done ? "#94a3b8" : "#101010");
                    return (
                      <div key={mi} className="bg-white rounded-2xl p-2.5">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-black uppercase tracking-tight text-slate-800"><span className="w-2 h-2 rounded-full" style={{ background: "#7bf03a" }} /> {courtLabel(t, m.court)}</span>
                          <span className="text-[11px] font-semibold text-slate-400">Til {t.points}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="flex-1 min-w-0 flex flex-col items-end justify-center gap-0.5 py-0.5">
                            <div className="flex items-center gap-1 justify-end w-full min-w-0"><span className={nameCls(aWin)}>{nameOf(m.a[0])}</span></div>
                            <div className="flex items-center gap-1 justify-end w-full min-w-0"><span className={nameCls(aWin)}>{nameOf(m.a[1])}</span></div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0 self-center">
                            <button disabled={!canEdit} onClick={() => setPicker({ ri, mi, field: "sa" })} className="w-11 h-11 grid place-items-center text-xl font-black disabled:opacity-60" style={{ color: scoreCol(aWin), background: "#fff", border: "2px solid #cbd5e1", borderRadius: 8, boxShadow: "none" }}>{m.sa == null ? "–" : m.sa}</button>
                            <span className="text-slate-300 text-lg font-black">:</span>
                            <button disabled={!canEdit} onClick={() => setPicker({ ri, mi, field: "sb" })} className="w-11 h-11 grid place-items-center text-xl font-black disabled:opacity-60" style={{ color: scoreCol(bWin), background: "#fff", border: "2px solid #cbd5e1", borderRadius: 8, boxShadow: "none" }}>{m.sb == null ? "–" : m.sb}</button>
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col items-start justify-center gap-0.5 py-0.5">
                            <div className="flex items-center gap-1 w-full min-w-0"><span className={nameCls(bWin)}>{nameOf(m.b[0])}</span></div>
                            <div className="flex items-center gap-1 w-full min-w-0"><span className={nameCls(bWin)}>{nameOf(m.b[1])}</span></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {r.sitOut && r.sitOut.length > 0 && <div className={`text-xs text-slate-400 flex items-center gap-1.5 pl-1 ${publicMode ? "col-span-2" : ""}`}><span className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Sidder over: {r.sitOut.map(nameOf).join(", ")}</div>}
                </div>
                )}
              </div>
            ))}
            {finished ? (
              <p className="text-xs text-slate-400 text-center">Turneringen er afsluttet — se podie og slutstilling under <b className="text-slate-500">Stilling</b>.</p>
            ) : !canEdit ? (
              <p className="text-xs text-slate-400 text-center">Du følger denne turnering — kun visning.</p>
            ) : hasFinal ? (
              <p className="text-xs text-slate-400 text-center">Udfyld slutrundens resultater for at afslutte.</p>
            ) : (
              <div className="space-y-2">
                {roundsMode && <div className="text-center text-xs font-bold text-slate-500">Runde {t.rounds.length} af {planned}</div>}
                {!lastDone && <p className="text-xs text-slate-400 text-center">Udfyld alle resultater i {t.rounds.length === 1 ? "runden" : "seneste runde"} for at fortsætte.</p>}
                {roundsMode ? (
                  roundsReached
                    ? <p className="text-xs text-slate-400 text-center">Sidste runde — udfyld resultaterne for at afslutte.</p>
                    : <button onClick={nextRound} disabled={!lastDone} className="w-full py-2.5 rounded-xl font-bold text-sm disabled:opacity-40 flex items-center justify-center gap-1.5" style={{ background: "linear-gradient(135deg,#e4ff8f,#C6F24E,#84cc16)", color: "#0a1200" }}><Shuffle size={15} /> Næste runde</button>
                ) : (
                  <>
                    {fullRotation && lastDone && (
                      <div className="bg-indigo-700 text-white rounded-2xl p-3 text-center mb-1">
                        <div className="font-black text-sm uppercase tracking-tight">🎉 Alle har spillet med alle!</div>
                        <div className="text-xs mt-0.5 text-white/80">Afslut turneringen, spil en runde mere, eller tag en finale (krydset efter den indstillede slutrunde).</div>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button onClick={nextRound} disabled={!lastDone} className="flex-1 bg-lime-400 text-slate-900 py-2.5 rounded-xl font-black text-sm disabled:opacity-40 flex items-center justify-center gap-1.5"><Shuffle size={15} /> En runde mere</button>
                      <button onClick={finalRound} disabled={!lastDone} className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-black text-sm disabled:opacity-40 flex items-center justify-center gap-1.5"><Trophy size={15} /> Spil finale</button>
                    </div>
                    <button onClick={() => { if (typeof window === "undefined" || window.confirm("Afslut turneringen nu?")) finish(); }} disabled={!lastDone} className="w-full py-2 text-sm font-semibold text-rose-600 disabled:opacity-40">Afslut turnering</button>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {(tab === "stilling" || publicMode) && (
          <div className={publicMode ? "p-4 order-2" : "p-4"}>
            <div className="flex gap-1 mb-3 bg-slate-100 rounded-xl p-1">
              <button onClick={() => setStView("sum")} className={`flex-1 py-1.5 text-xs font-bold rounded-lg ${stView === "sum" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"}`}>Sammenfatning</button>
              <button onClick={() => setStView("detail")} className={`flex-1 py-1.5 text-xs font-bold rounded-lg ${stView === "detail" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"}`}>Detaljeret</button>
            </div>

            {stView === "sum" && (
              <ul className={publicMode ? "space-y-0" : "space-y-0.5"}>
                {standings.map((s, i) => {
                  const medal = i === 0 ? "#f5c542" : i === 1 ? "#c2cad6" : i === 2 ? "#cd8a54" : null;
                  const gap = standings[0] ? standings[0].pts - s.pts : 0;
                  const isTop = standings[0] && s.pts === standings[0].pts;
                  return (
                    <li key={s.id} className={`flex items-center gap-2.5 rounded-lg px-2 ${publicMode ? "py-0 leading-tight" : "py-1"}`} style={i < 3 ? { background: "linear-gradient(90deg,rgba(198,242,78,0.10),transparent)" } : {}}>
                      <span className="w-5 h-5 grid place-items-center rounded-full font-black text-[11px] shrink-0" style={medal ? { background: medal, color: "#1b1300" } : { background: "#eef2f7", color: "#64748b" }}>{i + 1}</span>
                      <span className="text-[10px] shrink-0 text-center"><TrendArrow d={trend[s.id]} /></span>
                      <span className="flex-1 min-w-0 font-semibold text-[13px] text-slate-800 truncate">{s.name}</span>
                      <span className="text-[10px] text-slate-400 shrink-0 text-right leading-tight">{s.wins} {s.wins === 1 ? "sejr" : "sejre"}<br />{i === 0 ? <span className="text-amber-500 font-semibold">fører</span> : `-${gap}`}</span>
                      <span className="shrink-0 w-10 text-right"><b className="text-base font-black" style={{ color: "#65a30d" }}>{s.pts}</b><span className="block text-[8px] font-semibold text-slate-400 -mt-0.5">POINT</span></span>
                    </li>
                  );
                })}
              </ul>
            )}

            {stView === "detail" && (() => {
              const det = buildRoundDetail(t, standings);
              if (!det.rounds.length) return <p className="text-xs text-slate-400 text-center py-4">Ingen runder spillet endnu.</p>;
              const hCell = publicMode ? "px-4 py-2.5 text-base" : "px-2 py-1.5 text-[11px]";
              const cCell = publicMode ? "px-3 py-2.5 text-xl" : "px-2 py-1.5 text-sm";
              const nCell = publicMode ? "px-4 py-2.5 text-lg" : "px-2 py-1.5 text-sm";
              const bB = "1px solid #e2e8f0", bL = "1px solid #eef2f7";
              return (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse" style={{ border: bB, borderRadius: 2 }}>
                    <thead>
                      <tr className="bg-slate-50 text-slate-500">
                        <th className={`text-left font-bold ${hCell}`} style={{ borderBottom: bB }}>Pos</th>
                        <th className={`text-left font-bold ${hCell}`} style={{ borderBottom: bB, borderLeft: bL }}>Spiller</th>
                        {det.rounds.map((r, ri) => <th key={ri} className={`text-center font-bold whitespace-nowrap ${hCell}`} style={{ borderBottom: bB, borderLeft: bL }}>{r}</th>)}
                        <th className={`text-center font-black text-slate-700 ${hCell}`} style={{ borderBottom: bB, borderLeft: bL }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {det.rows.map((row, i) => (
                        <tr key={i} style={{ background: i % 2 ? "#f8fafc" : "#fff" }}>
                          <td className={`font-black text-slate-800 whitespace-nowrap ${nCell}`} style={{ borderBottom: bL }}><span className="inline-flex items-center gap-2">{i + 1} <TrendArrow d={trend[standings[i] && standings[i].id]} /></span></td>
                          <td className={`font-semibold text-slate-800 ${nCell}`} style={{ borderBottom: bL, borderLeft: bL }}>{row.name}</td>
                          {row.perRound.map((c, ri) => <td key={ri} className={`text-center tabular-nums ${cCell} ${c && c.won ? "font-black text-slate-900" : "font-medium text-slate-400"}`} style={{ borderBottom: bL, borderLeft: bL }}>{c == null ? "–" : c.pts}</td>)}
                          <td className={`text-center tabular-nums font-black ${cCell}`} style={{ color: "#65a30d", borderBottom: bL, borderLeft: bL }}>{row.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        )}
        </div>
      </div>

      {picker && (() => {
        const pm = t.rounds[picker.ri] && t.rounds[picker.ri].matches[picker.mi];
        if (!pm) return null;
        const side = picker.field === "sa" ? pm.a : pm.b;
        const cur = picker.field === "sa" ? pm.sa : pm.sb;
        return (
          <div className="fixed inset-0 z-[210] bg-black/50 flex items-end sm:items-center justify-center p-4" onClick={() => setPicker(null)}>
            <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="px-5 py-3 bg-indigo-700 text-white flex items-center justify-between">
                <div className="font-black uppercase tracking-tight truncate">Point til {nameOf(side[0])} / {nameOf(side[1])}</div>
                <button onClick={() => setPicker(null)} className="p-1 shrink-0"><X size={20} /></button>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-5 gap-2">
                  {Array.from({ length: (t.points || 0) + 1 }, (_, n) => (
                    <button key={n} onClick={() => { setScore(picker.ri, picker.mi, picker.field, String(n)); setPicker(null); }}
                      className={`h-12 rounded-lg text-lg font-black border-2 ${cur === n ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-slate-800 border-slate-200"}`}>{n}</button>
                  ))}
                </div>
                <button onClick={() => { setScore(picker.ri, picker.mi, picker.field, ""); setPicker(null); }} className="w-full mt-3 py-2 text-sm font-semibold text-rose-600">Ryd</button>
              </div>
            </div>
          </div>
        );
      })()}

      {big && (
        <div className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center p-4" onClick={() => setBig(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-3 bg-indigo-700 text-white flex items-center justify-between">
              <div className="font-black text-lg uppercase tracking-tight flex items-center gap-2"><Monitor size={18} /> Storskærm</div>
              <button onClick={() => setBig(false)} className="p-1"><X size={20} /></button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-600">Vis turneringen på en stor skærm, så alle kan følge med. Skærmen er <b>kun visning</b> — resultater indtastes fortsat fra telefonen. Ingen login på skærmen.</p>
              {!t.screenActive ? (
                <button onClick={activateScreen} className="w-full bg-lime-500 text-slate-900 font-black py-3 rounded-xl flex items-center justify-center gap-2"><Monitor size={18} /> Aktivér storskærm</button>
              ) : (
                <>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Pinkode</div>
                    <div className="text-4xl font-black tracking-[0.2em] text-slate-900">{t.screenPin}</div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <div className="text-xs text-slate-500 mb-1">På storskærmen: gå til</div>
                    <div className="text-sm font-bold text-slate-800 break-all mb-2">{typeof window !== "undefined" ? window.location.host + window.location.pathname : ""}</div>
                    <div className="text-xs text-slate-500">og indtast pinkoden <b className="text-slate-700">{t.screenPin}</b> — ingen login.</div>
                    <button onClick={copyScreenLink} className="w-full mt-3 border border-slate-300 text-slate-700 text-sm font-semibold px-3 py-2 rounded-lg hover:bg-white flex items-center justify-center gap-1.5"><Copy size={14} /> Kopiér direkte link</button>
                  </div>
                  <button onClick={deactivateScreen} className="w-full text-sm font-semibold text-rose-600 py-2">Deaktivér storskærm</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

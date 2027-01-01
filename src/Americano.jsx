import React, { useState } from "react";
import { Trophy, Plus, X, ChevronLeft, Shuffle, Users, Zap, Trash2, Check } from "lucide-react";

// ── Skemalægning ───────────────────────────────────────────────────────────
// Del spillere i grupper af 4 pr. bane pr. runde, og variér makkere pr. runde.
function pairOfGroup(g, pat) {
  if (pat % 3 === 0) return { a: [g[0], g[1]], b: [g[2], g[3]] };
  if (pat % 3 === 1) return { a: [g[0], g[2]], b: [g[1], g[3]] };
  return { a: [g[0], g[3]], b: [g[1], g[2]] };
}
function genAmericanoRounds(ids, courts, rounds) {
  const n = ids.length;
  if (n < 4) return [];
  const perRound = Math.min(courts, Math.floor(n / 4)) * 4;
  const out = [];
  for (let r = 0; r < rounds; r++) {
    const off = (r * perRound) % n;
    const rot = ids.slice(off).concat(ids.slice(0, off));
    const playing = rot.slice(0, perRound);
    const sitOut = rot.slice(perRound);
    const matches = [];
    for (let c = 0; c < playing.length / 4; c++) {
      const g = playing.slice(c * 4, c * 4 + 4);
      const { a, b } = pairOfGroup(g, r + c);
      matches.push({ court: c, a, b, sa: null, sb: null });
    }
    out.push({ matches, sitOut });
  }
  return out;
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

function computeStandings(t) {
  const stats = {};
  t.players.forEach((p) => { stats[p.id] = { id: p.id, name: p.name, pts: 0, diff: 0, wins: 0, played: 0 }; });
  (t.rounds || []).forEach((rnd) => {
    (rnd.matches || []).forEach((m) => {
      if (m.sa == null || m.sb == null) return;
      const sa = Number(m.sa), sb = Number(m.sb);
      m.a.forEach((pid) => { if (stats[pid]) { stats[pid].pts += sa; stats[pid].diff += sa - sb; stats[pid].played++; if (sa > sb) stats[pid].wins++; } });
      m.b.forEach((pid) => { if (stats[pid]) { stats[pid].pts += sb; stats[pid].diff += sb - sa; stats[pid].played++; if (sb > sa) stats[pid].wins++; } });
    });
  });
  const arr = Object.values(stats);
  arr.sort((x, y) => (t.sortBy === "wins" ? (y.wins - x.wins || y.pts - x.pts) : (y.pts - x.pts || y.wins - x.wins)) || y.diff - x.diff);
  return arr;
}

const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export default function AmericanoTool({ container, onSave, onUpdate, onDelete, currentUserName }) {
  const [view, setView] = useState("list");
  const [openId, setOpenId] = useState(null);
  const tournaments = (container.americano || []).slice().sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  const open = tournaments.find((t) => t.id === openId) || null;

  if (view === "setup") return <Setup container={container} currentUserName={currentUserName} onCancel={() => setView("list")} onCreate={(t) => { onSave(t); setOpenId(t.id); setView("play"); }} />;
  if (view === "play" && open) return <Play t={open} onBack={() => setView("list")} onUpdate={onUpdate} />;

  return (
    <div className="space-y-4">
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

      {tournaments.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <h3 className="font-bold text-slate-800 mb-2">Dine turneringer</h3>
          <ul className="space-y-2">
            {tournaments.map((t) => (
              <li key={t.id} className="flex items-center gap-3 border border-slate-100 rounded-xl p-3">
                <span className="w-8 h-8 grid place-items-center rounded-lg bg-lime-100 text-lime-700 shrink-0"><Trophy size={16} /></span>
                <button onClick={() => { setOpenId(t.id); setView("play"); }} className="flex-1 min-w-0 text-left">
                  <div className="font-semibold text-slate-800 truncate">{t.name || "Turnering"}</div>
                  <div className="text-xs text-slate-500">{t.type === "mexicano" ? "Mexicano" : "Americano"} · {t.players.length} spillere · {t.points} point</div>
                </button>
                <button onClick={() => { if (typeof window !== "undefined" && window.confirm("Slet denne turnering?")) onDelete(t.id); }} className="shrink-0 text-slate-300 hover:text-rose-500 p-1"><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Setup({ container, currentUserName, onCancel, onCreate }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("americano");
  const [points, setPoints] = useState(24);
  const [courts, setCourts] = useState(1);
  const [rounds, setRounds] = useState(5);
  const [players, setPlayers] = useState([]); // {id, name}
  const [manual, setManual] = useState("");

  // Kandidater fra holdlisten (unikke personer)
  const roster = (() => {
    const seen = new Set(); const out = [];
    const add = (arr) => (arr || []).forEach((p) => { if (p && p.personId && !seen.has(p.personId)) { seen.add(p.personId); out.push({ id: `r-${p.personId}`, name: p.name }); } });
    (container.clubs || []).forEach((c) => add(c.players));
    (container.leagues || []).forEach((lg) => add(lg.players));
    add(container.players);
    return out.sort((a, b) => a.name.localeCompare(b.name));
  })();
  const has = (id) => players.some((p) => p.id === id);
  const toggleRoster = (r) => setPlayers((prev) => has(r.id) ? prev.filter((p) => p.id !== r.id) : [...prev, r]);
  const addManual = () => { const nm = manual.trim(); if (!nm) return; setPlayers((prev) => [...prev, { id: uid("m"), name: nm }]); setManual(""); };
  const removePlayer = (id) => setPlayers((prev) => prev.filter((p) => p.id !== id));

  const canStart = players.length >= 4;
  const start = () => {
    const ids = players.map((p) => p.id);
    const shuffled = ids.slice().sort(() => Math.random() - 0.5);
    let rnds = [];
    if (type === "mexicano") rnds = [genMexicanoRound(shuffled, courts)];
    else rnds = genAmericanoRounds(shuffled, courts, Math.max(1, rounds));
    onCreate({ id: uid("t"), name: name.trim() || (type === "mexicano" ? "Mexicano" : "Americano"), type, points, courts, roundsPlanned: Math.max(1, rounds), sortBy: "points", players, rounds: rnds, createdAt: new Date().toISOString(), createdBy: currentUserName || "", status: "active" });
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

        <div className="flex gap-4">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Baner</span>
            <input type="number" min="1" max="10" value={courts} onChange={(e) => setCourts(Math.max(1, parseInt(e.target.value) || 1))} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-20" />
          </div>
          {type === "americano" && (
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Antal runder</span>
              <input type="number" min="1" max="20" value={rounds} onChange={(e) => setRounds(Math.max(1, parseInt(e.target.value) || 1))} className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-20" />
            </div>
          )}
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
              <span key={p.id} className="inline-flex items-center gap-1 bg-lime-100 text-lime-800 rounded-full pl-3 pr-1.5 py-1 text-sm font-medium">{p.name}<button onClick={() => removePlayer(p.id)} className="hover:text-rose-600"><X size={14} /></button></span>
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
                  <span className="text-sm text-slate-700 flex-1 truncate">{r.name}</span>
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

function Play({ t, onBack, onUpdate }) {
  const [tab, setTab] = useState("spil");
  const nameOf = (id) => (t.players.find((p) => p.id === id) || {}).name || "?";
  const standings = computeStandings(t);
  const setScore = (roundIdx, matchIdx, field, val) => {
    onUpdate(t.id, (prev) => {
      const rounds = prev.rounds.map((r, ri) => ri !== roundIdx ? r : { ...r, matches: r.matches.map((m, mi) => mi !== matchIdx ? m : { ...m, [field]: val === "" ? null : Math.max(0, parseInt(val) || 0) }) });
      return { ...prev, rounds };
    });
  };
  const roundDone = (r) => (r.matches || []).every((m) => m.sa != null && m.sb != null);
  const nextRound = () => {
    onUpdate(t.id, (prev) => {
      const ranked = computeStandings(prev).map((s) => s.id);
      const nr = genMexicanoRound(ranked, prev.courts);
      return { ...prev, rounds: [...prev.rounds, nr] };
    });
  };
  const lastRound = t.rounds[t.rounds.length - 1];
  const canAddMexicano = t.type === "mexicano" && lastRound && roundDone(lastRound);

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"><ChevronLeft size={16} /> Alle turneringer</button>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3" style={{ background: "linear-gradient(160deg,#0f1a10,#060807)", color: "#fff" }}>
          <div className="font-black text-lg leading-none">{t.name}</div>
          <div className="text-xs mt-1" style={{ color: "#C6F24E" }}>{t.type === "mexicano" ? "Mexicano" : "Americano"} · {t.players.length} spillere · {t.points} point · {t.courts} {t.courts === 1 ? "bane" : "baner"}</div>
        </div>
        <div className="flex border-b border-slate-100">
          <button onClick={() => setTab("spil")} className={`flex-1 py-2.5 text-sm font-semibold ${tab === "spil" ? "text-indigo-700 border-b-2 border-indigo-700" : "text-slate-500"}`}>Kampe</button>
          <button onClick={() => setTab("stilling")} className={`flex-1 py-2.5 text-sm font-semibold ${tab === "stilling" ? "text-indigo-700 border-b-2 border-indigo-700" : "text-slate-500"}`}>Stilling</button>
        </div>

        {tab === "spil" && (
          <div className="p-4 space-y-5">
            {t.rounds.map((r, ri) => (
              <div key={ri}>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Runde {ri + 1}</div>
                <div className="space-y-2">
                  {r.matches.map((m, mi) => (
                    <div key={mi} className="border border-slate-100 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400 mb-1.5">Bane {m.court + 1}</div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 min-w-0 text-sm text-slate-700 text-right truncate">{nameOf(m.a[0])} & {nameOf(m.a[1])}</div>
                        <input inputMode="numeric" value={m.sa == null ? "" : m.sa} onChange={(e) => setScore(ri, mi, "sa", e.target.value)} className="w-12 text-center border border-slate-300 rounded-lg px-1 py-1.5 text-sm font-bold" />
                        <span className="text-slate-400 text-xs">–</span>
                        <input inputMode="numeric" value={m.sb == null ? "" : m.sb} onChange={(e) => setScore(ri, mi, "sb", e.target.value)} className="w-12 text-center border border-slate-300 rounded-lg px-1 py-1.5 text-sm font-bold" />
                        <div className="flex-1 min-w-0 text-sm text-slate-700 truncate">{nameOf(m.b[0])} & {nameOf(m.b[1])}</div>
                      </div>
                    </div>
                  ))}
                  {r.sitOut && r.sitOut.length > 0 && <div className="text-xs text-slate-400 mt-1">Sidder over: {r.sitOut.map(nameOf).join(", ")}</div>}
                </div>
              </div>
            ))}
            {canAddMexicano && (
              <button onClick={nextRound} className="w-full py-2.5 rounded-xl font-semibold text-sm border border-indigo-200 text-indigo-700 hover:bg-indigo-50 flex items-center justify-center gap-1.5"><Shuffle size={15} /> Generér næste runde (efter stilling)</button>
            )}
            {t.type === "mexicano" && lastRound && !roundDone(lastRound) && <p className="text-xs text-slate-400 text-center">Udfyld alle resultater for at generere næste runde.</p>}
          </div>
        )}

        {tab === "stilling" && (
          <div className="p-4">
            <ul className="space-y-1">
              {standings.map((s, i) => (
                <li key={s.id} className="flex items-center gap-3 py-1.5">
                  <span className="w-6 text-center font-black" style={{ color: i === 0 ? "#caa43a" : i === 1 ? "#9aa3b2" : i === 2 ? "#c08457" : "#94a3b8", fontSize: i < 3 ? 15 : 13 }}>{i + 1}</span>
                  <span className="flex-1 min-w-0 font-semibold text-slate-800 truncate">{s.name}</span>
                  <span className="text-xs text-slate-400 shrink-0">{s.wins} sejre · {s.diff > 0 ? "+" : ""}{s.diff}</span>
                  <span className="shrink-0 w-12 text-right"><b className="text-lg font-black text-lime-600">{s.pts}</b></span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

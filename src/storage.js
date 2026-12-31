// Firestore-backed window.storage MED etape-2 "skodde": privat kontaktinfo gemmes i
// separate hold-dokumenter (teamPrivate/{teamId}), så kun holdets egne medlemmer + admin kan
// læse den. Offentlig liga-data (ligaer, hold, kampe, stillinger, præstationer) ligger i
// appState og kan ses af alle indloggede.
//
// Alt det private håndteres TRANSPARENT her i storage-laget, så selve appen næsten ikke ændres.
// Hvis noget i det private lag fejler, falder vi tilbage til ren offentlig opførsel — appen
// går aldrig i stykker og mister aldrig data.
import { doc, getDoc, setDoc, deleteField, onSnapshot } from "firebase/firestore";
import { db } from "./firebase.js";

const SHARED_COL = "appState";
const PRIVATE_COL = "teamPrivate";
const STATE_KEY = "padel-league-state";
// Felter der betragtes som PRIVAT holdinfo og flyttes bag væggen:
const CONTACT_FIELDS = ["email", "phone", "address", "notes", "password"];

const lc = (s) => (typeof s === "string" ? s.trim().toLowerCase() : s);

// Kør fn(playerArray) for hvert sted spillere kan ligge i containeren.
function forEachPlayerArray(container, fn) {
  if (!container || typeof container !== "object") return;
  if (Array.isArray(container.players)) fn(container.players);
  (container.clubs || []).forEach((c) => { if (c && Array.isArray(c.players)) fn(c.players); });
  (container.leagues || []).forEach((lg) => {
    if (!lg) return;
    if (Array.isArray(lg.players)) fn(lg.players);
    (lg.teams || []).forEach((t) => { if (t && Array.isArray(t.players)) fn(t.players); });
  });
}

// Saml alle hold-id'er der findes i containeren (til at prøve at læse private docs på load).
function collectTeamIds(container) {
  const ids = new Set();
  (container.clubs || []).forEach((c) => c && c.id && ids.add(c.id));
  (container.leagues || []).forEach((lg) => (lg && lg.teams || []).forEach((t) => t && t.id && ids.add(t.id)));
  return [...ids];
}

// Del containeren op: offentlig (uden kontakt) + privat pr. hold.
// Spillere UDEN hold (teamId=null, fx frie agenter) beholder kontakt offentligt, så deres
// eget login stadig kan slås op.
function partition(container) {
  const home = {};      // personId -> homeTeamId (første ikke-null teamId)
  const contacts = {};  // personId -> { email, phone, ... }
  const emailByPerson = {}; // personId -> email (lc)
  forEachPlayerArray(container, (arr) => {
    arr.forEach((p) => {
      if (!p || !p.personId) return;
      if (p.teamId && !home[p.personId]) home[p.personId] = p.teamId;
      if (!contacts[p.personId]) contacts[p.personId] = {};
      CONTACT_FIELDS.forEach((f) => { if (p[f] != null && p[f] !== "" && contacts[p.personId][f] == null) contacts[p.personId][f] = p[f]; });
      if (p.email && !emailByPerson[p.personId]) emailByPerson[p.personId] = lc(p.email);
    });
  });

  // Byg private hold-dokumenter.
  const teamDocs = {}; // teamId -> { memberEmails:Set, contacts:{personId:{...}} }
  Object.keys(home).forEach((pid) => {
    const tid = home[pid];
    if (!teamDocs[tid]) teamDocs[tid] = { memberEmails: new Set(), contacts: {} };
    teamDocs[tid].contacts[pid] = contacts[pid] || {};
    const em = emailByPerson[pid];
    if (em) { teamDocs[tid].memberEmails.add(em); teamDocs[tid].memberEmails.add(emailByPerson[pid]); }
  });
  // Tilføj kaptajners email til deres holds medlemsliste (så de altid har adgang).
  (container.clubs || []).forEach((c) => {
    if (!c || !c.id || !teamDocs[c.id]) return;
    const cap = (c.players || []).find((p) => p.id === c.captainId || p.personId === c.captainId);
    if (cap && cap.email) teamDocs[c.id].memberEmails.add(lc(cap.email));
  });

  // Lav den offentlige kopi UDEN kontakt for spillere der har et hold.
  const pub = JSON.parse(JSON.stringify(container));
  forEachPlayerArray(pub, (arr) => {
    arr.forEach((p) => {
      if (!p || !p.personId) return;
      if (home[p.personId]) { CONTACT_FIELDS.forEach((f) => { delete p[f]; }); }
    });
  });

  const privateDocs = Object.keys(teamDocs).map((tid) => ({
    teamId: tid,
    data: { memberEmails: [...teamDocs[tid].memberEmails], contacts: teamDocs[tid].contacts, updatedAt: Date.now() },
  }));
  return { pub, privateDocs };
}

// Flet privat kontakt tilbage ind i alle forekomster af hver person.
function mergeContacts(container, contactsByPerson) {
  forEachPlayerArray(container, (arr) => {
    arr.forEach((p) => {
      if (!p || !p.personId) return;
      const c = contactsByPerson[p.personId];
      if (c) CONTACT_FIELDS.forEach((f) => { if (c[f] != null) p[f] = c[f]; });
    });
  });
  return container;
}

export function installStorage() {
  if (typeof window === "undefined") return;
  window.storage = {
    async get(key, shared) {
      if (!shared) {
        try { const v = localStorage.getItem("padel:" + key); return v != null ? { value: v } : null; } catch (e) { return null; }
      }
      try {
        const snap = await getDoc(doc(db, SHARED_COL, key));
        if (!snap.exists()) return null;
        const d = snap.data();
        if (!d || d.value == null) return null;
        // For liga-tilstanden: flet privat kontakt tilbage fra de hold man har adgang til.
        if (key === STATE_KEY) {
          try {
            const container = JSON.parse(d.value);
            const teamIds = collectTeamIds(container);
            const contactsByPerson = {};
            await Promise.all(teamIds.map(async (tid) => {
              try {
                const ps = await getDoc(doc(db, PRIVATE_COL, tid)); // nægtes af reglerne hvis ikke medlem
                if (ps.exists()) {
                  const pc = (ps.data() || {}).contacts || {};
                  Object.keys(pc).forEach((pid) => { contactsByPerson[pid] = pc[pid]; });
                }
              } catch (e) { /* ingen adgang til dette holds private doc — væggen virker */ }
            }));
            mergeContacts(container, contactsByPerson);
            return { value: JSON.stringify(container) };
          } catch (e) { return { value: d.value }; /* fallback: ren offentlig */ }
        }
        return { value: d.value };
      } catch (e) { console.error("storage.get fejl:", e); return null; }
    },

    async set(key, value, shared) {
      if (!shared) { try { localStorage.setItem("padel:" + key, value); } catch (e) {} return; }
      if (key !== STATE_KEY) {
        try { await setDoc(doc(db, SHARED_COL, key), { value, updatedAt: Date.now() }); } catch (e) { console.error("storage.set fejl:", e); }
        return;
      }
      // Liga-tilstanden: del op i offentlig + privat.
      try {
        const container = JSON.parse(value);
        const { pub, privateDocs } = partition(container);
        await setDoc(doc(db, SHARED_COL, key), { value: JSON.stringify(pub), updatedAt: Date.now() });
        await Promise.all(privateDocs.map(async (pd) => {
          try { await setDoc(doc(db, PRIVATE_COL, pd.teamId), pd.data, { merge: true }); }
          catch (e) { /* mangler adgang til dette hold — spring over */ }
        }));
      } catch (e) {
        // Fallback: gem HELE containeren offentligt (etape 1), så intet mistes.
        console.error("storage.set (privat lag) fejl — falder tilbage til offentlig:", e);
        try { await setDoc(doc(db, SHARED_COL, key), { value, updatedAt: Date.now() }); } catch (e2) {}
      }
    },

    async delete(key, shared) {
      if (!shared) { try { localStorage.removeItem("padel:" + key); } catch (e) {} return; }
      try { await setDoc(doc(db, SHARED_COL, key), { value: deleteField() }, { merge: true }); }
      catch (e) { console.error("storage.delete fejl:", e); }
    },

    subscribe(key, cb) {
      try {
        return onSnapshot(doc(db, SHARED_COL, key), async (snap) => {
          if (!snap.exists()) return;
          const d = snap.data();
          if (!d || d.value == null) return;
          if (key === STATE_KEY) {
            // Hent også privat kontakt, så live-opdateringer er komplette for eget hold.
            try {
              const res = await window.storage.get(key, true);
              if (res && res.value) { cb(res.value); return; }
            } catch (e) {}
          }
          cb(d.value);
        });
      } catch (e) { return () => {}; }
    },
  };
}

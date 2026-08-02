// Lokaler Store (localStorage) – kein Backend, keine Cloud, keine Accounts.
// Reaktiv via useSyncExternalStore. Alle Daten bleiben auf dem Gerät.

import { useSyncExternalStore } from 'react'

const LS_PEPTIDES = 'peptide_tracker_peptides'
const LS_TAKES = 'peptide_tracker_takes'
const LS_SEEDED = 'peptide_tracker_seeded_v1'

let peptides = []
let takes = []
let listeners = new Set()

function load() {
  try {
    peptides = JSON.parse(localStorage.getItem(LS_PEPTIDES)) || []
    takes = JSON.parse(localStorage.getItem(LS_TAKES)) || []
  } catch {
    peptides = []
    takes = []
  }
}

function persist() {
  localStorage.setItem(LS_PEPTIDES, JSON.stringify(peptides))
  localStorage.setItem(LS_TAKES, JSON.stringify(takes))
  listeners.forEach(l => l())
}

function emit() {
  listeners.forEach(l => l())
}

function subscribe(cb) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
}

// ---------- Peptide CRUD ----------

export function addPeptide(data) {
  const p = {
    id: uid(),
    name: data.name || 'Unbenannt',
    frequency: data.frequency || 'daily', // 'daily' | 'split52' | 'weekly'
    days: data.days || [0, 1, 2, 3, 4],    // split52: Mo=0 … So=6
    weeklyDay: data.weeklyDay ?? 1,        // weekly: Mo=0 … So=6
    cycleOn: !!data.cycleOn,               // Cycle aktiv?
    cycleOnWeeks: data.cycleOnWeeks || 4,
    cycleOffWeeks: data.cycleOffWeeks || 2,
    cycleStart: data.cycleStart || new Date().toISOString(),
    doseMg: Number(data.doseMg) || 0,
    vialMg: Number(data.vialMg) || 0,
    bacMl: Number(data.bacMl) || 0,
    color: data.color || null,
    createdAt: new Date().toISOString()
  }
  peptides = [...peptides, p]
  persist()
  return p
}

export function updatePeptide(id, data) {
  peptides = peptides.map(p => (p.id === id ? { ...p, ...data, id: p.id } : p))
  persist()
}

export function deletePeptide(id) {
  peptides = peptides.filter(p => p.id !== id)
  takes = takes.filter(t => t.peptideId !== id)
  persist()
}

// ---------- Takes ----------

export function addTake(peptideId, mg, timestamp = new Date().toISOString()) {
  const t = { id: uid(), peptideId, mg: Number(mg), timestamp }
  takes = [...takes, t]
  persist()
  return t
}

export function deleteTake(id) {
  takes = takes.filter(t => t.id !== id)
  persist()
}

// ---------- Backup ----------

export function exportAll() {
  return { peptides, takes, exportedAt: new Date().toISOString(), version: 1 }
}

export function importAll(data) {
  if (!data || !Array.isArray(data.peptides)) throw new Error('Ungültige Backup-Datei')
  peptides = data.peptides
  takes = Array.isArray(data.takes) ? data.takes : []
  persist()
}

export function resetAll() {
  peptides = []
  takes = []
  persist()
}

// ---------- Seeding (Demo-Daten beim ersten Start) ----------

export function seedIfEmpty() {
  if (localStorage.getItem(LS_SEEDED)) return
  if (peptides.length > 0 || takes.length > 0) return
  const now = new Date()
  const tuesday = (now.getDay() + 6) % 7 // Mo=0 … So=6
  const reta = addPeptide({
    name: 'Retatrutide', frequency: 'weekly', weeklyDay: tuesday,
    cycleOn: false, doseMg: 2.5, vialMg: 5, bacMl: 2
  })
  addPeptide({
    name: 'GHK-Cu', frequency: 'daily', doseMg: 2, vialMg: 50, bacMl: 2
  })
  addPeptide({
    name: 'CJC-1295 + Ipamorelin', frequency: 'split52', days: [0, 2, 4, 6],
    doseMg: 0.4, vialMg: 10, bacMl: 2
  })
  // paar Beispiel-Takes für Retatrutide in den letzten 4 Wochen
  const d = new Date(now)
  for (let i = 0; i < 4; i++) {
    d.setDate(now.getDate() - (7 * (i + 1)) + ((now.getDay() + 6) % 7))
    d.setHours(8, 15, 0, 0)
    if (d <= now) addTake(reta.id, 2.5, d.toISOString())
  }
  localStorage.setItem(LS_SEEDED, '1')
}

// ---------- React Binding ----------

export function usePeptides() {
  return useSyncExternalStore(subscribe, () => peptides)
}

export function useTakes() {
  return useSyncExternalStore(subscribe, () => takes)
}

// Initial laden
load()

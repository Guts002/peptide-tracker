// Berechnungs- & Planungslogik: Units, nächster Einnahmezeitpunkt, Cycle-Phase, Chart-Skalen.

// ---------- U100 Units-Rechner ----------
// Konzentration = vialMg / bacMl  (mg pro ml)
// Units auf U100-Spritze = (doseMg / Konzentration) * 100
export function calcUnits(doseMg, vialMg, bacMl) {
  if (!doseMg || !vialMg || !bacMl || vialMg <= 0 || bacMl <= 0) return null
  const concentration = vialMg / bacMl // mg/ml
  return Math.round((doseMg / concentration) * 100)
}

export function calcConcentration(vialMg, bacMl) {
  if (!vialMg || !bacMl || bacMl <= 0) return null
  return vialMg / bacMl // mg/ml
}

// ---------- Wochentags-Helfer ----------  (Mo=0 … So=6)
export const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
export const WEEKDAYS_FULL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']

export function weekdayOf(date) {
  return (date.getDay() + 6) % 7
}

// ---------- Cycle-Phase ----------
// Gibt true zurück, wenn das Peptid in dieser Woche "ON" (Einnahme) hat.
export function isCycleOn(peptide, now = new Date()) {
  if (!peptide.cycleOn) return true
  const total = (peptide.cycleOnWeeks || 4) + (peptide.cycleOffWeeks || 2)
  const start = new Date(peptide.cycleStart || now)
  const weekOffset = Math.floor((now - start) / (7 * 24 * 3600 * 1000))
  const phase = weekOffset % total
  return phase < (peptide.cycleOnWeeks || 4)
}

// "Aktiv" = kein Cycle oder aktuell in ON-Phase → steuert Farbe/Toggle im UI
export const isActive = isCycleOn

// ---------- Anzeige-Texte (Listen-Ansicht) ----------
// "2mg · 1x/Woche", "0.4mg · 4 Tage/Woche", "0.5mg · täglich"
export function doseFreqText(peptide) {
  const parts = []
  if (peptide.doseMg) parts.push(`${formatMg(peptide.doseMg)} mg`)
  if (peptide.frequency === 'daily') parts.push('täglich')
  else if (peptide.frequency === 'weekly') parts.push('1x/Woche')
  else if (peptide.frequency === 'split52') parts.push(`${(peptide.days || []).length} Tage/Woche`)
  if (peptide.cycleOn) parts.push(`${peptide.cycleOnWeeks || 4}W/${peptide.cycleOffWeeks || 2}W`)
  return parts.join(' · ')
}

// Restliche Dosen im Vial → "noch ~140d (20W)" wie im Referenz-Design
export function remainingText(peptide) {
  const dose = Number(peptide.doseMg)
  const vial = Number(peptide.vialMg)
  if (!dose || !vial || dose <= 0 || vial <= 0) return null
  const doses = vial / dose // Anzahl verfügbarer Dosen
  let days
  if (peptide.frequency === 'daily') days = doses
  else if (peptide.frequency === 'weekly') days = doses * 7
  else if (peptide.frequency === 'split52') {
    const n = (peptide.days || []).length || 1
    days = doses * 7 / n
  } else days = doses
  days = Math.max(0, Math.round(days))
  if (days < 1) return null
  const weeks = Math.round(days / 7 * 10) / 10 // 1 Nachkommastelle
  const wText = Number.isInteger(weeks) ? String(weeks) : weeks.toFixed(1).replace('.', ',')
  return `noch ~${days}d (${wText}W)`
}

export function cycleWeekLabel(peptide, now = new Date()) {
  if (!peptide.cycleOn) return null
  const total = (peptide.cycleOnWeeks || 4) + (peptide.cycleOffWeeks || 2)
  const start = new Date(peptide.cycleStart || now)
  const weekOffset = Math.floor((now - start) / (7 * 24 * 3600 * 1000))
  const phase = (weekOffset % total) + 1
  return `Woche ${phase}/${total} (${isCycleOn(peptide, now) ? 'ON' : 'OFF'})`
}

// ---------- Nächster Einnahmezeitpunkt ----------
export function isScheduledDay(peptide, date) {
  const wd = weekdayOf(date)
  if (peptide.frequency === 'daily') return true
  if (peptide.frequency === 'split52') return (peptide.days || []).includes(wd)
  if (peptide.frequency === 'weekly') return wd === peptide.weeklyDay
  return false
}

// Nächster geplanter Einnahmetag (Date, 00:00 Uhr) ab heute inklusive.
export function nextDueDate(peptide, now = new Date()) {
  if (!isCycleOn(peptide, now)) {
    // In OFF-Phase: nächsten ON-Block abwarten (vereinfacht: nächstes ON-Datum)
    for (let i = 0; i < 120; i++) {
      const d = new Date(now)
      d.setDate(d.getDate() + i)
      if (isCycleOn(peptide, d) && isScheduledDay(peptide, d)) {
        d.setHours(0, 0, 0, 0)
        return d
      }
    }
    return null
  }
  for (let i = 0; i < 31; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() + i)
    if (isScheduledDay(peptide, d)) {
      d.setHours(0, 0, 0, 0)
      return d
    }
  }
  return null
}

// War das Peptid an einem Tag bereits genommen?
export function takeOnDay(takes, peptideId, date) {
  const y = date.getFullYear(), m = date.getMonth(), d = date.getDate()
  return takes
    .filter(t => t.peptideId === peptideId)
    .filter(t => {
      const dt = new Date(t.timestamp)
      return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d
    })
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
}

// Letzte Einnahme überhaupt (für "heute schon genommen?"-Anzeige)
export function lastTake(takes, peptideId) {
  const list = takes.filter(t => t.peptideId === peptideId)
  if (!list.length) return null
  return list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0]
}

// ---------- Relative Zeit-Labels (DE) ----------
export function relativeDayLabel(date, now = new Date()) {
  if (!date) return '–'
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const target = new Date(date)
  target.setHours(0, 0, 0, 0)
  const diffDays = Math.round((target - today) / (24 * 3600 * 1000))
  if (diffDays === 0) return 'Heute'
  if (diffDays === 1) return 'Morgen'
  if (diffDays === -1) return 'Gestern'
  if (diffDays < 0) return `vor ${-diffDays} Tagen`
  return WEEKDAYS[weekdayOf(target)] + ` (${diffDays} Tage)`
}

// ---------- Monats-Helfer ----------
export function daysInMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

// ---------- Chart-Skala ----------
// Peptide mit Tagesdosis >= 1 mg: 0,5er Schritte (GHK-Cu, Retatrutide …)
// Peptide mit Tagesdosis <  1 mg: 0,1er Schritte (CJC/Ipamorelin, Semax …)
export function chartScale(doseMg) {
  if (doseMg < 1) return { step: 0.1, decimals: 1 }
  return { step: 0.5, decimals: 1 }
}

export function formatMg(mg) {
  const n = Number(mg)
  if (Number.isInteger(n)) return String(n)
  return n.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
}

export function formatTime(iso) {
  const d = new Date(iso)
  return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
}

export function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

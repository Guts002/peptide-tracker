import { useMemo, useState } from 'react'
import { Check, Plus, X, ChevronDown, ChevronUp } from 'lucide-react'
import { usePeptides, useTakes, addTake, updatePeptide } from '../lib/store'
import {
  calcUnits, nextDueDate, isCycleOn, cycleWeekLabel, relativeDayLabel,
  lastTake, WEEKDAYS, formatTime, formatMg
} from '../lib/calc'

// ---------- Take-Modal ----------
function TakeModal({ peptide, onClose, onTaken }) {
  const [step, setStep] = useState('main') // main | edit | ask-permanent
  const [editMg, setEditMg] = useState(peptide.doseMg)
  const [justTaken, setJustTaken] = useState(false)

  const units = calcUnits(editMg, peptide.vialMg, peptide.bacMl)

  function confirmEdit() {
    if (editMg === peptide.doseMg) { setStep('main'); return }
    setStep('ask-permanent')
  }

  function applyEdit(permanent) {
    const mg = Number(editMg)
    if (permanent) {
      updatePeptide(peptide.id, { doseMg: mg })
    }
    // Einnahme mit diesem Wert speichern
    addTake(peptide.id, mg)
    setStep('main')
    setJustTaken(true)
    setTimeout(onTaken, 600)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-strong animate-pop-in relative w-full max-w-xs p-6 text-center">
        <button onClick={onClose} className="absolute right-4 top-4 text-text-dim hover:text-text transition-colors">
          <X size={18} />
        </button>

        <div className="mb-1 font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-text-dim">Einnahme</div>
        <h3 className="font-display text-xl font-bold text-white glow-text">{peptide.name}</h3>

        {cycleWeekLabel(peptide) && (
          <div className="mt-1 text-[11.5px] font-semibold text-grape-300">{cycleWeekLabel(peptide)}</div>
        )}

        {/* Schritt: Hauptansicht */}
        {step === 'main' && (
          <>
            <button
              onClick={() => setStep('edit')}
              className="group mt-6 inline-flex flex-col items-center rounded-3xl px-8 py-3 transition-all hover:bg-white/5 active:scale-95"
            >
              <span className="font-display text-5xl font-bold text-white glow-text">
                {formatMg(editMg)}
                <span className="ml-1 text-2xl text-crimson-400">mg</span>
              </span>
              <span className="mt-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-text-dim group-hover:text-crimson-soft">
                antippen zum Ändern <ChevronUp size={12} />
              </span>
            </button>

            {units != null && (
              <div className="mx-auto mt-3 w-fit rounded-xl bg-black/30 px-3 py-1.5 font-display text-[12px] font-semibold text-grape-300">
                = {units} Units · U100
              </div>
            )}

            <button onClick={() => applyEdit(false)} className="btn-primary mt-7 w-full py-4 text-[16px]">
              <Check size={19} strokeWidth={3} /> Genommen
            </button>
            {justTaken && (
              <div className="mt-3 animate-fade-up text-[13px] font-semibold text-emerald-400">✓ Gespeichert</div>
            )}
          </>
        )}

        {/* Schritt: Dosis ändern */}
        {step === 'edit' && (
          <>
            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                onClick={() => setEditMg(m => Math.max(0.05, +(m - 0.1).toFixed(2)))}
                className="btn-ghost h-12 w-12 rounded-2xl"
              >
                <ChevronDown size={20} />
              </button>
              <div className="w-28">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={editMg}
                  onChange={e => setEditMg(+e.target.value)}
                  className="field text-center font-display text-2xl font-bold !py-3"
                />
                <div className="mt-1 text-center text-[10px] font-semibold uppercase tracking-widest text-text-dim">mg</div>
              </div>
              <button
                onClick={() => setEditMg(m => +(m + 0.1).toFixed(2))}
                className="btn-ghost h-12 w-12 rounded-2xl"
              >
                <ChevronUp size={20} />
              </button>
            </div>

            {units != null && (
              <div className="mx-auto mt-3 w-fit rounded-xl bg-black/30 px-3 py-1.5 font-display text-[12px] font-semibold text-grape-300">
                = {units} Units · U100
              </div>
            )}

            <div className="mt-7 flex gap-3">
              <button onClick={() => setStep('main')} className="btn-ghost flex-1 py-3.5">Abbrechen</button>
              <button onClick={confirmEdit} className="btn-primary flex-1 py-3.5">Übernehmen</button>
            </div>
          </>
        )}

        {/* Schritt: permanente Änderung? */}
        {step === 'ask-permanent' && (
          <>
            <div className="mt-6 rounded-2xl bg-black/30 p-4">
              <div className="font-display text-lg font-bold text-white">
                {formatMg(editMg)} mg <span className="text-sm font-medium text-text-dim">statt {formatMg(peptide.doseMg)} mg</span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-text-dim">
                Permanente Änderung der Dosis für <span className="font-semibold text-crimson-soft">{peptide.name}</span>?
              </p>
            </div>
            <div className="mt-4 text-center text-[11.5px] text-text-dim">
              <span className="font-semibold text-emerald-400">Ja</span> = dauerhaft für dieses Peptid<br />
              <span className="font-semibold text-grape-300">Nein</span> = nur diese Einnahme
            </div>
            <div className="mt-5 flex gap-3">
              <button onClick={() => applyEdit(false)} className="btn-ghost flex-1 py-3.5">Nein</button>
              <button onClick={() => applyEdit(true)} className="btn-primary flex-1 py-3.5">Ja</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ---------- HomePage ----------
export default function HomePage() {
  const peptides = usePeptides()
  const takes = useTakes()
  const [activeId, setActiveId] = useState(null)

  const now = new Date()

  // Peptide nach Dringlichkeit sortieren (nächstes Datum zuerst)
  const sorted = useMemo(() => {
    const list = peptides
      .map(p => {
        const due = nextDueDate(p, now)
        const on = isCycleOn(p, now)
        return { p, due, on }
      })
      .sort((a, b) => {
        if (a.on !== b.on) return a.on ? -1 : 1 // OFF-Peptide ans Ende
        if (!a.due && !b.due) return 0
        if (!a.due) return 1
        if (!b.due) return -1
        return a.due - b.due
      })
    return list
  }, [peptides, takes])

  const active = peptides.find(p => p.id === activeId)

  return (
    <div className="animate-fade-up">
      {/* Header */}
      <header className="mb-5 pt-2">
        <div className="font-display text-[11px] font-semibold uppercase tracking-[0.25em] text-grape-300 glow-purple">
          {now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
        <h1 className="font-display text-[26px] font-bold leading-tight text-white">
          Was steht heute <span className="text-crimson-soft glow-text">an?</span>
        </h1>
      </header>

      {sorted.length === 0 && (
        <div className="glass mt-4 p-8 text-center">
          <div className="text-3xl">🧪</div>
          <p className="mt-2 font-display font-semibold text-white">Noch keine Peptide</p>
          <p className="mt-1 text-[13px] text-text-dim">Füg im Tab „Peptide" dein erstes hinzu.</p>
        </div>
      )}

      {/* Peptid-Liste */}
      <div className="flex flex-col gap-3">
        {sorted.map(({ p, due, on }, i) => {
          const last = lastTake(takes, p.id)
          const takenToday = last && new Date(last.timestamp).toDateString() === now.toDateString()
          const units = calcUnits(p.doseMg, p.vialMg, p.bacMl)
          return (
            <div
              key={p.id}
              className={`glass flex items-center gap-3 p-4 transition-all duration-300 animate-fade-up ${!on ? 'opacity-50' : ''}`}
              style={{ animationDelay: `${i * 45}ms` }}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-display text-[15.5px] font-bold text-white">{p.name}</h3>
                  {takenToday && <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">✓ heute</span>}
                  {!on && <span className="shrink-0 rounded-full bg-grape-500/20 px-2 py-0.5 text-[10px] font-bold text-grape-300">OFF-Woche</span>}
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[12px] text-text-dim">
                  <span className={on ? 'font-semibold text-crimson-soft' : ''}>{relativeDayLabel(due)}</span>
                  {last && <span>· letzte {formatTime(last.timestamp)}</span>}
                </div>
                <div className="mt-0.5 font-display text-[12px] font-semibold text-grape-300">
                  {formatMg(p.doseMg)} mg{units != null && <span className="text-text-dim"> · {units} U</span>}
                </div>
              </div>

              <button
                onClick={() => setActiveId(p.id)}
                className="btn-primary h-12 w-12 shrink-0 !rounded-2xl"
                aria-label={`${p.name} nehmen`}
              >
                <Plus size={22} strokeWidth={3} />
              </button>
            </div>
          )
        })}
      </div>

      <p className="mt-6 text-center text-[11px] text-text-dim/70">
        Alle Daten bleiben lokal auf deinem Gerät.
      </p>

      {active && <TakeModal peptide={active} onClose={() => setActiveId(null)} onTaken={() => setActiveId(null)} />}
    </div>
  )
}

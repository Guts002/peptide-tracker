import { useMemo, useState } from 'react'
import { Plus, X, Search, Trash2, ChevronRight, TestTubes, Pill, Pencil } from 'lucide-react'
import { usePeptides, addPeptide, updatePeptide, deletePeptide } from '../lib/store'
import { searchPeptides } from '../lib/peptideDb'
import { calcUnits, calcConcentration, WEEKDAYS, formatMg, isActive, doseFreqText, remainingText } from '../lib/calc'

// ---------- Peptid-Auswahl (Suche über alle Peptide) ----------
function PeptidePicker({ current, onPick, onClose }) {
  const [q, setQ] = useState('')
  const results = useMemo(() => searchPeptides(q), [q])

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-strong animate-pop-in relative flex max-h-[82vh] w-full max-w-md flex-col rounded-b-none rounded-t-3xl sm:rounded-3xl">
        <div className="flex items-center gap-3 border-b border-white/8 p-4">
          <Search size={18} className="text-text-dim" />
          <input
            autoFocus
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Peptid suchen…"
            className="w-full bg-transparent text-[15px] text-white outline-none placeholder:text-text-dim/60"
          />
          <button onClick={onClose} className="text-text-dim hover:text-white"><X size={18} /></button>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto p-2">
          {/* Freie Eingabe */}
          {q.trim().length > 1 && (
            <button
              onClick={() => onPick(q.trim())}
              className="mb-1 flex w-full items-center gap-3 rounded-2xl bg-crimson-600/15 p-3 text-left transition-colors hover:bg-crimson-600/25"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-crimson-600/30">
                <Plus size={16} className="text-crimson-soft" />
              </div>
              <div>
                <div className="font-display text-[14px] font-bold text-white">„{q.trim()}"</div>
                <div className="text-[11px] text-text-dim">Als eigenes Peptid anlegen</div>
              </div>
            </button>
          )}

          {results.map(p => (
            <button
              key={p.name}
              onClick={() => onPick(p.name)}
              className={`mb-1 flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-white/6 ${
                current === p.name ? 'bg-grape-500/15' : ''
              }`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-grape-500/20">
                <TestTubes size={15} className="text-grape-300" />
              </div>
              <div className="min-w-0">
                <div className="truncate font-display text-[14px] font-bold text-white">{p.name}</div>
                <div className="text-[11px] text-text-dim">{p.category}</div>
              </div>
              {current === p.name && <span className="ml-auto text-[10px] font-bold text-grape-300">AKTIV</span>}
            </button>
          ))}

          {results.length === 0 && q.trim().length <= 1 && (
            <div className="p-8 text-center text-[13px] text-text-dim">Tippe oben, um alle Peptide zu durchsuchen.</div>
          )}
        </div>
      </div>
    </div>
  )
}

// ---------- Peptid-Formular (Add / Edit) ----------
function PeptideForm({ initial, onClose }) {
  const editing = !!initial
  const [f, setF] = useState(() => ({
    name: initial?.name || '',
    frequency: initial?.frequency || 'daily',
    days: initial?.days || [0, 1, 2, 3, 4],
    weeklyDay: initial?.weeklyDay ?? 1,
    cycleOn: initial?.cycleOn || false,
    cycleOnWeeks: initial?.cycleOnWeeks || 4,
    cycleOffWeeks: initial?.cycleOffWeeks || 2,
    doseMg: initial?.doseMg ?? '',
    vialMg: initial?.vialMg ?? '',
    bacMl: initial?.bacMl ?? ''
  }))
  const [pickerOpen, setPickerOpen] = useState(false)
  const [delStep, setDelStep] = useState(0) // 0=aus, 1="wirklich?", 2="sicher?"

  const set = (key, val) => setF(prev => ({ ...prev, [key]: val }))
  const units = calcUnits(f.doseMg, f.vialMg, f.bacMl)
  const conc = calcConcentration(f.vialMg, f.bacMl)

  function toggleDay(i) {
    setF(prev => ({
      ...prev,
      days: prev.days.includes(i) ? prev.days.filter(d => d !== i) : [...prev.days, i].sort()
    }))
  }

  function save() {
    if (!f.name.trim()) return
    const payload = {
      ...f,
      name: f.name.trim(),
      doseMg: Number(f.doseMg) || 0,
      vialMg: Number(f.vialMg) || 0,
      bacMl: Number(f.bacMl) || 0
    }
    if (editing) updatePeptide(initial.id, payload)
    else addPeptide(payload)
    onClose()
  }

  function confirmDelete() {
    if (delStep === 1) { deletePeptide(initial.id); onClose() }
    else setDelStep(1)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-strong animate-pop-in relative flex max-h-[92vh] w-full max-w-md flex-col rounded-b-none rounded-t-3xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <h2 className="font-display text-lg font-bold text-white">{editing ? 'Peptid bearbeiten' : 'Neues Peptid'}</h2>
          <button onClick={onClose} className="text-text-dim hover:text-white"><X size={20} /></button>
        </div>

        {/* Body */}
        <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-4">
          {/* 1. Peptid-Name */}
          <label className="mb-1.5 block font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-text-dim">Peptid</label>
          <div className="flex gap-2">
            <input
              value={f.name}
              onChange={e => set('name', e.target.value)}
              placeholder="Name eingeben…"
              className="field"
            />
            <button onClick={() => setPickerOpen(true)} className="btn-ghost shrink-0 px-3.5">
              <Search size={17} />
            </button>
          </div>

          {/* 2. Häufigkeit */}
          <label className="mb-1.5 mt-5 block font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-text-dim">Häufigkeit</label>
          <div className="seg">
            {[['daily', 'Täglich'], ['split52', '5/2 Split'], ['weekly', 'Wöchentlich']].map(([id, label]) => (
              <button
                key={id}
                onClick={() => set('frequency', id)}
                className={`seg-btn ${f.frequency === id ? 'active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Wochentagsauswahl */}
          {(f.frequency === 'split52' || f.frequency === 'weekly') && (
            <div className="mt-3 animate-fade-up">
              <div className="mb-1.5 text-[11px] text-text-dim">
                {f.frequency === 'split52' ? 'An welchen Tagen nimmst du?' : 'Wann nimmst du es?'}
              </div>
              <div className="flex justify-between gap-1.5">
                {WEEKDAYS.map((d, i) => {
                  const active = f.frequency === 'weekly' ? f.weeklyDay === i : f.days.includes(i)
                  return (
                    <button
                      key={d}
                      onClick={() => f.frequency === 'weekly' ? set('weeklyDay', i) : toggleDay(i)}
                      className={`flex h-11 flex-1 items-center justify-center rounded-xl font-display text-[12px] font-bold transition-all duration-200 ${
                        active
                          ? 'bg-gradient-to-br from-crimson-600 to-grape-600 text-white shadow-glow'
                          : 'bg-black/35 text-text-dim hover:text-white'
                      }`}
                    >
                      {d}
                    </button>
                  )
                })}
              </div>
              {f.frequency === 'split52' && (
                <div className="mt-1.5 text-[11px] text-text-dim">{f.days.length} Tage/Woche ausgewählt</div>
              )}
            </div>
          )}

          {/* 3. Cycle */}
          <div className="mt-5">
            <button
              onClick={() => set('cycleOn', !f.cycleOn)}
              className={`flex w-full items-center justify-between rounded-2xl border p-3.5 transition-all ${
                f.cycleOn ? 'border-grape-500/50 bg-grape-500/10' : 'border-white/8 bg-black/25'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span className={`text-[13px] font-semibold ${f.cycleOn ? 'text-grape-300' : 'text-text-dim'}`}>🔁 Cycle (On/Off)</span>
              </span>
              <span className={`relative h-6 w-11 rounded-full transition-colors ${f.cycleOn ? 'bg-grape-500' : 'bg-white/12'}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${f.cycleOn ? 'left-[22px]' : 'left-0.5'}`} />
              </span>
            </button>
            {f.cycleOn && (
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 animate-fade-up">
                <div>
                  <label className="mb-1 block text-[11px] text-text-dim">ON (Wochen)</label>
                  <input type="number" min="1" value={f.cycleOnWeeks} onChange={e => set('cycleOnWeeks', +e.target.value)} className="field" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-text-dim">OFF (Wochen)</label>
                  <input type="number" min="1" value={f.cycleOffWeeks} onChange={e => set('cycleOffWeeks', +e.target.value)} className="field" />
                </div>
              </div>
            )}
          </div>

          {/* 4. Dosierung */}
          <label className="mb-1.5 mt-5 block font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-text-dim">Dosierung</label>
          <div className="flex items-center gap-2">
            <input type="number" step="0.1" min="0" value={f.doseMg} onChange={e => set('doseMg', e.target.value)} placeholder="0" className="field font-display font-bold" />
            <span className="font-display text-[13px] font-bold text-crimson-soft">mg</span>
          </div>

          {/* 5. Vial & BAC */}
          <div className="mt-5">
            <label className="mb-1.5 block font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-text-dim">Vial &amp; Rekonstitution</label>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <input type="number" step="0.5" min="0" value={f.vialMg} onChange={e => set('vialMg', e.target.value)} placeholder="5" className="field" />
                <div className="mt-1 text-center text-[10.5px] text-text-dim">mg pro Vial</div>
              </div>
              <div>
                <input type="number" step="0.5" min="0" value={f.bacMl} onChange={e => set('bacMl', e.target.value)} placeholder="2" className="field" />
                <div className="mt-1 text-center text-[10.5px] text-text-dim">ml BAC</div>
              </div>
            </div>
          </div>

          {/* Units-Anzeige */}
          {units != null && (
            <div className="mt-4 animate-fade-up rounded-2xl border border-grape-500/35 bg-gradient-to-br from-grape-600/15 to-crimson-600/15 p-4 text-center">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-text-dim">Aufziehen auf U100</div>
              <div className="mt-1 font-display text-3xl font-bold text-white glow-purple">{units} Units</div>
              {conc != null && (
                <div className="mt-0.5 text-[11.5px] text-text-dim">{conc.toFixed(2)} mg/ml · {formatMg(f.doseMg)} mg = {units} U</div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-white/8 p-4">
          {editing && (
            <div className="mb-3">
              {delStep === 0 && (
                <button onClick={() => setDelStep(1)} className="btn-danger w-full py-3">
                  <Trash2 size={16} /> Peptid löschen
                </button>
              )}
              {delStep === 1 && (
                <div className="flex items-center gap-3 animate-fade-up">
                  <button onClick={() => setDelStep(0)} className="btn-ghost flex-1 py-3 text-[13px]">Zurück</button>
                  <button onClick={confirmDelete} className="btn-danger flex-[2] py-3 text-[13px]">
                    Ja, wirklich löschen!
                  </button>
                </div>
              )}
            </div>
          )}
          <button onClick={save} disabled={!f.name.trim()} className="btn-primary w-full py-4 text-[15px]">
            {editing ? 'Änderungen speichern' : 'Peptid hinzufügen'}
          </button>
        </div>
      </div>

      {pickerOpen && (
        <PeptidePicker
          current={f.name}
          onPick={name => { set('name', name); setPickerOpen(false) }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  )
}

// ---------- Lösch-Bestätigung (Doppel-Confirm) ----------
function DeleteConfirm({ peptide, onClose }) {
  const [step, setStep] = useState(1) // 1 = "wirklich?", 2 = "sicher?"

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center px-8">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-strong animate-pop-in relative w-full max-w-xs p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson-600/20">
          <Trash2 size={22} className="text-crimson-soft" />
        </div>
        {step === 1 ? (
          <>
            <h3 className="mt-3 font-display text-lg font-bold text-white">„{peptide.name}" löschen?</h3>
            <p className="mt-1.5 text-[12.5px] text-text-dim">Alle gespeicherten Einnahmen gehen verloren.</p>
            <div className="mt-5 flex gap-3">
              <button onClick={onClose} className="btn-ghost flex-1 py-3">Nein</button>
              <button onClick={() => setStep(2)} className="btn-danger flex-1 py-3">Ja</button>
            </div>
          </>
        ) : (
          <>
            <h3 className="mt-3 font-display text-lg font-bold text-white">Bist du sicher?</h3>
            <p className="mt-1.5 text-[12.5px] text-text-dim">Das kann nicht rückgängig gemacht werden.</p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setStep(1)} className="btn-ghost flex-1 py-3">Zurück</button>
              <button onClick={() => { deletePeptide(peptide.id); onClose() }} className="btn-danger flex-[2] py-3">
                Ja, wirklich löschen!
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ---------- PeptidesPage ----------
export default function PeptidesPage() {
  const peptides = usePeptides()
  const [modal, setModal] = useState(null) // null | {mode:'add'} | {mode:'edit', peptide}
  const [delTarget, setDelTarget] = useState(null)

  const activeCount = peptides.filter(p => isActive(p)).length

  return (
    <div className="animate-fade-up">
      {/* Summary-Karten: Gesamt / Aktiv / Pausiert */}
      <div className="mb-3 grid grid-cols-3 gap-2.5">
        <div className="summary-card">
          <span className="num text-white">{peptides.length}</span>
          <span className="lbl text-text-dim">Gesamt</span>
        </div>
        <div className="summary-card">
          <span className="num text-crimson-soft glow-text">{activeCount}</span>
          <span className="lbl text-text-dim">Aktiv</span>
        </div>
        <div className="summary-card">
          <span className="num text-white/70">{peptides.length - activeCount}</span>
          <span className="lbl text-text-dim">Pausiert</span>
        </div>
      </div>

      {/* Add-Button (Screenshot-Stil) */}
      <button onClick={() => setModal({ mode: 'add' })} className="btn-add-wide mb-4">
        <Plus size={17} /> Peptid hinzufügen
      </button>

      {peptides.length === 0 && (
        <div className="glass mt-4 p-8 text-center">
          <div className="text-3xl">🧪</div>
          <p className="mt-2 font-display font-semibold text-white">Keine Peptide in deiner Liste</p>
          <p className="mt-1 text-[13px] text-text-dim">Tippe oben auf +, um dein erstes Peptid anzulegen.</p>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {peptides.map((p, i) => {
          const on = isActive(p)
          const rest = remainingText(p)
          return (
            <div
              key={p.id}
              onClick={() => setModal({ mode: 'edit', peptide: p })}
              className={`peptide-card ${on ? 'active' : 'paused'} cursor-pointer animate-fade-up`}
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <div className="min-w-0 flex-1">
                <h3 className="name">{p.name}</h3>
                <div className="sub">{doseFreqText(p)}</div>
                {rest && (
                  <div className="rest-pill mt-1.5">
                    <Pill size={11} />
                    {rest}
                  </div>
                )}
              </div>

              {/* Toggle (Anzeige: Aktiv-Status) */}
              <span className={`toggle ${on ? 'on' : ''}`} />

              {/* Aktionen: Stift (edit) / Papierkorb (löschen) */}
              <div className="flex shrink-0 flex-col gap-1">
                <button
                  onClick={e => { e.stopPropagation(); setModal({ mode: 'edit', peptide: p }) }}
                  className="card-icon-btn"
                  aria-label={`${p.name} bearbeiten`}
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={e => { e.stopPropagation(); setDelTarget(p) }}
                  className="card-icon-btn trash"
                  aria-label={`${p.name} löschen`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-6 text-center text-[11px] text-text-dim/70">
        Tippe auf eine Karte zum Bearbeiten
      </p>

      {modal && (
        <PeptideForm
          initial={modal.mode === 'edit' ? modal.peptide : null}
          onClose={() => setModal(null)}
        />
      )}

      {delTarget && <DeleteConfirm peptide={delTarget} onClose={() => setDelTarget(null)} />}
    </div>
  )
}

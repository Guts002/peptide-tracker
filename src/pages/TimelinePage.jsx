import { useMemo, useState } from 'react'
import { CalendarDays, LineChart as LineChartIcon, Trash2, X } from 'lucide-react'
import { usePeptides, useTakes, deleteTake } from '../lib/store'
import {
  WEEKDAYS, daysInMonth, isScheduledDay, takeOnDay, chartScale, formatMg, formatTime, formatDate
} from '../lib/calc'

// ---------- Mini-Kalender (Monatsansicht) ----------
function MiniCalendar({ peptide, takes }) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const dim = daysInMonth(now)
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7 // Mo=0

  const cells = []
  for (let i = 0; i < firstWeekday; i++) cells.push(null)
  for (let d = 1; d <= dim; d++) cells.push(new Date(year, month, d))

  const [detail, setDetail] = useState(null)

  return (
    <div>
      <div className="mb-2 text-center font-display text-[12px] font-semibold text-text-dim">
        {now.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map(d => (
          <div key={d} className="pb-1 text-center font-display text-[10px] font-bold uppercase text-text-dim/70">{d}</div>
        ))}
        {cells.map((date, i) => {
          if (!date) return <div key={`e${i}`} />
          const dayTakes = takeOnDay(takes, peptide.id, date)
          const scheduled = isScheduledDay(peptide, date)
          const isToday = date.toDateString() === now.toDateString()
          return (
            <button
              key={i}
              onClick={() => dayTakes.length > 0 && setDetail({ date, dayTakes })}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl font-display text-[12.5px] font-semibold transition-all duration-150 ${
                dayTakes.length > 0
                  ? 'bg-gradient-to-br from-emerald-500/25 to-emerald-500/8 text-emerald-300 hover:from-emerald-500/35'
                  : scheduled
                    ? 'bg-white/4 text-white/80 hover:bg-white/10'
                    : 'bg-black/20 text-text-dim/40'
              } ${isToday ? 'ring-1 ring-crimson-500/60' : ''}`}
            >
              {date.getDate()}
              {dayTakes.length > 0 && (
                <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
              )}
            </button>
          )
        })}
      </div>

      {/* Tages-Detail */}
      {detail && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center px-8">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setDetail(null)} />
          <div className="glass-strong animate-pop-in relative w-full max-w-xs p-5">
            <button onClick={() => setDetail(null)} className="absolute right-3 top-3 text-text-dim hover:text-white"><X size={17} /></button>
            <div className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-text-dim">Einnahmen am</div>
            <h4 className="font-display text-lg font-bold text-white">{formatDate(detail.date.toISOString())}</h4>
            <div className="mt-3 flex flex-col gap-2">
              {detail.dayTakes.map(t => (
                <div key={t.id} className="flex items-center justify-between rounded-xl bg-black/30 px-3 py-2.5">
                  <span className="font-display text-[13px] font-semibold text-emerald-300">
                    {formatTime(t.timestamp)} Uhr
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="font-display text-[13px] font-bold text-white">{formatMg(t.mg)} mg</span>
                    <button
                      onClick={() => { deleteTake(t.id); setDetail({ date: detail.date, dayTakes: detail.dayTakes.filter(x => x.id !== t.id) }) }}
                      className="text-text-dim transition-colors hover:text-red-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- Dosis-Chart (SVG) ----------
function DoseChart({ peptide, takes }) {
  const now = new Date()
  const dim = daysInMonth(now)

  const data = useMemo(() => {
    const list = takes.filter(t => t.peptideId === peptide.id && new Date(t.timestamp).getMonth() === now.getMonth())
    return list.map(t => ({ day: new Date(t.timestamp).getDate(), mg: Number(t.mg) }))
  }, [takes, peptide.id])

  const weekly = peptide.frequency === 'weekly'
  const { step, decimals } = chartScale(peptide.doseMg)
  const maxDose = Math.max(peptide.doseMg, ...data.map(d => d.mg), step)
  const yMax = Math.ceil((maxDose + step * 0.5) / step) * step

  // X-Achse: Tage (1..N) oder Wochen (1..ceil(N/7))
  const xMax = weekly ? Math.ceil(dim / 7) : dim
  const xVal = d => (weekly ? Math.ceil(d.day / 7) : d.day)

  const W = 340, H = 190, PL = 44, PR = 14, PT = 14, PB = 26
  const iw = W - PL - PR, ih = H - PT - PB

  const y = mg => PT + ih - (mg / yMax) * ih
  const x = v => PL + (v / xMax) * iw

  const yTicks = []
  for (let v = 0; v <= yMax + 1e-9; v += step) yTicks.push(v)

  const xTicks = []
  for (let v = 1; v <= xMax; v++) xTicks.push(v)

  // Wöchentlich: nur jede Woche labeln
  const xLabel = v => (weekly ? `W${v}` : String(v))

  return (
    <div className="px-1">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {/* Grid horizontal */}
        {yTicks.map(v => (
          <g key={v}>
            <line x1={PL} x2={W - PR} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <text x={PL - 7} y={y(v) + 3.5} textAnchor="end" fontSize="9" fill="#a98a99" fontFamily="Chakra Petch" fontWeight="600">
              {formatMg(v)}
            </text>
          </g>
        ))}
        {/* Grid vertikal: nicht geplante Tage gedimmt */}
        {!weekly && xTicks.map(d => {
          const date = new Date(now.getFullYear(), now.getMonth(), d)
          const scheduled = isScheduledDay(peptide, date)
          const has = data.some(p => p.day === d)
          return (
            <g key={d}>
              <rect
                x={x(d) - iw / xMax / 2 + 1}
                y={PT}
                width={iw / xMax - 2}
                height={ih}
                fill={scheduled ? 'transparent' : 'rgba(255,255,255,0.028)'}
                rx="3"
              />
              <text x={x(d)} y={H - 8} textAnchor="middle" fontSize="8.5" fill={scheduled ? (has ? '#f3e8ee' : '#a98a99') : '#6d5662'} fontFamily="Chakra Petch" fontWeight="600">
                {xLabel(d)}
              </text>
              {!scheduled && (
                <text x={x(d)} y={PT + 10} textAnchor="middle" fontSize="7" fill="#6d5662">✕</text>
              )}
            </g>
          )
        })}
        {weekly && xTicks.map(w => (
          <g key={w}>
            <text x={x(w)} y={H - 8} textAnchor="middle" fontSize="8.5" fill="#a98a99" fontFamily="Chakra Petch" fontWeight="600">
              {xLabel(w)}
            </text>
          </g>
        ))}

        {/* Datenpunkte */}
        {data.map((p, i) => (
          <g key={i}>
            <circle cx={x(xVal(p))} cy={y(p.mg)} r="5.5" fill="rgba(52,211,153,0.18)" />
            <circle cx={x(xVal(p))} cy={y(p.mg)} r="3" fill="#34d399" className="animate-pulse-soft" />
            <text x={x(xVal(p))} y={y(p.mg) - 8} textAnchor="middle" fontSize="8" fill="#a7f3d0" fontFamily="Chakra Petch" fontWeight="600">
              {formatMg(p.mg)}
            </text>
          </g>
        ))}

        {/* Nächster geplanter Take (Hinweis-Punkt, falls in diesem Monat) */}
        {data.length === 0 && (
          <text x={W / 2} y={H / 2} textAnchor="middle" fontSize="11" fill="#6d5662" fontFamily="Manrope">
            Noch keine Einnahmen diesen Monat
          </text>
        )}
      </svg>
    </div>
  )
}

// ---------- TimelinePage ----------
export default function TimelinePage() {
  const peptides = usePeptides()
  const takes = useTakes()
  const [mode, setMode] = useState('calendar') // calendar | charts
  const [selectedId, setSelectedId] = useState(null)

  const selected = peptides.find(p => p.id === selectedId) || peptides[0] || null

  return (
    <div className="animate-fade-up">
      <header className="mb-4 pt-2">
        <div className="font-display text-[11px] font-semibold uppercase tracking-[0.25em] text-grape-300 glow-purple">Verlauf</div>
        <h1 className="font-display text-[26px] font-bold leading-tight text-white">Timeline</h1>
      </header>

      {/* Segment: Kalender / Charts */}
      <div className="seg mb-4">
        <button onClick={() => setMode('calendar')} className={`seg-btn ${mode === 'calendar' ? 'active' : ''}`}>
          <span className="flex items-center justify-center gap-1.5"><CalendarDays size={14} /> Kalender</span>
        </button>
        <button onClick={() => setMode('charts')} className={`seg-btn ${mode === 'charts' ? 'active' : ''}`}>
          <span className="flex items-center justify-center gap-1.5"><LineChartIcon size={14} /> Charts</span>
        </button>
      </div>

      {/* Peptid-Auswahl */}
      {peptides.length > 0 && (
        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {peptides.map(p => (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              className={`shrink-0 rounded-2xl px-4 py-2.5 font-display text-[12.5px] font-bold transition-all duration-200 ${
                selected?.id === p.id
                  ? 'bg-gradient-to-br from-crimson-600 to-grape-600 text-white shadow-glow'
                  : 'glass text-text-dim hover:text-white'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {!selected && (
        <div className="glass mt-4 p-8 text-center">
          <div className="text-3xl">📊</div>
          <p className="mt-2 font-display font-semibold text-white">Noch nichts zum Anzeigen</p>
          <p className="mt-1 text-[13px] text-text-dim">Lege zuerst ein Peptid an und nimm es ein.</p>
        </div>
      )}

      {selected && (
        <div className="glass animate-fade-up p-4" key={selected.id + mode}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-[15px] font-bold text-white">{selected.name}</h3>
            <span className="font-display text-[11px] font-semibold text-text-dim">
              {selected.frequency === 'daily' ? 'Täglich' : selected.frequency === 'weekly' ? 'Wöchentlich' : `${selected.days.length} Tage/Woche`}
            </span>
          </div>
          {mode === 'calendar' ? (
            <MiniCalendar peptide={selected} takes={takes} />
          ) : (
            <DoseChart peptide={selected} takes={takes} />
          )}
        </div>
      )}

      <p className="mt-6 text-center text-[11px] text-text-dim/70">
        {mode === 'calendar' ? 'Grüner Punkt = genommen · Tippen für Details' : 'Punkte zeigen Dosis pro Tag'}
      </p>
    </div>
  )
}

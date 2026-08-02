import { useState, useEffect } from 'react'
import { Zap, TestTubes, CalendarRange, Bell, LogOut } from 'lucide-react'
import { usePeptides, useTakes } from '../lib/store'
import { isScheduledDay, isCycleOn, takeOnDay } from '../lib/calc'

const ICONS = {
  home: Zap,
  peptides: TestTubes,
  timeline: CalendarRange
}

export default function Layout({ tabs, active, onChange, children }) {
  const peptides = usePeptides()
  const takes = useTakes()
  const [dateStr, setDateStr] = useState('')

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })
    setDateStr(fmt.format(new Date()).replace(/\.$/, ''))
  }, [])

  // Badge: wie viele Peptide heute noch genommen werden müssen
  const now = new Date()
  const openToday = peptides.filter(p =>
    isCycleOn(p, now) && isScheduledDay(p, now) && takeOnDay(takes, p.id, now).length === 0
  ).length

  const activeTab = tabs.find(t => t.id === active)

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-4">
      {/* Header */}
      <header className="flex items-center justify-between pt-safe pt-3 pb-3">
        <div className="flex w-16 items-center gap-1.5">
          <Zap size={15} className="text-crimson-soft" fill="currentColor" />
          <span className="font-display text-[11px] font-bold tracking-[0.14em] text-white">BIOHACK</span>
        </div>

        <div className="flex-1 text-center">
          <h1 className="font-display text-[15px] font-bold leading-tight text-white">{activeTab?.label}</h1>
          <p className="text-[10.5px] text-text-dim">{dateStr}</p>
        </div>

        <div className="flex w-16 items-center justify-end gap-3">
          <button className="icon-btn relative" aria-label="Benachrichtigungen">
            <Bell size={16} className="text-white/70" />
            {openToday > 0 && (
              <span className="absolute -right-1 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-crimson-600 px-0.5 text-[8.5px] font-bold text-white">
                {openToday}
              </span>
            )}
          </button>
          <button className="icon-btn" aria-label="Abmelden">
            <LogOut size={16} className="text-white/70" />
          </button>
        </div>
      </header>

      <main className="flex-1 pb-28">{children}</main>

      {/* Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40">
        <div className="mx-auto w-full max-w-md px-4 pb-safe">
          <div className="bottom-nav">
            {tabs.map(tab => {
              const Icon = ICONS[tab.id] || Zap
              const isActive = active === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => onChange(tab.id)}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>
    </div>
  )
}

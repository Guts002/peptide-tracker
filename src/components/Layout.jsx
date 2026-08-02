import { Zap, TestTubes, CalendarRange } from 'lucide-react'

const ICONS = {
  home: Zap,
  peptides: TestTubes,
  timeline: CalendarRange
}

export default function Layout({ tabs, active, onChange, children }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-4">
      <main className="flex-1 pb-28 pt-safe">{children}</main>

      {/* Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40">
        <div className="mx-auto w-full max-w-md px-4 pb-safe">
          <div className="glass-strong mb-3 flex items-center gap-1 p-1.5">
            {tabs.map(tab => {
              const Icon = ICONS[tab.id] || Zap
              const isActive = active === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => onChange(tab.id)}
                  className={`flex flex-1 flex-col items-center gap-1 rounded-2xl py-2.5 transition-all duration-300 ${
                    isActive ? 'bg-gradient-to-br from-crimson-600/90 to-grape-600/80 shadow-glow' : 'text-text-dim hover:text-text'
                  }`}
                >
                  <Icon size={19} strokeWidth={2.2} />
                  <span className="font-display text-[10.5px] font-semibold tracking-widest uppercase">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>
    </div>
  )
}

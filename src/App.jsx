import { useState } from 'react'
import { seedIfEmpty } from './lib/store'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import PeptidesPage from './pages/PeptidesPage'
import TimelinePage from './pages/TimelinePage'

// Beim ersten Start einmalig Demo-Daten einspielen
seedIfEmpty()

const TABS = [
  { id: 'home', label: 'Heute' },
  { id: 'peptides', label: 'Peptide' },
  { id: 'timeline', label: 'Timeline' }
]

export default function App() {
  const [tab, setTab] = useState('home')

  return (
    <div className="min-h-full">
      <div className="bg-scene" />
      <Layout tabs={TABS} active={tab} onChange={setTab}>
        {tab === 'home' && <HomePage />}
        {tab === 'peptides' && <PeptidesPage />}
        {tab === 'timeline' && <TimelinePage />}
      </Layout>
    </div>
  )
}

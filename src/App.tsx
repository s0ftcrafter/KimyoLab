import { Catalog } from './components/Catalog'
import { Flask } from './components/Flask'
import { LanguageSwitch } from './components/LanguageSwitch'
import { PeriodicTable } from './components/PeriodicTable'
import { TeacherPanel } from './components/TeacherPanel'
import { useT } from './i18n'

export default function App() {
  const t = useT()

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="flex items-center justify-between gap-4 border-b border-slate-600 bg-slate-900 px-4 py-4 sm:px-6">
        <h1 className="text-xl font-semibold">{t('app.title')}</h1>
        <LanguageSwitch />
      </header>

      <div className="grid items-start gap-4 p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid gap-4">
          <div className="rounded-lg border border-slate-600 bg-slate-900 p-4">
            <PeriodicTable />
          </div>
          <div className="rounded-lg border border-slate-600 bg-slate-900 p-4">
            <Catalog />
          </div>
        </div>

        <main className="min-h-56 rounded-lg border border-slate-600 bg-slate-900 p-4">
          <Flask />
        </main>

        <aside className="rounded-lg border border-slate-600 bg-slate-900 p-4">
          <TeacherPanel />
        </aside>
      </div>
    </div>
  )
}

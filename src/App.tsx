import { lazy, Suspense } from 'react'
import { useT } from './i18n'
import { getDesign, setDesign } from './lab/design'

const designs = {
  a: lazy(() => import('./designs/a')),
  b: lazy(() => import('./designs/b')),
}

export default function App() {
  const t = useT()
  const design = getDesign()
  const DesignRoot = designs[design]

  return (
    <>
      <Suspense fallback={<p>{t('app.loading')}</p>}>
        <DesignRoot />
      </Suspense>
      {import.meta.env.DEV && (
        <div role="group" aria-label={t('design.switch')} className="fixed bottom-2 left-2 border bg-white px-2">
          <button type="button" aria-pressed={design === 'a'} onClick={() => setDesign('a')}>{t('design.a')}</button>
          <span aria-hidden="true">{t('design.separator')}</span>
          <button type="button" aria-pressed={design === 'b'} onClick={() => setDesign('b')}>{t('design.b')}</button>
        </div>
      )}
    </>
  )
}

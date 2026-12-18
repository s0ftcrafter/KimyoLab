import { useRef, useState, type RefObject } from 'react'
import type { useT } from '../../i18n'
import { reactionGroups, reactionLibrary } from '../../lab/reactionLibrary'
import { Modal } from './Modal'
import { Equation, ReactionEffect } from './ReactionDetails'

function normalizeSearch(value: string) {
  return value.toLowerCase().replace(/[\s'’‘ʻʼ]/g, '')
    .replace(/[₀-₉]/g, (digit) => String(digit.charCodeAt(0) - 0x2080))
}

export function ReactionsLibrary({ t, close, returnFocus, run, phone }: {
  t: ReturnType<typeof useT>
  close: () => void
  returnFocus: RefObject<HTMLButtonElement | null>
  run: (reactants: readonly string[]) => Promise<void>
  phone: boolean
}) {
  const search = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const term = normalizeSearch(query)
  const entries = reactionLibrary.map((entry) => ({
    ...entry,
    name: t(`reactionsLibrary.entries.${entry.id}`),
    formulasLabel: entry.inputFormulas.replace('Litmus', t('reactionsLibrary.litmus')),
  }))
    .filter(({ inputFormulas, formulasLabel, name, result }) =>
      [inputFormulas, formulasLabel, name, result.equation ?? ''].some((value) => normalizeSearch(value).includes(term)),
    )

  return (
    <Modal className="a-reaction-library" title={t('reactionsLibrary.title')} closeLabel={t('info.close')}
      closeMark={t('instructions.closeMark')} close={close} returnFocus={returnFocus} initialFocus={phone ? undefined : search}>
      <div className="a-library-search">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="10" cy="10" r="6" /><path d="m14.5 14.5 6 6" />
        </svg>
        <input ref={search} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          aria-label={t('reactionsLibrary.search')} placeholder={t('reactionsLibrary.search')} />
      </div>
      <div className="a-library-content">
        {entries.length === 0 && <p role="status">{t('catalog.searchNoResults', { query })}</p>}
        {reactionGroups.map((group) => {
          const rows = entries.filter((entry) => entry.group === group)
          if (!rows.length) return null

          return (
            <section key={group} aria-labelledby={`a-library-${group}`}>
              <h3 id={`a-library-${group}`}>{t(`reactionsLibrary.groups.${group}`)}</h3>
              <ul>
                {rows.map(({ id, reactants, result, formulasLabel, name }) => (
                  <li key={id}>
                    <button className="a-library-row" type="button" onClick={() => { close(); void run(reactants) }}>
                      <span className="a-library-description">
                        <Equation equation={result.equation ?? formulasLabel}
                          precipitate={result.effects.find((effect) => effect.kind === 'precipitate')?.color} />
                        <span className="a-library-name">{name}</span>
                      </span>
                      <span className="a-library-details">
                        <span className="a-reaction-type">{t(result.type ? `reaction.types.${result.type}` : 'reactionsLibrary.noReaction')}</span>
                        {!!result.effects.length && <span className="a-library-effects">
                          {result.effects.map((effect, index) => (
                            <ReactionEffect key={`${effect.kind}-${index}`} effect={effect} result={result} t={t} compact />
                          ))}
                        </span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </Modal>
  )
}

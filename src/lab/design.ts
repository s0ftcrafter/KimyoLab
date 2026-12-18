export type Design = 'a' | 'b'

export function getDesign(search = typeof window === 'undefined' ? '' : window.location.search): Design {
  return new URLSearchParams(search).get('design') === 'b' ? 'b' : 'a'
}

export function setDesign(design: Design) {
  const url = new URL(window.location.href)
  url.searchParams.set('design', design)
  window.history.replaceState(window.history.state, '', url)
  window.location.reload()
}

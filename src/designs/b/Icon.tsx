import type { ReactNode } from 'react'

const shapes = {
  brand: <><path d="M9 3h6M10 3v7l-5.5 8.5A1.6 1.6 0 0 0 5.8 21h12.4a1.6 1.6 0 0 0 1.3-2.5L14 10V3M7.5 15h9"/><path d="M11 18h.01m3-1h.01"/></>,
  motion: <path d="M2 12h5l3-7 4 14 3-7h5"/>,
  fullscreen: <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>,
  exitFullscreen: <path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>,
  table: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10m6-10v10"/></>,
  catalog: <><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></>,
  legend: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  add: <path d="M12 5v14M5 12h14"/>,
  clear: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13m-8 4v5m4-5v5"/></>,
  note: <><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  target: <><path d="M12 3v4m0 10v4M3 12h4m10 0h4"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1"/></>,
} satisfies Record<string, ReactNode>

export function Icon({ name }: { name: keyof typeof shapes }) {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {shapes[name]}
    </svg>
  )
}

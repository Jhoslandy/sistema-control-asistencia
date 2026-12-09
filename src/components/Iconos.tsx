// Íconos SVG inline (trazo estilo Lucide) y logo del sistema. Solo presentación.

export function Logo({ tam = 56 }: { tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--azul)" />
          <stop offset="1" stopColor="var(--violeta)" />
        </linearGradient>
      </defs>
      <path d="M32 6 6 16l26 10 26-10z" fill="url(#logoGrad)" />
      <path d="M18 21v8c0 4 6 7 14 7s14-3 14-7v-8" fill="none" stroke="url(#logoGrad)" strokeWidth="3" />
      <path d="M8 30v24c8-3 16-2 24 4 8-6 16-7 24-4V30" fill="none" stroke="url(#logoGrad)" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M22 44l7 7 14-16" fill="none" stroke="var(--turquesa)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }

export function IconoCalendario() {
  return <svg {...svg}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" /></svg>
}
export function IconoDiana() {
  return <svg {...svg}><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></svg>
}
export function IconoUsuarios() {
  return <svg {...svg}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>
}
export function IconoCheck() {
  return <svg {...svg}><circle cx="12" cy="12" r="10" /><path d="m8 12 3 3 5-6" /></svg>
}
export function IconoX() {
  return <svg {...svg}><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6M9 9l6 6" /></svg>
}
export function IconoReloj() {
  return <svg {...svg}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></svg>
}
export function IconoGrafico() {
  return <svg {...svg}><path d="M21.2 15.9A10 10 0 1 1 8 2.8" /><path d="M22 12A10 10 0 0 0 12 2v10z" /></svg>
}
export function IconoPortapapeles() {
  return <svg {...svg}><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></svg>
}
export function IconoSalir() {
  return <svg {...svg}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>
}

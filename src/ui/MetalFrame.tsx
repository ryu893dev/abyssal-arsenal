import type { PropsWithChildren } from 'react'

function Corner() {
  return (
    <svg className="rivet" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <path d="M2 72V2H72L48 6H22L6 22V48Z" fill="currentColor" />
      <path d="M10 58V30L30 10H58L39 14H30L14 30V39Z" fill="currentColor" />
      <path d="M7 7H18L7 18ZM15 15L28 19L19 28Z" fill="#49321e" stroke="currentColor" />
      <circle cx="21" cy="21" r="2.5" fill="var(--radiance)" />
      <path d="M24 24L36 36L33 28Z" fill="currentColor" />
    </svg>
  )
}

export function MetalFrame({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
  return (
    <div className={`metal-frame ${className}`}>
      <div className="inlay" aria-hidden="true">
        <Corner />
        <Corner />
        <Corner />
        <Corner />
      </div>
      {children}
    </div>
  )
}

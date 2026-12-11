import type { SVGProps } from 'react'

export function ArsenalMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 128" fill="none" aria-hidden="true" {...props}>
      <circle cx="50" cy="62" r="40" stroke="currentColor" opacity=".35" />
      <path d="M16 62a34 34 0 0 0 68 0 36 36 0 0 1-68 0" fill="#c81e2b" />
      <path d="M50 4l6 10-4 7v16h-4V21l-4-7z" fill="currentColor" />
      <path d="M14 30l36 10 36-10-12 12-24 7-24-7z" fill="currentColor" />
      <path d="M43 49l7 2v73l-7-28z" fill="#fde68a" />
      <path d="M57 49l-7 2v73l7-28z" fill="currentColor" />
    </svg>
  )
}

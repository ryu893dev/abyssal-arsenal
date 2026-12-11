import { useId, type SVGProps } from 'react'

// The same spire is repeated at different depths along the edge of the eclipse.
function Spire() {
  return (
    <g>
      <path d="M-14 0v-98l4 11 6-34 4-46 4 46 6 34 4-11V0Z" />
      <path d="M-7-48v-23l2-7 2 7v23m6 0v-23l2-7 2 7v23" fill="#db5529" opacity=".55" />
    </g>
  )
}

export function ArsenalMark(props: SVGProps<SVGSVGElement>) {
  const id = useId()
  return (
    <svg viewBox="0 0 400 420" fill="none" aria-hidden="true" {...props}>
      <defs>
        <radialGradient id={id + 'sky'}>
          <stop stopColor="var(--crimson)" />
          <stop offset=".51" stopColor="var(--blood)" />
          <stop offset=".55" stopColor="#ff973d" />
          <stop offset=".58" stopColor="#c6311e" />
          <stop offset="1" stopColor="var(--crimson)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'gold'} x2="0" y2="1">
          <stop stopColor="#fff4c9" />
          <stop offset=".38" stopColor="var(--gold)" />
          <stop offset=".66" stopColor="#70421a" />
          <stop offset="1" stopColor="var(--radiance)" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="208" r="184" fill={`url(#${id}sky)`} />
      <circle cx="200" cy="208" r="99" fill="#180d10" stroke="#ffcb75" strokeWidth="2" />
      <g stroke="var(--gold)" strokeWidth=".8">
        <circle cx="200" cy="208" r="144" opacity=".6" />
        <circle cx="200" cy="208" r="137" strokeDasharray="1 6" strokeWidth="5" />
        <circle cx="200" cy="208" r="120" />
        <path d="M200 28 380 208 200 388 20 208Z" opacity=".55" />
        <path d="M200 82 326 208 200 334 74 208Z" />
      </g>
      <g fill="#190f14">
        {[0, 1, 2, 3, 4].map(i => (
          <g key={i} transform={`translate(${18 + i * 91} 345) scale(${1.4 - i % 2 * .7})`}>
            <Spire />
          </g>
        ))}
      </g>
      <g fill="var(--obsidian)">
        <path d="M0 244 46 276 83 282 102 310 160 336 200 330 256 335 307 300 340 290 400 241V420H0Z" />
        <g transform="translate(62 319)"><Spire /></g>
        <g transform="translate(338 319)"><Spire /></g>
        <g transform="translate(134 340) scale(.55)"><Spire /></g>
        <g transform="translate(266 340) scale(.55)"><Spire /></g>
      </g>
      <g fill="#ffbd60">
        {Array.from({ length: 68 }, (_, i) => (
          <path key={i} d="M0 0l1-4 1 4-1 2Z" opacity={.25 + i % 7 / 10}
            transform={`translate(${i * 137 % 400} ${245 + i * 91 % 159}) scale(${.35 + i % 4 / 4})`} />
        ))}
      </g>
      <g stroke="#361f15">
        <path d="M192 66h16v88h-16Z" fill="#392328" />
        <path d="M192 77l16 7-16 7 16 7-16 7 16 7-16 7 16 7" stroke="var(--gold)" strokeWidth="2" />
        <path d="M182 164h36l-5 155-13 77-13-77Z" fill="#b59160" />
        <path d="M200 166v230l-13-77-5-155Z" fill="#fff0c2" />
        <path d="M200 184l7 13-7 141-7-141Z" fill="#4c211b" />
        <path d="M200 35l14 23-14 20-14-20ZM200 124l22 20 37-3 32-26-14 37-51 17-26 29-26-29-51-17-14-37 32 26 37 3Z"
          fill={`url(#${id}gold)`} />
        <path d="M120 135l17 12 39 6-33 1ZM280 135l-17 12-39 6 33 1Z" fill="#4f2713" />
        <path d="M200 137l14 20-14 24-14-24ZM200 47l6 11-6 9-6-9Z" fill="var(--blood)" />
        <path d="M200 137v23l-14-3Z" fill="#ff9b72" stroke="none" />
      </g>
    </svg>
  )
}

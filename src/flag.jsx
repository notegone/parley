import { h } from 'preact';

export const DYES = { madder: '#A93A33', weld: '#D9A92B', woad: '#2B5480', verdigris: '#2E8076', walnut: '#80502F', heather: '#85649A', moss: '#66793A', blush: '#DB9C8C', gall: '#2A2F3A', linen: '#F0EADB' };
export const PATTERNS = ['plain', 'halves', 'bands', 'bend', 'chevron', 'saltire', 'cross', 'disc', 'stripes', 'quarters', 'border'];

const SHAPES = {
  proactive: 'M18 10H92V70H18Z',
  reactive: 'M18 10H96L78 38L96 66H18Z',
  tender: 'M18 14L92 34L18 54Z',
  unsure: 'M18 10H92V58H18Z',
};
const CHARGE = {
  plain: null,
  halves: <rect x="55" y="0" width="60" height="90" />,
  bands: <rect x="0" y="36" width="110" height="60" />,
  bend: <path d="M10 0H34L104 62V84H88L10 14Z" />,
  chevron: <path d="M18 0L62 38L18 76V54L38 38L18 22Z" />,
  saltire: <path d="M18 4L26 4L96 62V76H88L18 16ZM96 4V16L26 76H18V64L88 4Z" />,
  cross: <path d="M36 0H48V30H110V42H48V90H36V42H0V30H36Z" />,
  disc: <circle cx="48" cy="38" r="15" />,
  stripes: <path d="M0 10H110V20H0ZM0 30H110V40H0ZM0 50H110V60H0Z" />,
  quarters: <path d="M0 0H55V36H0ZM55 36H110V90H55Z" />,
  border: <path fill-rule="evenodd" d="M0 0H110V90H0ZM26 18V62H84V18Z" />,
};
let n = 0;
export function Flag({ part, size = 48, bare }) {
  const p = part || { role: 'unsure', c1: 'linen', c2: 'gall', pat: 'plain' };
  const d = SHAPES[p.role] || SHAPES.unsure, id = 'f' + n++;
  return (
    <svg class="flag" width={size} height={size * 1.2} viewBox="0 0 100 120" aria-hidden="true">
      <clipPath id={id}><path d={d} /></clipPath>
      {!bare && <path d="M15 5V118" class="pole" stroke-width="5" stroke-linecap="round" />}
      <g clip-path={`url(#${id})`}>
        <rect width="110" height="120" fill={DYES[p.c1] || DYES.linen} />
        <g fill={DYES[p.c2] || DYES.gall}>{CHARGE[p.pat]}</g>
      </g>
      <path d={d} fill="none" stroke="#1B2531" stroke-opacity=".35" stroke-width="1.5" />
    </svg>
  );
}

export function Seat({ x, y, s = 1, o = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-10 0H10M-8 0L-10 13M8 0L10 13M-9 0V-17H9V0M-9 -11H9" />
    </g>
  );
}

// The core picture of the app: a flag that fills your view, or stands over there.
export function SpaceView({ part, value }) {
  const t = Math.max(0, Math.min(10, value)) / 10;
  const s = 6 * Math.pow(0.3 / 6, t);
  const cx = 160 + 14 * t, cy = 100 + 8 * t;
  return (
    <svg class="space" viewBox="0 0 320 200" role="img" aria-label={t < 0.35 ? 'The flag nearly fills your view' : t < 0.7 ? 'The flag is close, with some ground between you' : 'The flag stands at a distance, and you are in your seat'}>
      <rect width="320" height="200" class="sky" />
      <path class="far" d="M0 122C60 104 120 116 180 110S280 100 320 112V200H0Z" />
      <path class="near" d="M0 150C80 134 200 160 320 142V200H0Z" />
      <g style={{ transform: `translate(${cx}px, ${cy}px) scale(${s})`, transition: 'transform .25s ease-out' }}>
        <g transform="translate(-54 -40)"><Flag part={part} size={100} /></g>
      </g>
      <Seat x={160} y={176} s={0.6 + 0.4 * t} o={Math.max(0, (t - 0.25) / 0.75)} />
    </svg>
  );
}

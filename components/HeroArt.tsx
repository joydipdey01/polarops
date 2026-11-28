import { Boxes, ShieldCheck, Siren } from 'lucide-react';
import { getT } from '@/lib/i18n/server';

function contour(i: number): string {
  const cx = 300;
  const cy = 250;
  const r = 34 + i * 27;
  const pts: string[] = [];
  const N = 90;
  for (let k = 0; k <= N; k++) {
    const a = (k / N) * Math.PI * 2;
    const wob = 1 + 0.07 * Math.sin(3 * a + i * 0.7) + 0.045 * Math.cos(5 * a - i * 0.5) + 0.02 * Math.sin(9 * a + i);
    const x = cx + r * 1.25 * wob * Math.cos(a);
    const y = cy + r * 0.92 * wob * Math.sin(a);
    pts.push(`${k === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ') + 'Z';
}

const ROUTE = 'M70 400 C 150 360, 170 300, 240 305 S 360 230, 405 190 S 470 120, 530 105';
const WAYPOINTS: [number, number][] = [
  [70, 400],
  [240, 305],
  [405, 190],
  [530, 105],
];

export function HeroArt() {
  const { t } = getT();
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <svg viewBox="0 0 600 500" className="w-full" role="img" aria-label="Topographic expedition route">
        <defs>
          <radialGradient id="fade" cx="50%" cy="50%" r="55%">
            <stop offset="55%" stopColor="rgb(var(--c-bg))" stopOpacity="0" />
            <stop offset="100%" stopColor="rgb(var(--c-bg))" stopOpacity="1" />
          </radialGradient>
        </defs>
        <g fill="none" stroke="rgb(var(--c-primary))" strokeWidth="1">
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={i} d={contour(i)} opacity={0.12 + (i % 3 === 0 ? 0.12 : 0)} />
          ))}
        </g>
        <rect width="600" height="500" fill="url(#fade)" />
        <path d={ROUTE} fill="none" stroke="rgb(var(--c-primary))" strokeWidth="1.5" opacity=".25" />
        <path
          d={ROUTE}
          fill="none"
          stroke="rgb(var(--c-accent))"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="6 10"
          className="animate-dash"
        />
        {WAYPOINTS.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="7" fill="rgb(var(--c-accent))" opacity=".35" className="origin-center animate-ping2" style={{ transformBox: 'fill-box' } as React.CSSProperties} />
            <circle cx={x} cy={y} r="6" fill="rgb(var(--c-surface))" stroke="rgb(var(--c-primary))" strokeWidth="2.5" />
          </g>
        ))}
      </svg>

      <div className="card absolute left-0 top-[8%] flex w-[170px] animate-float items-center gap-2.5 p-2.5 shadow-lift sm:w-[210px] sm:gap-3 sm:p-3 lg:-left-6">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-soft text-primary"><Boxes size={18} /></span>
        <div>
          <div className="text-[13px] font-semibold">{t('hero.card1.t')}</div>
          <div className="text-xs text-muted">{t('hero.card1.d')}</div>
        </div>
      </div>
      <div className="card absolute right-0 top-[44%] flex w-[185px] animate-float items-center gap-2.5 p-2.5 shadow-lift [animation-delay:-2s] sm:w-[230px] sm:gap-3 sm:p-3 lg:-right-4">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent-soft text-accent"><ShieldCheck size={18} /></span>
        <div>
          <div className="text-[13px] font-semibold">{t('hero.card2.t')}</div>
          <div className="text-xs text-muted">{t('hero.card2.d')}</div>
        </div>
      </div>
      <div className="card absolute bottom-[6%] left-[8%] flex w-[180px] animate-float items-center gap-2.5 p-2.5 shadow-lift [animation-delay:-4s] sm:w-[220px] sm:gap-3 sm:p-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-soft text-danger"><Siren size={18} /></span>
        <div>
          <div className="text-[13px] font-semibold">{t('hero.card3.t')}</div>
          <div className="text-xs text-muted">{t('hero.card3.d')}</div>
        </div>
      </div>
    </div>
  );
}

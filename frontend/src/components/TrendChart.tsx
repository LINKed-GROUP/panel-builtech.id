/**
 * Dependency-free combo chart (SVG): bars = tenant registrations,
 * area+line = verified revenue. Responsive via viewBox, no library.
 */
export interface TrendPoint {
  month: string;
  label: string;
  registrations: number;
  revenue: number;
}

const W = 640;
const H = 220;
const PAD = { top: 16, right: 8, bottom: 26, left: 8 };

export function TrendChart({ data }: { data: TrendPoint[] }) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-muted">No data</p>;
  }
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const maxReg = Math.max(1, ...data.map((d) => d.registrations));
  const maxRev = Math.max(1, ...data.map((d) => d.revenue));

  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW;
  const x = (i: number) => PAD.left + i * stepX;
  const yReg = (v: number) => PAD.top + innerH - (v / maxReg) * innerH;
  const yRev = (v: number) => PAD.top + innerH - (v / maxRev) * innerH;

  const linePts = data.map((d, i) => `${x(i)},${yRev(d.revenue)}`).join(" ");
  const areaPts = `${PAD.left},${PAD.top + innerH} ${linePts} ${x(data.length - 1)},${PAD.top + innerH}`;
  const barW = Math.max(8, Math.min(28, stepX * 0.45));

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Tenant growth and revenue, last 6 months">
        {/* grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1={PAD.left}
            x2={W - PAD.right}
            y1={PAD.top + innerH * f}
            y2={PAD.top + innerH * f}
            stroke="currentColor"
            strokeOpacity={0.08}
            strokeDasharray="3 4"
          />
        ))}

        {/* registrations bars */}
        {data.map((d, i) => {
          const h = PAD.top + innerH - yReg(d.registrations);
          return (
            <rect
              key={d.month}
              x={x(i) - barW / 2}
              y={yReg(d.registrations)}
              width={barW}
              height={Math.max(h, 1)}
              rx={4}
              fill="var(--accent)"
              fillOpacity={0.85}
            >
              <title>{`${d.label}: ${d.registrations}`}</title>
            </rect>
          );
        })}

        {/* revenue area + line */}
        <polygon points={areaPts} fill="var(--tone-sky)" fillOpacity={0.14} />
        <polyline points={linePts} fill="none" stroke="var(--tone-sky)" strokeWidth={2} strokeLinejoin="round" />
        {data.map((d, i) => (
          <circle key={`${d.month}-pt`} cx={x(i)} cy={yRev(d.revenue)} r={3} fill="var(--tone-sky)">
            <title>{`${d.label}: ${d.revenue}`}</title>
          </circle>
        ))}

        {/* x labels */}
        {data.map((d, i) => (
          <text
            key={`${d.month}-lbl`}
            x={x(i)}
            y={H - 6}
            textAnchor="middle"
            fontSize={10}
            fill="currentColor"
            opacity={0.6}
          >
            {d.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

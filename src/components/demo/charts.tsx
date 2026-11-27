// Dependency-free SVG charts for the demo.
type Datum = { label: string; value: number };

function niceMax(v: number) {
  if (v <= 0) return 10;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

const W = 640, H = 260, PL = 48, PR = 12, PT = 12, PB = 30;

function Grid({ max, fmt }: { max: number; fmt: (n: number) => string }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const y = PT + ((H - PT - PB) * i) / 4;
        const val = max - (max * i) / 4;
        return (
          <g key={i}>
            <line x1={PL} x2={W - PR} y1={y} y2={y} stroke="#2f2f34" strokeDasharray="3 4" />
            <text x={PL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#9d978d">{fmt(val)}</text>
          </g>
        );
      })}
    </>
  );
}

export function BarChart({ data, format = (n) => String(n), color = "#f25c2a" }: { data: Datum[]; format?: (n: number) => string; color?: string }) {
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const cw = (W - PL - PR) / data.length;
  const bw = Math.min(46, cw * 0.6);
  const short = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(Math.round(n)));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Bar chart">
      <Grid max={max} fmt={short} />
      {data.map((d, i) => {
        const h = ((H - PT - PB) * d.value) / max;
        const x = PL + cw * i + (cw - bw) / 2;
        return (
          <g key={d.label + i}>
            <rect x={x} y={H - PB - h} width={bw} height={h} rx="4" fill={color} opacity="0.92">
              <title>{`${d.label}: ${format(d.value)}`}</title>
            </rect>
            <text x={x + bw / 2} y={H - 10} textAnchor="middle" fontSize="11" fill="#9d978d">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart({ data, color = "#f25c2a" }: { data: Datum[]; color?: string }) {
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const step = (W - PL - PR) / Math.max(data.length - 1, 1);
  const pts = data.map((d, i) => [PL + step * i, PT + (H - PT - PB) * (1 - d.value / max)] as const);
  const line = pts.map((p) => p.join(",")).join(" ");
  const area = `${PL},${H - PB} ${line} ${PL + step * (data.length - 1)},${H - PB}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Line chart">
      <Grid max={max} fmt={(n) => String(Math.round(n))} />
      <polygon points={area} fill={color} opacity="0.12" />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4" fill="#111113" stroke={color} strokeWidth="2">
            <title>{`${data[i].label}: ${data[i].value}`}</title>
          </circle>
          <text x={x} y={H - 10} textAnchor="middle" fontSize="11" fill="#9d978d">{data[i].label}</text>
        </g>
      ))}
    </svg>
  );
}

export function Donut({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = 70, c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 200 200" className="h-44 w-44 shrink-0" role="img" aria-label="Membership status chart">
        <circle cx="100" cy="100" r={r} fill="none" stroke="#232327" strokeWidth="26" />
        {total > 0 &&
          segments.map((s) => {
            const len = (s.value / total) * c;
            const el = (
              <circle key={s.label} cx="100" cy="100" r={r} fill="none" stroke={s.color} strokeWidth="26"
                strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 100 100)">
                <title>{`${s.label}: ${s.value}`}</title>
              </circle>
            );
            offset += len;
            return el;
          })}
        <text x="100" y="104" textAnchor="middle" fontSize="30" fill="#f6f2ec" fontFamily="var(--font-display)">{total}</text>
        <text x="100" y="124" textAnchor="middle" fontSize="11" fill="#9d978d">members</text>
      </svg>
      <ul className="space-y-2 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm" style={{ background: s.color }} />
            <span className="text-bone-200">{s.label}</span>
            <span className="text-bone-400">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

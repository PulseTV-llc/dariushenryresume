/**
 * The hero illustration: everyday tools feed one connected workflow, which feeds the people who need the result.
 * Server-rendered SVG with no library. It shows no numbers, because there is no real data behind it. The moving
 * dashes are the site's own .vx-flow, which stops when the visitor prefers reduced motion.
 */
const IN = ['Schedules', 'Paper forms', 'Spreadsheets', 'Accounting'];
const OUT = ['Dashboard', 'Team app', 'Customer portal'];
const STEPS = ['Collect', 'Check', 'Approve', 'Update'];
const inY = (i: number) => 92 + i * 92;
const outY = (i: number) => 110 + i * 120;

export default function SystemsVisual() {
  return (
    <figure className="overflow-hidden rounded-3xl border border-slate-800 bg-[#071226] p-3 shadow-2xl shadow-slate-900/20 sm:p-5">
      <svg viewBox="0 0 640 480" role="img" aria-labelledby="systems-title systems-desc" className="h-auto w-full" fontFamily="inherit">
        <title id="systems-title">Connected business systems</title>
        <desc id="systems-desc">Schedules, paper forms, spreadsheets and accounting feed one connected workflow that collects, checks, approves and updates information, then shares it with a dashboard, a team app and a customer portal.</desc>
        <g fill="#94a3b8" fontSize="15" fontWeight="600">
          <text x="8" y="36">Your tools</text>
          <text x="320" y="36" textAnchor="middle">One workflow</text>
          <text x="632" y="36" textAnchor="end">Your people</text>
        </g>

        <g fill="none" strokeWidth="2">
          {IN.map((name, i) => {
            const d = `M166 ${inY(i) + 28} C 208 ${inY(i) + 28}, 200 ${150 + i * 64}, 238 ${150 + i * 64}`;
            return <g key={name}><path d={d} stroke="#1e3a5f" /><path d={d} stroke="#38bdf8" className="vx-flow" /></g>;
          })}
          {OUT.map((name, i) => {
            const d = `M402 ${170 + i * 76} C 440 ${170 + i * 76}, 428 ${outY(i) + 36}, 466 ${outY(i) + 36}`;
            return <g key={name}><path d={d} stroke="#1e3a5f" /><path d={d} stroke="#60a5fa" className="vx-flow" /></g>;
          })}
        </g>

        {IN.map((name, i) => (
          <g key={name}>
            <rect x="8" y={inY(i)} width="158" height="56" rx="12" fill="#0d1c36" stroke="#29456e" />
            <text x="87" y={inY(i) + 34} textAnchor="middle" fill="#e2e8f0" fontSize="18" fontWeight="500">{name}</text>
          </g>
        ))}

        <rect x="238" y="88" width="164" height="348" rx="20" fill="#0f2547" stroke="#3b82f6" strokeWidth="1.5" />
        {STEPS.map((name, i) => (
          <g key={name}>
            {i > 0 && <path d={`M320 ${100 + i * 82} v14`} stroke="#60a5fa" strokeWidth="2" />}
            <rect x="254" y={114 + i * 82} width="132" height="54" rx="10" fill={i === 2 ? '#1d4ed8' : '#16335f'} />
            <text x="320" y={147 + i * 82} textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="600">{name}</text>
          </g>
        ))}

        {OUT.map((name, i) => (
          <g key={name}>
            <rect x="466" y={outY(i)} width="166" height="76" rx="12" fill="#f8fafc" />
            <rect x="480" y={outY(i) + 14} width="10" height="10" rx="3" fill="#2563eb" />
            <path d={`M498 ${outY(i) + 19} h48`} stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
            <text x="480" y={outY(i) + 56} fill="#0f172a" fontSize="18" fontWeight="600">{name}</text>
          </g>
        ))}
      </svg>
      <figcaption className="px-1 pt-1 text-xs text-slate-400">Illustration of a connected workflow.</figcaption>
    </figure>
  );
}

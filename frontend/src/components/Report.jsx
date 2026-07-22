import { useEffect, useState } from 'react'

const STATUS_STYLE = {
  'PASS':    'bg-green-500/20 text-green-300 border-green-500/40',
  'FAIL':    'bg-red-500/20 text-red-300 border-red-500/40',
  'NOT RUN': 'bg-slate-500/20 text-slate-400 border-slate-500/40',
}

function Stat({ label, value, sub }) {
  return (
    <div className="bg-[#0d1321] border border-[#2e4057] rounded p-3">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="text-2xl font-mono font-semibold text-white mt-1">{value}</div>
      {sub && <div className="text-[10px] text-slate-500 mt-0.5">{sub}</div>}
    </div>
  )
}

export default function Report() {
  const [data, setData] = useState(null)
  const [err, setErr]   = useState('')

  useEffect(() => {
    fetch('/api/report').then(r => r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))
      .then(setData).catch(e => setErr(e.message))
  }, [])

  if (err) return <div className="text-red-400 text-sm font-mono">{err}</div>
  if (!data) return <div className="text-slate-500 text-sm">Compiling as-commissioned documentation…</div>

  const s = data.summary
  const passRate = s.executed ? Math.round(100 * s.passed / s.executed) : 0

  return (
    <div className="space-y-5 print:bg-white print:text-black">
      {/* Header */}
      <div className="bg-[#1d2d44] rounded-lg p-5 border border-[#2e4057]">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500">As-Commissioned Documentation Package</div>
            <h1 className="text-lg font-semibold text-white mt-1">{data.project.name}</h1>
            <div className="text-xs text-slate-400 mt-0.5">
              {data.project.location} · {data.project.tier} · generated {data.generated_at}
            </div>
          </div>
          <button
            onClick={() => window.print()}
            className="no-print px-3 py-1.5 text-xs font-medium bg-amber-500 hover:bg-amber-400 text-[#0d1321] rounded"
          >
            Export / Print
          </button>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Total tests"   value={s.total_tests} sub="in commissioning plan" />
        <Stat label="Executed"      value={s.executed}    sub={`${s.not_run} not run`} />
        <Stat label="Passed"        value={s.passed}      sub={`${passRate}% of executed`} />
        <Stat label="Failed (NCs)"  value={s.failed}      sub="non-conformances logged" />
      </div>

      {/* Test table */}
      <div className="bg-[#1d2d44] rounded-lg border border-[#2e4057] overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-[#0d1321] text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="text-left  p-3 w-20">Test</th>
              <th className="text-left  p-3">Name</th>
              <th className="text-left  p-3 w-28">Phase</th>
              <th className="text-left  p-3 w-28">Linked Task</th>
              <th className="text-left  p-3 w-24">Status</th>
              <th className="text-left  p-3 w-28">Logged</th>
            </tr>
          </thead>
          <tbody>
            {data.tests.map(t => (
              <tr key={t.test_id} className="border-t border-[#2e4057] align-top hover:bg-[#2e4057]/30">
                <td className="p-3 font-mono text-slate-400">{t.test_id}</td>
                <td className="p-3 text-slate-200">
                  <div>{t.name}</div>
                  {t.nc_reason && <div className="text-red-300 text-[10px] mt-1 font-mono">NC: {t.nc_reason}</div>}
                  {t.result    && <div className="text-slate-500 text-[10px] mt-0.5 italic">"{t.result}"</div>}
                </td>
                <td className="p-3 text-slate-400 font-mono">{t.phase}</td>
                <td className="p-3 text-slate-400 font-mono">{t.linked_task}</td>
                <td className="p-3">
                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${STATUS_STYLE[t.status] || ''}`}>
                    {t.status}
                  </span>
                </td>
                <td className="p-3 text-slate-500 font-mono">{t.timestamp || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-[10px] text-slate-500 text-right no-print">
        Source: PathSentinel — generated live from the in-memory test state for this session.
      </div>
    </div>
  )
}

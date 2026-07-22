import { useEffect, useState, useMemo } from 'react'

const PHASE_BADGE = {
  Power:        'bg-amber-500/20  text-amber-300  border-amber-500/40',
  Cooling:      'bg-cyan-500/20   text-cyan-300   border-cyan-500/40',
  IT:           'bg-violet-500/20 text-violet-300 border-violet-500/40',
  Commissioning:'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
}
const SEV = { critical:'bg-red-600', high:'bg-amber-500', medium:'bg-blue-500', low:'bg-slate-500' }

function TestCard({ test, result, active, onSelect }) {
  const status = result?.is_nc === true ? 'FAIL' : result ? 'PASS' : 'NOT RUN'
  const cls = status === 'FAIL' ? 'test-fail' : status === 'PASS' ? 'test-pass' : active ? 'test-active' : 'test-pending'
  return (
    <button
      onClick={() => onSelect(test.test_id)}
      className={`w-full text-left p-3 rounded border ${active ? 'border-amber-500' : 'border-[#2e4057] hover:border-slate-500'} ${cls} transition-colors`}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-mono text-slate-400">{test.test_id}</span>
        <span className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded border ${PHASE_BADGE[test.phase] || 'border-slate-500 text-slate-400'}`}>
          {test.phase}
        </span>
        <span className="ml-auto text-[10px] font-mono font-bold px-1.5 py-0.5 rounded text-white"
              style={{ background: status === 'FAIL' ? '#dc2626' : status === 'PASS' ? '#16a34a' : '#475569' }}>
          {status}
        </span>
      </div>
      <div className="text-sm text-slate-200 leading-snug">{test.name}</div>
      <div className="text-[10px] text-slate-500 font-mono mt-1">{test.standard_reference}</div>
    </button>
  )
}

function LogResultPanel({ test, prior, onLogged }) {
  const [result, setResult] = useState('')
  const [notes, setNotes]   = useState('')
  const [busy, setBusy]     = useState(false)
  const [err, setErr]       = useState('')

  // Prefill with the seeded failure text from ground_truth so the user can
  // experience the "log a fail → see project finish move" moment one click
  // away, without having to know the seed values.
  const seedBtn = SEED_BY_TEST[test.test_id]

  async function submit(payload) {
    setBusy(true); setErr('')
    try {
      const r = await fetch(`/api/test-plan/execute/${test.test_id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test_id: test.test_id, result: payload.result, notes: payload.notes || '' }),
      })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const data = await r.json()
      onLogged(data)
    } catch (e) { setErr(e.message) }
    finally { setBusy(false) }
  }

  return (
    <div className="bg-[#1d2d44] rounded-lg p-5 border border-[#2e4057]">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="text-xs font-mono text-slate-400">{test.test_id} · {test.phase}</div>
          <h2 className="text-base font-semibold text-white mt-0.5">{test.name}</h2>
          <div className="text-[11px] text-slate-500 font-mono mt-1">{test.standard_reference}</div>
        </div>
        {prior && (
          <div className="text-right text-xs">
            <div className="text-slate-500">Last logged</div>
            <div className={`font-mono font-medium ${prior.is_nc ? 'text-red-400' : 'text-green-400'}`}>
              {prior.is_nc ? 'FAIL' : 'PASS'} · {prior.timestamp}
            </div>
          </div>
        )}
      </div>

      <div className="mb-4">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Acceptance Criteria</div>
        <div className="text-sm text-slate-200 bg-[#0d1321] border border-[#2e4057] rounded p-3 leading-relaxed">
          {test.acceptance_criteria}
        </div>
        <div className="text-[10px] text-slate-500 mt-1.5">
          Criteria type: <span className="font-mono text-slate-400">{test.criteria_type}</span> ·
          {' '}duration: <span className="font-mono text-slate-400">{test.duration_hours}h</span> ·
          {' '}linked task: <span className="font-mono text-slate-400">{test.linked_task_id}</span>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Observed result</label>
          <textarea
            value={result}
            onChange={e => setResult(e.target.value)}
            rows={3}
            placeholder='e.g. "Sustained rated load 4h, no faults, all parameters within spec."'
            className="mt-1 w-full bg-[#0d1321] border border-[#2e4057] rounded p-2 text-sm text-slate-200 font-mono focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Engineer notes (optional)</label>
          <input
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Witnessed by, anomalies, environmental conditions…"
            className="mt-1 w-full bg-[#0d1321] border border-[#2e4057] rounded p-2 text-sm text-slate-200 focus:border-amber-500 focus:outline-none"
          />
        </div>

        {err && <div className="text-red-400 text-xs font-mono">{err}</div>}

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => submit({ result, notes })}
            disabled={busy || !result.trim()}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-600 disabled:text-slate-400 text-[#0d1321] font-semibold text-sm rounded transition-colors"
          >
            {busy ? 'Logging…' : 'Log test result'}
          </button>
          {seedBtn && (
            <button
              onClick={() => { setResult(seedBtn); submit({ result: seedBtn, notes: 'Seeded ground-truth fail (demo)' }) }}
              disabled={busy}
              className="px-3 py-2 bg-[#2e4057] hover:bg-[#3a4d6a] text-slate-200 text-xs rounded border border-slate-600"
              title="Inject the seeded failure for this test"
            >
              Inject seeded fail →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function IntegrationBanner({ response, onDismiss }) {
  if (!response) return null
  const nc = response.is_nc
  const fired = response.risk_events_fired
  const newFinish = response.dashboard?.projected_finish
  const oldFinish = response.dashboard?.baseline_finish
  return (
    <div className={`mt-4 rounded-lg p-4 border ${nc ? 'bg-red-900/20 border-red-700' : 'bg-green-900/20 border-green-700'}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className={`text-xs font-bold uppercase tracking-wider ${nc ? 'text-red-300' : 'text-green-300'}`}>
            {nc ? `Non-conformance detected — ${response.nc_reason}` : 'Test passed acceptance criteria'}
          </div>
          {nc && fired > 0 && (
            <div className="mt-2 text-sm text-slate-200">
              <span className="font-mono text-amber-300">{fired} risk event</span> injected into the Critical Path Synthesizer.
              {newFinish && oldFinish && newFinish !== oldFinish && (
                <span className="ml-2">
                  Projected finish: <span className="font-mono">{oldFinish}</span> →{' '}
                  <span className="font-mono text-red-300 font-semibold">{newFinish}</span>
                </span>
              )}
            </div>
          )}
        </div>
        <button onClick={onDismiss} className="text-slate-500 hover:text-slate-200 text-xs">✕</button>
      </div>
    </div>
  )
}

// Seeded failure strings from docs/ground_truth/commissioning.md, surfaced
// as one-click "inject" buttons in the log panel — this is the demo's
// "wow" moment: a single click demonstrates the Module A ↔ Module B loop.
const SEED_BY_TEST = {
  C006: 'Tripped at 2h40m — fuel filter restriction alarm',
  C010: 'Racks A3 and A7 measured 23.4°C, outside ±1°C band',
  C012: 'CT-2 vibration 7.2 mm/s RMS — exceeds 4.5 mm/s limit',
  C014: '6 of 384 links failed Fluke certification (NEXT margin)',
  C020: '14-second transfer to generator, exceeded 10s limit',
}

export default function Commissioning({ testPlan, onComplete }) {
  const [activeId, setActiveId]       = useState(null)
  const [phaseFilter, setPhaseFilter] = useState('All')
  const [state, setState]             = useState({ results: {}, executed: [] })
  const [response, setResponse]       = useState(null)

  // pull current state once
  useEffect(() => {
    fetch('/api/test-plan/state').then(r => r.ok ? r.json() : { results: {}, executed: [] })
      .then(s => { setState(s); /* jump to first un-executed test */ })
  }, [])

  const phases = useMemo(() => {
    if (!testPlan) return ['All']
    return ['All', ...Array.from(new Set(testPlan.tests.map(t => t.phase)))]
  }, [testPlan])

  const visible = useMemo(() => {
    if (!testPlan) return []
    if (phaseFilter === 'All') return testPlan.tests
    return testPlan.tests.filter(t => t.phase === phaseFilter)
  }, [testPlan, phaseFilter])

  if (!testPlan) return <div className="text-slate-500 text-sm">Loading test plan…</div>

  const active = testPlan.tests.find(t => t.test_id === activeId) || testPlan.tests.find(t => !state.executed.includes(t.test_id)) || testPlan.tests[0]
  const executedCount = state.executed.length
  const failCount     = Object.values(state.results).filter(r => r.is_nc).length

  function handleLogged(data) {
    setResponse(data)
    setState(prev => ({
      results: { ...prev.results, [data.test_id]: {
        result: '',  // we don't have the prior text in this branch
        is_nc: data.is_nc,
        nc_reason: data.nc_reason,
        timestamp: new Date().toISOString().slice(0, 10),
      } },
      executed: prev.executed.includes(data.test_id) ? prev.executed : [...prev.executed, data.test_id],
    }))
    // re-pull the canonical state, then advance to next un-executed
    fetch('/api/test-plan/state').then(r => r.json()).then(s => {
      setState(s)
      const next = testPlan.tests.find(t => !s.executed.includes(t.test_id))
      if (next) setActiveId(next.test_id)
    })
    onComplete?.()  // refresh dashboard data
  }

  return (
    <div className="grid grid-cols-3 gap-5">
      {/* Left: test list */}
      <div className="col-span-1 space-y-3">
        <div className="bg-[#1d2d44] rounded-lg p-3">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Filter by phase</div>
          <div className="flex flex-wrap gap-1.5">
            {phases.map(p => (
              <button key={p} onClick={() => setPhaseFilter(p)}
                className={`px-2 py-1 text-[11px] rounded border ${phaseFilter === p ? 'border-amber-500 text-amber-300' : 'border-[#2e4057] text-slate-400 hover:border-slate-500'}`}>
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          {executedCount} / {testPlan.tests.length} executed · {failCount} fail(s)
        </div>

        <div className="space-y-1.5 max-h-[68vh] overflow-y-auto pr-1">
          {visible.map(t => (
            <TestCard
              key={t.test_id}
              test={t}
              result={state.results[t.test_id]}
              active={active.test_id === t.test_id}
              onSelect={setActiveId}
            />
          ))}
        </div>
      </div>

      {/* Right: log panel */}
      <div className="col-span-2 space-y-3">
        <LogResultPanel
          key={active.test_id}  /* re-mount on switch to clear form */
          test={active}
          prior={state.results[active.test_id]}
          onLogged={handleLogged}
        />
        <IntegrationBanner response={response} onDismiss={() => setResponse(null)} />
      </div>
    </div>
  )
}

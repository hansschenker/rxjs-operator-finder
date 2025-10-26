
import React, { useMemo, useState } from 'react'
import data from './data/operators.json'

type CategoryKey =
  | 'value-based-first-order'
  | 'time-based-first-order'
  | 'value-based-higher-order'
  | 'time-based-higher-order'

type TimeValue = 'time' | 'value'

type Row = {
  Operator: string
  category_key: CategoryKey
  time_value_key: TimeValue
  further: string
}

const rows = data as Row[]

const ALL_CATEGORIES = Array.from(new Set(rows.map(r => r.category_key))).sort() as CategoryKey[]
const ALL_TIMEVALUES = Array.from(new Set(rows.map(r => r.time_value_key))).sort() as TimeValue[]
const ALL_FURTHER = Array.from(new Set(rows.map(r => r.further))).sort()

export default function App() {
  const [category, setCategory] = useState<CategoryKey | ''>('')
  const [timeValue, setTimeValue] = useState<TimeValue | ''>('')
  const [further, setFurther] = useState<string>('')

  // Filtered 'further' options based on first 2 inputs (optional narrowing for UX)
  const furtherOptions = useMemo(() => {
    if (!category || !timeValue) return ALL_FURTHER
    const subset = rows
      .filter(r => r.category_key === category && r.time_value_key === timeValue)
      .map(r => r.further)
    return Array.from(new Set(subset)).sort()
  }, [category, timeValue])

  const results = useMemo(() => {
    if (!category || !timeValue) return []
    return rows
      .filter(r =>
        r.category_key === category &&
        r.time_value_key === timeValue &&
        (further ? r.further === further : true)
      )
      .sort((a, b) => a.Operator.localeCompare(b.Operator))
  }, [category, timeValue, further])

  const count = results.length

  const reset = () => {
    setCategory('')
    setTimeValue('')
    setFurther('')
  }

  return (
    <div className="wrap">
      <div className="title">RxJS Operator Finder</div>
      <div className="sub">Pick <span className="pill">category</span> and <span className="pill">time/value</span> (required). Optionally refine with <span className="pill">further</span>.</div>

      <div className="panel">
        <div className="grid">
          <div>
            <label>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value as CategoryKey)}>
              <option value="">— select —</option>
              {ALL_CATEGORIES.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <div className="hint">Allowed: value-based-first-order, time-based-first-order, value-based-higher-order, time-based-higher-order</div>
          </div>
          <div>
            <label>Time / Value</label>
            <select value={timeValue} onChange={e => setTimeValue(e.target.value as TimeValue)}>
              <option value="">— select —</option>
              {ALL_TIMEVALUES.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <div className="hint">Allowed: time, value</div>
          </div>
          <div>
            <label>Further (optional)</label>
            <select value={further} onChange={e => setFurther(e.target.value)}>
              <option value="">— any —</option>
              {furtherOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <div className="hint">Values mirror the table's <em>further</em> column.</div>
          </div>
        </div>

        <div className="row" style={{marginTop:12}}>
          <button className="btn" onClick={reset}>Reset</button>
          {category && timeValue ? (
            <span className="hint">Showing results for <span className="pill">{category}</span> + <span className="pill">{timeValue}</span>{further ? <> + <span className="pill">{further}</span></> : null}</span>
          ) : (
            <span className="hint">Select at least <strong>category</strong> and <strong>time/value</strong> to see matching operators.</span>
          )}
        </div>
      </div>

      <div className="result">
        <h2>Matching operators <span className="pill">{count}</span></h2>
        <ul className="list">
          {results.map(r => (
            <li key={r.Operator+ r.further} className="item">
              <span className="op">{r.Operator}</span>
              <span className="meta">{r.category_key} • {r.time_value_key} • {r.further}</span>
            </li>
          ))}
          {!category || !timeValue ? (
            <li className="item"><span className="meta">Pick category and time/value to populate results.</span></li>
          ) : null}
          {category && timeValue && count === 0 ? (
            <li className="item"><span className="meta">No operators match this combination.</span></li>
          ) : null}
        </ul>
      </div>

      <footer>
        Data derived from your curated table. Update <code>src/data/operators.json</code> to evolve labels or add operators.
      </footer>
    </div>
  )
}

import { formatMoney } from '../utils/calc'

function IncomeChart({ data }) {
  function shortAmount(value) {
    if (value < 1000) return value.toLocaleString('uk-UA')
    return (value / 1000).toLocaleString('uk-UA', { maximumFractionDigits: 1 }) + 'к'
  }

  const max = Math.max(...data.map((d) => d.value), 1)

  return (
    <div className="chart">
      {data.map((item) => (
        <div className="chart-col" key={item.label}>
          <div className="chart-bar-wrap">
            <div
              className="chart-bar"
              style={{ height: (item.value / max) * 100 + '%' }}
              title={formatMoney(item.value)}
            ></div>
          </div>
          <div className="chart-value">{shortAmount(item.value)}</div>
          <div className="chart-label">{item.label}</div>
        </div>
      ))}
    </div>
  )
}

export default IncomeChart

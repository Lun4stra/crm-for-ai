import { Link } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'
import { getStats, formatMoney, formatDate, today } from '../utils/calc'
import StatCard from '../components/StatCard'
import IncomeChart from '../components/IncomeChart'

function Dashboard() {
  const { clients, orders, tasks, settings } = useCrm()
  const stats = getStats(clients, orders, settings)

  const openTasks = tasks
    .filter((t) => !t.done)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5)

  const currentDate = today()

  return (
    <div>
      <h1>Головна</h1>
      <p className="subtitle">Короткий огляд вашого бізнесу</p>

      <div className="stats">
        <StatCard title="Клієнтів" value={clients.length} color="#2563eb" />
        <StatCard title="Активних угод" value={stats.activeCount} hint={'на ' + formatMoney(stats.expected)} color="#f59e0b" />
        <StatCard title="Дохід за місяць" value={formatMoney(stats.incomeMonth)} hint={'за рік: ' + formatMoney(stats.incomeYear)} color="#16a34a" />
        <StatCard title="Податки за місяць" value={formatMoney(stats.taxMonth)} hint="орієнтовно з ЄСВ" color="#dc2626" />
      </div>

      <div className="grid-2">
        <div className="card">
          <h2>Дохід за останні 6 місяців</h2>
          <IncomeChart data={stats.byMonth} />
        </div>

        <div className="card">
          <h2>Найближчі завдання</h2>
          {openTasks.length === 0 && <p className="empty">Немає завдань</p>}
          <ul className="task-mini">
            {openTasks.map((t) => (
              <li key={t.id} className={t.date < currentDate ? 'overdue' : ''}>
                <span>{t.title}</span>
                <span className="muted">{formatDate(t.date)}</span>
              </li>
            ))}
          </ul>
          <Link to="/tasks" className="link">Усі завдання →</Link>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2>Ліміт доходу {settings.group} групи</h2>
          <div className="progress">
            <div
              className={stats.limitPercent > 100 ? 'progress-bar exceeded' : 'progress-bar'}
              style={{ width: Math.min(stats.limitPercent, 100) + '%' }}
            ></div>
          </div>
          <p className="muted">
            {formatMoney(stats.incomeYear)} з {formatMoney(settings.yearLimit)} ({stats.limitPercent.toFixed(1)}%)
          </p>
          {stats.incomeYear > settings.yearLimit && (
            <p className="error">Ліміт перевищено на {formatMoney(stats.incomeYear - settings.yearLimit)}</p>
          )}
        </div>

        <div className="card">
          <h2>Очікує оплати</h2>
          <div className="big-number">{formatMoney(stats.debt)}</div>
          <p className="muted">Угод виконано, але не оплачено: {stats.unpaid.length}</p>
          <Link to="/assistant" className="link">Запитати AI-консультанта →</Link>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
